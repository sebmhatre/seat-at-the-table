// Builds the engine's model from a game's files: the categories (content/dials.yaml), the endings
// (content/futures.yaml), the rules (model/rules.yaml) and the decisions (content/decisions/*.yaml). Files name
// categories by id or name; the engine numbers them 1..count in file order. Throws a plain-English error for a
// category or ending it does not know.
import type { CardModel, DialsModel, Effects, EventModel, Label, Line, Model, OptionModel, Outcome, Params, Roles, WeightTerm } from './types.ts';

// content/dials.yaml: "1" -> { id: calm, name: "Calm between big powers", start: 2, weight: 2, ... }
export type DialNames = Record<string, { name: string; id?: string; start?: number; weight?: number }>;
export type EffectsText = Record<string, number | string | (number | string)[]>; // category id or name -> change or effect word (a list for a gain and a cost)
export type FuturesText = Record<string, { target?: Record<string, number>; radius?: number }>;

const OUTS: Outcome[] = ['success', 'partial', 'failure'];

// A category by id, name or number (1..count).
export function dialLookup(names: DialNames) {
  const keys = Object.keys(names).sort((x, y) => Number(x) - Number(y));
  const by = new Map<string, number>();
  keys.forEach((k, i) => { by.set(names[k].name, i + 1); if (names[k].id) by.set(names[k].id!, i + 1); by.set(String(i + 1), i + 1); });
  return (name: unknown, where: string): number => {
    const k = by.get(String(name));
    if (k === undefined) throw new Error(`${where}: there is no category (dial) called "${name}". Categories are in content/dials.yaml.`);
    return k;
  };
}

// A game's rules file (model/rules.yaml: rounds, roles, optionRoles, chance, ending and a rules block where each rule
// has on: true or false) in the engine's flat form. A rule switched off becomes its "does nothing" setting.
export const RULES = ['capital', 'moodGains', 'conditions', 'trustFeedback', 'failPenalty', 'lowTrustCaps', 'roundFeedback', 'drift', 'secondLooks', 'events'];
export function flatRules(file: Record<string, any>): Record<string, any> {
  const R = file.rules ?? {}, on = (k: string) => R[k] !== undefined && R[k].on !== false;
  const body = (k: string) => { const { on: _on, ...rest } = R[k] ?? {}; void _on; return rest; };
  const unknown = Object.keys(R).filter((k) => !RULES.includes(k));
  if (unknown.length) throw new Error(`model/rules.yaml: rules has an unknown rule "${unknown[0]}". The rules are ${RULES.join(', ')}.`);
  const cap = body('capital'), mg = body('moodGains'), rf = body('roundFeedback'), ev = body('events');
  const schedule = file.rounds?.schedule ?? {};
  return {
    certain: file.uncertainty === 'certain', checks: { trends: file.checks?.trends !== false, pictures: file.checks?.pictures !== false, story: file.checks?.story !== false }, scales: { effects: file.scales?.effects ?? {}, chances: file.scales?.chances ?? {} }, schedule, moodThreshold: file.rounds?.moodThreshold ?? 2.5,
    totalDecisions: file.rounds?.decisions ?? Object.values<string[]>(schedule).reduce((n, l) => n + l.length, 0),
    roles: file.roles, optionRoles: file.optionRoles ?? {},
    partialShare: file.chance?.partialShare ?? 0.4, betweenGap: file.ending?.betweenGap ?? 0.03, luckMargin: file.ending?.luckMargin ?? 1.2,
    capitalOn: on('capital'), capitalSetting: cap.setting ?? 'D',
    capitalSettings: on('capital') ? cap.settings : { D: { start: 8, fail: 0, partial: 0, win: 0, era: 0 } },
    moodGain: on('moodGains') ? { perGauge: mg.perGauge, min: mg.min, max: mg.max } : { perGauge: 0, min: 1, max: 1 },
    effect_scale: on('moodGains') ? mg.scale ?? 1 : 1,
    conditions: on('conditions') ? body('conditions') : {},
    trustFeedback: on('trustFeedback') ? { dials: body('trustFeedback').from ?? [], share: body('trustFeedback').share ?? 0 } : { dials: [], share: 0 },
    fail_trust: on('failPenalty') ? body('failPenalty').amount ?? 0 : 0,
    lowTrust: on('lowTrustCaps') ? body('lowTrustCaps') : { atOrBelow: -1, caps: [], max: 5 },
    fb_up: rf.up ?? 0, fb_dn: rf.down ?? 0, feedbackCalm: rf.calmAtOrAbove ?? 3.0, feedbackTense: rf.tenseBelow ?? 2.0,
    feedback: on('roundFeedback') ? { up: rf.lifts ?? [], down: rf.drops ?? [] } : { up: [], down: [] },
    drift: on('drift') ? body('drift') : {},
    secondLooks: on('secondLooks'), secondLookBy: body('secondLooks').by ?? 'option',
    eventsOn: on('events'), eventPool: on('events') ? ev.pool ?? [] : [], event_extra: ev.secondEventChance ?? 0,
    eventsAfterFirstDecision: ev.firstAfterFirstDecision ?? true, shock_scale: ev.shockScale ?? 1, luckScale: ev.luckScale ?? 1, neg_event_bias: ev.negativeBias ?? 1,
  };
}

