// One-off (December 2026): how often the seat is lost, and where games end, under other capital settings.
// Run: node scripts/archive/capital-variants.ts
import { loadModel } from '../lib/content.ts';
import { playMany } from '../../src/engine/play.ts';

const base = loadModel();
const D = base.params.capitalSettings.D;
const variants: Record<string, object> = {
  'now (start 8, failure -2, half win -1, round +1)': {},
  'half win costs nothing': { partial: 0 },
  'start with 10': { start: 10 },
  'each round gives back 2': { era: 2 },
  'failure costs 1': { fail: 1 },
};
const N = 2000, pct = (x: number) => `${Math.round(x * 100)}%`;
for (const [name, v] of Object.entries(variants)) {
  const M = { ...base, params: { ...base.params, capitalSettings: { ...base.params.capitalSettings, D: { ...D, ...v } } } };
  const row = ['bold', 'typical', 'random', 'thoughtful70'].map((k) => {
    const r = playMany(M, k, N);
    const lost = r.filter((g) => g.lost).length / N, steered = r.filter((g) => g.ending.nearest === 'Steered').length / N;
    return `${k}: lost ${pct(lost)}, Steered ${pct(steered)}`;
  });
  console.log(`${name}\n  ${row.join(' | ')}`);
}
