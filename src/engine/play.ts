// Plays whole games with a player strategy. Used by tests, calibration and the smoke page.
import { makeEngine, type EngineOptions } from './engine.ts';
import { mulberry32, type Rng } from './rng.ts';
import type { ChoiceResult, Ending, HistoryEntry, Label, Model, Step } from './types.ts';

export type Player = (step: Extract<Step, { t: 'card' | 'event' }>) => Label;

// Player types from reference/calibration.md. Each gets its own seeded random numbers.
export const PLAYERS: Record<string, (rng: Rng) => Player> = {
  random: (rng) => () => (['a', 'b', 'c'] as const)[Math.floor(rng() * 3)],
  typical: (rng) => () => { const u = rng(); return u < 0.3 ? 'a' : u < 0.8 ? 'b' : 'c'; }, // 30% bold, 50% modest, 20% none
  bold: () => () => 'a',
  modest: () => () => 'b',
};

export interface GameResult { ending: Ending; lost: boolean; decisions: number; hist: HistoryEntry[]; cap: number }

export function playGame(model: Model, seed: number, player: Player, opts: EngineOptions = {}): GameResult {
  const e = makeEngine(model, seed, opts);
  e.startEra(1);
  for (let guard = 0; guard < 400; guard++) {
    const c = e.current();
    if (c.t === 'end') break;
    if (c.t === 'card' || c.t === 'event') {
      const r = e.choose(player(c));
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
export function playMany(model: Model, kind: keyof typeof PLAYERS, n: number) {
  const results: GameResult[] = [];
  for (let i = 0; i < n; i++) results.push(playGame(model, i + 1, PLAYERS[kind](mulberry32(playerSeed(i)))));
  return results;
}
