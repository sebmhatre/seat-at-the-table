// The AI Futures model, built from the game's files (games/ai-futures/content and model; build plan step 1).
// Pure: it takes the parsed YAML and returns the resolved model, with effect words turned into numbers and the
// derived tags and national-share flags worked out. src/futures/validate.ts checks the files first; this file
// assumes they passed. No text is invented here: names and labels come from the files.

// The parsed files, by name: content files by file name, model/rules.yaml as 'rules', decisions by id.
export interface FutureFiles {
  world: any; loops: any; scenarios: any; groups: any; endings: any; commitments: any; rules: any; ui?: any; starts?: any; quotes?: any;
  decisions: Record<string, any>;
}

// A condition, as written in the files (model/rules.yaml lists the forms). The model core interprets them.
export type Test = Record<string, any>;

export interface Change { change: number; full: boolean } // full: reaches a global variable without the national share
export type Effects = Record<string, Change>;

export interface Option {
  key: string;               // D09-A, EV07-B
  decision: string;          // D09
  letter: string;            // A
  label: string;
  collective: boolean;
  national: boolean;
  tags: string[];            // written (technical, approval, safeguards) and derived (confrontsPower, switching, collective, raisesAdoption)
  lockIn: 'political' | 'operational' | null;
  cost: { budget: number; capacity: number };
  feasibility: string | null; // a level in rules.feasibility.levels; null for a certain surprise response
  modifiers: { when: Test[]; add: number }[];
  works: Effects;
  half: Effects;
  fails: Effects;
  letDownScale: number;      // 1, or 2 for "supporters −some"
  pleases: string[];
  angers: Record<string, number>;
  asymmetries: Record<string, number>;
  programme: { id: string; name: string; ongoing: Record<string, number>; tags: string[] } | null;
  commitment: string | null;
  flags: { works: string[]; half: string[]; fails: string[] };
  backing: Test[] | null;    // table options: what backs them at home
  closedWhen: { when: Test[]; reason: string } | null;
  worksIf: Test[] | null;
  next: Record<string, any>;
  lapse: boolean;            // an election response that lets the UK's commitments lapse
  what: string; hard: string;                  // what it means in practice; why it is hard, or easy
  case: string; upside: string; risk: string;   // who backs it and why; what it could lead to, good and bad
  stories: { works: string; half: string; fails: string };  // what happened, in real-world terms
  ideas: string[];           // key ideas the option illustrates (content/ui.yaml ideas)
  onlyWhen: Test[] | null;   // shown only while this holds (the radical options: { window: true })
  radical: boolean;          // a radical option, marked as such on the screens
}

export interface Decision {
  id: string; type: 'decision' | 'surprise'; stage: number | null; level: 'home' | 'table' | null;
  title: string; question: string; today: string; stakes: string; text: string; options: Option[];
  changes: Effects; tractability: number; likelihood: any; forced: boolean;
  tipping: boolean;                             // a tipping point: its changes depend on readiness (4.8)
  election: boolean;                            // a general-election result (2.7)
  ready: Effects; unready: Effects;
  readyText: string; unreadyText: string; why: string;   // what a tipping point does each way, and why a surprise matters
}

export interface Variable { id: string; name: string; scope: 'global' | 'national'; start: number; good: string; hidden: boolean; driver?: string; neverFalls: boolean }

export interface FuturesModel {
  variables: Record<string, Variable>;
  derived: Record<string, any>;
  uncertain: Record<string, [number, number]>;   // uncertain starting values (3.6a)
  asymmetries: Record<string, { name: string; start: number }>;
  tractability: any;
  loops: Record<string, any>;
  contests: Record<string, any>;
  scenarios: Record<string, any>;
  bands: { low: number; high: number };
  anchors: { low: number; high: number };
  trajectories: string[][];
  groups: Record<string, any>;
  commitments: Record<string, any>;
  endings: any;
  rules: any;
  ui: any;                   // content/ui.yaml: words the model needs, such as why an option is closed
  starts: any;               // content/starts.yaml: the common opening, the UK today and the start worlds (3.6a)
  quotes: any[];             // content/quotes.yaml: quotations for decisions and other moments (6.4)
  decisions: Record<string, Decision>;
  options: Record<string, Option>;
}

// "up some" → +0.5, "down a little" → −0.25, a number as written; { change, full } for a response's full effect.
export function effectNumber(v: unknown, sizes: Record<string, number>): number {
  if (typeof v === 'number') return v;
  const m = /^(up|down) (.+)$/.exec(String(v));
  if (!m || !(m[2] in sizes)) throw new Error(`"${v}" is not an effect word`);
  return (m[1] === 'up' ? 1 : -1) * sizes[m[2]];
}

function effects(raw: any, sizes: Record<string, number>, collective: boolean): Effects {
  const out: Effects = {};
  for (const [k, v] of Object.entries(raw ?? {})) {
    if (k === 'tractability') continue;
    const obj = v && typeof v === 'object' ? (v as any) : null;
    out[k] = { change: effectNumber(obj ? obj.change : v, sizes), full: collective || !!obj?.full };
  }
  return out;
}

