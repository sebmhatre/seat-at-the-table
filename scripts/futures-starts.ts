// node scripts/futures-starts.ts [--candidates 2000] [--games1 4] [--top 250] [--games2 25] [--patch file.json] [--out file.json]
// The start-point study for AI Futures (owner's request, 15 December 2026): search combinations of starting values for
// starts from which a player, with surprises, can steer the world to at least three different endings.
//
// Stage 1 draws candidate starts (a Latin hypercube over the global variables and the asymmetries; the UK's own
// conditions stay at today's values, since they can be observed) and keeps those that start in the expensive race or
// next to it (T1: close to the real world). Each is played briefly by ten players: a seeker for each of the eight
// scenarios (src/futures/play.ts), a random player and one who reads the odds, in each scientific environment.
// Stage 2 plays the most promising starts again, longer. An ending is "steerable" from a start when its own seeker
// reaches it in at least 10% of its games, and "possible" when it is the final scenario in at least 2% of all games.
// --patch applies changes to the model ({"rules.surprises.drawChance": 1, ...}) to test a lever with the search.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './lib/game.ts';
import { loadFutureFiles } from './lib/futures.ts';
import { buildModel, type FuturesModel } from '../src/futures/model.ts';
import { playGame, PLAYERS, seeker, type Player } from '../src/futures/play.ts';
import { locate } from '../src/futures/state.ts';
import { mulberry32 } from '../src/engine/rng.ts';

const arg = (n: string, d: string) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : d; };
const CANDIDATES = Number(arg('candidates', '2000')), GAMES1 = Number(arg('games1', '4'));
const TOP = Number(arg('top', '250')), GAMES2 = Number(arg('games2', '25'));
const OUT = arg('out', join(ROOT, 'review', 'ai-futures-starts.json'));
// --box file: search only these ranges, with the UK's values fixed (design/levers/start-box.json); without it, the
// wide search of the first study. --steer: the share of its games a seeker must reach its ending in (default 0.1).
// --principal: only the six principal futures count as endings (3.6a), and only their seekers play.
const BOX = process.argv.includes('--box') ? JSON.parse(readFileSync(arg('box', ''), 'utf8')) : null;
export const STEER = Number(arg('steer', '0.1'));
const PRINCIPAL = process.argv.includes('--principal');

export let SEARCH: Record<string, [number, number]> = {
  CS: [2, 4.5], CM: [2.5, 5], FC: [3, 5], FS: [3.5, 5], FO: [2.5, 5],
  GP: [2, 4], GI: [1.5, 3.5], GK: [1.5, 3.5], GT: [1.5, 3.5], GL: [1.5, 3.5],
  Q: [2, 3.5], Fin: [2.5, 5],
  A1: [3, 4.5], A2: [3, 4.5], A3: [3, 4.5], A4: [3, 4.5], A5: [3, 4.5], A6: [3, 4.5],
};
if (BOX) SEARCH = BOX.ranges;
export const SCEN = PRINCIPAL ? ['S1', 'S2', 'S5', 'S6', 'S7', 'S8'] : ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8'];
const ENVS = ['tractable', 'persistent', 'uneven'];

export function patched(patch: Record<string, unknown>): FuturesModel {
  const m: any = buildModel(loadFutureFiles(join(ROOT, 'games', 'ai-futures')));
  for (const [path, value] of Object.entries(patch)) {
    const keys = path.split('.'); let o = m;
    for (const k of keys.slice(0, -1)) o = o[k];
    o[keys[keys.length - 1]] = value;
  }
  return m;
}

// A start: values for the searched variables; asymmetries go to the asymmetries, the rest to the variables.
export function apply(m: FuturesModel, start: Record<string, number>): FuturesModel {
  const c: any = structuredClone(m);
  for (const [k, x] of Object.entries({ ...(BOX?.uk ?? {}), ...start })) {
    if (k in c.asymmetries) c.asymmetries[k].start = x; else c.variables[k].start = x as number;
  }
  c.uncertain = {};   // the start is fixed: nothing is drawn
  return c;
}

