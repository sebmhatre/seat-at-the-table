// Game engine for 2042 - A Seat at the Table. Pure TypeScript, no DOM.
// Port of reference/sim6.py and sim7.py (political capital setting D), following reference/engine.js.
import { mulberry32 } from './rng.ts';
import type {
  CapitalSettingId, CardModel, ChoiceResult, Ending, EventModel, FutureId, HistoryEntry, Label, Line, Model, Mood, Option, OptionModel, Outcome, Step,
} from './types.ts';

export const clip = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));

// The endings of a game, in the order its files list them.
export const futuresOf = (M: Model): FutureId[] => Object.keys(M.dials.scenarios);
// The mood gauge: the average of the mood categories (params.roles.mood; 2042: calm and trust). With no mood
// role it stays at a neutral 2.5, so the rules that use it do nothing.
export const moodGauge = (M: Model, D: number[]) => {
  const m = M.params.roles.mood;
  return m.length ? m.reduce((s, k) => s + D[k - 1], 0) / m.length : 2.5;
};
export const OUTCOMES: Outcome[] = ['success', 'partial', 'failure'];

// How an earlier choice is remembered for a second look, by its role: a bold option by outcome (a_success,
// a_partial, a_failure in 2042), a steady one failed or not (b, b_failure), any other by its id (c).
export const lookKey = (lab: Label, out: Outcome, role: string): string =>
  (role === 'bold' ? `${lab}_${out}` : role === 'steady' && out === 'failure' ? `${lab}_failure` : lab);
// Which row of a second look's numbers a remembered result uses: its own if listed; otherwise a bold option's half
// win counts as the steady option, and any failure as the alone option (2042: a_partial -> b, a_failure -> c).
export function lookRow(earlier: CardModel, mod: Record<string, unknown>, key: string): string {
  if (key in mod) return key;
  const [lab, out] = key.split('_');
  const byRole = (r: string) => earlier.options.find((o) => o.role === r)?.label;
  return (out === 'partial' ? byRole('steady') : out === 'failure' ? byRole('alone') : lab) ?? lab;
}

type PlanStep = { t: 'brief' | 'card' | 'event' | 'recap'; i?: number; slot?: string; data?: Step };

export interface EngineState {
  D: number[];
  prior: Record<string, string>; // earlier debates that second looks use: the option, or its lookKey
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
  lostD: number[] | null; // the world when the seat was lost (for the ending's epilogue)
}

export interface EngineOptions { capitalSetting?: CapitalSettingId }

