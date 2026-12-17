// AI Futures: the game state and everything worked out from it (build plan step 2). Pure functions over the
// state; src/futures/core.ts runs the stage cycle. Section numbers refer to design/specification.md, G1 to G17 to
// its building defaults (10.3).
import type { FuturesModel, Option, Test } from './model.ts';

export type Result = 'works' | 'half' | 'fails';
export type Level = 'home' | 'table' | null;
export const WARNINGS = ['limited', 'serious', 'critical', 'emergency'] as const;

export interface Programme { id: string; name: string; option: string; ongoing: Record<string, number>; tags: string[]; status: 'developing' | 'operational'; paused: boolean; eroded: boolean }
export interface Place { stage: number; scenario: string; between: string | null; C: number; F: number; G: number; warning: number }
export interface LedgerEntry { stage: number; cause: string; source: string; v: string; before: number; after: number }

export interface State {
  stage: number;                         // 1 to 6; 7 when the game is over
  v: Record<string, number>;             // the world's variables (content/world.yaml)
  asym: Record<string, number>;
  environment: string;                   // tractable, persistent or uneven (3.6)
  starts: Record<string, number>;        // the uncertain starting values this game drew (3.6a)
  world: string | null;                  // the start world, when the game began in one (content/starts.yaml)
  tBoost: number;                        // added to tractability by breakthroughs
  budget: number;
  capacity: number;
  rel: Record<string, number>;           // each group's relationship (2.6.2)
  helpAt: Record<string, number>;        // stage of each group's last help (cooldown, 2.6.5)
  troubleAt: Record<string, number>;
  recordShift: number;                   // breaches, hollow proposals and the allies' word; fades each recap (2.4.2)
  programmes: Programme[];
  commitments: Record<string, string>;   // active commitment → the option that made it (international, and domestic pledges)
  pending: { commitment: string; option: string; effects: Record<string, { change: number; full: boolean }>; stage: number; gk: number }[]; // signed, awaiting ratification
  ratified: string[]; failedRatification: string[];
  election: 'reelected' | 'newGovernment' | 'lost' | null;   // the latest election's result
  elections: { stage: number; result: 'reelected' | 'newGovernment' | 'lost'; mood: number }[];
  broken: string[];
  flags: string[];
  chosen: Record<string, { letter: string; result: Result }>;
  // Every decision and surprise response in order, with what it cost and how much of that backed it (the debrief story).
  played: { stage: number; decision: string; option: string; result: Result; price: number; extra: number }[];
  occurred: { id: string; stage: number; ready?: boolean }[];
  // Windows for radical action (owner's request, 17 December 2026): each opens after a shock while political will is high,
  // for the stages from opened to until (rules.yaml radical).
  windows: { opened: number; until: number; cause: string }[];
  collectiveWorked: number;
  places: Place[];                       // where the world was: the start (stage 0), then after each stage
  loopStrengths: Record<string, number>; // after tilt, from the latest world update
  rose: Record<string, number>;          // how much A and Q rose in the latest world update
  warning: number;                       // 0 limited … 3 emergency
  criticalRun: number;
  supportLowRun: number;
  removed: boolean;
  removedAt: number | null;
  next: Next;                            // help and trouble that apply to the next stage
  now: Next;                             // … and those applying to this stage
  ledger: LedgerEntry[];
}

export interface Next { budget: number; feasibility: { tag: string; add: number }[]; pauseProgramme: number; programmeDiscount: { tag: string; budget: number }[]; noFog: boolean }
export const emptyNext = (): Next => ({ budget: 0, feasibility: [], pauseProgramme: 0, programmeDiscount: [], noFog: false });

export const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
// Commitments in force, international ones only (domestic pledges do not count for standing or readiness).
export const international = (m: { commitments: Record<string, any> }, st: State) => Object.keys(st.commitments).filter((c) => !m.commitments[c]?.pledge);
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

// Tractability this stage (3.6): the environment's value, raised by breakthroughs, up to the maximum.
export function tractability(m: FuturesModel, st: State): number {
  const list: number[] = m.tractability.environments[st.environment].T;
  const base = list[Math.min(list.length - 1, Math.max(0, st.stage - 1))] ?? list[0];
  return Math.min(m.tractability.max, base + st.tBoost);
}