export function evaluate(m0: FuturesModel, start: Record<string, number>, games: number, seedBase = 0) {
  const m = apply(m0, start);
  const players: Record<string, Player> = Object.fromEntries(SCEN.map((s) => [s, seeker(m, s)]));
  const byPlayer: Record<string, Record<string, number>> = {};
  const all: Record<string, number> = {};
  let n = 0;
  const kinds = [...SCEN, 'random', 'readsOdds'];
  for (const kind of kinds) {
    byPlayer[kind] = {};
    for (const env of ENVS) for (let i = 0; i < games; i++) {
      const p = kind in players ? players[kind] : PLAYERS[kind](mulberry32(1000 + seedBase + i));
      const e = playGame(m, seedBase + i + 1, p, { environment: env }).ending.scenario;
      byPlayer[kind][e] = (byPlayer[kind][e] ?? 0) + 1; all[e] = (all[e] ?? 0) + 1; n++;
    }
  }
  const perPlayer = ENVS.length * games;
  const steerable = SCEN.filter((s) => (byPlayer[s][s] ?? 0) / perPlayer >= STEER);
  const possible = SCEN.filter((s) => (all[s] ?? 0) / n >= 0.02);
  return { steerable, possible, all, byPlayer, games: n };
}

// How far a start is from today's central values: the root mean square of each change as a share of its range.
export function realism(m: FuturesModel, start: Record<string, number>) {
  const ks = Object.keys(start);
  const central = (k: string) => (k in m.asymmetries ? m.asymmetries[k].start : m.variables[k].start);
  return Math.sqrt(ks.reduce((s, k) => s + ((start[k] - central(k)) / (SEARCH[k][1] - SEARCH[k][0])) ** 2, 0) / ks.length);
}

if (import.meta.main) {
  const patch = process.argv.includes('--patch') ? JSON.parse(readFileSync(arg('patch', ''), 'utf8')) : {};
  const m = patched(patch);
  const rng = mulberry32(2026);
  const keys = Object.keys(SEARCH);
  // Latin hypercube: each variable's range cut into CANDIDATES slices, one value per slice, shuffled.
  const cols = keys.map(() => { const p = Array.from({ length: CANDIDATES }, (_, i) => i); for (let i = p.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } return p; });
  const t0 = Date.now();
  const kept: { start: Record<string, number>; place: string }[] = [];
  for (let i = 0; i < CANDIDATES; i++) {
    const start = Object.fromEntries(keys.map((k, j) => [k, +(SEARCH[k][0] + (cols[j][i] + rng()) / CANDIDATES * (SEARCH[k][1] - SEARCH[k][0])).toFixed(2)]));
    const am = apply(m, start), v = Object.fromEntries(Object.values(am.variables).map((x) => [x.id, x.start]));
    const loc = locate(am, v);
    if (loc.scenario === 'S5' || loc.between === 'S5') kept.push({ start, place: loc.between ? `${loc.scenario}/${loc.between}` : loc.scenario });
  }
  console.log(`Stage 1: ${kept.length} of ${CANDIDATES} candidates start in or next to the expensive race.`);
  const s1 = kept.map((c, i) => {
    if (i % 200 === 0) console.log(`  ${i} of ${kept.length} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
    return { ...c, ...evaluate(m, c.start, GAMES1), realism: realism(m, c.start) };
  });
  // With --principal a start should reach three to five endings, not all six (T17), so six scores as two.
  const score = (x: any) => (PRINCIPAL && x.steerable.length === 6 ? 2 : x.steerable.length) * 10 + x.possible.length - x.realism;
  s1.sort((a, b) => score(b) - score(a));
  const top = s1.slice(0, TOP);
  console.log(`Stage 2: ${top.length} starts, ${GAMES2} games per player and environment.`);
  const s2 = top.map((c, i) => {
    if (i % 25 === 0) console.log(`  ${i} of ${top.length} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
    return { start: c.start, place: c.place, realism: c.realism, ...evaluate(m, c.start, GAMES2) };
  });
  const hist = (xs: any[], f: (x: any) => number) => { const h: Record<number, number> = {}; for (const x of xs) h[f(x)] = (h[f(x)] ?? 0) + 1; return h; };
  const reach = (xs: any[], f: (x: any) => string[]) => Object.fromEntries(SCEN.map((s) => [s, xs.filter((x) => f(x).includes(s)).length]));
  const summary = {
    patch, box: !!BOX, steer: STEER, principal: PRINCIPAL, candidates: CANDIDATES, kept: kept.length, seconds: Math.round((Date.now() - t0) / 1000),
    stage1: { steerableCount: hist(s1, (x) => x.steerable.length), possibleCount: hist(s1, (x) => x.possible.length), steerableBy: reach(s1, (x) => x.steerable), possibleBy: reach(s1, (x) => x.possible) },
    stage2: { steerableCount: hist(s2, (x) => x.steerable.length), possibleCount: hist(s2, (x) => x.possible.length), steerableBy: reach(s2, (x) => x.steerable), possibleBy: reach(s2, (x) => x.possible) },
  };
  writeFileSync(OUT, JSON.stringify({ summary, stage1: s1.map(({ byPlayer, ...x }) => x), stage2: s2 }, null, 1));
  console.log(JSON.stringify(summary, null, 1));
}
