// npm run baseline:readability
// Measures the reading grade of every line in content/ once, and writes
// review/readability-baseline.json (in the game folder) (used by check:content) and review/readability-baseline.md (in the game folder).
// It refuses to overwrite an existing baseline unless run with --force.
import { existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, loadContent, textLines } from './lib/content.ts';
import { REVIEW_DIR } from './lib/game.ts';
import { BASELINE_FILE, LIMIT, PACKAGE, grade, type Baseline } from './lib/readability.ts';
import { GRADE_MIN_WORDS } from './lib/validate.ts';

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

const long = lines.filter((l) => l.text.trim().split(/\s+/).length >= GRADE_MIN_WORDS);
const over = long.filter((l) => l.grade > LIMIT).sort((a, b) => b.grade - a.grade);
const md = [
  '# Readability baseline',
  '',
  `Measured ${baseline.measured} with ${PACKAGE} (Flesch-Kincaid grade), on the wording in \`content/\` at that date. Regenerated in session 3 at the owner's request, after the 12-word minimum was introduced.`,
  '',
  `- Lines measured: ${lines.length}, of which ${long.length} have ${GRADE_MIN_WORDS} words or more`,
  `- Lines of ${GRADE_MIN_WORDS} words or more above grade ${LIMIT}: ${over.length}`,
  '',
  `Flesch-Kincaid is unreliable on short lines, so lines under ${GRADE_MIN_WORDS} words never fail or warn on grade. None of the wording below has been changed. \`npm run check:content\` shows these lines as warnings only. It fails for any new or edited line above grade ${LIMIT} that the owner has not approved, and for any unapproved edit that reads worse than its baseline.`,
  '',
  '| Grade | Where | Text |',
  '|---|---|---|',
  ...over.map((l) => `| ${l.grade.toFixed(1)} | \`${l.file}\` ${l.path} | ${l.text.replace(/\|/g, '\\|')} |`),
  '',
].join('\n');
writeFileSync(join(REVIEW_DIR, 'readability-baseline.md'), md);
console.log(`Measured ${lines.length} lines; ${over.length} of ${GRADE_MIN_WORDS}+ words above grade ${LIMIT}. Wrote ${BASELINE_FILE} and review/readability-baseline.md (in the game folder).`);