// The derived values (content/world.yaml derived): C, F, G, V, safeguards, adjustment.
export function derived(m: FuturesModel, v: Record<string, number>): Record<string, number> {
  const out: Record<string, number> = {};
  const term = (t: any) => (typeof t === 'object' ? 6 - v[t.inv] : v[t]);
  for (const [id, d] of Object.entries<any>(m.derived)) {
    const xs: number[] = d.of.map(term);
    const mx = Math.max(...xs), mn = Math.min(...xs), av = mean(xs);
    out[id] = d.formula === 'maxmin' ? d.wMax * mx + d.wMin * mn
      : d.formula === 'maxmean' ? d.wMax * mx + d.wMean * av
      : d.formula === 'meanmin' ? d.wMean * av + d.wMin * mn
      : av;
  }
  return out;
}

// The national share (2.3, 2.4.3), from standing.
export function share(m: FuturesModel, st: State): number {
  const r = m.rules.nationalShare;
  return clamp(r.base + r.perStanding * (standing(m, st) - r.pivot), r.min, r.max);
}

// Standing (2.4.2). The record is the commitments kept (G17: +0.25 each while active, up to +0.5) plus the
// fading shift from breaches, hollow proposals and the allies' help or trouble.
export function standing(m: FuturesModel, st: State): number {
  const r = m.rules.standing;
  const base = r.terms.reduce((s: number, t: any) => s + t.w * (t.inv ? 6 - st.v[t.inv] : st.v[t.var]), 0);
  const kept = Math.min(r.record.keptMax, r.record.kept * international(m, st).length);
  return clamp(base + kept + st.recordShift, 1, 5);
}

export const wordFor = (list: { from: number; word: string }[], x: number) => (list.find((w) => x >= w.from) ?? list[list.length - 1]).word;

// A group's weight now (2.6.2).
export function weight(m: FuturesModel, st: State, id: string, level: Level = null): number {
  const g = m.groups[id], r = m.rules.groups.weight;
  const d = derived(m, st.v);
  let w = r.base;
  for (const t of g.weight ?? []) {
    if (t.recentEvent) { if (st.occurred.some((o) => t.recentEvent.includes(o.id) && st.stage - o.stage <= 2)) w += t.add; continue; }
    const x = t.warning ? st.warning : t.var in st.asym ? st.asym[t.var] : t.var in st.v ? st.v[t.var] : d[t.var];
    w += r.perPoint * (t.direction === 'down' ? t.pivot - x : x - t.pivot);
  }
  w = clamp(w, r.min, r.max);
  return level === 'table' && g.atTable ? w * g.atTable : w;
}

// Support (2.6.2): the weighted mean of the relationships.
export function support(m: FuturesModel, st: State, level: Level = null): number {
  let sw = 0, s = 0;
  for (const id of Object.keys(m.groups)) { const w = weight(m, st, id, level); sw += w; s += w * st.rel[id]; }
  return s / sw;
}

// Readiness for a tipping point (4.8): the UK's standing, world cooperation and governability, and the commitments
// in force, on the 1-5 scale.
export function readiness(m: FuturesModel, st: State): number {
  const r = m.rules.readiness;
  const n = international(m, st).length;
  const c = Math.min(r.commitments.max, r.commitments.base + r.commitments.perCommitment * n);
  return r.terms.reduce((s: number, t: any) => s + t.w * (t.commitments ? c : read(m, st, t.var)), 0);
}

// Public mood for the general election (2.7), on the 1-5 scale: the UK's five measures and how the six groups feel,
// each weighted (rules.yaml election.vote; owner's choice, 17 December 2026). Society's ability to choose (V) is derived.
export function publicMood(m: FuturesModel, st: State): number {
  const v = m.rules.election.vote, d = derived(m, st.v);
  const part = (ws: Record<string, number>, val: (k: string) => number) => {
    const total = Object.values(ws).reduce((a, b) => a + b, 0);
    return Object.entries(ws).reduce((s, [k, w]) => s + w * val(k), 0) / total;
  };
  return v.measuresWeight * part(v.measures, (k) => (k in d ? d[k] : st.v[k])) + v.groupsWeight * part(v.groups, (k) => st.rel[k]);
}

