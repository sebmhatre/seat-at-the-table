// npm run check:balance [-- --games 1000]
// Plays many games with test players and lists balance warnings in plain words: an ending no path leads to or that
// is hard to reach, an option that is the best choice almost every time or almost never, a decision that never comes
// up, and how often the seat is lost. Warnings do not stop anything; they are for the owner and workshops to discuss.
import { loadContent, loadModel } from './lib/content.ts';
import { GAME } from './lib/game.ts';
import { balance } from './lib/balance.ts';

const args = process.argv.slice(2), at = args.indexOf('--games');
const games = at >= 0 ? Number(args[at + 1]) : 1000;
const { files } = loadContent();
const M = loadModel(files);
const names = Object.fromEntries(Object.entries<any>(files['futures.yaml'].futures).map(([k, v]) => [k, v?.name ?? k]));
const t0 = Date.now();
const b = balance(M, games, { endings: names });
console.log(`Balance check for ${GAME}: ${games} games with random choices, and games aiming for each ending (${((Date.now() - t0) / 1000).toFixed(1)}s).\n`);
for (const n of b.notes) console.log(`  ${n}`);
console.log(b.warnings.length ? `\nWarnings (${b.warnings.length}). These do not stop anything; they are for discussion:` : '\nNo balance warnings.');
for (const w of b.warnings) console.log(`  ! ${w}`);
