// AI Futures: the stage cycle (build plan step 2; specification 3.3 and default G7). A game is a seed plus the
// list of choices, so it can be replayed exactly. Choices are an option or response letter ("A"), or at a
// programme review "keep" or "end:id,id". Text the player sees comes from the files; this file only works things out.
import { mulberry32, type Rng } from '../engine/rng.ts';
import type { Decision, Effects, FuturesModel, Option } from './model.ts';
import {
  breaching, clamp, consequenceTargets, international, costNow, derived, emptyNext, holds, locate, lockInAt, loopStrength, matching, read, scenarioNow,
  publicMood, readiness, score, share, standing, support, surpriseWeights, tippingWeights, tractability, warningLevel, weight, wordFor, type Level, type Place, type Result, type State,
} from './state.ts';

export interface OptionView {
  letter: string; key: string; label: string;
  available: boolean; closed: string | null;     // why it is closed (lock-in, contradiction or cost), or null
  chance: [number, number, number] | null;        // works, half, fails in percent; null when certain
  boostMax: number;                               // how many steps of backing it can take (each raises the odds), 0 if none
  word: string | null;                            // the chance word (G1)
  modifiers: { why: string; add: number }[];      // what moved the chance, for the learning mode and tests
  cost: { budget: number; capacity: number };
  backed: 'backed' | 'unbacked' | null;           // collective options at the table (2.4.3)
  matches: string[]; breaches: string[];          // commitments it would match or break (2.4.4)
  pleases: string[]; angers: Record<string, number>;
}
export type Step =
  | { t: 'decision'; stage: number; id: string; level: 'home' | 'table'; options: OptionView[] }
  | { t: 'surprise'; stage: number; id: string; options: OptionView[] }
  | { t: 'review'; stage: number; programmes: { id: string; name: string; status: string }[] }
  | { t: 'end' };
// loops: how the choice itself changed each loop's strength (after, minus before), for showing its effect at once.
export interface ChoiceResult { step: Step; choice: string; result: Result | null; roll: number | null; loops: Record<string, number> }

type Phase = 'home' | 'table' | 'surprise' | 'review' | 'end';

// environment: fix the scientific environment. starts: fix uncertain starting values (the rest are drawn);
// central: start every uncertain value at its central value (the worked examples in the tests use this).
// world: begin in a start world from content/starts.yaml (its id, or 'random'): the UK as it is today and the world's
// assumption, with every other unknown at its central value.
export interface GameOptions { environment?: string; starts?: Record<string, number>; central?: boolean; world?: string }

