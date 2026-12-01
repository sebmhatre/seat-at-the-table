// The model format before session 6 (model/cards.json and model/events.json, now only in git history): one
// effect list per option, with half wins and failures derived from it by engine rules. Converts it to the
// current format, with explicit success, partial and failure effects. Used once to write content/decisions/
// (session 6, Stage A), and by tests/unit/parity.test.ts to run the prototype's model on today's engine.
import type { Label, Line, Model, OptionModel, Outcome, Params } from '../../src/engine/types.ts';

// The old parameters that the explicit effects now carry, plus the old odds and condition names.
export interface LegacyParams extends Record<string, any> {
  boldWin: number; failBack: number; eventAScale: number; neg_scale: number; oddsMood: number; odds_shift: number;
  optionC: { gainScale: number; costScale: number; moodFree: boolean };
}
type LegacyOption = { label: Label; effects: Record<string, number>; cond?: 'cap' | 'd1' | null; rollBase?: number };

const COND: Record<string, number> = { cap: 14, d1: 1 };
const round = (x: number) => Math.round(x * 1e10) / 1e10;
const FACTOR: Record<Outcome, number> = { success: 1, partial: 0.5, failure: 0 };

// The explicit effects of one outcome, as the old engine applied them (before mood and conditions).
export function explicitLines(eff: Record<string, number>, label: Label, out: Outcome, isEvent: boolean, P: LegacyParams): Line[] {
  const f = FACTOR[out];
  let kb = 1;
  if (label === 'a' && f > 0) kb = P.boldWin;
  if (label === 'a' && isEvent) kb *= P.eventAScale;
  if (label === 'c') kb *= P.optionC.gainScale;
  const neg = P.neg_scale * (label === 'c' ? P.optionC.costScale : 1);
  const lines: Line[] = [];
  for (const [k, v] of Object.entries(eff)) {
    if (v > 0) { const g = round(v * f * kb); if (g) lines.push([+k, g]); }
    else if (v < 0) lines.push([+k, round(v * neg)]);
  }
  // A failed bold option backfires: the dials it aimed to raise fall back a little.
  if (label === 'a' && f === 0 && P.failBack) for (const [k, v] of Object.entries(eff)) if (v > 0) lines.push([+k, round(-v * P.failBack)]);
  // Cuts to fairness (10) or information (13) also cost trust, whatever the outcome.
  const s = (eff[10] || 0) + (eff[13] || 0);
  if (s < 0) {
    const t = round(0.3 * s), i = lines.findIndex(([k, v]) => k === 12 && v < 0 && (eff[12] ?? 0) < 0);
    if (i >= 0) lines[i] = [12, round(lines[i][1] + t)]; else lines.push([12, t]);
  }
  return lines;
}

function option(o: LegacyOption, chance: number, isEvent: boolean, P: LegacyParams): OptionModel {
  const outcomes: OptionModel['outcomes'] = {};
  for (const out of (chance < 1 ? ['success', 'partial', 'failure'] : ['success']) as Outcome[])
    outcomes[out] = explicitLines(o.effects, o.label, out, isEvent, P);
  return { label: o.label, role: ({ a: 'bold', b: 'steady', c: 'alone' } as Record<string, string>)[o.label], chance, partialShare: P.partialShare, cond: o.cond ? COND[o.cond] : null, outcomes };
}

// Old chances: option a the debate's base (events 0.45), b 0.85, c certain unless it has a rollBase.
export function convertOptions(item: any, isEvent: boolean, P: LegacyParams): OptionModel[] {
  return item.options.map((o: LegacyOption) =>
    option(o, o.label === 'a' ? (isEvent ? 0.45 : item.base) : o.label === 'b' ? 0.85 : o.rollBase ?? 1, isEvent, P));
}

// The roles and round feedback the engine had built in before they became data (session 6, engine stage 3).
export const LEGACY_WORLD = {
  roles: { mood: [1, 12], institutions: 14, trust: 12, tension: [1, 3, 12] },
  feedback: { up: [1, 2, 3, 12, 14], down: [1, 2, 3, 12] },
};

// Option roles from the rules the old parameters tied to letters (before engine stage 4).
export function legacyOptionRoles(P: { odds: Record<string, unknown>; optionC: { moodFree: boolean } }) {
  return {
    bold: { odds: P.odds.a, failPenalty: true, secondLook: 'gains' },
    steady: { odds: P.odds.b, autopilot: true },
    alone: { odds: P.odds.c, moodFree: P.optionC.moodFree, secondLook: 'costs' },
  };
}
export const LETTER_ROLES: Record<string, string> = { a: 'bold', b: 'steady', c: 'alone' };

// The old parameters, with the folded ones removed and the rules named.
export function convertParams(P: LegacyParams, eventPool: string[]): Params {
  const { boldWin, failBack, eventAScale, neg_scale, oddsMood, odds_shift, optionC, odds, ...rest } = P as any;
  void odds;
  void boldWin; void failBack; void eventAScale; void neg_scale;
  return {
    ...(rest as any),
    optionRoles: {
      bold: { odds: { mood: oddsMood, institutions: 0.05, bonus: odds_shift, min: 0.08, max: 0.9 }, failPenalty: true, secondLook: 'gains' },
      steady: { odds: { mood: 0.05, institutions: 0, bonus: 0, min: 0.6, max: 0.95 }, autopilot: true },
      alone: { odds: { mood: 0.05, institutions: 0, bonus: 0, min: 0.3, max: 0.95 }, moodFree: optionC.moodFree, secondLook: 'costs' },
    },
    moodGain: { perGauge: 0.35, min: 0.5, max: 1.4 },
    conditions: { 1: { below: 2.5, scale: 0.6 }, 14: { below: 2.5, scale: 0.7 } },
    trustFeedback: { dials: [10, 13], share: 0.3 },
    lowTrust: { atOrBelow: 2.0, caps: [4, 15], max: 3.5 },
    eventPool,
    roles: (rest as any).roles ?? LEGACY_WORLD.roles,
    feedback: (rest as any).feedback ?? LEGACY_WORLD.feedback,
  };
}

// A whole old-format model (as reference/model6.json) in today's format.
export function convertModel(old: { dials: any; cards: Record<string, any>; events: Record<string, any>; params: LegacyParams }): Model {
  const cards: Model['cards'] = {}, events: Model['events'] = {};
  for (const [id, c] of Object.entries(old.cards))
    cards[id] = { era: c.era, options: convertOptions(c, false, old.params), ...(c.secondLook ? { secondLook: c.secondLook } : {}) };
  for (const [id, e] of Object.entries(old.events))
    events[id] = { kind: e.kind, resilienceDial: e.resilienceDial, shock: e.shock, weight: e.weight, options: convertOptions(e, true, old.params) };
  const dials = { ...old.dials, radius: old.dials.radius ?? old.params.endingRadius, ids: old.dials.ids ?? old.dials.start.map((_: number, i: number) => String(i + 1)) };
  return { dials, cards, events, params: convertParams(old.params, Object.keys(old.events)) };
}
