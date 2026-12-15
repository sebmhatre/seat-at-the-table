// The content check for an AI Futures game (run through npm run check:content when model/rules.yaml says
// kind: futures). Checks the files with src/futures/validate.ts, then builds the model as the game will.
// Add --quiet to hide the list of warnings and show only their count.
import { GAME_DIR } from './lib/game.ts';
import { loadFutureFiles } from './lib/futures.ts';
import { validateFutures } from '../src/futures/validate.ts';
import { buildModel } from '../src/futures/model.ts';

const files = loadFutureFiles(GAME_DIR);
const { errors, warnings } = validateFutures(files);
if (!errors.length) try { buildModel(files); } catch (e) { errors.push((e as Error).message); }

console.log('Content check (AI Futures)\n');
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
  process.exitCode = 1;
} else console.log('Content check passed.');
