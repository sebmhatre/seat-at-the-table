// npm run check:futures-spec
// Compares the AI Futures decision files with the option catalogue in games/ai-futures/design/specification.md
// (section 4.7: every option's cost, feasibility, effects, groups, extras, backing, and the commitments table), so the
// files and the specification cannot drift apart. Reports every difference; exit 1 if there are any.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './lib/game.ts';
import { loadFutureFiles } from './lib/futures.ts';
import { buildModel, type FuturesModel, type Option } from '../src/futures/model.ts';

export function compareWithSpec(model: FuturesModel, spec: string): string[] {
  const out: string[] = [];
  const sizes: Record<string, number> = model.rules.scales.sizes;
  const section = spec.slice(spec.indexOf('### 4.7'), spec.indexOf('### 4.8'));
  const groupByShort = Object.fromEntries(Object.entries<any>(model.groups).map(([id, g]) => [g.short.toLowerCase(), id]));
  const commitmentByName = Object.fromEntries(Object.entries<any>(model.commitments).map(([id, c]) => [c.name.toLowerCase(), id]));
  const num = (s: string) => Number(s.replace('−', '-'));
  const cells = (line: string) => line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
  const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  const refs = (s: string) => [...s.matchAll(/D\d\d-[A-D]/g)].map((m) => m[0]);
  const sortObj = (o: Record<string, unknown>) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));

  // "A +some; FS (n) +a little; supporters −some" → effects with the (n) marks
  const effects = (s: string, where: string) => {
    const eff: Record<string, number> = {}, n: string[] = [], extra: string[] = [];
    if (/^(none|\(costs lost\))$/.test(s)) return { eff, n, extra };
    for (const part of s.split(';').map((p) => p.trim()).filter(Boolean)) {
      const m = /^(\w+)( \(n\))? ([+−])(a little|some|a lot)$/.exec(part);
      if (part.startsWith('supporters −') || part.startsWith('(hidden')) extra.push(part);
      else if (m) { eff[m[1]] = (m[3] === '+' ? 1 : -1) * sizes[m[4]]; if (m[2]) n.push(m[1]); }
      else out.push(`${where}: cannot read "${part}" in the specification.`);
    }
    return { eff, n, extra };
  };
  const fileEffects = (e: Option['works']) => sortObj(Object.fromEntries(Object.entries(e).map(([k, c]) => [k, c.change])));

  let decision = '';
  const seen = new Set<string>();
  for (const line of section.split('\n')) {
    const head = /^\*\*(D\d\d) ([^*]+)\*\*/.exec(line);
    if (head) {
      decision = head[1];
      const d = model.decisions[decision];
      if (!d) out.push(`${decision}: in the specification but has no file.`);
      else if (d.title !== head[2].trim()) out.push(`${decision}: title "${d.title}" in the file, "${head[2].trim()}" in the specification.`);
      continue;
    }
    if (!decision || !/^\| [A-D] /.test(line)) continue;   // D: a radical option (17 December 2026)
    const c = cells(line);
    const letter = c[0][0], key = `${decision}-${letter}`, where = key;
    const o = model.options[key];
    seen.add(key);
    if (!o) { out.push(`${key}: in the specification but not in ${decision}'s file.`); continue; }
    const [, cost, feas, works, fails, pleases, angers, also, last] = c;

    const label = c[0].slice(2).replace(/ \([^)]*\)$/, '').trim();
    if (o.label !== label) out.push(`${where}: label "${o.label}" in the file, "${label}" in the specification.`);

    const specCost = { budget: 0, capacity: 0 };
    for (const t of cost === 'none' ? [] : cost.split(/\s+/)) {
      const m = /^([BC])(\d)$/.exec(t);
      if (!m) out.push(`${where}: cannot read cost "${t}".`);
      else specCost[m[1] === 'B' ? 'budget' : 'capacity'] = Number(m[2]);
    }
    if (!same(o.cost, specCost)) out.push(`${where}: cost ${JSON.stringify(o.cost)} in the file, ${cost} in the specification.`);

    const level = feas.replace(/ \(.*$/, '').toLowerCase().replace('–', '-');
    if (o.feasibility !== level) out.push(`${where}: feasibility "${o.feasibility}" in the file, "${level}" in the specification.`);
    const specMods = [...feas.matchAll(/([+−]\d+) if (\w+) ≥ (\d+(?:\.\d+)?)/g)].map((m) => `${m[2]}≥${m[3]}:${num(m[1])}`).sort();
    const fileMods = o.modifiers.map((m) => `${m.when[0].var}≥${m.when[0].atLeast}:${m.add}`).sort();
    if (!same(specMods, fileMods)) out.push(`${where}: feasibility modifiers ${fileMods.join(', ') || 'none'} in the file, ${specMods.join(', ') || 'none'} in the specification.`);

    const w = effects(works, `${where} works`);
    if (!same(fileEffects(o.works), sortObj(w.eff))) out.push(`${where}: works effects differ (file ${JSON.stringify(fileEffects(o.works))}, specification "${works}").`);
    // G13: an effect is marked (n) exactly when it reaches a global variable from an option that is not collective.
    for (const v of Object.keys(w.eff)) {
      const shared = model.variables[v]?.scope === 'global' && !o.collective;
      if (shared !== w.n.includes(v)) out.push(`${where}: ${v} is ${shared ? '' : 'not '}reached through the national share by the rule (G13), but the specification ${w.n.includes(v) ? 'marks' : 'does not mark'} it (n).`);
    }
    const fl = effects(fails, `${where} fails`);
    if (!same(fileEffects(o.fails), sortObj(fl.eff))) out.push(`${where}: fails effects differ (file ${JSON.stringify(fileEffects(o.fails))}, specification "${fails}").`);
    if ((o.letDownScale === 2) !== fl.extra.some((x) => x.startsWith('supporters'))) out.push(`${where}: "supporters −some" differs between the file and the specification.`);
    for (const x of fl.extra.filter((x) => x.startsWith('(hidden'))) {
      const flag = /"([^"]+)"/.exec(x)?.[1]?.replace(/ /g, '_');
      if (!flag || !o.flags.fails.includes(flag)) out.push(`${where}: the specification sets "${flag}" on failure; the file does not.`);
    }

    const specPleases = pleases.split(';').map((s) => groupByShort[s.trim().toLowerCase()]).sort();
    if (!same([...o.pleases].sort(), specPleases)) out.push(`${where}: pleases ${o.pleases.join(', ')} in the file, "${pleases}" in the specification.`);
    const specAngers: Record<string, number> = {};
    for (const m of angers.matchAll(/(\w+) \((a little|some|a lot)\)/g)) specAngers[groupByShort[m[1].toLowerCase()]] = sizes[m[2]];
    if (!same(sortObj(o.angers), sortObj(specAngers))) out.push(`${where}: angers differ (file ${JSON.stringify(o.angers)}, specification "${angers}").`);

    const asym: Record<string, number> = {};
    for (const m of also.matchAll(/(Reduces|Raises) ((?:A\d by \d+(?:\.\d+)?(?: and )?)+)/g))
      for (const a of m[2].matchAll(/(A\d) by (\d+(?:\.\d+)?)/g)) asym[a[1]] = (m[1] === 'Reduces' ? -1 : 1) * Number(a[2]);
    if (!same(sortObj(o.asymmetries), sortObj(asym))) out.push(`${where}: asymmetry changes differ (file ${JSON.stringify(o.asymmetries)}, specification "${also}").`);
    const prog = /Programme: ([^(]+) \(ongoing: (\w+) \+([\d.]+)\)/.exec(also);
    if (!!prog !== !!o.programme) out.push(`${where}: the ${prog ? 'specification' : 'file'} has a programme the ${prog ? 'file' : 'specification'} lacks.`);
    else if (prog && o.programme && (o.programme.name.toLowerCase() !== prog[1].trim().toLowerCase() || !same(o.programme.ongoing, { [prog[2]]: Number(prog[3]) })))
      out.push(`${where}: programme "${o.programme.name}" ${JSON.stringify(o.programme.ongoing)} in the file, "${prog[0]}" in the specification.`);
    const com = /Commitment: ([\w ]+)/.exec(also)?.[1]?.trim().toLowerCase();
    if ((com ? commitmentByName[com] : null) !== o.commitment) out.push(`${where}: commitment "${o.commitment}" in the file, "${com ?? 'none'}" in the specification.`);
    if (/Collective/.test(also) !== o.collective) out.push(`${where}: collective differs.`);
    if (/National/.test(also) !== o.national) out.push(`${where}: national differs.`);
    const lock = /Political lock-in/.test(also) ? 'political' : /Operational lock-in/.test(also) ? 'operational' : null;
    if (lock !== o.lockIn) out.push(`${where}: lock-in "${o.lockIn}" in the file, "${lock}" in the specification.`);
    if (/Half works/.test(also) && Object.keys(o.half).length && same(o.half, Object.fromEntries(Object.entries(o.works).map(([k, v]) => [k, { ...v, change: v.change / 2 }]))))
      out.push(`${where}: the specification gives special half-works effects; the file uses the default.`);
    const setsFlag = /Sets "([^"]+)"/.exec(also)?.[1]?.replace(/ /g, '_');
    if (setsFlag && !o.flags.works.includes(setsFlag)) out.push(`${where}: the specification sets "${setsFlag}"; the file does not.`);

    // At the table (home) or backing (table)
    if (model.decisions[decision].level === 'home') {
      const backs = /Backs ([^;]+)/.exec(last)?.[1] ?? '', contra = /[Cc]ontradicts ([^;]+)/.exec(last)?.[1] ?? '';
      for (const t of refs(backs)) if (!JSON.stringify(model.options[t]?.backing ?? []).includes(`"${key}"`)) out.push(`${where}: the specification says it backs ${t}, but ${t}'s backing does not name it.`);
      for (const t of refs(contra)) if (!JSON.stringify(model.options[t]?.closedWhen ?? {}).includes(`"${key}"`)) out.push(`${where}: the specification says it contradicts ${t}, but ${t} is not closed by it.`);
      for (const t of Object.values(model.options).filter((x) => JSON.stringify(x.backing ?? []).includes(`"${key}"`)))
        if (!refs(backs).includes(t.key)) out.push(`${where}: ${t.key}'s backing names it, but the specification does not say it backs ${t.key}.`);
    } else {
      const named = new Set(refs(last));
      const inFile = new Set(refs(JSON.stringify(o.backing ?? []) + JSON.stringify(o.closedWhen ?? {})));
      if (!same([...named].sort(), [...inFile].sort())) out.push(`${where}: backing names ${[...inFile].join(', ') || 'nothing'} in the file, ${[...named].join(', ') || 'nothing'} in the specification.`);
      for (const m of last.matchAll(/(\w+) ≥ (\d+(?:\.\d+)?)/g))
        if (!JSON.stringify(o.backing ?? []).includes(`"var":"${m[1]}","atLeast":${Number(m[2])}`)) out.push(`${where}: the specification's backing includes ${m[0]}; the file's does not.`);
      if (/\*\*Closed\*\*/.test(last) !== !!o.closedWhen) out.push(`${where}: ${o.closedWhen ? 'the file closes it, the specification does not' : 'the specification closes it, the file does not'}.`);
    }
  }
  for (const k of Object.keys(model.options)) if (/^D\d\d-/.test(k) && !seen.has(k)) out.push(`${k}: in the files but not in the specification's catalogue.`);

  // The commitments table
  for (const line of section.split('\n')) {
    const c = cells(line);
    if (c.length !== 4 || !line.startsWith('| ') || c[0] === 'Commitment' || c[0].startsWith('---')) continue;
    const id = commitmentByName[c[0].toLowerCase()];
    if (!id) { if (refs(line).length) out.push(`Commitment "${c[0]}" is in the specification but not in content/commitments.yaml.`); continue; }
    const creators = Object.values(model.options).filter((o) => o.commitment === id).map((o) => o.key).sort();
    if (!same(refs(c[1]).sort(), creators)) out.push(`Commitment ${id}: created by ${creators.join(', ')} in the files, "${c[1]}" in the specification.`);
    const evRefs = (s: string) => [...refs(s), ...[...s.matchAll(/(EV\d\d) response ([AB])/g)].map((m) => `${m[1]}-${m[2]}`)].sort();
    if (!same(evRefs(c[2]), [...model.commitments[id].matches].sort())) out.push(`Commitment ${id}: matches differ (file ${model.commitments[id].matches.join(', ')}, specification "${c[2]}").`);
    if (!same(evRefs(c[3]), [...model.commitments[id].breaches].sort())) out.push(`Commitment ${id}: breaches differ (file ${model.commitments[id].breaches.join(', ')}, specification "${c[3]}").`);
  }
  return out;
}

if (import.meta.main) {
  const model = buildModel(loadFutureFiles(join(ROOT, 'games', 'ai-futures')));
  const diffs = compareWithSpec(model, readFileSync(join(ROOT, 'games', 'ai-futures', 'design', 'specification.md'), 'utf8'));
  if (diffs.length) {
    console.log(`The files and the specification differ in ${diffs.length} place(s):`);
    for (const d of diffs) console.log(`  ✗ ${d}`);
    process.exitCode = 1;
  } else console.log(`The AI Futures files match the specification's catalogue (${Object.keys(model.options).filter((k) => k.startsWith('D')).length} options, ${Object.keys(model.commitments).length} commitments).`);
}