export function makeGame(m: FuturesModel, seed: number, opts: GameOptions = {}) {
  const rng: Rng = mulberry32(seed);
  const envs = Object.keys(m.tractability.environments);
  const v: Record<string, number> = Object.fromEntries(Object.values(m.variables).map((x) => [x.id, x.start]));
  // Uncertain starting values (3.6a): drawn from their own random numbers, so the dice are the same either way.
  const startRng = mulberry32((seed ^ 0x5eed5eed) >>> 0);
  const starts: Record<string, number> = {};
  for (const [k, [lo, hi]] of Object.entries(m.uncertain).sort(([a], [b]) => a.localeCompare(b))) {
    const u = startRng();
    starts[k] = opts.starts?.[k] ?? (opts.central || opts.world ? m.variables[k].start : lo + u * (hi - lo));
    v[k] = starts[k];
  }
  // A start world (3.6a): the UK as it is today, then the world's own assumption.
  const worldIds = Object.keys(m.starts.worlds ?? {});
  const world = opts.world === 'random' ? worldIds[Math.floor(startRng() * worldIds.length)] : opts.world ?? null;
  const asymStarts: Record<string, number> = {};
  if (world) {
    if (!m.starts.worlds[world]) throw new Error(`No start world "${world}". Worlds: ${worldIds.join(', ')}.`);
    for (const [k, x] of Object.entries<number>({ ...(m.starts.uk ?? {}), ...m.starts.worlds[world].values })) {
      if (k in m.asymmetries) asymStarts[k] = x; else { v[k] = x; starts[k] = x; }
    }
  }
  const st: State = {
    stage: 1, v, asym: Object.fromEntries(Object.entries(m.asymmetries).map(([k, a]) => [k, asymStarts[k] ?? a.start])),
    environment: opts.environment ?? envs[Math.floor(rng() * envs.length)], starts, world, tBoost: 0,
    budget: m.rules.resources.merged?.start ?? m.rules.resources.budget.start, capacity: m.rules.resources.merged ? 0 : m.rules.resources.capacity.start,
    rel: Object.fromEntries(Object.keys(m.groups).map((g) => [g, m.rules.groups.start])), helpAt: {}, troubleAt: {},
    recordShift: 0, programmes: [], commitments: {}, pending: [], ratified: [], failedRatification: [], election: null, elections: [], broken: [], flags: [], chosen: {}, played: [], occurred: [], windows: [], collectiveWorked: 0,
    places: [], loopStrengths: {}, rose: {}, warning: 0, criticalRun: 0, supportLowRun: 0, removed: false, removedAt: null,
    next: emptyNext(), now: emptyNext(), ledger: [],
  };
  const loc = locate(m, st.v);
  st.warning = warningLevel(m, st, loc.scenario);
  st.places.push({ stage: 0, ...loc, warning: st.warning });

  let phase: Phase = 'home';
  let surprise: string | null = null;
  let electionNext = false;   // a tipping point opened in an election stage: the vote follows its response
  const choices: string[] = [];
  const stageDef = () => m.rules.stages[st.stage - 1];

  // Changes a variable, kept on the scale (harm never falls), and records it in the ledger.
  const set = (k: string, x: number, cause: string, source: string) => {
    const before = st.v[k];
    let after = clamp(x, 1, 5);
    if (m.variables[k].neverFalls) after = Math.max(before, after);
    if (Math.abs(after - before) < 1e-12) return;
    st.v[k] = after;
    st.ledger.push({ stage: st.stage, cause, source, v: k, before, after });
  };
  const bump = (k: string, d: number, cause: string, source: string) => set(k, st.v[k] + d, cause, source);
  // Applies effects: global variables take the national share unless the effect reaches them in full (G13).
  const apply = (e: Effects, cause: string, source: string, scale: Record<string, number> = {}) => {
    const sh = share(m, st);
    for (const [k, c] of Object.entries(e)) {
      const s = m.variables[k].scope === 'global' && !c.full ? sh : 1;
      bump(k, c.change * s * (scale[k] ?? 1), cause, source);
    }
  };
  const relBump = (g: string, d: number) => { st.rel[g] = clamp(st.rel[g] + d, 1, 5); };
  const asymBump = (a: string, d: number) => { st.asym[a] = clamp(st.asym[a] + d, 1, 5); };

  // Feasibility (4.4): the level, then every modifier, moved point by point within the floors.
  // extra: steps of backing, each costing rules.resources.boost.price Resources (1 if unset) and worth boost.add points.
  function chance(o: Option, level: Level, extra = 0): { chance: [number, number, number] | null; mods: { why: string; add: number }[] } {
    if (!o.feasibility) return { chance: null, mods: [] };
    const r = m.rules, mods: { why: string; add: number }[] = [];
    const add = (why: string, n: number) => mods.push({ why, add: n });
    if (extra > 0) add('backing', extra * r.resources.boost.add);
    for (const x of o.modifiers) if (holds(m, st, x.when, level)) add(`option:${x.when[0]?.var ?? ''}`, x.add);
    if (o.tags.includes('technical') && holds(m, st, r.modifiers.technical.when, level)) add('expertise', r.modifiers.technical.add);
    if (o.tags.includes('approval') && holds(m, st, r.modifiers.approval.when, level)) add('support', r.modifiers.approval.add);
    for (const g of Object.keys(o.angers))
      if (st.rel[g] < r.groups.trouble.below && weight(m, st, g, level) >= r.modifiers.hostileAngered.weightAtLeast) add(`hostile:${g}`, r.modifiers.hostileAngered.add);
    if (o.collective) {
      for (const x of r.modifiers.collective) if (holds(m, st, x.when, level)) add(x.why ?? 'cooperation', x.add);
      for (const x of r.modifiers.table.standing) if (holds(m, st, x.when, level)) add('standing', x.add);
      if (o.backing) add(holds(m, st, o.backing, level) ? 'backed' : 'unbacked', holds(m, st, o.backing, level) ? r.modifiers.table.backed : r.modifiers.table.unbacked);
    }
    if (level === 'home' && (o.tags.includes('safeguards') || o.tags.includes('confrontsPower')))
      for (const x of r.modifiers.home.worldGovernance) if (holds(m, st, x.when, level)) add('world', x.add);
    if (matching(m, st, o).length) add('commitment', r.commitments.match.feasibility);
    if (o.lockIn === 'political') { const l = lockInAt(m, st, 'political'); if (l.measure >= l.strained - 1e-9) add('lockIn', r.lockIn.political.strained.feasibility); }
    for (const x of st.now.feasibility) if (o.tags.includes(x.tag)) add(`group:${x.tag}`, x.add);
    let [w, h, f] = r.feasibility.levels[o.feasibility] as number[];
    let net = mods.reduce((s, x) => s + x.add, 0);
    for (; net > 0; net--) { if (f > r.feasibility.minFails) { f--; w++; } else if (h > 0) { h--; w++; } }
    for (; net < 0; net++) { if (w > r.feasibility.minWorks) { w--; f++; } }
    return { chance: [w, h, f], mods };
  }

  function closedWhy(o: Option): string | null {
    const ui = m.ui ?? {};
    if (o.closedWhen && holds(m, st, o.closedWhen.when)) return o.closedWhen.reason;
    if (o.lockIn) {
      const l = lockInAt(m, st, o.lockIn);
      const exempt = o.lockIn === 'political' && holds(m, st, m.rules.lockIn.political.closed.unless);
      if (l.measure >= l.closed - 1e-9 && !exempt) return ui.closed?.[o.lockIn] ?? `Closed (${o.lockIn} lock-in).`;
    }
    return null;
  }

  function view(d: Decision, o: Option, level: Level, extra = 0): OptionView {
    const step = m.rules.resources.boost?.price ?? 1;
    const c = chance(o, level, extra), base = costNow(m, st, o), cost = { budget: base.budget + extra * step, capacity: base.capacity };
    const closed = closedWhy(o);
    const afford = cost.budget <= st.budget && cost.capacity <= st.capacity;
    return {
      letter: o.letter, key: o.key, label: o.label,
      available: !closed && afford, closed: closed ?? (afford ? null : (m.ui?.closed?.cost ?? 'Not enough Budget or Capacity.')),
      chance: c.chance, word: c.chance ? wordFor(m.rules.feasibility.words, c.chance[0]) : null, modifiers: c.mods, cost,
      boostMax: c.chance && m.rules.resources.boost ? Math.max(0, Math.min(m.rules.resources.boost.max, Math.floor((st.budget - cost.budget) / step))) : 0,
      backed: o.collective && o.backing && d.type === 'decision' ? (holds(m, st, o.backing, level) ? 'backed' : 'unbacked') : null,
      matches: matching(m, st, o), breaches: breaching(m, st, o), pleases: o.pleases, angers: o.angers,
    };
  }
  // If nothing is open and affordable, the options not closed by a rule become open at what the player can pay.
  function views(d: Decision, level: Level): OptionView[] {
    // Options shown only under a condition (onlyWhen: the radical options while a window is open) are left out otherwise.
    const list = d.options.filter((o) => !o.onlyWhen || holds(m, st, o.onlyWhen, level)).map((o) => view(d, o, level));
    if (!list.some((x) => x.available)) for (const x of list) if (!closedWhy(d.options.find((o) => o.letter === x.letter)!)) { x.available = true; x.closed = null; }
    return list;
  }

  function current(): Step {
    if (phase === 'end') return { t: 'end' };
    if (phase === 'review') return { t: 'review', stage: st.stage, programmes: st.programmes.map((p) => ({ id: p.id, name: p.name, status: p.status })) };
    if (phase === 'surprise') return { t: 'surprise', stage: st.stage, id: surprise!, options: views(m.decisions[surprise!], null) };
    const id = stageDef()[phase];
    return { t: 'decision', stage: st.stage, id, level: phase, options: views(m.decisions[id], phase) };
  }

  // Resolves an option or response (G7 (2) and (3); G15 for when its extras apply).
  function resolve(d: Decision, o: Option, v: OptionView, level: Level, extra = 0): { result: Result; roll: number | null } {
    const src = o.key;
    st.budget = Math.max(0, st.budget - v.cost.budget);
    st.capacity = Math.max(0, st.capacity - v.cost.capacity);
    for (const [g, s] of Object.entries(o.angers)) relBump(g, -s);
    for (const c of breaching(m, st, o)) {
      if (m.commitments[c].pledge) {
        // A U-turn on the national pledge (2.4.4): a smaller cost abroad, and its supporters at home are let down.
        st.recordShift += m.rules.commitments.pledgeBreach.standingRecord;
        for (const g of m.options[st.commitments[c]]?.pleases ?? []) relBump(g, -m.rules.commitments.pledgeBreach.letDown);
      } else {
        st.recordShift += m.rules.commitments.breach.standingRecord;
        bump('GK', m.rules.commitments.breach.GK, 'breach', `${src}:${c}`);
      }
      delete st.commitments[c];
      st.broken.push(c);
    }
    let result: Result = 'works', roll: number | null = null;
    if (v.chance) {
      roll = rng();
      const [w, h] = v.chance;
      result = roll * 100 < w ? 'works' : roll * 100 < w + h ? 'half' : 'fails';
    }
    const worksIfFails = o.worksIf && !holds(m, st, o.worksIf, level);
    const outcome = result === 'works' ? o.works : result === 'half' ? o.half : o.fails;
    const D = m.rules.diplomacy;
    const signing = D?.on && result !== 'fails' && !worksIfFails && o.collective && o.commitment && !m.commitments[o.commitment]?.pledge && d.type === 'decision';
    if (signing) {
      // Slower diplomacy (2.4.4): part of a new agreement's effect lands at signing, the rest at ratification.
      const part = (k: number) => Object.fromEntries(Object.entries(outcome).map(([v, c]) => [v, { ...c, change: c.change * k }]));
      apply(part(D.firstShare), d.type, src);
      st.pending.push({ commitment: o.commitment!, option: src, effects: part(1 - D.firstShare), stage: st.stage, gk: st.v.GK });
    } else if (!worksIfFails) apply(outcome, d.type, src);
    if (result !== 'fails' && !worksIfFails) {
      for (const g of o.pleases) relBump(g, m.rules.groups.pleasedGain);
      const k = result === 'half' ? m.rules.scales.halfWorks : 1;
      for (const [a, x] of Object.entries(o.asymmetries)) asymBump(a, x * k);
      if (o.programme && !st.programmes.some((p) => p.id === o.programme!.id))
        st.programmes.push({ ...o.programme, option: src, status: holds(m, st, m.rules.programmes.underDevelopmentWhen) ? 'developing' : 'operational', paused: false, eroded: false });
      if (o.commitment && (o.collective || m.commitments[o.commitment]?.pledge)) st.commitments[o.commitment] = src;
      if (o.collective && result === 'works') st.collectiveWorked++;
    }
    if (result === 'fails') {
      for (const g of o.pleases) relBump(g, -m.rules.groups.letDown * o.letDownScale);
      if (v.backed === 'unbacked') st.recordShift += m.rules.modifiers.table.unbackedFailStanding;
    }
    if (o.lapse) {
      // A new government lets the UK's commitments lapse (2.7): once a cost to standing, and cooperation falls for each.
      const ints = international(m, st);
      if (ints.length) st.recordShift += m.rules.election.lapse.standingRecord;
      for (const c of ints) { bump('GK', m.rules.election.lapse.GK, 'breach', `${src}:${c}`); st.broken.push(c); }
      for (const c of Object.keys(st.commitments)) delete st.commitments[c];
      st.pending = [];
    }
    for (const fl of o.flags[result]) if (!st.flags.includes(fl)) st.flags.push(fl);
    if (o.next.budget) st.next.budget += o.next.budget;
    if (d.type === 'decision') st.chosen[d.id] = { letter: o.letter, result };
    st.played.push({ stage: st.stage, decision: d.id, option: o.key, result, price: v.cost.budget + v.cost.capacity, extra });
    return { result, roll };
  }

  // Draws this stage's surprise (4.8, G2), or forces the emergency (G10).
  function drawSurprise(): string | null {
    const S = m.rules.surprises;
    for (const [id, when] of Object.entries<any>(S.forced ?? {})) if (holds(m, st, when) && !st.occurred.some((o) => o.id === id && st.stage - o.stage < 2)) return id;
    if (rng() >= S.drawChance) return null;
    const pool = surpriseWeights(m, st);
    const total = pool.reduce((s, [, w]) => s + w, 0);
    if (!total) return null;
    let u = rng() * total;
    for (const [id, w] of pool) { if ((u -= w) < 0) return id; }
    return pool[pool.length - 1][0];
  }
  // A tipping point may open instead of the ordinary surprise (4.8): only when one could, then by chance.
  function drawTipping(): string | null {
    const pool = tippingWeights(m, st);
    if (!pool.length || rng() >= m.rules.tipping.chance) return null;
    const total = pool.reduce((s, [, w]) => s + w, 0);
    let u = rng() * total;
    for (const [id, w] of pool) { if ((u -= w) < 0) return id; }
    return pool[pool.length - 1][0];
  }
  // Ratification (2.4.4): pending agreements land in full if still in force and cooperation has held; else they fail.
  function ratify(all: boolean) {
    const D = m.rules.diplomacy;
    const due = st.pending.filter((p) => all || p.stage < st.stage);
    st.pending = st.pending.filter((p) => !due.includes(p));
    for (const p of due) {
      if (p.commitment in st.commitments && (all || st.v.GK >= p.gk - D.ratifyTolerance - 1e-9)) {
        apply(p.effects, 'ratification', p.option);
        st.ratified.push(p.commitment);
      } else {
        if (p.commitment in st.commitments) delete st.commitments[p.commitment];
        st.failedRatification.push(p.commitment);
      }
    }
  }
  function startSurprise(id: string) {
    const d = m.decisions[id], L = d.likelihood ?? {};
    if (d.tipping) {
      const ready = readiness(m, st) >= m.rules.readiness.readyAt - 1e-9;
      apply(ready ? d.ready : d.unready, 'tipping', id);
      st.occurred.push({ id, stage: st.stage, ready });
      // A crisis met by a ready world speeds agreement: every pending ratification completes now.
      if (ready && st.pending.length) ratify(true);
      return;
    }
    if (d.election) {
      const E = m.rules.election;
      if (id === E.reelected.id) for (const g of Object.keys(st.rel)) relBump(g, E.reelected.relationships);
      if (id === E.newGovernment.id) {
        for (const g of Object.keys(st.rel)) st.rel[g] = E.newGovernment.relationships;
        for (let i = 0; i < E.newGovernment.endsProgramme && st.programmes.length; i++) st.programmes.pop();
      }
      apply(d.changes, 'election', id);
      st.occurred.push({ id, stage: st.stage });
      return;
    }
    const scale: Record<string, number> = {};
    if ((L.protection ?? []).length && holds(m, st, L.protection)) Object.assign(scale, L.protectionScales ?? {});
    for (const s of L.scalesWhen ?? []) if (holds(m, st, s.when)) for (const [k, x] of Object.entries<number>(s.scale)) scale[k] = (scale[k] ?? 1) * x;
    apply(d.changes, 'surprise', id, scale);
    if (d.tractability) st.tBoost += d.tractability;
    st.occurred.push({ id, stage: st.stage });
    if (d.forced) st.criticalRun = 0;
  }

  // The world update (G7 (5)): world pull, programmes, loops, consequences, drivers, warning, scenario.
  function worldUpdate() {
    const before = { A: st.v.A, Q: st.v.Q };
    const place = scenarioNow(st), r = m.rules;
    const refs = [place.scenario, place.between].filter(Boolean).map((s) => m.scenarios[s!].reference);
    const rate = holds(m, st, r.worldPull.roomToDiffer.when) ? r.worldPull.roomToDiffer.rate : r.worldPull.rate;
    for (const k of r.worldPull.vars) { const target = refs.reduce((s, x) => s + x[k], 0) / refs.length; bump(k, rate * (target - st.v[k]), 'pull', place.scenario); }
    for (const p of st.programmes) if (p.status === 'operational' && !p.paused && !p.eroded) for (const [k, x] of Object.entries(p.ongoing)) bump(k, x, 'programme', p.id);
    // Loops: every strength from the same state, then every move.
    const T = tractability(m, st);
    const strengths = Object.fromEntries(Object.keys(m.loops).map((id) => [id, loopStrength(m, st, id)]));
    const moves: [string, number, string][] = [];
    for (const [id, l] of Object.entries<any>(m.loops)) for (const [k, mv] of Object.entries<any>(l.moves)) {
      const coef = typeof mv === 'number' ? mv : mv.coef;
      const times = typeof mv === 'number' ? 1 : mv.times === 'T' ? T : mv.times === '1.2-T' ? 1.2 - T : score(m, st, mv.times);
      moves.push([k, coef * times * strengths[id], id]);
    }
    for (const [k, x, id] of moves) bump(k, x, 'loop', id);
    st.loopStrengths = strengths;
    // Consequence rules (3.4), each from the same state.
    const c = r.consequences, v = { ...st.v }, tg = consequenceTargets(m, v);
    set('S', v.S + c.safety.rate * (tg.S - v.S), 'consequence', 'safety');
    set('H', v.H + tg.harm, 'consequence', 'harm');
    set('W', v.W + c.welfare.rate * (tg.W - v.W), 'consequence', 'welfare');
    set('R', v.R + c.resilience.rate * (tg.R - v.R), 'consequence', 'resilience');
    if (c.finances) set('E', v.E + c.finances.rate * (tg.E - v.E), 'consequence', 'finances');
    st.rose = { A: st.v.A - before.A, Q: st.v.Q - before.Q };
    const loc = locate(m, st.v);
    const lvl = warningLevel(m, st, loc.scenario);
    st.criticalRun = lvl >= 2 ? st.criticalRun + 1 : 0;
    st.warning = st.criticalRun >= r.warnings.emergencyAfter ? 3 : lvl;
    st.places.push({ stage: st.stage, ...loc, warning: st.warning } as Place);
  }

  // The recap (G7 (6)): help and trouble, the removal check, the record fades.
  function recap() {
    const R = m.rules.groups;
    for (const [id, g] of Object.entries<any>(m.groups)) {
      const cool = (at: number | undefined) => at === undefined || st.stage - at >= R.help.cooldown;
      const part = st.rel[id] >= R.help.atLeast && cool(st.helpAt[id]) ? 'help' : st.rel[id] < R.trouble.below && cool(st.troubleAt[id]) ? 'trouble' : null;
      if (!part) continue;
      (part === 'help' ? st.helpAt : st.troubleAt)[id] = st.stage;
      const e = g[part];
      for (const [k, x] of Object.entries<any>(e.effects ?? {})) {
        if (k === 'standing') st.recordShift += x;
        else apply({ [k]: { change: typeof x === 'number' ? x : sizeOf(x), full: false } }, part, id);
      }
      const n = e.next ?? {};
      if (n.budget) st.next.budget += n.budget;
      if (n.feasibility) st.next.feasibility.push(n.feasibility);
      if (n.pauseProgramme) st.next.pauseProgramme += n.pauseProgramme;
      if (n.programmeDiscount) st.next.programmeDiscount.push(n.programmeDiscount);
      if (n.noFog) st.next.noFog = true;
    }
    const s = support(m, st), rm = R.removal;
    st.supportLowRun = s < rm.warnBelow ? st.supportLowRun + 1 : 0;
    const heavyHostile = Object.keys(m.groups).filter((g) => st.rel[g] < R.trouble.below && weight(m, st, g) >= rm.hostileHeavyweights.weightAtLeast).length;
    if (!st.removed && (st.supportLowRun >= rm.removeAfterWarnings || heavyHostile >= rm.hostileHeavyweights.count)) { st.removed = true; st.removedAt = st.stage; }
    const fade = m.rules.standing.record.fadePerStage;
    st.recordShift = Math.abs(st.recordShift) <= fade ? 0 : st.recordShift - Math.sign(st.recordShift) * fade;
  }
  const sizeOf = (w: string) => { const mm = /^(up|down) (.+)$/.exec(w)!; return (mm[1] === 'up' ? 1 : -1) * m.rules.scales.sizes[mm[2]]; };

  // The start of a new stage (G7 (1)): refill, upkeep, programmes come into operation, relationships drift.
  function startStage() {
    st.stage++;
    if (m.rules.diplomacy?.on) ratify(false);
    const res = m.rules.resources;
    if (res.merged) {
      // One pool (owner's decision): topped up by the public finances and the UK's ability to steer; unspent carries over, to a cap.
      const g = res.merged.gain;
      st.budget = clamp(st.budget + Math.round(g.base + g.perE * (st.v.E - 3) + g.perGN * (st.v.GN - 3)) + st.next.budget, 0, res.merged.cap);
      st.capacity = 0;
    } else {
      st.budget = Math.max(0, st.budget + Math.round(res.budget.refill * st.v[res.budget.scaleBy] / res.budget.pivot) + st.next.budget);
      st.capacity = Math.max(res.capacity.min, Math.round(res.capacity.base + res.capacity.plusPerGN * (st.v.GN - res.capacity.pivot)));
    }
    st.now = st.next; st.next = emptyNext();
    let pause = st.now.pauseProgramme;
    for (const p of st.programmes) {
      p.paused = false;
      if (p.status === 'developing') p.status = 'operational';
      if (st.budget >= m.rules.programmes.upkeep) { st.budget -= m.rules.programmes.upkeep; p.eroded = false; }
      else { p.eroded = true; for (const k of Object.keys(p.ongoing)) bump(k, -m.rules.programmes.erodePerStage, 'erosion', p.id); }
      if (pause > 0 && p.status === 'operational') { p.paused = true; pause--; }
    }
    const dr = m.rules.groups.drift;
    const bonus = holds(m, st, dr.legitimacyBonus.when);
    for (const g of Object.keys(m.groups)) {
      const x = st.rel[g];
      st.rel[g] = Math.abs(dr.toward - x) <= dr.perStage ? dr.toward : x + Math.sign(dr.toward - x) * dr.perStage;
      if (bonus && dr.legitimacyBonus.groups.includes(g)) relBump(g, dr.legitimacyBonus.add);
    }
  }

  // After the table decision: the surprise (if any), then the world update and the recap.
  // The general election (2.7): at the end of its stage, in place of the ordinary surprise, decided by public mood.
  // A tipping point may still open first (batch test, 16 December 2026): the crisis comes, then the vote.
  const electionDue = () => { const E = m.rules.election; return !!E?.on && E.stages.includes(st.stage) && !st.elections.some((e) => e.stage === st.stage) && !st.removed; };
  function drawElection(): string | null {
    const E = m.rules.election;
    if (!electionDue()) return null;
    const s = publicMood(m, st);
    const at = E.byStage?.[st.stage] ?? E;   // each election has its own bars: the first is harder to lose
    const result = s < at.loseAt ? 'lost' : s >= at.reelectAt ? 'reelected' : 'newGovernment';
    st.elections.push({ stage: st.stage, result, mood: s });
    st.election = result;
    if (result === 'lost') { st.removed = true; st.removedAt = st.stage; return null; }
    return result === 'reelected' ? E.reelected.id : E.newGovernment.id;
  }
  function holdElection() {
    const elect = drawElection();
    if (elect) { surprise = elect; startSurprise(elect); phase = 'surprise'; return; }
    endOfStage();
  }
  function afterTable() {
    if (electionDue()) {
      const tip = drawTipping();
      if (tip) { electionNext = true; surprise = tip; startSurprise(tip); phase = 'surprise'; return; }
      holdElection(); return;
    }
    surprise = drawTipping() ?? drawSurprise();
    if (surprise) { startSurprise(surprise); phase = 'surprise'; return; }
    endOfStage();
  }
  function endOfStage() {
    worldUpdate();
    recap();
    openWindow();
    if (st.stage >= m.rules.stages.length) { st.stage++; phase = 'end'; return; }
    if (st.programmes.length && !st.removed && !m.rules.programmes.inBriefing) { phase = 'review'; return; }
    startStage();
    phase = 'home';
  }

  // A window for radical action (owner's request, 17 December 2026): after a shock in this stage or the last, or with
  // harm built up, while the world's political will is high, radical options open for the next stages.
  function openWindow() {
    const R = m.rules.radical;
    if (!R?.on || st.removed) return;
    const s = st.stage, shock = st.occurred.find((o) => R.shocks.includes(o.id) && o.stage >= s - 1 && o.stage <= s);
    const cause = shock?.id ?? (st.v.H >= R.harm - 1e-9 ? 'harm' : null);
    if (!cause || st.v.GP < R.politicalWill - 1e-9) return;
    const open = st.windows.find((w) => w.until >= s + 1);
    if (open) open.until = Math.max(open.until, s + R.stages);
    else st.windows.push({ opened: s + 1, until: s + R.stages, cause });
  }

  // Ends programmes: the exit cost when change is hard to undo (A3), and the groups that backed each are let down.
  function endProgrammes(ids: string[]) {
    for (const id of ids) {
      const i = st.programmes.findIndex((p) => p.id === id);
      if (i < 0) throw new Error(`No programme "${id}" to end.`);
      if (holds(m, st, m.rules.programmes.exitCostWhen)) st.budget = Math.max(0, st.budget - m.rules.programmes.upkeep);
      for (const g of m.options[st.programmes[i].option]?.pleases ?? []) relBump(g, -(m.rules.programmes.letDown ?? 0));
      st.programmes.splice(i, 1);
    }
  }

  function choose(choice: string): ChoiceResult {
    const step = current();
    if (step.t === 'end') throw new Error('The game is over.');
    choices.push(choice);
    if (step.t === 'review') {
      endProgrammes(choice.startsWith('end:') ? choice.slice(4).split(',').filter(Boolean) : []);
      startStage();
      phase = 'home';
      return { step, choice, result: null, roll: null, loops: {} };
    }
    // Programmes are kept or ended in the stage briefing (owner's decision): "end:id" before the home decision.
    if (choice.startsWith('end:') && step.t === 'decision' && step.level === 'home' && m.rules.programmes.inBriefing) {
      endProgrammes(choice.slice(4).split(',').filter(Boolean));
      return { step, choice, result: null, roll: null, loops: {} };
    }
    const d = m.decisions[step.id];
    // A letter, with "+n" when n extra Resources back it ("A+2").
    const mt = /^([A-Z])(?:\+(\d))?$/.exec(choice), letter = mt?.[1] ?? choice, extra = Number(mt?.[2] ?? 0);
    const v0 = step.options.find((x) => x.letter === letter);
    if (!v0) throw new Error(`${step.id} has no option "${choice}".`);
    if (!v0.available) throw new Error(`${v0.key} is not available: ${v0.closed}`);
    if (extra > v0.boostMax) throw new Error(`${v0.key} cannot be backed with ${extra} more.`);
    const o = d.options.find((x) => x.letter === letter)!;
    const level: Level = step.t === 'decision' ? step.level : null;
    const v = extra ? view(d, o, level, extra) : v0;
    const strengths = () => Object.fromEntries(Object.keys(m.loops).map((id) => [id, loopStrength(m, st, id)]));
    const before = strengths();
    const r = resolve(d, o, v, level, extra);
    const after = strengths();
    const loops = Object.fromEntries(Object.keys(after).map((id) => [id, after[id] - before[id]]).filter(([, x]) => Math.abs(x as number) >= 0.01));
    if (step.t === 'decision' && step.level === 'home') phase = 'table';
    else if (step.t === 'decision') afterTable();
    else if (electionNext) { electionNext = false; holdElection(); }
    else endOfStage();
    return { step, choice, result: r.result, roll: r.roll, loops };
  }

  // After removal the world plays on (2.5, G4): the cheapest open option, response A, programmes kept.
  function autoChoice(): string {
    const s = current();
    if (s.t === 'review') return 'keep';
    if (s.t === 'end') throw new Error('The game is over.');
    if (s.t === 'surprise') return (s.options.find((o) => o.letter === m.rules.autopilot.surpriseResponse && o.available) ?? s.options.find((o) => o.available)!).letter;
    const anger = m.rules.autopilot.anger, sizes: Record<string, number> = m.rules.scales.sizes;
    const word = (n: number) => Object.keys(sizes).find((k) => sizes[k] === n) ?? '';
    const pts = (o: OptionView) => Object.values(o.angers).reduce((t, x) => t + (anger[word(x)] ?? 0), 0);
    return [...s.options].filter((o) => o.available).sort((a, b) => a.cost.budget + a.cost.capacity - b.cost.budget - b.cost.capacity || pts(a) - pts(b) || a.letter.localeCompare(b.letter))[0].letter;
  }
  function autoFinish() { for (let g = 0; g < 100 && phase !== 'end'; g++) choose(autoChoice()); }

  return {
    st, model: m, choices, current, choose, autoChoice, autoFinish,
    standing: () => standing(m, st), support: (level: Level = null) => support(m, st, level), share: () => share(m, st),
    derived: () => derived(m, st.v), read: (id: string) => read(m, st, id), tractability: () => tractability(m, st),
    readiness: () => readiness(m, st), publicMood: () => publicMood(m, st),
    phase: () => phase,
    // An option's odds and price if n extra Resources back it, for the screens.
    preview: (letter: string, extra: number) => { const s = current(); if (s.t !== 'decision' && s.t !== 'surprise') return null; const d = m.decisions[s.id], o = d.options.find((x) => x.letter === letter)!; return view(d, o, s.t === 'decision' ? s.level : null, extra); },
  };
}
export type Game = ReturnType<typeof makeGame>;
