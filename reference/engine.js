/* Engine for 2042 - A Seat at the Table. Port of sim6.py / sim7.py (setting D capital). Pure, no DOM. */
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const clip = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

const EVENT_WEIGHT = {
  pandemic: D => 1.0 + .35 * (3 - D[14]) + .2 * (3 - D[11]),
  crash: D => 1.0 + .3 * (3 - D[9]) + .2 * (3 - D[14]),
  aiincident: D => 0.8 + .3 * (D[4] - 3) + .3 * (3 - D[3]),
  climatedisaster: D => 1.2 + .3 * (3 - D[7]),
  energyspike: D => 1.0 + .25 * (3 - D[5]) + .2 * (3 - D[6]),
  flareup: D => 0.8 + .5 * (3 - D[0]),
  leak: D => 0.8 + .2 * (D[15] < 2.5 ? 1 : 0),
  tariffs: D => 1.0 + .3 * (3 - D[0]),
  exportban: D => 0.9 + .3 * (3 - D[0]) + .2 * (3 - D[14]),
  ailawdelay: D => 1.0 + .2 * (D[4] - 3),
  mediapurchase: D => 0.8 + .35 * (3 - D[15]) + .2 * (D[4] - 3),
  cleanbreakthrough: D => 0.9,
  thaw: D => 0.6 + .15 * (D[0] - 2),
  audittools: D => 0.9,
  reformwave: D => 0.8,
  rejoin: D => 0.7 + .1 * (D[0] - 2),
};

function prepModel(M) {
  const fx = o => { const r = {}; for (const k in o) r[+k] = o[k]; return r; };
  const cards = {}, events = {};
  for (const id in M.cards) cards[id] = { ...M.cards[id], id, options: M.cards[id].options.map(o => ({ ...o, effects: fx(o.effects) })) };
  for (const id in M.events) events[id] = { ...M.events[id], id, shock: fx(M.events[id].shock), options: M.events[id].options.map(o => ({ ...o, effects: fx(o.effects) })) };
  return { ...M, cards, events, drift: fx(M.params.drift) };
}

