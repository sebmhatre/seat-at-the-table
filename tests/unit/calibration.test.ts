// Monte Carlo: 2,000 seeded games per player type must match reference/calibration.md within 3 points.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { FUTURES, model, playMany } from '../../src/engine/index.ts';

const RUNS = 2000, TOLERANCE = 3;
const md = readFileSync(join(import.meta.dirname, '..', '..', 'reference', 'calibration.md'), 'utf8');
const current = md.split('## Before session 3')[0];
// Row names in calibration.md, mapped to the players in src/engine/play.ts.
const NAMES: Record<string, string> = {
  random: 'random', typical: 'typical', 'always bold': 'bold', 'always modest': 'modest', 'reads the odds': 'readsOdds',
  'thoughtful 50%': 'thoughtful50', 'thoughtful 70%': 'thoughtful70', expert: 'expert',
  'Fortress seeker 70%': 'fortressSeeker70', 'Hollow seeker 70%': 'hollowSeeker70',
};
const targets: Record<string, number[]> = {};
for (const row of current.split('\n').filter((l) => /^\| [A-Za-z]/.test(l) && !l.startsWith('| Player'))) {
  const cells = row.split('|').map((s) => s.trim()).filter(Boolean);
  const name = Object.keys(NAMES).find((n) => cells[0] === n || cells[0].startsWith(n + ' ('));
  if (name) targets[NAMES[name]] = cells.slice(1, 7).map(Number);
}

describe('calibration against reference/calibration.md', () => {
  it('found all ten player types', () => expect(Object.keys(targets).sort()).toEqual(Object.values(NAMES).sort()));
  for (const kind of Object.values(NAMES)) {
    it(`${kind}: ending mix, clearly Steered and lost seats within ${TOLERANCE} points (${RUNS} runs)`, () => {
      const res = playMany(model, kind, RUNS);
      const pct = (n: number) => (100 * n) / RUNS;
      const got = [
        ...FUTURES.map((f) => pct(res.filter((r) => r.ending.nearest === f).length)),
        pct(res.filter((r) => r.ending.nearest === 'Steered' && r.ending.kind === 'clearly').length),
        pct(res.filter((r) => r.lost).length),
      ];
      const labels = [...FUTURES, 'clearly Steered', 'lost seat'];
      got.forEach((g, i) => expect(Math.abs(g - targets[kind][i]), `${kind} ${labels[i]}: ${g.toFixed(1)} vs ${targets[kind][i]}`).toBeLessThanOrEqual(TOLERANCE));
    });
  }
});
