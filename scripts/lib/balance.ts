// Balance warnings in plain words (npm run check:balance, the review page and the comparison report). Plays many
// games with test players and asks: can each ending be reached, is any option the best choice almost every time or
// almost never, does any decision never come up, and how often is the seat lost. A review tool for the owner, so its
// own words live here, not in content/.
import { makeEngine, type Engine } from '../../src/engine/engine.ts';
import { bestFor, playGame, PLAYERS, type Player } from '../../src/engine/play.ts';
import { mulberry32 } from '../../src/engine/rng.ts';
import type { FutureId, Label, Model, Step } from '../../src/engine/types.ts';

type ChoiceStep = Extract<Step, { t: 'card' | 'event' }>;

// When a finding becomes a warning.
export const LIMITS = {
  dominant: 0.8, // the best choice for every ending in this share of world states met
  useless: 0.05, // the best choice for any ending in under this share
  hard: 0.2, // a player aiming for an ending gets there in under this share of games
  common: 0.7, // random games end nearest one ending in over this share
  boldLoss: 0.5, // a player who always picks bold options loses the seat in over this share of games
  randomLoss: 0.3,
};

export interface Balance {
  games: number;
  endings: Record<FutureId, { random: number; aiming: number }>; // share of games ending nearest it
  seatLoss: Record<string, number> | null; // share of games, by player; null when capital is off
  met: Record<string, number>; // how many of the random games met each decision
  best: Record<string, Record<FutureId, Record<Label, number>>>; // decision -> ending aimed for -> option -> share of states where best
  warnings: string[];
  notes: string[];
}

const pct = (x: number) => `${Math.round(x * 100)}%`;

// Plays a game, calling look() at each choice before it is made.
function play(M: Model, seed: number, player: Player, look?: (e: Engine, c: ChoiceStep) => void) {
  const e = makeEngine(M, seed);
  e.startEra(1);
  for (let g = 0; g < 400; g++) {
    const c = e.current();
    if (c.t === 'end') break;
    if (c.t === 'card' || c.t === 'event') {
      if (look && !e.st.lost) look(e, c);
      const r = e.choose(player(c, e)); e.advance();
      if (r.lostNow) { e.autoFinish(); break; }
    } else e.advance();
  }
  return e.ending();
}

// names: each ending's name and each decision's label for messages ("ending id" -> "Steered Transition").
export function balance(M: Model, games = 1000, names: { endings?: Record<string, string> } = {}): Balance {
  const futures = Object.keys(M.dials.scenarios), name = (f: string) => names.endings?.[f] ?? f;
  const warnings: string[] = [], notes: string[] = [];
  const endings = Object.fromEntries(futures.map((f) => [f, { random: 0, aiming: 0 }]));
  const all = { ...M.cards, ...M.events };
  const met: Record<string, number> = {}, count: Record<string, Record<string, Record<string, number>>> = {};

  // Random players: where games end, which decisions come up, and which option is best in the states they meet.
  for (let i = 0; i < games; i++) {
    const rng = mulberry32(1_000_000 + i), seen = new Set<string>();
    const end = play(M, i + 1, PLAYERS.random(rng), (e, c) => {
      if (!seen.has(c.id)) { seen.add(c.id); met[c.id] = (met[c.id] ?? 0) + 1; }
      const b = (count[c.id] ??= {});
      for (const f of futures) { const l = bestFor(e, M, c, f); (b[f] ??= {})[l] = (b[f][l] ?? 0) + 1; }
    });
    endings[end.nearest].random += 1 / games;
  }
  // Players who always take the best option for one ending: can they get there?
  const aimGames = Math.max(50, Math.round(games / 4));
  for (const f of futures) for (let i = 0; i < aimGames; i++)
    if (play(M, i + 1, (c, e) => bestFor(e!, M, c, f)).nearest === f) endings[f].aiming += 1 / aimGames;

  for (const f of futures) {
    const x = endings[f];
    if (x.aiming === 0) warnings.push(`No path leads to ${name(f)}: a player who always aims for it never ends there (${aimGames} games).`);
    else if (x.aiming < LIMITS.hard) warnings.push(`${name(f)} is hard to reach: a player who always aims for it gets there in ${pct(x.aiming)} of games.`);
    if (x.random > LIMITS.common && futures.length > 2) warnings.push(`Most games end nearest ${name(f)}: ${pct(x.random)} of games with random choices.`);
    notes.push(`${name(f)}: ${pct(x.random)} of games with random choices end nearest it; ${pct(x.aiming)} of games aiming for it.`);
  }

  // Options: best for every ending almost always, or for no ending almost ever.
  const best: Balance['best'] = {};
  for (const [id, card] of Object.entries(all)) {
    if (!met[id]) { warnings.push(`${id} never came up in ${games} games with random choices.`); continue; }
    const b = (best[id] = {} as Record<FutureId, Record<Label, number>>);
    for (const f of futures) {
      const tot = Object.values(count[id][f] ?? {}).reduce((s, n) => s + n, 0);
      b[f] = Object.fromEntries(card.options.map((o) => [o.label, tot ? (count[id][f]?.[o.label] ?? 0) / tot : 0]));
    }
    for (const o of card.options) {
      const shares = futures.map((f) => b[f][o.label]);
      if (shares.every((s) => s >= LIMITS.dominant)) warnings.push(`${id} option ${o.label} is the best choice almost every time, whatever ending a player aims for (at least ${pct(Math.min(...shares))} of the times it comes up).`);
      if (shares.every((s) => s < LIMITS.useless)) warnings.push(`${id} option ${o.label} is almost never the best choice, whatever ending a player aims for (at most ${pct(Math.max(...shares))} of the times it comes up).`);
    }
  }

  // The seat (when capital is on).
  let seatLoss: Balance['seatLoss'] = null;
  if (M.params.capitalOn !== false) {
    seatLoss = {};
    const roles = new Set(Object.values(all).flatMap((c) => c.options.map((o) => o.role)));
    for (const [k, mk] of [['bold', PLAYERS.bold], ['random', PLAYERS.random], ['steady', PLAYERS.modest]] as const) {
      if (k !== 'random' && !roles.has(k)) continue;
      let lost = 0;
      for (let i = 0; i < games; i++) if (playGame(M, i + 1, mk(mulberry32(1_000_000 + i))).lost) lost++;
      seatLoss[k] = lost / games;
    }
    if ((seatLoss.bold ?? 0) > LIMITS.boldLoss) warnings.push(`A player who always picks bold options loses the seat in ${pct(seatLoss.bold)} of games.`);
    if (seatLoss.random > LIMITS.randomLoss) warnings.push(`A player who chooses at random loses the seat in ${pct(seatLoss.random)} of games.`);
    notes.push(`Seat lost: ${Object.entries(seatLoss).map(([k, v]) => `${pct(v)} of games always picking ${k === 'random' ? 'at random' : `${k} options`}`).join('; ')}.`);
  }
  return { games, endings, seatLoss, met, best, warnings, notes };
}