// Reads a value for a test: a variable, a derived value, standing, Support or readiness.
export function read(m: FuturesModel, st: State, id: string, level: Level = null): number {
  if (id === 'standing') return standing(m, st);
  if (id === 'readiness') return readiness(m, st);
  if (id === 'publicMood') return publicMood(m, st);
  if (id === 'Support') return support(m, st, level);
  if (id in st.v) return st.v[id];
  return derived(m, st.v)[id];
}

export const scenarioNow = (st: State) => st.places[st.places.length - 1];
// Whether a window for radical action is open in the current stage.
export const windowOpen = (st: State) => (st.windows ?? []).some((w) => st.stage >= w.opened && st.stage <= w.until);

const inPlace = (st: State, key: string) => { const [d, l] = key.split('-'); const c = st.chosen[d]; return !!c && c.letter === l && c.result !== 'fails'; };

// A test from the files (model/rules.yaml lists the forms). A list means all must hold.
export function holds(m: FuturesModel, st: State, t: Test | Test[] | null | undefined, level: Level = null): boolean {
  if (!t) return true;
  if (Array.isArray(t)) return t.every((x) => holds(m, st, x, level));
  if ('any' in t) return (t.any as Test[]).some((x) => holds(m, st, x, level));
  if ('not' in t) return !holds(m, st, t.not, level);
  if ('var' in t) {
    const x = read(m, st, t.var, level);
    return (t.atLeast === undefined || x >= t.atLeast - 1e-9) && (t.atMost === undefined || x <= t.atMost + 1e-9) && (t.below === undefined || x < t.below - 1e-9);
  }
  if ('asym' in t) return st.asym[t.asym] >= t.atLeast - 1e-9;
  if ('scenario' in t) return t.scenario.includes(scenarioNow(st).scenario);
  if ('routeThrough' in t) return st.places.some((p) => t.routeThrough.includes(p.scenario));
  if ('inPlace' in t) return inPlace(st, t.inPlace);
  if ('chosen' in t) { const [d, l] = t.chosen.split('-'); const c = st.chosen[d]; return !!c && c.letter === l && (!t.result || c.result === t.result); }
  if ('commitment' in t) return t.commitment in st.commitments;
  if ('window' in t) return windowOpen(st) === !!t.window;
  if ('programme' in t) return st.programmes.some((p) => p.id === t.programme && p.status === 'operational' && !p.paused && !p.eroded);
  if ('occurred' in t) return st.occurred.some((o) => o.id === t.occurred);
  if ('flag' in t) return st.flags.includes(t.flag);
  if ('mode' in t) return false; // the stress-test mode does not exist in the first version
  if ('wasLow' in t) return st.places.some((p) => p.stage >= t.fromStage && (p as any)[t.wasLow] <= m.bands.low + 1e-9);
  if ('rose' in t) return (st.rose[t.rose] ?? 0) >= t.atLeast - 1e-9;
  if ('warning' in t) return st.warning >= WARNINGS.indexOf(t.warning);
  if ('emergency' in t) return st.criticalRun >= m.rules.warnings.emergencyAfter;
  if ('collectiveWorked' in t) return st.collectiveWorked >= t.collectiveWorked;
  if ('betterThanWorld' in t) {
    const ref = m.scenarios[scenarioNow(st).scenario].reference;
    return t.betterThanWorld.every((v: string) => st.v[v] >= ref[v] + (t.by ?? 0) - 1e-9);
  }
  throw new Error(`Unknown test ${JSON.stringify(t)}`);
}

