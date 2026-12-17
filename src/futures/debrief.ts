// AI Futures: the ending as a debrief (learning round, 16 December 2026). The decisive moment, the other futures this
// start could have reached, what a different choice at the decision that mattered most would have done, and the same
// choices played in the other start worlds. It replays games from the seed and choices, so nothing is invented.
import { makeGame, type Game, type GameOptions } from './core.ts';
import { ending } from './ending.ts';
import type { FuturesModel } from './model.ts';
import { playGame, seeker } from './play.ts';
import type { State } from './state.ts';

const PRINCIPAL = ['S1', 'S2', 'S5', 'S6', 'S7', 'S8'];

// The stage in which the world first reached the scenario it ended in, and what happened then. Null if it never moved.
export function decisiveMoment(m: FuturesModel, st: State) {
  const route = st.places.map((p) => p.scenario), end = route[route.length - 1];
  if (route.every((s) => s === route[0])) return null;
  let i = route.length - 1;
  while (i > 0 && route[i - 1] === end) i--;
  const stage = st.places[i].stage;
  const event = st.occurred.find((o) => o.stage === stage && m.decisions[o.id].tipping) ?? st.occurred.find((o) => o.stage === stage) ?? null;
  const chosen = Object.entries(st.chosen).filter(([d]) => m.decisions[d].stage === stage).map(([d, c]) => ({ decision: d, option: `${d}-${c.letter}`, result: c.result }));
  return { stage, years: m.rules.stages[stage - 1]?.years ?? '', from: route[i - 1], to: end, event: event ? { ...event, title: m.decisions[event.id].title, tipping: m.decisions[event.id].tipping } : null, chosen };
}

// The steps of a game, in order, each with the choice made there ("D03", "EV01", "review").
export function steps(m: FuturesModel, seed: number, opts: GameOptions, choices: string[]): { key: string; choice: string; shown: string[] }[] {
  const g = makeGame(m, seed, opts), out: { key: string; choice: string; shown: string[] }[] = [];
  for (const c of choices) {
    const s = g.current();
    if (s.t === 'end') break;
    // shown: the options on screen at that step (a radical option only while its window was open).
    out.push({ key: s.t === 'review' ? `review${s.stage}` : s.id, choice: c, shown: s.t === 'review' ? [] : s.options.map((o) => o.letter) });
    g.choose(c);
  }
  return out;
}

// Plays a game following a plan of choices by step, taking the first open option wherever the plan has none or its
// choice is closed. Removal hands the rest to the autopilot, as in play.
export function playPlan(m: FuturesModel, seed: number, opts: GameOptions, plan: Map<string, string>): Game {
  const g = makeGame(m, seed, opts);
  for (let guard = 0; guard < 100; guard++) {
    const s = g.current();
    if (s.t === 'end') break;
    if (g.st.removed) { g.choose(g.autoChoice()); continue; }
    if (s.t === 'review') { g.choose(plan.get(`review${s.stage}`) ?? 'keep'); continue; }
    const want = plan.get(s.id);
    const ok = s.options.find((o) => o.letter === want && o.available);
    g.choose(ok ? ok.letter : s.options.find((o) => o.available)!.letter);
  }
  return g;
}

// What a different choice at one decision would have done, with everything else as the player chose.
export function whatIf(m: FuturesModel, seed: number, opts: GameOptions, choices: string[], decision: string) {
  const seq = steps(m, seed, opts, choices);
  const plan = new Map(seq.map((x) => [x.key, x.choice] as [string, string]));
  const original = plan.get(decision), shown = seq.find((x) => x.key === decision)?.shown;
  return m.decisions[decision].options.filter((o) => !shown || shown.includes(o.letter)).map((o) => {
    const p = new Map(plan); p.set(decision, o.letter);
    const g = playPlan(m, seed, opts, p);
    const e = ending(m, g.st);
    return { letter: o.letter, label: o.label, chosen: o.letter === original, scenario: e.scenario, named: e.named };
  });
}

// The futures within reach of this start: how often a player aiming at each principal future gets there.
export function otherFutures(m: FuturesModel, opts: GameOptions, games = 12) {
  return PRINCIPAL.map((s) => {
    let hit = 0;
    for (let i = 0; i < games; i++) if (playGame(m, 900_000 + i, seeker(m, s), opts).ending.scenario === s) hit++;
    return { scenario: s, share: hit / games };
  });
}

// The same choices, as far as they can be followed, in each other start world.
export function otherWorlds(m: FuturesModel, seed: number, opts: GameOptions, choices: string[]) {
  const plan = new Map(steps(m, seed, opts, choices).map((x) => [x.key, x.choice] as [string, string]));
  return Object.entries<any>(m.starts.worlds ?? {}).filter(([id]) => id !== opts.world).map(([id, w]) => {
    const e = ending(m, playPlan(m, seed, { ...opts, world: id }, plan).st);
    return { world: id, name: w.name, scenario: e.scenario, named: e.named };
  });
}
