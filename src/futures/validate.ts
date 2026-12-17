// Checks the AI Futures files (build plan step 1) and reports problems in plain English, as check:content does for
// the dial games. Pure: it takes the parsed files. Errors stop the check; warnings do not.
import { effectNumber, type FutureFiles } from './model.ts';

const DECISION_FIELDS = new Set(['label', 'from', 'collective', 'national', 'tags', 'lockIn', 'cost', 'feasibility', 'modifiers',
  'works', 'half', 'fails', 'supporters', 'pleases', 'angers', 'asymmetries', 'programme', 'commitment', 'flags', 'backing',
  'closedWhen', 'worksIf', 'breaks', 'next', 'lapse', 'case', 'upside', 'risk', 'stories', 'what', 'hard', 'ideas',
  'onlyWhen', 'radical']);
const WRITTEN_TAGS = new Set(['technical', 'approval', 'safeguards']);
const CONDITION_KEYS = ['high', 'low', 'above', 'warning', 'qRoseBelow', 'any', 'all'];
const WARNING_LEVELS = ['limited', 'serious', 'critical', 'emergency'];

export function validateFutures(f: FutureFiles): { errors: string[]; warnings: string[] } {
  const errors: string[] = [], warnings: string[] = [];
  const err = (m: string) => errors.push(m), warn = (m: string) => warnings.push(m);
  for (const k of ['world', 'loops', 'scenarios', 'groups', 'endings', 'commitments', 'rules'] as const)
    if (!f[k]) err(`${k === 'rules' ? 'model/rules.yaml' : `content/${k}.yaml`} is missing.`);
  if (errors.length) return { errors, warnings };
  if (f.rules.kind !== 'futures') err('model/rules.yaml must say "kind: futures" for this game.');

  const rules = f.rules, sizes: Record<string, number> = rules.scales?.sizes ?? {};
  const vars = new Set(Object.keys(f.world.variables ?? {}));
  const derived = new Set(Object.keys(f.world.derived ?? {}));
  const asyms = new Set(Object.keys(f.world.asymmetries ?? {}));
  const loops = new Set(Object.keys(f.loops.loops ?? {}));
  const scenarios = new Set(Object.keys(f.scenarios.scenarios ?? {}));
  const groups = new Set(Object.keys(f.groups.groups ?? {}));
  const commitments = new Set(Object.keys(f.commitments.commitments ?? {}));
  const levels = new Set(Object.keys(rules.feasibility?.levels ?? {}));
  const readable = new Set([...vars, ...derived, 'standing', 'Support', 'readiness', 'publicMood']);
  const { min, max } = f.world.scale ?? { min: 1, max: 5 };

  // Options by key, and where each decision sits in the campaign, for references in conditions.
  const optionKeys = new Set<string>(), stageOf: Record<string, number> = {}, levelOf: Record<string, string> = {};
  const programmes = new Set<string>();
  for (const [id, d] of Object.entries<any>(f.decisions)) {
    for (const letter of Object.keys(d.options ?? d.responses ?? {})) optionKeys.add(`${id}-${letter}`);
    if (d.stage) { stageOf[id] = d.stage; levelOf[id] = d.level; }
    for (const o of Object.values<any>(d.options ?? d.responses ?? {})) if (o.programme?.id) programmes.add(o.programme.id);
  }
  const order = (key: string) => { const id = key.split('-')[0]; return (stageOf[id] ?? 99) * 2 + (levelOf[id] === 'table' ? 1 : 0); };

  // A test (model/rules.yaml lists the forms). before: a decision key; references must be to earlier decisions.
  const test = (t: any, where: string, before?: string): void => {
    if (!t || typeof t !== 'object' || Array.isArray(t)) { err(`${where}: a condition must be a map, not ${JSON.stringify(t)}.`); return; }
    if ('any' in t) { (t.any ?? []).forEach((s: any) => test(s, where, before)); return; }
    if ('not' in t) { test(t.not, where, before); return; }
    if ('var' in t) {
      if (!readable.has(t.var)) err(`${where}: unknown variable "${t.var}".`);
      if (!['atLeast', 'atMost', 'below'].some((k) => typeof t[k] === 'number')) err(`${where}: "${t.var}" needs atLeast, atMost or below.`);
      return;
    }
    if ('asym' in t) { if (!asyms.has(t.asym)) err(`${where}: unknown asymmetry "${t.asym}".`); return; }
    if ('scenario' in t || 'routeThrough' in t) {
      for (const s of t.scenario ?? t.routeThrough) if (!scenarios.has(s)) err(`${where}: unknown scenario "${s}".`);
      return;
    }
    if ('inPlace' in t || 'chosen' in t) {
      const key = t.inPlace ?? t.chosen;
      if (!optionKeys.has(key)) err(`${where}: unknown option "${key}".`);
      else if (before && order(key) >= order(before)) err(`${where}: "${key}" does not come before ${before}, so it cannot back or close it.`);
      if (t.result && !['works', 'half', 'fails'].includes(t.result)) err(`${where}: result must be works, half or fails.`);
      return;
    }
    if ('commitment' in t) { if (!commitments.has(t.commitment)) err(`${where}: unknown commitment "${t.commitment}".`); return; }
    if ('programme' in t) { if (!programmes.has(t.programme)) err(`${where}: no option creates the programme "${t.programme}".`); return; }
    if ('occurred' in t) { if (!f.decisions[t.occurred]) err(`${where}: unknown surprise "${t.occurred}".`); return; }
    if ('wasLow' in t) { if (!readable.has(t.wasLow)) err(`${where}: unknown variable "${t.wasLow}".`); return; }
    if ('rose' in t) { if (!vars.has(t.rose)) err(`${where}: unknown variable "${t.rose}".`); return; }
    if ('warning' in t) { if (!WARNING_LEVELS.includes(t.warning)) err(`${where}: unknown warning level "${t.warning}".`); return; }
    if ('betterThanWorld' in t) { for (const v of t.betterThanWorld) if (!vars.has(v)) err(`${where}: unknown variable "${v}".`); return; }
    if (['flag', 'mode', 'collectiveWorked', 'emergency', 'window'].some((k) => k in t)) return;
    err(`${where}: unknown condition ${JSON.stringify(t)}.`);
  };
  const tests = (list: any, where: string, before?: string) =>
    (Array.isArray(list) ? list : [list]).forEach((t: any) => test(t, where, before));

  // A loop condition (content/loops.yaml).
  const condition = (c: any, where: string): void => {
    const k = CONDITION_KEYS.find((x) => c && x in c);
    if (!k) { err(`${where}: unknown loop condition ${JSON.stringify(c)}.`); return; }
    if (k === 'any' || k === 'all') { c[k].forEach((s: any) => condition(s, where)); return; }
    if (k === 'warning') { if (!WARNING_LEVELS.includes(c.warning)) err(`${where}: unknown warning level "${c.warning}".`); return; }
    if (k === 'qRoseBelow') return;
    if (!vars.has(c[k]) && !derived.has(c[k])) err(`${where}: unknown variable "${c[k]}".`);
  };

  const effectMap = (raw: any, where: string, extra: string[] = []) => {
    for (const [k, v] of Object.entries<any>(raw ?? {})) {
      if (!vars.has(k) && !extra.includes(k)) { err(`${where}: unknown variable "${k}".`); continue; }
      if (k === 'tractability' || k === 'standing') { if (typeof v !== 'number') err(`${where}: ${k} must be a number.`); continue; }
      try { effectNumber(v && typeof v === 'object' ? v.change : v, sizes); }
      catch { err(`${where}: "${JSON.stringify(v)}" for ${k} is not an effect (use up or down with a little, some or a lot, or a number).`); }
    }
  };

  // World
  for (const [id, v] of Object.entries<any>(f.world.variables ?? {})) {
    if (typeof v.start !== 'number' || v.start < min || v.start > max) err(`content/world.yaml: ${id} starts outside ${min} to ${max}.`);
    if (!['global', 'national'].includes(v.scope)) err(`content/world.yaml: ${id} needs scope global or national.`);
    if (!['up', 'down', 'none'].includes(v.good)) err(`content/world.yaml: ${id} needs good: up, down or none.`);
    if (!v.name) err(`content/world.yaml: ${id} has no name.`);
  }
  for (const [id, d] of Object.entries<any>(f.world.derived ?? {})) {
    if (!['maxmin', 'maxmean', 'meanmin', 'mean'].includes(d.formula)) err(`content/world.yaml: ${id} has an unknown formula "${d.formula}".`);
    for (const t of d.of ?? []) { const v = typeof t === 'object' ? t.inv : t; if (!vars.has(v)) err(`content/world.yaml: ${id} uses unknown variable "${v}".`); }
  }
  for (const [id, r] of Object.entries<any>(f.world.uncertain ?? {})) {
    const v = f.world.variables?.[id];
    if (!v) err(`content/world.yaml uncertain: unknown variable "${id}".`);
    else if (!Array.isArray(r) || r.length !== 2 || r[0] < min || r[1] > max || r[0] > v.start || r[1] < v.start)
      err(`content/world.yaml uncertain: ${id} needs [low, high] within ${min} to ${max}, around its start ${v.start}.`);
  }
  for (const [id, a] of Object.entries<any>(f.world.asymmetries ?? {}))
    if (typeof a.start !== 'number' || a.start < min || a.start > max) err(`content/world.yaml: asymmetry ${id} starts outside ${min} to ${max}.`);

  // Start worlds (content/starts.yaml)
  for (const [id, w] of Object.entries<any>(f.starts?.worlds ?? {})) {
    if (!w.name || !w.text) err(`content/starts.yaml ${id}: needs a name and a text.`);
    for (const [k, x] of Object.entries<any>({ ...(f.starts?.uk ?? {}), ...(w.values ?? {}) }))
      if ((!vars.has(k) && !asyms.has(k)) || typeof x !== 'number' || x < min || x > max) err(`content/starts.yaml ${id}: "${k}" must be a variable or asymmetry with a value from ${min} to ${max}.`);
  }

  // Loops
  for (const [id, l] of Object.entries<any>(f.loops.loops ?? {})) {
    const where = `content/loops.yaml ${id}`;
    if (!['growth', 'entrenchment', 'correction', 'renewal'].includes(l.family)) err(`${where}: unknown family "${l.family}".`);
    if (!asyms.has(l.tilt)) err(`${where}: unknown tilt asymmetry "${l.tilt}".`);
    for (const c of l.contests ?? []) if (!f.loops.contests?.[c]) err(`${where}: unknown contest "${c}".`);
    (l.when ?? []).forEach((c: any) => condition(c, where));
    for (const [v, m] of Object.entries<any>(l.moves ?? {})) {
      if (!vars.has(v)) err(`${where}: moves unknown variable "${v}".`);
      if (typeof m === 'object' && !(m.times === 'T' || m.times === '1.2-T' || (m.times?.low && vars.has(m.times.low))))
        err(`${where}: ${v} has an unknown "times" (use T, 1.2-T or { low: variable }).`);
    }
  }

  // Scenarios
  const seen = new Set<string>();
  for (const [id, s] of Object.entries<any>(f.scenarios.scenarios ?? {})) {
    const where = `content/scenarios.yaml ${id}`;
    const key = ['C', 'F', 'G'].map((d) => s.states?.[d]).join('/');
    if (!['C', 'F', 'G'].every((d) => ['low', 'high'].includes(s.states?.[d]))) err(`${where}: states needs C, F and G, each low or high.`);
    if (seen.has(key)) err(`${where}: another scenario has the same states (${key}).`);
    seen.add(key);
    for (const l of s.dominant ?? []) if (!loops.has(l)) err(`${where}: unknown dominant loop "${l}".`);
    for (const v of ['A', 'P', 'D', 'S', 'W', 'R']) if (typeof s.reference?.[v] !== 'number') err(`${where}: reference needs ${v}.`);
  }
  if (seen.size !== 8) err(`content/scenarios.yaml: there must be eight scenarios, one for each combination of states (found ${seen.size}).`);
  for (const t of f.scenarios.trajectories ?? []) for (const s of t) if (!scenarios.has(s)) err(`content/scenarios.yaml: a trajectory names unknown scenario "${s}".`);

  // Groups
  for (const [id, g] of Object.entries<any>(f.groups.groups ?? {})) {
    const where = `content/groups.yaml ${id}`;
    if (!g.name || !g.short) err(`${where}: needs a name and a short name.`);
    for (const t of g.weight ?? []) {
      if (t.var && !vars.has(t.var) && !asyms.has(t.var)) err(`${where}: weight uses unknown "${t.var}".`);
      if (t.recentEvent) for (const e of t.recentEvent) if (!f.decisions[e]) err(`${where}: weight names unknown surprise "${e}".`);
    }
    for (const part of ['help', 'trouble']) {
      if (!g[part]?.name) err(`${where}: ${part} needs a name.`);
      effectMap(g[part]?.effects, `${where} ${part}`, ['standing']);
    }
  }

  // Rules: the campaign schedule
  (rules.stages ?? []).forEach((s: any, i: number) => {
    for (const lvl of ['home', 'table']) {
      const d = f.decisions[s[lvl]];
      if (!d) err(`model/rules.yaml: stage ${i + 1} names unknown decision "${s[lvl]}".`);
      else if (d.stage !== i + 1 || d.level !== lvl) err(`${s[lvl]}: the schedule puts it at stage ${i + 1} (${lvl}), but its file says stage ${d.stage} (${d.level}).`);
    }
  });
  for (const lv of Object.values<any>(rules.feasibility?.levels ?? {}))
    if (!Array.isArray(lv) || lv.length !== 3 || lv.reduce((a: number, b: number) => a + b, 0) !== 100) err('model/rules.yaml: each feasibility level needs works, half and fails adding to 100.');

  // Decisions and surprises
  const scheduled = new Set((rules.stages ?? []).flatMap((s: any) => [s.home, s.table]));
  for (const [id, d] of Object.entries<any>(f.decisions)) {
    const file = `content/decisions/${id}.yaml`;
    if (d.id !== id) err(`${file}: its id is "${d.id}".`);
    if (!d.title) err(`${file}: no title.`);
    const isDecision = d.type === 'decision';
    if (!isDecision && d.type !== 'surprise') { err(`${file}: type must be decision or surprise.`); continue; }
    if (isDecision && !scheduled.has(id)) err(`${file}: not in the campaign schedule (model/rules.yaml stages).`);
    if (!isDecision && d.tipping) {
      for (const part of ['ready', 'unready']) {
        if (!d[part]?.changes) err(`${file}: a tipping point needs ${part} changes.`);
        else effectMap(d[part].changes, `${file} ${part}`);
      }
      if (Object.keys(d.changes ?? {}).length) err(`${file}: a tipping point's changes belong under ready and unready.`);
    }
    if (!isDecision) {
      effectMap(d.changes, file, ['tractability']);
      if (!d.forced) {
        if (!d.likelihood) err(`${file}: a drawn surprise needs a likelihood.`);
        else {
          for (const part of ['requires', 'strong', 'protection']) tests(d.likelihood[part] ?? [], `${file} likelihood ${part}`);
          for (const s of d.likelihood.scalesWhen ?? []) tests(s.when, `${file} likelihood scalesWhen`);
          for (const env of Object.keys(d.likelihood.environment ?? {})) if (!f.world.tractability?.environments?.[env]) err(`${file}: unknown environment "${env}".`);
        }
      }
    }
    const opts = Object.entries<any>((isDecision ? d.options : d.responses) ?? {});
    // Options A, B and C, plus a fourth, D, only when it is shown under a condition (the radical options, 17 December 2026).
    const letters = opts.map(([k]) => k).join();
    if (isDecision && letters !== 'A,B,C' && !(letters === 'A,B,C,D' && d.options.D?.onlyWhen)) err(`${file}: a decision needs options A, B and C (and D only with onlyWhen).`);
    if (!isDecision && opts.length < 2) err(`${file}: a surprise needs at least two responses.`);
    if (isDecision && d.level === 'table') {
      if (!opts.some(([, o]) => o.collective)) err(`${file}: a table decision needs at least one collective option.`);
      // Guidance, not a rule (owner, 17 December 2026): a national option gives the player a way not to commit.
      if (!opts.some(([, o]) => o.national)) warn(`${file}: no national option, so the player cannot decline to commit.`);
    }
    for (const [letter, o] of opts) {
      const key = `${id}-${letter}`, where = `${file} option ${letter}`;
      for (const k of Object.keys(o)) if (!DECISION_FIELDS.has(k)) err(`${where}: unknown field "${k}".`);
      if (!o.label) err(`${where}: no label.`);
      for (const c of Object.keys(o.cost ?? {})) if (!['budget', 'capacity'].includes(c) || !Number.isInteger(o.cost[c]) || o.cost[c] < 0) err(`${where}: cost "${c}" must be budget or capacity, a whole number.`);
      if (isDecision && !levels.has(o.feasibility)) err(`${where}: feasibility "${o.feasibility}" is not a level in model/rules.yaml.`);
      if (!isDecision && o.feasibility !== undefined && !levels.has(o.feasibility)) err(`${where}: feasibility "${o.feasibility}" is not a level in model/rules.yaml.`);
      for (const t of o.tags ?? []) if (!WRITTEN_TAGS.has(t)) err(`${where}: unknown tag "${t}" (written tags are ${[...WRITTEN_TAGS].join(', ')}).`);
      if (o.lockIn && !['political', 'operational'].includes(o.lockIn)) err(`${where}: lockIn must be political or operational.`);
      for (const m of o.modifiers ?? []) { tests(m.when, `${where} modifier`); if (typeof m.add !== 'number') err(`${where}: a modifier needs add.`); }
      for (const part of ['works', 'half', 'fails']) effectMap(o[part], `${where} ${part}`);
      if (o.works === undefined) err(`${where}: no works effects.`);
      if (isDecision && o.fails === undefined) err(`${where}: no fails effects (write {} for none).`);
      if (o.supporters !== undefined && o.supporters !== 'some') err(`${where}: supporters can only be "some".`);
      for (const g of o.pleases ?? []) if (!groups.has(g)) err(`${where}: pleases unknown group "${g}".`);
      for (const [g, s] of Object.entries<any>(o.angers ?? {})) {
        if (!groups.has(g)) err(`${where}: angers unknown group "${g}".`);
        if (!(s in sizes)) err(`${where}: "${s}" is not a size (a little, some or a lot).`);
      }
      if (isDecision && !Object.keys(o.angers ?? {}).length) err(`${where}: every option must anger at least one group (2.6.3).`);
      for (const [a, v] of Object.entries<any>(o.asymmetries ?? {})) if (!asyms.has(a) || typeof v !== 'number') err(`${where}: asymmetry change "${a}" must be a known asymmetry and a number.`);
      if (o.programme) {
        if (!o.programme.id || !o.programme.name) err(`${where}: a programme needs an id and a name.`);
        for (const v of Object.keys(o.programme.ongoing ?? {})) if (!vars.has(v)) err(`${where}: programme moves unknown variable "${v}".`);
      }
      if (o.commitment !== undefined && !commitments.has(o.commitment)) err(`${where}: unknown commitment "${o.commitment}".`);
      if (o.commitment && !o.collective && !f.commitments.commitments?.[o.commitment]?.pledge) err(`${where}: only a collective option, or a pledge, can create a commitment.`);
      if (o.collective && isDecision && d.level === 'home') err(`${where}: collective options belong at the table.`);
      if (o.collective && isDecision && !o.backing) warn(`${where}: a collective option with no backing is always unbacked.`);
      if (o.backing) tests(o.backing, `${where} backing`, key);
      if (o.onlyWhen) tests(o.onlyWhen, `${where} onlyWhen`, key);
      for (const i of o.ideas ?? []) if (!f.ui?.ideas?.[i]) err(`${where}: unknown key idea "${i}" (content/ui.yaml ideas).`);
      if (o.closedWhen) { tests(o.closedWhen.when, `${where} closedWhen`, key); if (!o.closedWhen.reason) err(`${where}: closedWhen needs the reason the player sees.`); }
      if (o.worksIf) tests(o.worksIf, `${where} worksIf`);
      for (const part of ['works', 'half', 'fails']) for (const fl of o.flags?.[part] ?? []) if (typeof fl !== 'string') err(`${where}: flags must be names.`);
      if (o.label && o.label.split(/\s+/).length > 9) warn(`${where}: the label is over 9 words.`);
    }
  }

  // Commitments: what creates, matches and breaches each
  const created = new Set(Object.values<any>(f.decisions).flatMap((d) => Object.values<any>(d.options ?? d.responses ?? {}).map((o) => o.commitment).filter(Boolean)));
  for (const [id, c] of Object.entries<any>(f.commitments.commitments ?? {})) {
    if (!c.name) err(`content/commitments.yaml ${id}: no name.`);
    if (!created.has(id)) err(`content/commitments.yaml ${id}: no option creates it.`);
    for (const k of [...(c.matches ?? []), ...(c.breaches ?? [])]) if (!optionKeys.has(k)) err(`content/commitments.yaml ${id}: unknown option "${k}".`);
  }

  // Endings
  for (const part of ['named', 'positions']) {
    const list = f.endings[part] ?? [];
    if (!list.length) err(`content/endings.yaml: no ${part}.`);
    for (const e of list) { if (!e.id || !e.title) err(`content/endings.yaml ${part}: each needs an id and a title.`); tests(e.when ?? [], `content/endings.yaml ${e.id}`); }
  }
  const lastPosition = (f.endings.positions ?? []).at(-1);
  if (lastPosition && (lastPosition.when ?? []).length) err('content/endings.yaml: the last position must have no conditions, so every game has one.');

  // Rule-file conditions
  for (const [k, v] of Object.entries<any>(rules.modifiers ?? {})) {
    const list = Array.isArray(v) ? v : v?.when ? [v] : Object.values(v ?? {}).flat();
    for (const m of list) if (m && typeof m === 'object' && m.when) tests(m.when, `model/rules.yaml modifiers ${k}`);
  }
  return { errors, warnings };
}
