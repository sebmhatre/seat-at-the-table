// npm run sheet:import review/decisions.csv [--apply]
// Compares a sheet (from npm run sheet:export) with the decision files and lists every change in plain English.
// Without --apply it changes nothing. With --apply it writes the changes into content/decisions/, keeping
// comments, then runs the content check. Changed wording still needs npm run wording:accept.
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { ROOT, decisionsOf, loadContent, loadParams } from './lib/content.ts';
import { CONTENT, CONTENT_DIR } from './lib/game.ts';
import { applyToText, compareSheet, type Change } from './lib/sheet.ts';

const args = process.argv.slice(2);
const apply = args.includes('--apply');
const file = args.find((a) => !a.startsWith('--'));
if (!file) { console.error('Usage: npm run sheet:import review/decisions.csv [-- --apply]'); process.exit(1); }

const { files, errors: loadErrors } = loadContent();
if (loadErrors.length) { console.error(loadErrors.join('\n')); process.exit(1); }
const dialNames = Object.values<any>(files['dials.yaml'].dials).map((d) => d.name);
const { changes, errors, notes } = compareSheet(decisionsOf(files), dialNames, readFileSync(resolve(file), 'utf8'), loadParams().scales);

for (const n of notes) console.log(`note: ${n}`);
if (errors.length) {
  console.log(`\nProblems in the sheet (${errors.length}). Nothing was changed:`);
  for (const e of errors) console.log(`  ✗ ${e}`);
  process.exit(1);
}
if (!changes.length) { console.log('No changes: the sheet matches the decision files.'); process.exit(0); }
console.log(`\n${changes.length} change(s)${apply ? '' : ' (dry run: nothing written; add -- --apply to write them)'}:\n`);
for (const c of changes) console.log(`  • ${c.say}`);
if (!apply) process.exit(0);

const byFile = new Map<string, Change[]>();
for (const c of changes) byFile.set(c.file, [...(byFile.get(c.file) ?? []), c]);
for (const [f, cs] of byFile) {
  const p = join(CONTENT_DIR, f);
  writeFileSync(p, applyToText(readFileSync(p, 'utf8'), cs, dialNames));
}
console.log(`\nWrote ${byFile.size} file(s) in ${CONTENT}/decisions/. Running the content check:\n`);
const r = spawnSync(process.execPath, [join(ROOT, 'scripts', 'check-content.ts'), '--quiet'], { stdio: 'inherit' });
if (changes.some((c) => typeof c.value === 'string' || (Array.isArray(c.value) && typeof c.value[0] === 'string')))
  console.log('\nSome wording changed. When you are happy with it, record it with npm run wording:accept.');
process.exit(r.status ?? 1);
