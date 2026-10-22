// npm run check:content
// Checks content/ and model/ and reports problems in plain English. Stops (exit 1) on any error.
// Add --quiet to hide the list of warnings and show only their count.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, loadContent, loadModel } from './lib/content.ts';
import { BASELINE_FILE } from './lib/readability.ts';
import { validate } from './lib/validate.ts';

const { files, errors: loadErrors } = loadContent();
const model = loadModel();
const baselinePath = join(ROOT, BASELINE_FILE);
const baseline = existsSync(baselinePath) ? JSON.parse(readFileSync(baselinePath, 'utf8')) : null;

const { errors, warnings } = loadErrors.length ? { errors: loadErrors, warnings: [] } : validate(files, model, baseline);
if (!baseline) warnings.unshift(`No ${BASELINE_FILE} yet, so every line over the grade limit counts as new. Run npm run baseline:readability once.`);

console.log('Content check\n');
if (warnings.length) {
  console.log(`Warnings (${warnings.length}). These do not stop the check:`);
  if (process.argv.includes('--quiet')) console.log('  (hidden with --quiet)');
  else for (const w of warnings) console.log(`  ! ${w}`);
  console.log('');
}
if (errors.length) {
  console.log(`Problems (${errors.length}). Fix these:`);
  for (const e of errors) console.log(`  ✗ ${e}`);
  console.log(`\nContent check failed: ${errors.length} problem(s).`);
  process.exit(1);
}
console.log('Content check passed.');