// Where the world is (3.7, G3): each driver low, high or between; the nearest scenario that agrees with the
// drivers that are not between, by distance on (C, F, G) to the anchors; and the second nearest when any is between.
export function locate(m: FuturesModel, v: Record<string, number>): { scenario: string; between: string | null; C: number; F: number; G: number } {
  const d = derived(m, v);
  return locateDrivers(m, { C: d.C, F: d.F, G: d.G });
}
// The same, from the drivers' values alone (also used to project where the world is heading).
export function locateDrivers(m: FuturesModel, d: { C: number; F: number; G: number }): { scenario: string; between: string | null; C: number; F: number; G: number } {
  const state = (x: number) => (x <= m.bands.low + 1e-9 ? 'low' : x >= m.bands.high - 1e-9 ? 'high' : 'mid');
  const drivers = ['C', 'F', 'G'] as const;
  const states = drivers.map((k) => state(d[k]));
  const cands = Object.entries<any>(m.scenarios)
    .filter(([, s]) => drivers.every((k, i) => states[i] === 'mid' || s.states[k] === states[i]))
    .map(([id, s]) => ({ id, dist: Math.hypot(...drivers.map((k) => d[k] - m.anchors[s.states[k] as 'low' | 'high'])) }))
    .sort((a, b) => a.dist - b.dist || a.id.localeCompare(b.id));
  const mid = states.includes('mid');
  return { scenario: cands[0].id, between: mid && cands[1] ? cands[1].id : null, C: d.C, F: d.F, G: d.G };
}

// The warning level (3.10).
export function warningLevel(m: FuturesModel, st: State, scenario: string): number {
  const w = m.rules.warnings, v = st.v, gap = v.Q - derived(m, v).safeguards;
  let lvl = 0;
  if ((v.Q >= w.critical.Q && gap >= w.critical.gap) || (scenario === w.critical.orScenario && v.S < w.critical.orSafetyBelow)) lvl = 2;
  else if (v.Q >= w.serious.Q && gap >= w.serious.gap) lvl = 1;
  if (w.riseIn.includes(scenario)) lvl = Math.min(2, lvl + 1);
  return lvl;
}

// Lock-in thresholds now (3.9), raised by renewal.
export function lockInAt(m: FuturesModel, st: State, kind: 'political' | 'operational') {
  const l = m.rules.lockIn, raise = holds(m, st, l.renewal.when) ? l.renewal.raise : 0;
  return { strained: l[kind].strained.at + raise, closed: l[kind].closed.at + raise, measure: st.v[l[kind].measure] };
}

// Loop activation (3.4) from its conditions.
export function score(m: FuturesModel, st: State, c: any): number {
  const d = derived(m, st.v);
  const val = (id: string) => (id in st.v ? st.v[id] : d[id]);
  const c01 = (x: number) => clamp(x, 0, 1);
  if ('any' in c) return Math.max(...c.any.map((x: any) => score(m, st, x)));
  if ('all' in c) return activation(m, st, c.all);
  if ('high' in c) return c01((val(c.high) - 2.5) / 2);
  if ('low' in c) return c01((3.5 - val(c.low)) / 2);
  if ('above' in c) return c01((val(c.above) - c.from) / 2);
  if ('warning' in c) return st.warning >= WARNINGS.indexOf(c.warning) ? 1 : 0;
  if ('qRoseBelow' in c) return st.stage > 1 && (st.rose.Q ?? Infinity) < c.qRoseBelow ? 1 : 0;
  throw new Error(`Unknown loop condition ${JSON.stringify(c)}`);
}
export function activation(m: FuturesModel, st: State, list: any[]): number {
  const s = list.map((c) => score(m, st, c));
  return s.length ? 0.5 * Math.min(...s) + 0.5 * mean(s) : 0;
}
// A loop's strength after tilt (3.4).
export function loopStrength(m: FuturesModel, st: State, id: string): number {
  const l = m.loops[id], a = st.asym[l.tilt] - 3, k = m.rules.loops.tilt;
  const tilt = l.family === 'growth' || l.family === 'entrenchment' ? 1 + k * a : 1 - k * a;
  return activation(m, st, l.when) * tilt;
}
export function strengthWord(m: FuturesModel, s: number): string {
  const b = m.rules.loops.strength;
  return s < b.none ? 'none' : s < b.weak ? 'weak' : s < b.moderate ? 'moderate' : 'strong';
}