// The categories and endings, and the rules with their categories resolved to numbers. `file` is the rules file
// (model/rules.yaml); a file already in flat form (as older layouts and tests build) is taken as it is.
export function buildWorld(names: DialNames, futures: FuturesText, rulesFile: Record<string, any>): { dials: DialsModel; params: Params } {
  const file = rulesFile.rules || rulesFile.rounds ? flatRules(rulesFile) : rulesFile;
  const keys = Object.keys(names).sort((x, y) => Number(x) - Number(y));
  const dial = dialLookup(names);
  const ids = keys.map((k) => names[k].id ?? k);
  const num = (v: unknown, where: string) => { if (typeof v !== 'number' || !Number.isFinite(v)) throw new Error(`${where} must be a number.`); return v; };
  const start = keys.map((k) => num(names[k].start, `content/dials.yaml: category "${ids[keys.indexOf(k)]}" start`));
  const weights = keys.map((k) => num(names[k].weight, `content/dials.yaml: category "${ids[keys.indexOf(k)]}" weight`));
  const scenarios: DialsModel['scenarios'] = {}, radius: DialsModel['radius'] = {};
  for (const [f, x] of Object.entries(futures)) {
    const t: number[] = Array(keys.length).fill(NaN);
    for (const [k, v] of Object.entries(x.target ?? {})) t[dial(k, `content/futures.yaml: ending "${f}" target`) - 1] = num(v, `Ending "${f}" target for "${k}"`);
    const gap = t.findIndex((v) => Number.isNaN(v));
    if (gap >= 0) throw new Error(`content/futures.yaml: ending "${f}" has no target for the category "${ids[gap]}".`);
    scenarios[f] = t; radius[f] = num(x.radius, `content/futures.yaml: ending "${f}" radius`);
  }
  const at = (where: string) => (v: unknown) => dial(v, `model/rules.yaml: ${where}`);
  const byKey = (o: Record<string, any> | undefined, where: string) => Object.fromEntries(Object.entries(o ?? {}).map(([k, v]) => [String(at(where)(k)), v]));
  const r = file.roles ?? {};
  const roles: Roles = {
    mood: (r.mood ?? []).map(at('roles.mood')), institutions: r.institutions ? at('roles.institutions')(r.institutions) : null,
    trust: r.trust ? at('roles.trust')(r.trust) : null, tension: (r.tension ?? r.mood ?? []).map(at('roles.tension')),
  };
  const params = {
    ...file,
    drift: byKey(file.drift, 'drift'), conditions: byKey(file.conditions, 'conditions'),
    trustFeedback: { ...file.trustFeedback, dials: (file.trustFeedback?.dials ?? []).map(at('trustFeedback.dials')) },
    lowTrust: { ...file.lowTrust, caps: (file.lowTrust?.caps ?? []).map(at('lowTrust.caps')) },
    feedback: { up: (file.feedback?.up ?? []).map(at('feedback.up')), down: (file.feedback?.down ?? []).map(at('feedback.down')) },
    roles,
  } as Params;
  return { dials: { count: keys.length, ids, start, weights, scenarios, radius }, params };
}

