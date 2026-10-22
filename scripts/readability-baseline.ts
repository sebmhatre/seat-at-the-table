// npm run baseline:readability
// Measures the reading grade of every line in content/ once, and writes
// docs/readability-baseline.json (used by check:content) and docs/readability-baseline.md.
// It refuses to overwrite an existing baseline unless run with --force.
import { existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, loadContent, textLines } from './lib/content.ts';
import { BASELINE_FILE, LIMIT, PACKAGE, grade, type Baseline } from './lib/readability.ts';

const target = join(ROOT, BASELINE_FILE);
if (existsSync(target) && !process.argv.includes('--force')) {
  console.error(`${BASELINE_FILE} already exists. The baseline is measured once. Use --force only if the owner asks.`);
  process.exit(1);
}
const { files, errors } = loadContent();
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }

const lines = textLines(files).map((l) => ({ ...l, grade: grade(l.text) }));
const baseline: Baseline = {
  package: PACKAGE,
  measured: new Date().toISOString().slice(0, 10),
  lines: Object.fromEntries(lines.map((l) => [`${l.file}#${l.path}`, { text: l.text, grade: l.grade }])),
};
writeFileSync(target, JSON.stringify(baseline, null, 1) + '\n');

const over = lines.filter((l) => l.grade > LIMIT).sort((a, b) => b.grade - a.grade);
const short = over.filter((l) => l.text.split(/\s+/).length <= 4);
const md = [
  '# Readability baseline',
  '',
  `Measured ${baseline.measured} with ${PACKAGE} (Flesch-Kincaid grade), on the wording converted from \`reference/content6.json\` before any approved edits.`,
  '',
  `- Lines measured: ${lines.length}`,
  `- Lines above grade ${LIMIT}: ${over.length}, of which ${short.length} are four words or fewer`,
  '',
  `Flesch-Kincaid is unreliable on very short lines: one two-syllable word scores about 8.4, so many short labels appear below. None of this wording has been changed. \`npm run check:content\` shows these lines as warnings only. It fails for any new or edited line above grade ${LIMIT}, and for any line whose score is worse than its baseline.`,
  '',
  '| Grade | Where | Text |',
  '|---|---|---|',
  ...over.map((l) => `| ${l.grade.toFixed(1)} | \`${l.file}\` ${l.path} | ${l.text.replace(/\|/g, '\\|')} |`),
  '',
].join('\n');
writeFileSync(join(ROOT, 'docs', 'readability-baseline.md'), md);
console.log(`Measured ${lines.length} lines; ${over.length} above grade ${LIMIT}. Wrote ${BASELINE_FILE} and docs/readability-baseline.md.`);
