// Monte Carlo: 2,000 seeded games per player type must match reference/calibration.md within 3 points.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { FUTURES, model, playMany } from '../../src/engine/index.ts';

const RUNS = 2000, TOLERANCE = 3;
const md = readFileSync(join(import.meta.dirname, '..', '..', 'reference', 'calibration.md'), 'utf8');
// Rows look like: | typical (30% bold, ...) | 12 | 36 | 9 | 42 | about 24% |
const targets: Record<string, { mix: number[]; lost: number }> = {};
for (const row of md.split('\n').filter((l) => /^\| (random|typical|always)/.test(l))) {
  const cells = row.split('|').map((s) => s.trim()).filter(Boolean);
  const name = cells[0].startsWith('always ') ? cells[0].slice(7) : cells[0].split(' ')[0];
  targets[name] = { mix: cells.slice(1, 5).map(Number), lost: Number(cells[5].match(/\d+/)![0]) };
}

describe('calibration against reference/calibration.md', () => {
  it('found all four player types in calibration.md', () => {
    expect(Object.keys(targets).sort()).toEqual(['bold', 'modest', 'random', 'typical']);
  });
  for (const kind of ['random', 'typical', 'bold', 'modest'] as const) {
    it(`${kind}: ending mix and lost seats within ${TOLERANCE} points (${RUNS} runs)`, () => {
      const res = playMany(model, kind, RUNS);
      const pct = (n: number) => (100 * n) / RUNS;
      const mix = FUTURES.map((f) => pct(res.filter((r) => r.ending.nearest === f).length));
      const lost = pct(res.filter((r) => r.lost).length);
      const t = targets[kind];
      console.log(`${kind.padEnd(8)} ${FUTURES.map((f, i) => `${f} ${mix[i].toFixed(1)} (target ${t.mix[i]})`).join(', ')}, lost ${lost.toFixed(1)} (about ${t.lost})`);
      mix.forEach((m, i) => expect(Math.abs(m - t.mix[i]), `${FUTURES[i]}`).toBeLessThanOrEqual(TOLERANCE));
      expect(Math.abs(lost - t.lost), 'lost seat').toBeLessThanOrEqual(TOLERANCE);
    });
  }
});