// A word from a scale (case and spaces ignored) as its number; a number as it is.
export type Scale = Record<string, number> | undefined;
const norm = (w: string) => w.trim().toLowerCase().replace(/\s+/g, ' ');
export function fromScale(v: unknown, scale: Scale, what: string, where: string): number {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'string') {
    const hit = Object.entries(scale ?? {}).find(([k]) => norm(k) === norm(v));
    if (hit) return hit[1];
    const words = Object.keys(scale ?? {});
    throw new Error(`${where}: "${v}" is not a number${words.length ? ` or one of the ${what} words (${words.join(', ')})` : ` (model/rules.yaml has no ${what} words under scales)`}.`);
  }
  throw new Error(`${where}: "${v}" must be a number${scale ? ` or a ${what} word` : ''}.`);
}

// An outcome's effects as lines. A change can be a number or an effect word (scales.effects).
export function linesOf(effects: EffectsText | null | undefined, dial: (n: unknown, w: string) => number, where: string, words?: Scale): Line[] {
  const out: Line[] = [];
  for (const [name, v] of Object.entries(effects ?? {})) {
    const k = dial(name, where);
    for (const x of Array.isArray(v) ? v : [v]) out.push([k, fromScale(x, words, 'effect', `${where}, ${name}`)]);
  }
  return out;
}

function options(id: string, d: any, dial: ReturnType<typeof dialLookup>, scales: Params['scales']): OptionModel[] {
  // Options in file order, of any id (2042: a, b, c), each with a role (params.optionRoles).
  return (Object.keys(d.options ?? {}) as Label[]).map((label) => {
    const o = d.options[label];
    const outcomes: OptionModel['outcomes'] = {};
    for (const out of OUTS) if (o.outcomes?.[out]) outcomes[out] = linesOf(o.outcomes[out].effects, dial, `Decision ${id}, option ${label}, ${out}`, scales?.effects);
    return {
      label, role: o.role ?? '', chance: o.chance === undefined ? 1 : fromScale(o.chance, scales?.chances, 'chance', `Decision ${id}, option ${label}, chance`),
      partialShare: o.partial_share, cost: o.cost, outcomes,
      cond: o.condition ? dial(o.condition, `Decision ${id}, option ${label}, condition`) : null,
    };
  });
}

// The whole model, from a game's files.
export function buildModel(decisions: Record<string, any>, names: DialNames, futures: FuturesText, paramsFile: Record<string, any>): Model {
  const { dials, params } = buildWorld(names, futures, paramsFile);
  return assembleModel(decisions, names, dials, params);
}

// The decisions, on a world already built (also used to rebuild models from older layouts, in tests).
export function assembleModel(decisions: Record<string, any>, names: DialNames, dials: DialsModel, params: Params): Model {
  const dial = dialLookup(names);
  const cards: Record<string, CardModel> = {}, events: Record<string, EventModel> = {};
  for (const [id, d] of Object.entries(decisions)) {
    if (d.type === 'event') {
      const terms: WeightTerm[] = (d.likelihood?.terms ?? []).map((t: any) => ({ ...t, dial: dial(t.dial, `Event ${id}, likelihood`) }));
      const shock: Effects = {};
      for (const [k, v] of linesOf(d.shock_effects, dial, `Event ${id}, shock_effects`, params.scales?.effects)) shock[k] = v;
      events[id] = {
        kind: d.kind, resilienceDial: dial(d.resilience_dial, `Event ${id}, resilience_dial`), shock,
        weight: { base: d.likelihood?.base ?? 1, terms }, options: options(id, d, dial, params.scales),
      };
    } else {
      const card: CardModel = { era: d.era, options: options(id, d, dial, params.scales) };
      const look = d.second_look;
      if (look) {
        const mod: Record<string, [number, number, number]> = {};
        for (const [k, m] of Object.entries<any>(look.earlier_choice ?? {})) mod[k] = [m.option_a_gains ?? 1, m.option_c_costs ?? 1, m.option_a_chance ?? 0];
        card.secondLook = { after: look.after, mod };
      }
      cards[id] = card;
    }
  }
  return { dials, cards, events, params };
}
