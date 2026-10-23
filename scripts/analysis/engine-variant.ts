// ANALYSIS ONLY (session 3, Part A). A copy of src/engine/engine.ts with balance knobs and optional
// rolling option c, so proposals can be simulated without changing the game. With default knobs it
// must play exactly like src/engine/engine.ts (scripts/analysis/sim.ts checks this before every run).
import { mulberry32 } from '../../src/engine/rng.ts';
import type {
  CapitalSettingId, ChoiceResult, Effects, Ending, EventModel, FutureId, HistoryEntry, Label, Model, Mood, Option, Outcome, Step,
} from '../../src/engine/types.ts';

export const FUTURES: FutureId[] = ['Steered', 'Fortress', 'Hollow', 'Crisis'];
export const clip = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));

// Mood gauge: average of calm between big powers (dial 1) and trust (dial 12).
export const gauge = (D: number[]) => (D[0] + D[11]) / 2;

type PlanStep = { t: 'brief' | 'card' | 'event' | 'recap'; i?: number; slot?: string; data?: Step };

export interface EngineState {
  D: number[];
  prior: Record<string, Label>;
  used: Set<string>;
  hist: HistoryEntry[];
  cap: number;
  lost: boolean;
  lostNow: boolean;
  era: number;
  steps: PlanStep[];
  si: number;
  eraCards: string[];
  eraStartD: number[];
  nDec: number;
  outcome: ChoiceResult | null;
}

export interface Knobs {
  boldWin?: number;      // scales gains of a bold option that fully succeeds
  boldPartial?: number;  // scales gains of a bold option that half-succeeds
  failPrice?: number;    // scales the prices (negative effects) of a bold option that fails
  coopDecay?: number;    // taken off calm (1) and trust (12) at each era end: how long cooperation lasts
  luckScale?: number;    // scales the positive shock of events (how much helpful events push)
  eventAScale?: number;  // scales gains of option a on events
  cRoll?: Record<string, number>; // ids whose option c rolls, with its base chance of full success
  fbUp?: number; fbDn?: number;   // era-end feedback overrides
  failTrust?: number;    // trust lost when a bold option fails (params.fail_trust)
  cGain?: number;        // scales the gains of option c
  cCost?: number;        // scales the costs of option c
  cFlat?: boolean;       // option c gains ignore the world's mood (a choice made alone needs no partners)
  oddsMood?: number;     // how much the mood moves a bold option's odds (0.10 today)
  failBack?: number;     // when a bold option fails, the dials it aimed to raise fall back by this share
}
export interface EngineOptions { capitalSetting?: CapitalSettingId; knobs?: Knobs }

