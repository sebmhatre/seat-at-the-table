// AI Futures: whole games, replay from a seed and choices, and simple players (build plan steps 2 and 4).
import { mulberry32, type Rng } from '../engine/rng.ts';
import { makeGame, type Game, type GameOptions, type Step } from './core.ts';
import { ending, type Ending } from './ending.ts';
import type { FuturesModel } from './model.ts';
import { derived } from './state.ts';

type ChoiceStep = Exclude<Step, { t: 'end' }>;
export type Player = (step: ChoiceStep, game: Game) => string;

export interface Played { game: Game; ending: Ending; rolls: { option: string; chance: number; result: string }[] }

// Plays one game to the end. After removal the autopilot finishes it (2.5).
export function playGame(m: FuturesModel, seed: number, player: Player, opts: GameOptions = {}): Played {
  const g = makeGame(m, seed, opts);
  const rolls: Played['rolls'] = [];
  for (let guard = 0; guard < 100; guard++) {
    const s = g.current();
    if (s.t === 'end') break;
    const choice = g.st.removed ? g.autoChoice() : player(s, g);
    const r = g.choose(choice);
    if (s.t !== 'review' && r.result) {
      const v = s.options.find((o) => o.letter === choice.split('+')[0])!;   // "A+2": backed with 2 extra Resources
      if (v.chance) rolls.push({ option: v.key, chance: v.chance[0], result: r.result });
    }
  }
  return { game: g, ending: ending(m, g.st, rolls), rolls };
}

// Rebuilds a game from its seed and choices (how a saved game is restored). Every choice must still be allowed.
export function replay(m: FuturesModel, seed: number, choices: string[], opts: GameOptions = {}): Game {
  const g = makeGame(m, seed, opts);
  for (const c of choices) {
    if (g.current().t === 'end') throw new Error('The saved game has more choices than the game allows.');
    g.choose(c);
  }
  return g;
}

const open = (s: Exclude<ChoiceStep, { t: 'review' }>) => s.options.filter((o) => o.available);
// Simple players, enough to test the core; the full set for the simulation comes in step 4.
export const PLAYERS: Record<string, (rng: Rng) => Player> = {
  random: (rng) => (s) => { if (s.t === 'review') return 'keep'; const o = open(s); return o[Math.floor(rng() * o.length)].letter; },
  first: () => (s) => (s.t === 'review' ? 'keep' : open(s)[0].letter),
  readsOdds: () => (s) => (s.t === 'review' ? 'keep' : [...open(s)].sort((a, b) => (b.chance?.[0] ?? 100) - (a.chance?.[0] ?? 100))[0].letter),
};

// A player who backs its choices with spare Resources (owner's decision, 16 December 2026): at the table and in
// surprises as much as it can, at home one extra only if enough is left for the table.
export function backing(player: Player, keepForTable = 4): Player {
  return (s, g) => {
    const c = player(s, g);
    if (s.t !== 'decision' && s.t !== 'surprise') return c;
    const v = s.options.find((o) => o.letter === c);
    if (!v || !v.boostMax) return c;
    const step = g.model?.rules.resources.boost?.price ?? 1;
    const n = s.t === 'decision' && s.level === 'home' ? (g.st.budget - v.cost.budget - step >= keepForTable ? 1 : 0) : v.boostMax;
    return n ? `${c}+${n}` : c;
  };
}

// A player who steers towards one scenario: at each choice, the open option whose expected effects bring the drivers
// (C, F, G) closest to that scenario's anchors (content/scenarios.yaml). It looks one choice ahead only, so it shows
// what a player aiming at an ending can do, not the best possible play. Programmes are kept.
export function seeker(m: FuturesModel, target: string): Player {
  const anchor = (['C', 'F', 'G'] as const).map((k) => m.anchors[m.scenarios[target].states[k] as 'low' | 'high']);
  const dist = (v: Record<string, number>) => { const d = derived(m, v); return Math.hypot(d.C - anchor[0], d.F - anchor[1], d.G - anchor[2]); };
  return (s, g) => {
    if (s.t === 'review') return 'keep';
    const share = g.share();
    const after = (e: Record<string, { change: number; full: boolean }>) => {
      const v = { ...g.st.v };
      for (const [k, c] of Object.entries(e)) v[k] = Math.min(5, Math.max(1, v[k] + c.change * (m.variables[k].scope === 'global' && !c.full ? share : 1)));
      return dist(v);
    };
    let best = '', bd = Infinity;
    for (const o of s.options.filter((x) => x.available)) {
      const opt = m.options[o.key], [w, h, f] = o.chance ?? [100, 0, 0];
      const d = (w * after(opt.works) + h * after(opt.half) + f * after(opt.fails)) / 100;
      if (d < bd - 1e-12) { bd = d; best = o.letter; }
    }
    return best;
  };
}

export const playerSeed = (i: number) => 1_000_000 + i;
export function playMany(m: FuturesModel, kind: string, n: number, opts: GameOptions = {}): Played[] {
  return Array.from({ length: n }, (_, i) => playGame(m, i + 1, PLAYERS[kind](mulberry32(playerSeed(i))), opts));
}