function option(decision: any, letter: string, raw: any, rules: any): Option {
  const sizes = rules.scales.sizes;
  const collective = !!raw.collective;
  const works = effects(raw.works, sizes, collective);
  const half = raw.half !== undefined ? effects(raw.half, sizes, collective)
    : Object.fromEntries(Object.entries(works).map(([k, c]) => [k, { ...c, change: c.change * rules.scales.halfWorks }]));
  const tags = [...(raw.tags ?? [])];
  if (raw.lockIn === 'political') tags.push('confrontsPower');
  if (raw.lockIn === 'operational') tags.push('switching');
  if (collective) tags.push('collective');
  if ((works.A?.change ?? 0) > 0) tags.push('raisesAdoption');
  const listOf = (t: any) => (t === undefined ? null : Array.isArray(t) ? t : [t]);
  return {
    key: `${decision.id}-${letter}`, decision: decision.id, letter, label: raw.label,
    collective, national: !!raw.national, tags, lockIn: raw.lockIn ?? null,
    cost: { budget: raw.cost?.budget ?? 0, capacity: raw.cost?.capacity ?? 0 },
    feasibility: raw.feasibility ?? null,
    modifiers: raw.modifiers ?? [],
    works, half, fails: effects(raw.fails, sizes, collective),
    letDownScale: raw.supporters === 'some' ? 2 : 1,
    pleases: raw.pleases ?? [],
    angers: Object.fromEntries(Object.entries(raw.angers ?? {}).map(([g, s]) => [g, sizes[s as string]])),
    asymmetries: raw.asymmetries ?? {},
    programme: raw.programme ? { tags: [], ...raw.programme } : null,
    commitment: raw.commitment ?? null,
    flags: { works: raw.flags?.works ?? [], half: raw.flags?.half ?? [], fails: raw.flags?.fails ?? [] },
    backing: listOf(raw.backing),
    closedWhen: raw.closedWhen ? { when: raw.closedWhen.when, reason: raw.closedWhen.reason } : null,
    worksIf: listOf(raw.worksIf),
    next: raw.next ?? {},
    lapse: !!raw.lapse,
    what: raw.what ?? '', hard: raw.hard ?? '', case: raw.case ?? '', upside: raw.upside ?? '', risk: raw.risk ?? '',
    stories: { works: raw.stories?.works ?? '', half: raw.stories?.half ?? '', fails: raw.stories?.fails ?? '' },
    ideas: raw.ideas ?? [],
    onlyWhen: listOf(raw.onlyWhen), radical: !!raw.radical,
  };
}

export function buildModel(f: FutureFiles): FuturesModel {
  const rules = f.rules;
  const decisions: Record<string, Decision> = {};
  const options: Record<string, Option> = {};
  for (const [id, raw] of Object.entries(f.decisions)) {
    const list = raw.type === 'decision' ? raw.options : raw.responses;
    const opts = Object.entries(list).map(([letter, o]) => option(raw, letter, o, rules));
    for (const o of opts) options[o.key] = o;
    decisions[id] = {
      id, type: raw.type, stage: raw.stage ?? null, level: raw.level ?? null, title: raw.title, question: raw.question ?? '', today: raw.today ?? '', stakes: raw.stakes ?? '', text: raw.text ?? '',
      options: opts, changes: effects(raw.changes, rules.scales.sizes, true),
      tractability: raw.changes?.tractability ?? 0, likelihood: raw.likelihood ?? null, forced: !!raw.forced,
      tipping: !!raw.tipping, election: !!raw.election, ready: effects(raw.ready?.changes, rules.scales.sizes, true), unready: effects(raw.unready?.changes, rules.scales.sizes, true),
      readyText: raw.ready?.text ?? '', unreadyText: raw.unready?.text ?? '', why: raw.why ?? '',
    };
  }
  const variables: Record<string, Variable> = {};
  for (const [id, v] of Object.entries<any>(f.world.variables))
    variables[id] = { id, name: v.name, scope: v.scope, start: v.start, good: v.good, hidden: !!v.hidden, driver: v.driver, neverFalls: !!v.neverFalls };
  return {
    variables, derived: f.world.derived, uncertain: f.world.uncertain ?? {}, asymmetries: f.world.asymmetries, tractability: f.world.tractability,
    loops: f.loops.loops, contests: f.loops.contests,
    scenarios: f.scenarios.scenarios, bands: f.scenarios.bands, anchors: f.scenarios.anchors, trajectories: f.scenarios.trajectories,
    groups: f.groups.groups, commitments: f.commitments.commitments, endings: f.endings, rules, ui: f.ui ?? {}, starts: f.starts ?? { worlds: {} }, quotes: f.quotes?.quotes ?? [], decisions, options,
  };
}

// Applies a patch of dotted paths to a built model ({"rules.surprises.drawChance": 1, ...}), as the studies do, and
// returns it. Used to play the game with trial tuning that is not yet in the files.
export function applyPatch<T>(model: T, patch: Record<string, unknown>): T {
  for (const [path, value] of Object.entries(patch)) {
    const keys = path.split('.'); let o: any = model;
    for (const k of keys.slice(0, -1)) o = o[k];
    o[keys[keys.length - 1]] = value;
  }
  return model;
}