export function makeEngine(M: Model, seed: number, opts: EngineOptions = {}) {
  const P = M.params, W = M.dials.weights;
  const CAP = P.capitalSettings[opts.capitalSetting ?? P.capitalSetting];
  const K = { boldWin: 1, boldPartial: 1, failPrice: 1, coopDecay: 0, luckScale: 1, eventAScale: 1, ...(opts.knobs ?? {}) };
  const FB_UP = K.fbUp ?? P.fb_up, FB_DN = K.fbDn ?? P.fb_dn;
  const rng = mulberry32(seed);
  const priorIds = new Set(Object.values(M.cards).flatMap((c) => (c.secondLook ? [c.secondLook.after] : [])));

  const posture = (D: number[]): Mood => (gauge(D) >= P.moodThreshold - 1e-9 ? 'O' : 'S');
  const dist = (a: number[], b: number[]) => {
    let s = 0, t = 0;
    for (let i = 0; i < M.dials.count; i++) { s += W[i] * Math.abs(a[i] - b[i]); t += W[i]; }
    return s / (4 * t);
  };

  const st: EngineState = {
    D: M.dials.start.slice(), prior: {}, used: new Set(), hist: [], cap: CAP.start, lost: false, lostNow: false,
    era: 0, steps: [], si: 0, eraCards: [], eraStartD: [], nDec: 0, outcome: null,
  };

  // Chance that an option fully succeeds. Option c is not rolled.
  function oddsFor(D: number[], base: number, label: Label, shift = 0, cBase?: number): number {
    if (label === 'c') return cBase === undefined ? 1 : clip(cBase + 0.05 * (gauge(D) - 2.5), 0.3, 0.95);
    if (label === 'b') return clip(0.85 + 0.05 * (gauge(D) - 2.5), 0.6, 0.95);
    return clip(base + (K.oddsMood ?? 0.10) * (gauge(D) - 2.5) + 0.05 * (D[13] - 2.5) + shift + P.odds_shift, 0.08, 0.9);
  }

  // factor: 1 success, 0.5 partial, 0 failure. Gains scale with mood, conditions and factor; prices always apply.
  function applyEffects(D0: number[], eff: Effects, cond: Option['cond'], label: Label, factor: number, isEvent = false): number[] {
    const D = D0.slice();
    const m = clip(0.35 * gauge(D), 0.5, 1.4) * P.effect_scale;
    let c = 1;
    if (cond === 'cap' && D[13] < 2.5) c = 0.7;
    if (cond === 'd1' && D[0] < 2.5) c = 0.6;
    let kb = 1;
    if (label === 'a' && factor === 1) kb = K.boldWin; else if (label === 'a' && factor === 0.5) kb = K.boldPartial;
    if (label === 'a' && isEvent) kb *= K.eventAScale;
    if (label === 'c') kb *= K.cGain ?? 1;
    const pos = (label === 'c' && K.cFlat ? 1 : m) * c * factor * kb;
    const neg = P.neg_scale * (label === 'a' && factor === 0 ? K.failPrice : 1) * (label === 'c' ? K.cCost ?? 1 : 1);
    for (const k in eff) { const v = eff[k]; D[+k - 1] += v > 0 ? v * pos : v * neg; }
    if (label === 'a' && factor === 0 && K.failBack) for (const k in eff) if (eff[k] > 0) D[+k - 1] -= eff[k] * K.failBack;
    const s = (eff[10] || 0) + (eff[13] || 0);
    D[11] += 0.3 * s * (s > 0 ? pos : 1);
    if (label === 'a' && factor === 0) D[11] -= K.failTrust ?? P.fail_trust;
    if (D[11] <= 2.0 + 1e-9) { D[3] = Math.min(D[3], 3.5); D[14] = Math.min(D[14], 3.5); }
    return D.map((x) => clip(x, 1, 5));
  }

  function eraEnd(D0: number[]): number[] {
    const D = D0.slice(), gg = gauge(D);
    if (gg >= 3.0) for (const k of [1, 2, 3, 12, 14]) D[k - 1] += FB_UP;
    else if (gg < 2.0) for (const k of [1, 2, 3, 12]) D[k - 1] -= FB_DN;
    if (K.coopDecay) { D[0] -= K.coopDecay; D[11] -= K.coopDecay; }
    for (const k in P.drift) D[+k - 1] += P.drift[k];
    if (D[11] <= 2.0 + 1e-9) { D[3] = Math.min(D[3], 3.5); D[14] = Math.min(D[14], 3.5); }
    return D.map((x) => clip(x, 1, 5));
  }

  function applyShock(D0: number[], ev: EventModel): number[] {
    const D = D0.slice();
    const s = clip(1.6 - 0.3 * D[ev.resilienceDial - 1], 0.4, 1.4);
    for (const k in ev.shock) { const v = ev.shock[k]; D[+k - 1] += v < 0 ? v * s * P.shock_scale : v * K.luckScale; }
    return D.map((x) => clip(x, 1, 5));
  }

  function eventWeight(ev: EventModel, D: number[]): number {
    let w = ev.weight.base;
    for (const t of ev.weight.terms) {
      if ('below' in t) w += t.add * (D[t.dial - 1] < t.below ? 1 : 0);
      else w += t.coef * (t.dir === 'down' ? t.from - D[t.dial - 1] : D[t.dial - 1] - t.from);
    }
    return w;
  }

  function drawEvent(): string {
    const ids = Object.keys(M.events).filter((i) => !st.used.has(i));
    const w = ids.map((i) => Math.max(0.05, eventWeight(M.events[i], st.D) * (M.events[i].kind !== 'luck' ? P.neg_event_bias : 1)));
    const tot = w.reduce((a, b) => a + b, 0);
    let u = rng() * tot, k = 0;
    while (k < ids.length - 1 && u >= w[k]) { u -= w[k]; k++; }
    st.used.add(ids[k]);
    return ids[k];
  }

  function cardOptions(cid: string): Omit<Option, 'p'>[] {
    const card = M.cards[cid];
    let mod: [number, number, number] | undefined;
    if (card.secondLook) {
      const key = st.prior[card.secondLook.after] || 'none';
      mod = card.secondLook.mod[card.secondLook.mod[key] ? key : 'none'];
    }
    return card.options.map((o) => {
      const e: Effects = { ...o.effects };
      let shift = 0;
      if (mod) {
        if (o.label === 'a') { for (const k in e) if (e[k] > 0) e[k] *= mod[0]; shift = mod[2]; }
        if (o.label === 'c') { for (const k in e) if (e[k] < 0) e[k] *= mod[1]; }
      }
      return { lab: o.label, eff: e, cond: o.cond, shift };
    });
  }

  const eraCards = (era: number, mood: Mood) => P.schedule[era].map((id) => id.replace('*', mood));

  function startEra(era: number) {
    st.era = era; st.eraStartD = st.D.slice();
    const nEv = 1 + (era > 1 && rng() < P.event_extra ? 1 : 0);
    const nCards = P.schedule[era].length;
    const steps: PlanStep[] = [];
    if (era === 1) {
      steps.push({ t: 'brief' });
      for (let i = 0; i < nCards; i++) {
        // The first event is held until after the first decision.
        if (i === (P.eventsAfterFirstDecision ? 1 : 0)) steps.push({ t: 'event', slot: 'first' });
        steps.push({ t: 'card', i });
      }
    } else {
      steps.push({ t: 'event', slot: 'open' }); steps.push({ t: 'brief' });
      for (let i = 0; i < nCards; i++) { if (nEv === 2 && i === 2) steps.push({ t: 'event', slot: 'mid' }); steps.push({ t: 'card', i }); }
    }
    steps.push({ t: 'recap' });
    st.steps = steps; st.si = 0;
  }

  // Political capital (setting D): failure -2, partial -1, bold success +1 (up to the cap). Lost at 0.
  function capCharge(out: Outcome, bold: boolean): number {
    if (st.lost) return 0;
    let d = 0;
    if (out === 'failure') d = 0 - CAP.fail;
    else if (out === 'partial') d = 0 - CAP.partial; // 0 - x avoids -0 when partial costs nothing
    else if (out === 'success' && bold) d = Math.min(CAP.start, st.cap + CAP.win) - st.cap;
    st.cap += d;
    if (st.cap <= 0) { st.cap = 0; st.lost = true; st.lostNow = true; }
    return d;
  }

  function materialise(step: PlanStep): Step {
    if (step.data) return step.data;
    let d: Step;
    if (step.t === 'brief') {
      const mood = posture(st.D);
      st.eraCards = eraCards(st.era, st.era > 1 ? mood : 'O');
      d = { t: 'brief', era: st.era, mood, cards: st.eraCards.length };
    } else if (step.t === 'card') {
      const cid = st.eraCards[step.i!];
      const base = M.cards[cid].base;
      const options = cardOptions(cid).map((o) => ({ ...o, p: oddsFor(st.D, base, o.lab, o.shift, K.cRoll?.[cid]) }));
      const look = M.cards[cid].secondLook;
      const ctxKey = look ? st.prior[look.after] || 'none' : null;
      d = { t: 'card', id: cid, era: st.era, n: st.nDec + 1, options, base, ctxKey };
    } else if (step.t === 'event') {
      const eid = drawEvent(); const ev = M.events[eid];
      const before = st.D.slice(); st.D = applyShock(st.D, ev);
      const options = ev.options.map((o) => ({ lab: o.label, eff: { ...o.effects }, cond: null, shift: 0, p: oddsFor(st.D, 0.45, o.label, 0, K.cRoll?.[eid]) }));
      d = { t: 'event', id: eid, kind: ev.kind, era: st.era, before, options };
    } else {
      const before = st.D.slice();
      st.D = eraEnd(st.D);
      let refill = 0;
      if (!st.lost) { const c0 = st.cap; st.cap = Math.min(CAP.start, st.cap + CAP.era); refill = st.cap - c0; }
      d = { t: 'recap', era: st.era, start: st.eraStartD.slice(), before, refill };
    }
    step.data = d;
    return d;
  }

  function current(): Step {
    if (st.era === 0) return { t: 'idle' };
    if (st.si >= st.steps.length) return { t: 'end' };
    return materialise(st.steps[st.si]);
  }

  // Make a choice on the current debate or event. Capital is charged after every roll, events included.
  function choose(lab: Label, auto = false): ChoiceResult {
    const cur = current();
    if (cur.t !== 'card' && cur.t !== 'event') throw new Error(`Cannot choose on a ${cur.t} step`);
    const o = cur.options.find((x) => x.lab === lab)!;
    const D0 = st.D.slice();
    let out: Outcome = 'success', f = 1, u: number | null = null;
    if (lab !== 'c' || K.cRoll?.[cur.id] !== undefined) {
      u = rng();
      if (u < o.p) { out = 'success'; f = 1; }
      else if (u < o.p + (1 - o.p) * P.partialShare) { out = 'partial'; f = 0.5; }
      else { out = 'failure'; f = 0; }
    }
    st.D = applyEffects(st.D, o.eff, o.cond, lab, f, cur.t === 'event');
    if (cur.t === 'card') { if (priorIds.has(cur.id)) st.prior[cur.id] = lab; st.nDec++; }
    const capBefore = st.cap;
    const capDelta = auto ? 0 : capCharge(out, lab === 'a');
    const res: ChoiceResult = {
      kind: cur.t, id: cur.id, lab, out, p: o.p, u, before: D0, after: st.D.slice(),
      capDelta, capBefore, capAfter: st.cap, lostNow: st.lostNow, auto,
    };
    st.hist.push({ kind: cur.t, id: cur.id, lab, out, p: o.p, rolled: lab !== 'c' || K.cRoll?.[cur.id] !== undefined, auto, era: st.era });
    st.outcome = res;
    return res;
  }

  function advance() {
    st.lostNow = false; st.outcome = null;
    const step = st.steps[st.si];
    st.si++;
    if (step && step.t === 'recap' && st.era < 5) startEra(st.era + 1);
  }

  // After the seat is lost, the rest of the game plays itself with modest choices.
  function autoFinish() {
    let guard = 0;
    while (guard++ < 200) {
      const c = current();
      if (c.t === 'end') break;
      if (c.t === 'card' || c.t === 'event') choose('b', true);
      advance();
    }
  }

  function ending(): Ending {
    const ds = {} as Record<FutureId, number>;
    for (const n of FUTURES) ds[n] = dist(st.D, M.dials.scenarios[n]);
    const order = FUTURES.slice().sort((a, b) => ds[a] - ds[b]);
    const nearest = order[0], second = order[1];
    const inside = FUTURES.filter((n) => ds[n] <= P.endingRadius[n]);
    let kind: Ending['kind'] = 'leaning';
    if (inside.length === 1 && inside[0] === nearest) kind = 'clearly';
    else if (ds[second] - ds[nearest] < P.betweenGap) kind = 'between';
    const rolls = st.hist.filter((h) => h.rolled);
    const wins = rolls.filter((h) => h.out === 'success').length;
    const luck = wins - rolls.reduce((a, h) => a + h.p, 0);
    const luckTail = luck < -P.luckMargin ? 'low' : luck > P.luckMargin ? 'high' : 'mid';
    return { ds, order, nearest, second, kind, rolls: rolls.length, wins, luckTail, D: st.D.slice() };
  }

  return { st, startEra, current, choose, advance, autoFinish, ending, oddsFor, applyEffects, eraEnd, applyShock, posture, dist };
}

export type Engine = ReturnType<typeof makeEngine>;
