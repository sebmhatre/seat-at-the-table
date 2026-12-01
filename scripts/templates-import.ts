// npm run templates:import <folder or CSV file> [more ...] [-- --apply]
// Reads filled templates (one folder or file per workshop group, or one workbook's tabs), merges them, and lists
// every change to the game in plain English. Rows that two groups filled in differently are a clash: nothing is
// written until one is kept. The changed game is checked as check:content checks it before anything is written.
// Without --apply nothing is written. With --apply the game files are written, keeping their comments; sources and
// review status go to review/sources.yaml. Changed wording still needs npm run wording:accept.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { buildModel, buildWorld } from '../src/engine/decisions.ts';
import { decisionsOf } from './lib/content.ts';
import { GAME, GAME_DIR, ROOT } from './lib/game.ts';
import { BASELINE_FILE } from './lib/readability.ts';
import { applyChanges, contentOf, gameTexts, parsed, planImport, readInputs } from './lib/templates.ts';
import { validate } from './lib/validate.ts';

const args = process.argv.slice(2);
const apply = args.includes('--apply'), all = args.includes('--warnings');
const paths = args.filter((a) => !a.startsWith('--'));
if (!paths.length) { console.error('Usage: npm run templates:import <folder or CSV file> [more ...] [-- --apply]'); process.exit(1); }
const missing = paths.filter((p) => !existsSync(p));
if (missing.length) { console.error(`Not found: ${missing.join(', ')}`); process.exit(1); }

const texts = gameTexts(GAME_DIR), docs = parsed(texts);
const inputs = readInputs(paths);
const plan = planImport(docs, docs['model/rules.yaml'], inputs);

console.log(`Templates for ${GAME}: ${inputs.length} file(s), ${Object.entries(plan.counts).map(([k, n]) => `${n} ${k}`).join(', ') || 'no rows'}.\n`);
for (const n of plan.notes) console.log(`note: ${n}`);
if (plan.problems.length) {
  console.log(`\nProblems in the templates (${plan.problems.length}). Nothing was changed:`);
  for (const p of plan.problems) console.log(`  ✗ ${p}`);
  process.exit(1);
}
if (!plan.changes.length) { console.log('No changes: the templates match the game.'); process.exit(0); }

const files = [...new Set(plan.changes.map((c) => c.file))];
console.log(`${plan.changes.length} change(s) in ${files.length} file(s)${apply ? '' : ' (dry run: nothing written; add -- --apply to write them)'}:`);
for (const f of files) {
  console.log(`\n  games/${GAME}/${f}${texts[f] === undefined ? ' (new file)' : ''}`);
  for (const c of plan.changes.filter((x) => x.file === f && x.say)) console.log(`    • ${c.say}`);
}

// The game as it would be, checked as npm run check:content checks it.
const written = applyChanges(texts, plan.changes, plan.names);
const after = { ...docs, ...parsed(written) }, content = contentOf(after);
const errors: string[] = [];
let warnings: string[] = [];
try {
  const world = buildWorld(content['dials.yaml']?.dials ?? {}, content['futures.yaml']?.futures ?? {}, after['model/rules.yaml']);
  const baseline = existsSync(join(ROOT, BASELINE_FILE)) ? JSON.parse(readFileSync(join(ROOT, BASELINE_FILE), 'utf8')) : null;
  const r = validate(content, world, baseline);
  errors.push(...r.errors); warnings = r.warnings;
  if (!errors.length) buildModel(decisionsOf(content), content['dials.yaml'].dials, content['futures.yaml'].futures, after['model/rules.yaml']);
} catch (e) { errors.push((e as Error).message); }

console.log('');
if (warnings.length) {
  console.log(`The game would have ${warnings.length} warning(s)${all ? ':' : ' (add -- --warnings to list them)'}.`);
  if (all) for (const w of warnings) console.log(`  ! ${w}`);
}
if (errors.length) {
  console.log(`The game would have ${errors.length} problem(s). Nothing was written. Fix the templates, then import again:`);
  for (const e of errors) console.log(`  ✗ ${e}`);
  process.exit(1);
}
console.log('The game passes the content check with these changes.');
if (!apply) process.exit(0);

for (const [f, text] of Object.entries(written)) { mkdirSync(dirname(join(GAME_DIR, f)), { recursive: true }); writeFileSync(join(GAME_DIR, f), text); }
console.log(`\nWrote ${Object.keys(written).length} file(s) in ${relative(ROOT, GAME_DIR)}/.`);
if (plan.changes.some((c) => typeof c.value === 'string' && !c.file.startsWith('review/')))
  console.log('Some wording changed. Check it with npm run check:wording, and record it with npm run wording:accept when you are happy with it.');