// What an option would cost now: lock-in's extra Budget, a matching commitment's Capacity saving, discounts.
export function costNow(m: FuturesModel, st: State, o: Option): { budget: number; capacity: number } {
  let { budget, capacity } = o.cost;
  if (o.lockIn === 'operational') { const l = lockInAt(m, st, 'operational'); if (l.measure >= l.strained - 1e-9) budget += m.rules.lockIn.operational.strained.budget; }
  if (matching(m, st, o).length) capacity = Math.max(0, capacity + m.rules.commitments.match.capacity);
  for (const dsc of st.now.programmeDiscount) if (o.programme?.tags.includes(dsc.tag)) budget = Math.max(0, budget - dsc.budget);
  // One pool of Resources (owner's decision, 16 December 2026): the price is the Budget and Capacity costs together.
  if (m.rules.resources.merged) return { budget: budget + capacity, capacity: 0 };
  return { budget, capacity };
}
export const matching = (m: FuturesModel, st: State, o: Option) => Object.keys(st.commitments).filter((c) => m.commitments[c].matches.includes(o.key));
export const breaching = (m: FuturesModel, st: State, o: Option) => Object.keys(st.commitments).filter((c) => m.commitments[c].breaches.includes(o.key));

// The consequence rules' targets and harm (3.4), from one set of values.
export function consequenceTargets(m: FuturesModel, v: Record<string, number>) {
  const c = m.rules.consequences, d = derived(m, v);
  return {
    S: clamp(3 + (d.safeguards - v.Q), 1, 5),
    W: 3 + (v.A - 3) * (d.adjustment - 2.5) / 2 - c.welfare.harmCoef * (v.H - 1) - c.welfare.financeCoef * Math.max(0, c.welfare.financeFloor - v.E),
    R: (v.Alt + (6 - v.D) + v.X) / 3,
    harm: c.harm.coef * Math.max(0, v.Q - d.safeguards) * v.A / 5,
    // Public finances recover towards a level set by the economy: higher when AI is widely used, as productivity and
    // tax receipts grow (owner's choice, 17 December 2026). Without the rule (no consequences.finances), they never recover.
    E: c.finances ? clamp(c.finances.base + c.finances.adoptionCoef * (v.A - 3), 1, 5) : v.E,
  };
}

// Each tipping point that could open now, with its weight (4.8): prerequisites hold, not yet happened, not left out.
export function tippingWeights(m: FuturesModel, st: State): [string, number][] {
  const S = m.rules.surprises, pool: [string, number][] = [];
  if (st.occurred.filter((o) => m.decisions[o.id]?.tipping).length >= m.rules.tipping.max) return pool;
  for (const d of Object.values(m.decisions)) {
    if (!d.tipping || S.exclude?.includes(d.id) || st.occurred.some((o) => o.id === d.id)) continue;
    const L = d.likelihood ?? {};
    if (!holds(m, st, L.requires ?? [])) continue;
    const strong = (L.strong ?? []).filter((t: any) => holds(m, st, t)).length;
    pool.push([d.id, strong === 0 ? S.weights.none : strong === 1 ? S.weights.one : S.weights.several]);
  }
  return pool;
}

// Each drawn surprise's weight now (4.8, G2); the forced ones and the tipping points are not drawn here.
export function surpriseWeights(m: FuturesModel, st: State): [string, number][] {
  const S = m.rules.surprises, pool: [string, number][] = [];
  for (const d of Object.values(m.decisions)) {
    if (d.type !== 'surprise' || d.forced || d.tipping || !d.likelihood || S.exclude?.includes(d.id)) continue;
    const L = d.likelihood;
    if (!holds(m, st, L.requires ?? [])) continue;
    const strong = (L.strong ?? []).filter((t: any) => holds(m, st, t)).length;
    let w = strong === 0 ? S.weights.none : strong === 1 ? S.weights.one : S.weights.several;
    if ((L.protection ?? []).length && holds(m, st, L.protection)) w *= S.protection;
    if (st.occurred.some((o) => o.id === d.id && st.stage - o.stage <= S.recent.stages)) w *= S.recent.factor;
    w *= L.environment?.[st.environment] ?? 1;
    if (w > 0) pool.push([d.id, w]);
  }
  return pool;
}
