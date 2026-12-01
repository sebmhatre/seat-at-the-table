// Plays whole games with a player strategy. Used by tests, calibration and the smoke page.
import { makeEngine, type Engine, type EngineOptions } from './engine.ts';
import { mulberry32, type Rng } from './rng.ts';
import type { ChoiceResult, Ending, FutureId, HistoryEntry, Label, Model, Outcome, Step } from './types.ts';

type ChoiceStep = Extract<Step, { t: 'card' | 'event' }>;
// engine is needed only by players that look ahead (expert, thoughtful, seekers).
export type Player = (step: ChoiceStep, engine?: Engine) => Label;

// Expected distance to a future after taking an option (as reference/sim6.py expected_dist).
export function expectedDistance(e: Engine, model: Model, step: ChoiceStep, lab: Label, target: FutureId): number {
  const o = step.options.find((x) => x.lab === lab)!;
  const outs: [Outcome, number][] = o.rolls ? [['success', o.p], ['partial', (1 - o.p) * o.ps], ['failure', (1 - o.p) * (1 - o.ps)]] : [['success', 1]];
  let tot = 0;
  for (const [out, pr] of outs) if (pr > 0) tot += pr * e.dist(e.applyEffects(e.st.D, o.outcomes[out]!, o.cond, lab, out), model.dials.scenarios[target]);
  return tot;
}
export function bestFor(e: Engine, model: Model, step: ChoiceStep, target: FutureId): Label {
  let best: Label = 'b', bd = Infinity;
  for (const lab of ['a', 'b', 'c'] as Label[]) { const d = expectedDistance(e, model, step, lab, target); if (d < bd - 1e-12) { bd = d; best = lab; } }
  return best;
}

const rand = (rng: Rng): Label => (['a', 'b', 'c'] as const)[Math.floor(rng() * 3)];
// Player types from reference/calibration.md. Each gets its own seeded random numbers.
// The expert always takes the option with the best expected distance to Steered; thoughtful players do that
// part of the time and choose at random otherwise; the seekers aim at another future.
// The four players that need no model (used by the smoke page and older tests).
export const PLAYERS: Record<'random' | 'typical' | 'bold' | 'modest', (rng: Rng) => Player> = {
  random: (rng) => () => rand(rng),
  typical: (rng) => () => { const u = rng(); return u < 0.3 ? 'a' : u < 0.8 ? 'b' : 'c'; },
  bold: () => () => 'a',
  modest: () => () => 'b',
};

export function makePlayers(model: Model): Record<string, (rng: Rng) => Player> {
  // Test players aim for the game's first ending (2042: Steered); seekers aim for one ending each.
  const [goal, ...others] = Object.keys(model.dials.scenarios);
  const expert = (t: FutureId): Player => (s, e) => bestFor(e!, model, s, t);
  const thoughtful = (q: number, t: FutureId = goal) => (rng: Rng): Player => (s, e) => (rng() < q ? expert(t)(s, e) : rand(rng));
  const seekers = Object.fromEntries(others.map((f) => [`${f.charAt(0).toLowerCase()}${f.slice(1)}Seeker70`, thoughtful(0.7, f)]));
  return {
    ...PLAYERS, // typical: 30% bold, 50% modest, 20% option c
    readsOdds: () => (s) => (s.options.find((o) => o.lab === 'a')!.p > 0.6 ? 'a' : 'b'), // bold when "Likely" or "Very likely"
    thoughtful50: thoughtful(0.5),
    thoughtful70: thoughtful(0.7),
    expert: () => expert(goal),
    ...seekers, // 2042: fortressSeeker70, hollowSeeker70, crisisSeeker70
  };
}

export interface GameResult { ending: Ending; lost: boolean; decisions: number; hist: HistoryEntry[]; cap: number }

export function playGame(model: Model, seed: number, player: Player, opts: EngineOptions = {}): GameResult {
  const e = makeEngine(model, seed, opts);
  e.startEra(1);
  for (let guard = 0; guard < 400; guard++) {
    const c = e.current();
    if (c.t === 'end') break;
    if (c.t === 'card' || c.t === 'event') {
      const r = e.choose(player(c, e));
      e.advance();
      if (r.lostNow) { e.autoFinish(); break; }
    } else e.advance();
  }
  return { ending: e.ending(), lost: e.st.lost, decisions: e.st.nDec, hist: e.st.hist, cap: e.st.cap };
}

// Rebuild a game from its seed and the list of choices made so far (how saved games are restored).
// Returns the engine just after the last choice, before advancing, plus that choice's result.
export function replay(model: Model, seed: number, choices: Label[], opts: EngineOptions = {}) {
  const e = makeEngine(model, seed, opts);
  e.startEra(1);
  let last: ChoiceResult | null = null;
  for (let i = 0, guard = 0; i < choices.length && guard < 400; guard++) {
    const c = e.current();
    if (c.t === 'end') throw new Error('Saved game has more choices than the game allows');
    if (c.t === 'card' || c.t === 'event') {
      if (e.st.lost) throw new Error('Saved game has choices after the seat was lost');
      last = e.choose(choices[i++]);
      if (i < choices.length) e.advance();
    } else e.advance();
  }
  return { engine: e, last };
}

// Seed scheme for repeatable runs: game i uses engine seed i + 1 and player seed 1e6 + i.
export const playerSeed = (i: number) => 1_000_000 + i;
export function playMany(model: Model, kind: string, n: number, opts: EngineOptions = {}) {
  const P = makePlayers(model);
  const results: GameResult[] = [];
  for (let i = 0; i < n; i++) results.push(playGame(model, i + 1, P[kind](mulberry32(playerSeed(i))), opts));
  return results;
}
