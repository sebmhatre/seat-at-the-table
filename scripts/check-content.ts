// npm run check:content
// Checks content/ (including the decision files in content/decisions/) and model/, and reports problems in
// plain English. Stops (exit 1) on any error.
// Add --quiet to hide the list of warnings and show only their count.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, loadContent, loadModel, loadParams } from './lib/content.ts';
import { buildWorld } from '../src/engine/decisions.ts';
import { BASELINE_FILE } from './lib/readability.ts';
import { validate } from './lib/validate.ts';
import { GAME_DIR } from './lib/game.ts';
import { isFuturesGame } from './lib/futures.ts';

// An AI Futures game (model/rules.yaml says kind: futures) has its own files and its own check.
if (isFuturesGame(GAME_DIR)) { await import('./check-futures.ts'); process.exit(process.exitCode ?? 0); }

const { files, errors: loadErrors } = loadContent();
// The categories, endings and rules (content/dials.yaml, content/futures.yaml, model/rules.yaml), resolved as the
// game resolves them. A problem there stops the check before the decisions are read.
let model: any = null;
try { model = loadContent().errors.length ? null : buildWorld(files['dials.yaml']?.dials ?? {}, files['futures.yaml']?.futures ?? {}, loadParams()); }
catch (e) { loadErrors.push((e as Error).message); }
const baselinePath = join(ROOT, BASELINE_FILE);
const baseline = existsSync(baselinePath) ? JSON.parse(readFileSync(baselinePath, 'utf8')) : null;

const { errors, warnings } = loadErrors.length || !model ? { errors: loadErrors, warnings: [] } : validate(files, model, baseline);
// The game builds its model from the same files; anything it cannot read is a problem too.
if (!errors.length) try { loadModel(files); } catch (e) { errors.push((e as Error).message); }

// Ending pictures (slots named ending-...) may only be drawn on the ending screen: in src/ui they may
// appear only inside the Ending component.
for (const f of ['App.tsx', 'parts.tsx', 'screens.tsx']) {
  const src = readFileSync(join(ROOT, 'src', 'ui', f), 'utf8');
  const start = f === 'screens.tsx' ? src.indexOf('export function Ending(') : -1;
  let i = src.indexOf('ending-');
  while (i >= 0) {
    if (start < 0 || i < start) errors.push(`src/ui/${f} uses an ending picture outside the ending screen (line ${src.slice(0, i).split('\n').length}). Ending pictures can only be shown at the ending.`);
    i = src.indexOf('ending-', i + 1);
  }
}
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
