// What an outcome did and why (the outcome screen, session 6 D1), and how the game ended (the story ending, D2).
// Pure helpers over the engine; every word comes from content/ (ui.yaml outcome, ending.yaml story).
import { content, fill } from '../content/index.ts';
import { gauge, model, type ChoiceResult, type Engine, type FutureId, type HistoryEntry, type Label } from '../engine/index.ts';
import { lookKey, lookRow } from '../engine/engine.ts';
import { avg, dialWord, distances, label } from './format.ts';

const C = content;
const O = () => C.ui.outcome;
const E = () => C.ending.story;
// The start of a line in capitals (lists of cluster names can open a sentence).
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const list = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} ${label('listAnd')} ${xs[xs.length - 1]}`);

// ---------------------------------------------------------------- what changed
export interface Change { k: number; d: number; line: string }
// The biggest dial changes (at most n), each as words: "Calm between big powers: An uneasy peace to Real calm".
export function biggestChanges(before: number[], after: number[], n = 4): Change[] {
  const out: Change[] = [];
  for (let k = 1; k <= model.dials.count; k++) { const d = after[k - 1] - before[k - 1]; if (Math.abs(d) >= 0.05) out.push({ k, d, line: '' }); }
  out.sort((a, b) => Math.abs(b.d) - Math.abs(a.d));
  return out.slice(0, n).map((c) => {
    const from = dialWord(c.k, before[c.k - 1]), to = dialWord(c.k, after[c.k - 1]), dial = C.dials[c.k].name;
    const line = from !== to ? fill(O().changeFromTo, { dial, from, to }) : fill(c.d > 0 ? O().changeSameUp : O().changeSameDown, { dial, word: from });
    return { ...c, line };
  });
}

// The five clusters before and after: their short name, value after, and direction.
export interface ClusterMove { id: string; short: string; v: number; dir: 'up' | 'down' | 'flat' }
export function clusterMoves(before: number[], after: number[]): ClusterMove[] {
  return C.clusters.clusters.map((cl: { id: string; dials: number[] }, i: number) => {
    const a = avg(after, cl.dials), d = a - avg(before, cl.dials);
    return { id: cl.id, short: C.clusters.short[i] as string, v: a, dir: d > 0.04 ? 'up' : d < -0.04 ? 'down' : 'flat' };
  });
}

// ---------------------------------------------------------------- why it went this way
// The odds, the roll, and the world conditions that moved the chance or the size of the gains.
export function whyLines(res: ChoiceResult, oddsWordOf: (p: number) => string, shift = 0, cond: number | null = null): string[] {
  const P = model.params, role = P.optionRoles[res.role] ?? {}, r = role.odds ?? { mood: 0, institutions: 0 }, D = res.before, lines: string[] = [];
  // Certain mode: no odds or roll to explain, only what shaped the gains.
  if (!P.certain) lines.push(fill(O().whyOdds, { word: oddsWordOf(res.p), pct: Math.round(res.p * 100) }));
  if (res.u !== null) {
    const lucky = (res.out === 'success' && res.p < 0.5) || (res.out !== 'failure' && res.p < 0.3);
    const unlucky = (res.out === 'failure' && res.p >= 0.5) || (res.out === 'partial' && res.p >= 0.8);
    lines.push(lucky ? O().rollWell : unlucky ? O().rollBadly : O().rollExpected);
  }
  const I = P.roles.institutions, mood = r.mood * (gauge(D) - 2.5), inst = I ? r.institutions * (D[I - 1] - 2.5) : 0;
  if (!P.certain) {
    if (mood <= -0.03) lines.push(O().moodLow); else if (mood >= 0.03) lines.push(O().moodHigh);
    if (inst <= -0.03) lines.push(O().instLow); else if (inst >= 0.03) lines.push(O().instHigh);
    if (shift <= -0.03) lines.push(O().earlierHurt); else if (shift >= 0.03) lines.push(O().earlierHelped);
  }
  // Gains (not option c's, which do not depend on the mood) grow or shrink with the mood; a condition can cut them.
  if (res.out !== 'failure') {
    const G = P.moodGain, m = Math.min(G.max, Math.max(G.min, G.perGauge * gauge(D))) * P.effect_scale;
    if (!role.moodFree) { if (m <= 0.85) lines.push(O().gainsShrank); else if (m >= 1.15) lines.push(O().gainsGrew); }
    if (cond !== null && D[cond - 1] < P.conditions[cond].below) lines.push(fill(O().conditionCut, { dial: C.dials[cond].name }));
  }
  return lines;
}

// ---------------------------------------------------------------- what it sets up
// Only where a later debate takes a second look at this one (N1 -> R3, N2O -> R4, C3 -> R5).
export function setsUp(id: string, lab: Label, out: ChoiceResult['out']): { ask: string; line: string } | null {
  const role = model.cards[id]?.options.find((o) => o.label === lab)?.role ?? '';
  const later = Object.entries(model.cards).find(([, c]) => c.secondLook?.after === id);
  if (!later) return null;
  const [rid, card] = later, key = model.params.secondLookBy === 'outcome' ? lookKey(lab, out, role) : lab;
  const row = card.secondLook!.mod[lookRow(model.cards[id], card.secondLook!.mod, key)];
  const line = !row ? '' : row[2] > 0 ? O().setsUpEasier : row[2] < 0 ? O().setsUpHarder : O().setsUpSame;
  return { ask: C.decisions[rid].ask, line };
}

// ---------------------------------------------------------------- the ending
export function endingStory(en: ReturnType<Engine['ending']>) {
  const s = E()[en.nearest][en.kind];
  const names = { name: C.futures[en.nearest].name, other: C.futures[en.second].name };
  return { headline: fill(s.headline, names), text: fill(s.text, names) };
}

// The (up to) three choices, made while holding the seat, that moved the world most, in the order they happened.
export function turningPoints(hist: HistoryEntry[], n = 3) {
  return hist.map((h, i) => ({ h, i })).filter(({ h }) => !h.auto && (h.moved ?? 0) > 0)
    .sort((a, b) => (b.h.moved ?? 0) - (a.h.moved ?? 0)).slice(0, n).sort((a, b) => a.i - b.i)
    .map(({ h }) => {
      const d = C.decisions[h.id], t = d.options[h.lab].outcomes[h.out];
      return { id: h.id, era: h.era, title: (d.type === 'event' ? d.title : d.ask) as string, legacy: (t.legacy || t.story) as string };
    });
}

// Momentum: one more era of drift and feedback with no new decisions. Not a forecast.
export function momentum(engine: Engine) {
  const D = engine.st.D, next = engine.eraEnd(D), M = E().momentum;
  const moves = clusterMoves(D, next);
  // Clusters by their short names (Peace, Planet...), which list cleanly.
  const names = (dir: string) => moves.filter((m) => m.dir === dir).map((m) => m.short);
  const rise = names('up'), fall = names('down');
  const lines: string[] = [];
  if (rise.length) lines.push(cap(fill(M.rise, { list: list(rise) })));
  if (fall.length) lines.push(cap(fill(M.fall, { list: list(fall) })));
  if (!rise.length && !fall.length) lines.push(M.flat);
  const now = distances(D), then = distances(next);
  // If the closest future stays the same, say so; otherwise name the one the world moves toward most.
  const nearest = (d: Record<FutureId, number>) => (Object.keys(d) as FutureId[]).sort((a, b) => d[a] - d[b])[0];
  const stays = nearest(now) === nearest(then);
  const toward = stays ? nearest(then) : (Object.keys(now) as FutureId[]).sort((a, b) => (then[a] - now[a]) - (then[b] - now[b]))[0];
  lines.push(fill(stays ? M.stay : M.toward, { name: C.futures[toward].name }));
  const g = gauge(D);
  const change = !model.params.roles.mood.length ? '' : g >= 3.0 ? M.changeHigh : g < 2.0 ? M.changeLow : M.changeMid;
  return { lines, change, toward };
}

// The epilogue for a lost seat: what the autopilot years did.
export function epilogue(engine: Engine): string[] | null {
  const st = engine.st;
  if (!st.lost || !st.lostD) return null;
  const n = st.hist.filter((h) => h.auto).length, L = E().lost, moves = clusterMoves(st.lostD, st.D);
  const names = (dir: string) => moves.filter((m) => m.dir === dir).map((m) => m.short);
  const rise = names('up'), fall = names('down');
  const lines = [fill(n === 1 ? L.one : L.many, { n })];
  lines.push(rise.length && fall.length ? fill(L.both, { rise: list(rise), fall: list(fall) }) : rise.length ? fill(L.rose, { list: list(rise) }) : fall.length ? fill(L.fell, { list: list(fall) }) : L.flat);
  return lines;
}