export function makeEngine(M: Model, seed: number, opts: EngineOptions = {}) {
  const P = M.params, W = M.dials.weights, R = P.roles, FUTURES = futuresOf(M);
  const rules = (role: string) => P.optionRoles[role] ?? {};
  const NEUTRAL = { mood: 0, institutions: 0, bonus: 0, min: 0.05, max: 0.95 };
  // Rounds (eras) are the schedule's entries; a game with no events in its pool has no event steps.
  const ROUNDS = Object.keys(P.schedule).length, EVENTS = P.eventPool.length > 0;
  const gauge = (D: number[]) => moodGauge(M, D);
  const CAP = P.capitalSettings[opts.capitalSetting ?? P.capitalSetting];
  const CAPITAL = P.capitalOn !== false; // capital switched off: no charges and no lost seat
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
    era: 0, steps: [], si: 0, eraCards: [], eraStartD: [], nDec: 0, outcome: null, lostD: null,
  };

  // Chance that an option fully succeeds: its chance moved by the world (params.odds). A chance of 1 never rolls.
  function oddsFor(D: number[], chance: number, role: string, shift = 0): number {
    if (chance >= 1) return 1;
    const r = rules(role).odds ?? NEUTRAL;
    const inst = R.institutions ? D[R.institutions - 1] - 2.5 : 0;
    return clip(chance + r.mood * (gauge(D) - 2.5) + r.institutions * inst + shift + r.bonus, r.min, r.max);
  }

  // When trust is very low, some categories cannot be high (params.lowTrust; 2042: AI rules and shock resistance).
  function lowTrustCap(D: number[]) {
    if (R.trust && D[R.trust - 1] <= P.lowTrust.atOrBelow + 1e-9) for (const k of P.lowTrust.caps) D[k - 1] = Math.min(D[k - 1], P.lowTrust.max);
  }

  // Applies an outcome's explicit effects. The rules that act on them (CLAUDE.md, "Rules on the explicit effects"):
  // gains (positive numbers) scale with the mood (params.moodGain; not option c's when optionC.moodFree) and
  // shrink under the option's condition (params.conditions); costs apply as written. Gains to fairness and
  // information also raise trust (params.trustFeedback). A failed option a costs trust (params.fail_trust).
  function applyEffects(D0: number[], lines: Line[], cond: number | null, role: string, out: Outcome): number[] {
    const D = D0.slice();
    const G = P.moodGain;
    const m = clip(G.perGauge * gauge(D), G.min, G.max) * P.effect_scale;
    let c = 1;
    if (cond !== null) { const r = P.conditions[cond]; if (D[cond - 1] < r.below) c = r.scale; }
    const pos = (rules(role).moodFree ? 1 : m) * c;
    let s = 0;
    for (const [k, v] of lines) {
      D[k - 1] += v > 0 ? v * pos : v;
      if (v > 0 && P.trustFeedback.dials.includes(k)) s += v;
    }
    if (R.trust && s > 0) D[R.trust - 1] += P.trustFeedback.share * s * pos;
    if (R.trust && rules(role).failPenalty && out === 'failure') D[R.trust - 1] -= P.fail_trust;
    lowTrustCap(D);
    return D.map((x) => clip(x, 1, 5));
  }

  function eraEnd(D0: number[]): number[] {
    const D = D0.slice(), gg = gauge(D);
    if (gg >= (P.feedbackCalm ?? 3.0)) for (const k of P.feedback.up) D[k - 1] += P.fb_up;
    else if (gg < (P.feedbackTense ?? 2.0)) for (const k of P.feedback.down) D[k - 1] -= P.fb_dn;
    for (const k in P.drift) D[+k - 1] += P.drift[k];
    lowTrustCap(D);
    return D.map((x) => clip(x, 1, 5));
  }

  function applyShock(D0: number[], ev: EventModel): number[] {
    const D = D0.slice();
    const s = clip(1.6 - 0.3 * D[ev.resilienceDial - 1], 0.4, 1.4);
    for (const k in ev.shock) { const v = ev.shock[k]; D[+k - 1] += v < 0 ? v * s * P.shock_scale : v * P.luckScale; }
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
    const ids = P.eventPool.filter((i) => !st.used.has(i));
    const w = ids.map((i) => Math.max(0.05, eventWeight(M.events[i], st.D) * (M.events[i].kind !== 'luck' ? P.neg_event_bias : 1)));
    const tot = w.reduce((a, b) => a + b, 0);
    let u = rng() * tot, k = 0;
    while (k < ids.length - 1 && u >= w[k]) { u -= w[k]; k++; }
    st.used.add(ids[k]);
    return ids[k];
  }

  const toOption = (o: OptionModel, outcomes: Option['outcomes'], shift: number): Omit<Option, 'p'> & { chance: number } =>
    // Certain mode: no dice, so every option has a chance of 1 and turns out as its success.
    ({ lab: o.label, role: o.role, outcomes, cond: o.cond, shift, rolls: !P.certain && o.chance < 1, ps: o.partialShare ?? P.partialShare,
      chance: P.certain ? 1 : o.chance, cost: o.cost ?? 0 });

  // Second look (R3-R5): after the earlier debate, option a's effects on the dials its success raises are
  // multiplied by mod[0] and its chance moves by mod[2]; option c's costs are multiplied by mod[1].
  function cardOptions(cid: string) {
    const card = M.cards[cid];
    let mod: [number, number, number] | undefined;
    if (card.secondLook && P.secondLooks !== false) {
      const was = st.prior[card.secondLook.after] || 'none', key = lookRow(M.cards[card.secondLook.after], card.secondLook.mod, was);
      mod = card.secondLook.mod[card.secondLook.mod[key] ? key : 'none'];
    }
    return card.options.map((o) => {
      const look = rules(o.role).secondLook;
      if (!mod || !look) return toOption(o, o.outcomes, 0);
      const raised = new Set(o.outcomes.success!.filter(([, v]) => v > 0).map(([k]) => k));
      const outs: Option['outcomes'] = {};
      for (const out of OUTCOMES) {
        const L = o.outcomes[out];
        if (L) outs[out] = L.map(([k, v]): Line => (look === 'gains' ? (raised.has(k) ? [k, v * mod[0]] : [k, v]) : (v < 0 ? [k, v * mod[1]] : [k, v])));
      }
      return toOption(o, outs, look === 'gains' ? mod[2] : 0);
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
        if (EVENTS && i === (P.eventsAfterFirstDecision ? 1 : 0)) steps.push({ t: 'event', slot: 'first' });
        steps.push({ t: 'card', i });
      }
    } else {
      if (EVENTS) steps.push({ t: 'event', slot: 'open' });
      steps.push({ t: 'brief' });
      for (let i = 0; i < nCards; i++) { if (EVENTS && nEv === 2 && i === 2) steps.push({ t: 'event', slot: 'mid' }); steps.push({ t: 'card', i }); }
    }
    steps.push({ t: 'recap' });
    st.steps = steps; st.si = 0;
  }

  // Political capital (setting D): failure -2, partial -1, a success +1 (up to the cap) for the options in
  // winFor (default: option a). Lost at 0.
  // An option's fixed cost (cost:) is charged on top, in any mode.
  function capCharge(out: Outcome, role: string, cost = 0): number {
    if (st.lost || !CAPITAL) return 0;
    let d = 0;
    if (out === 'failure') d = 0 - CAP.fail;
    else if (out === 'partial') d = 0 - CAP.partial; // 0 - x avoids -0 when partial costs nothing
    else if (out === 'success' && (CAP.winFor ?? []).includes(role)) d = Math.min(CAP.start, st.cap + CAP.win) - st.cap;
    if (cost) d -= cost;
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
      const options = cardOptions(cid).map(({ chance, ...o }) => ({ ...o, p: oddsFor(st.D, chance, o.role, o.shift) }));
      const look = M.cards[cid].secondLook;
      const ctxKey = look ? st.prior[look.after] || 'none' : null;
      d = { t: 'card', id: cid, era: st.era, n: st.nDec + 1, options, ctxKey };
    } else if (step.t === 'event') {
      const eid = drawEvent(); const ev = M.events[eid];
      const before = st.D.slice(); st.D = applyShock(st.D, ev);
      const options: Option[] = ev.options.map((o) => { const { chance, ...x } = toOption(o, o.outcomes, 0); return { ...x, p: oddsFor(st.D, chance, o.role) }; });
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
    let out: Outcome = 'success', u: number | null = null;
    if (o.rolls) {
      u = rng();
      if (u < o.p) out = 'success';
      else if (u < o.p + (1 - o.p) * o.ps) out = 'partial';
      else out = 'failure';
    }
    st.D = applyEffects(st.D, o.outcomes[out]!, o.cond, o.role, out);
    if (cur.t === 'card') { if (priorIds.has(cur.id)) st.prior[cur.id] = P.secondLookBy === 'outcome' ? lookKey(lab, out, o.role) : lab; st.nDec++; }
    const capBefore = st.cap;
    const capDelta = auto ? 0 : capCharge(out, o.role, o.cost);
    const res: ChoiceResult = {
      kind: cur.t, id: cur.id, lab, role: o.role, out, p: o.p, ps: o.ps, u, before: D0, after: st.D.slice(),
      capDelta, capBefore, capAfter: st.cap, lostNow: st.lostNow, auto,
    };
    st.hist.push({ kind: cur.t, id: cur.id, lab, out, p: o.p, rolled: o.rolls, auto, era: st.era, moved: dist(D0, st.D) });
    if (st.lostNow) st.lostD = st.D.slice();
    st.outcome = res;
    return res;
  }

  function advance() {
    st.lostNow = false; st.outcome = null;
    const step = st.steps[st.si];
    st.si++;
    if (step && step.t === 'recap' && st.era < ROUNDS) startEra(st.era + 1);
  }

  // After the seat is lost, the rest of the game plays itself with modest choices.
  function autoFinish() {
    let guard = 0;
    while (guard++ < 200) {
      const c = current();
      if (c.t === 'end') break;
      if (c.t === 'card' || c.t === 'event') choose((c.options.find((o) => rules(o.role).autopilot) ?? c.options[0]).lab, true);
      advance();
    }
  }

  function ending(): Ending {
    const ds = {} as Record<FutureId, number>;
    for (const n of FUTURES) ds[n] = dist(st.D, M.dials.scenarios[n]);
    const order = FUTURES.slice().sort((a, b) => ds[a] - ds[b]);
    const nearest = order[0], second = order[1];
    const inside = FUTURES.filter((n) => ds[n] <= M.dials.radius[n]);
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