function makeEngine(Mraw, seed, opts) {
  opts = opts || {};
  const M = prepModel(Mraw), P = M.params, CAP = M.capital;
  const names = ['Steered', 'Fortress', 'Hollow', 'Crisis'];
  const R = { Steered: .175, Fortress: .175, Hollow: .18, Crisis: .18 };
  const W = M.weights;
  const dist = (a, b) => { let s = 0, t = 0; for (let i = 0; i < 16; i++) { s += W[i] * Math.abs(a[i] - b[i]); t += W[i]; } return s / (4 * t); };
  const rng = mulberry32(seed);
  const g = D => (D[0] + D[11]) / 2;
  const posture = D => (g(D) >= 2.5 - 1e-9 ? 'O' : 'S');

  const st = {
    D: M.start.slice(), prior: {}, used: new Set(), hist: [], cap: CAP.start, lost: false, lostNow: false,
    era: 0, steps: [], si: 0, eraCards: [], eraStartD: null, nDec: 0, outcome: null,
  };

  function oddsFor(D, base, label, shift) {
    shift = shift || 0;
    if (label === 'c') return 1;
    if (label === 'b') return clip(0.85 + 0.05 * (g(D) - 2.5), 0.6, 0.95);
    return clip(base + 0.10 * (g(D) - 2.5) + 0.05 * (D[13] - 2.5) + shift + P.odds_shift, 0.08, 0.9);
  }
  function applyEffects(D0, eff, cond, label, factor) {
    const D = D0.slice();
    const m = clip(0.35 * g(D), 0.5, 1.4) * P.effect_scale;
    let c = 1;
    if (cond === 'cap' && D[13] < 2.5) c = 0.7;
    if (cond === 'd1' && D[0] < 2.5) c = 0.6;
    const pos = m * c * factor;
    for (const k in eff) { const v = eff[k]; D[k - 1] += v > 0 ? v * pos : v * P.neg_scale; }
    const s = (eff[10] || 0) + (eff[13] || 0);
    D[11] += 0.3 * s * (s > 0 ? pos : 1);
    if (label === 'a' && factor === 0) D[11] -= P.fail_trust;
    if (D[11] <= 2.0 + 1e-9) { D[3] = Math.min(D[3], 3.5); D[14] = Math.min(D[14], 3.5); }
    return D.map(x => clip(x, 1, 5));
  }
  function eraEnd(D0) {
    const D = D0.slice(), gg = g(D);
    if (gg >= 3.0) for (const k of [1, 2, 3, 12, 14]) D[k - 1] += P.fb_up;
    else if (gg < 2.0) for (const k of [1, 2, 3, 12]) D[k - 1] -= P.fb_dn;
    for (const k in M.drift) D[k - 1] += M.drift[k];
    if (D[11] <= 2.0 + 1e-9) { D[3] = Math.min(D[3], 3.5); D[14] = Math.min(D[14], 3.5); }
    return D.map(x => clip(x, 1, 5));
  }
  function applyShock(D0, ev) {
    const D = D0.slice();
    const s = clip(1.6 - 0.3 * D[ev.resilienceDial - 1], 0.4, 1.4);
    for (const k in ev.shock) { const v = ev.shock[k]; D[k - 1] += v < 0 ? v * s * P.shock_scale : v; }
    return D.map(x => clip(x, 1, 5));
  }
  function drawEvent() {
    const ids = Object.keys(M.events).filter(i => !st.used.has(i));
    const w = ids.map(i => Math.max(0.05, EVENT_WEIGHT[i](st.D) * (M.events[i].kind !== 'luck' ? P.neg_event_bias : 1)));
    const tot = w.reduce((a, b) => a + b, 0);
    let u = rng() * tot, k = 0;
    while (k < ids.length - 1 && u >= w[k]) { u -= w[k]; k++; }
    st.used.add(ids[k]);
    return ids[k];
  }
  function cardOptions(cid) {
    const card = M.cards[cid]; let mod = null;
    if (M.mod[cid]) { const key = st.prior[M.prior[cid]] || 'none'; mod = M.mod[cid][M.mod[cid][key] ? key : 'none']; }
    return card.options.map(o => {
      let e = { ...o.effects }, shift = 0;
      if (mod) {
        if (o.label === 'a') { for (const k in e) if (e[k] > 0) e[k] *= mod[0]; shift = mod[2]; }
        if (o.label === 'c') { for (const k in e) if (e[k] < 0) e[k] *= mod[1]; }
      }
      return { lab: o.label, eff: e, cond: o.cond, shift };
    });
  }

  const ERA_CARDS = {
    1: () => ['N1', 'C1', 'I1'],
    2: p => ['N2' + p, 'C2', 'I2'], 3: p => ['N3' + p, 'C3', 'R3'],
    4: p => ['N4' + p, 'C4', 'R4', 'I3'], 5: p => ['N5' + p, 'C5', 'R5', 'I4'],
  };
  const TOTAL_DECISIONS = 17;

  function startEra(era) {
    st.era = era; st.eraStartD = st.D.slice();
    const nEv = 1 + (era > 1 && rng() < P.event_extra ? 1 : 0);
    const nCards = era === 1 ? 3 : (era === 2 || era === 3 ? 3 : 4);
    const steps = [];
    if (era === 1) {
      steps.push({ t: 'brief' });
      for (let i = 0; i < nCards; i++) { if (i === 1) steps.push({ t: 'event', slot: 'first' }); steps.push({ t: 'card', i }); }
    } else {
      steps.push({ t: 'event', slot: 'open' }); steps.push({ t: 'brief' });
      for (let i = 0; i < nCards; i++) { if (nEv === 2 && i === 2) steps.push({ t: 'event', slot: 'mid' }); steps.push({ t: 'card', i }); }
    }
    steps.push({ t: 'recap' });
    st.steps = steps; st.si = 0;
  }

  function capCharge(out, bold) {
    if (st.lost) return 0;
    const before = st.cap; let d = 0;
    if (out === 'failure') d = -CAP.fail;
    else if (out === 'partial') d = -CAP.partial;
    else if (out === 'success' && bold) d = Math.min(CAP.start, st.cap + CAP.win) - st.cap;
    st.cap += d;
    if (st.cap <= 0) { st.cap = 0; st.lost = true; st.lostNow = true; }
    return d;
  }

  function materialise(step) {
    if (step.data) return step.data;
    let d;
    if (step.t === 'brief') {
      const mood = posture(st.D);
      if (st.era > 1) st.eraCards = ERA_CARDS[st.era](mood); else st.eraCards = ERA_CARDS[1]();
      d = { t: 'brief', era: st.era, mood, cards: st.eraCards.length };
    } else if (step.t === 'card') {
      const cid = st.eraCards[step.i];
      const base = M.cards[cid].base;
      const options = cardOptions(cid).map(o => ({ ...o, p: oddsFor(st.D, base, o.lab, o.shift) }));
      let ctx = null;
      if (M.prior[cid]) ctx = st.prior[M.prior[cid]] || 'none';
      d = { t: 'card', id: cid, era: st.era, n: st.nDec + 1, options, base, ctxKey: ctx };
    } else if (step.t === 'event') {
      const eid = drawEvent(); const ev = M.events[eid];
      const before = st.D.slice(); st.D = applyShock(st.D, ev);
      const options = ev.options.map(o => ({ lab: o.label, eff: { ...o.effects }, cond: null, shift: 0, p: oddsFor(st.D, .45, o.label, 0) }));
      d = { t: 'event', id: eid, kind: ev.kind, era: st.era, before, options };
    } else if (step.t === 'recap') {
      const before = st.D.slice();
      st.D = eraEnd(st.D);
      let refill = 0;
      if (!st.lost) { const c0 = st.cap; st.cap = Math.min(CAP.start, st.cap + CAP.era); refill = st.cap - c0; }
      d = { t: 'recap', era: st.era, start: st.eraStartD.slice(), before, refill };
    }
    step.data = d; return d;
  }

  function current() {
    if (st.era === 0) return { t: 'idle' };
    if (st.si >= st.steps.length) return { t: 'end' };
    return materialise(st.steps[st.si]);
  }

  function choose(lab, auto) {
    const cur = current();
    const o = cur.options.find(x => x.lab === lab);
    const D0 = st.D.slice();
    let out = 'success', f = 1, u = null;
    if (lab !== 'c') { u = rng(); if (u < o.p) { out = 'success'; f = 1; } else if (u < o.p + (1 - o.p) * 0.4) { out = 'partial'; f = .5; } else { out = 'failure'; f = 0; } }
    st.D = applyEffects(st.D, o.eff, o.cond, lab, f);
    if (cur.t === 'card') { if (Object.values(M.prior).includes(cur.id)) st.prior[cur.id] = lab; st.nDec++; }
    const capBefore = st.cap;
    const capDelta = auto ? 0 : capCharge(out, lab === 'a');
    const res = { kind: cur.t, id: cur.id, lab, out, p: o.p, u, before: D0, after: st.D.slice(), capDelta, capBefore, capAfter: st.cap, lostNow: st.lostNow, auto: !!auto };
    st.hist.push({ kind: cur.t, id: cur.id, lab, out, p: o.p, rolled: lab !== 'c', auto: !!auto, era: st.era });
    st.outcome = res;
    return res;
  }

  function advance() {
    st.lostNow = false; st.outcome = null;
    const step = st.steps[st.si];
    st.si++;
    if (step && step.t === 'recap') {
      if (st.era < 5) startEra(st.era + 1);
    }
  }

  function autoFinish() {
    let guard = 0;
    while (guard++ < 200) {
      const c = current();
      if (c.t === 'end') break;
      if (c.t === 'card' || c.t === 'event') choose('b', true);
      advance();
    }
  }

  function ending() {
    const ds = {}; for (const n of names) ds[n] = dist(st.D, M.scenarios[n]);
    const order = names.slice().sort((a, b) => ds[a] - ds[b]);
    const nearest = order[0], second = order[1];
    const inside = names.filter(n => ds[n] <= R[n]);
    let kind = 'leaning';
    if (inside.length === 1 && inside[0] === nearest) kind = 'clearly';
    else if (ds[second] - ds[nearest] < 0.03) kind = 'between';
    const rolls = st.hist.filter(h => h.rolled);
    const wins = rolls.filter(h => h.out === 'success').length;
    const exp = rolls.reduce((a, h) => a + h.p, 0);
    const luck = wins - exp;
    return { ds, order, nearest, second, kind, rolls: rolls.length, wins, luckTail: luck < -1.2 ? 'low' : luck > 1.2 ? 'high' : 'mid', D: st.D.slice() };
  }

  return { st, M, dist, g, posture, startEra, current, choose, advance, autoFinish, ending, names, R, TOTAL_DECISIONS, oddsFor };
}

if (typeof module !== 'undefined') module.exports = { makeEngine, mulberry32 };
