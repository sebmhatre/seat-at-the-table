// Re-measures the table in reference/calibration.md on the live engine (2,000 games per player).
// Run: node scripts/analysis/calibrate.ts (only after a balance change the owner has approved)
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, loadModel } from '../lib/content.ts';
import { futuresOf } from '../../src/engine/engine.ts';
import { playMany } from '../../src/engine/play.ts';

const model = loadModel(), FUTURES = futuresOf(model), file = join(ROOT, 'reference', 'calibration.md');
const NAMES: Record<string, string> = {
  random: 'random', typical: 'typical', 'always bold': 'bold', 'always modest': 'modest', 'reads the odds': 'readsOdds', 'thoughtful 50%': 'thoughtful50',
  'thoughtful 70%': 'thoughtful70', expert: 'expert', 'Fortress seeker 70%': 'fortressSeeker70', 'Hollow seeker 70%': 'hollowSeeker70',
};
const md = readFileSync(file, 'utf8'), i = md.indexOf('## Before session 3');
const out = md.slice(0, i).split('\n').map((row) => {
  if (!/^\| [A-Za-z]/.test(row) || row.startsWith('| Player')) return row;
  const label = row.split('|')[1].trim(), name = Object.keys(NAMES).find((n) => label === n || label.startsWith(n + ' ('))!;
  const r = playMany(model, NAMES[name], 2000), pct = (n: number) => ((100 * n) / 2000).toFixed(1);
  return `| ${label} | ${[...FUTURES.map((f) => pct(r.filter((x) => x.ending.nearest === f).length)), pct(r.filter((x) => x.ending.nearest === 'Steered' && x.ending.kind === 'clearly').length), pct(r.filter((x) => x.lost).length)].join(' | ')} |`;
});
writeFileSync(file, out.join('\n') + md.slice(i));
