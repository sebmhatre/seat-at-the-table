// ANALYSIS ONLY (session 6, Stage C). Small effect changes for the always-best options in N2S, C3 and C5.
// Run: node scripts/analysis/c-fixes.ts
import { BASE, noBrainers, measure } from './b4-balance.ts';
import type { Model } from '../../src/engine/types.ts';

const r = (x: number) => Math.round(x * 1e4) / 1e4;
// Scale an option's gains in success and half win (k), and its failure costs (f).
const tweak = (M: Model, id: string, idx: number, k: number, f = 1) => {
  const o = M.cards[id].options[idx];
  for (const out of ['success', 'partial'] as const) o.outcomes[out] = o.outcomes[out]!.map(([d, v]) => [d, v > 0 ? r(v * k) : v]);
  o.outcomes.failure = o.outcomes.failure!.map(([d, v]) => [d, v < 0 ? r(v * f) : v]);
};
const TRIES: [string, (M: Model) => void][] = [];
for (const k of [1.1, 1.15, 1.2, 1.3, 1.6, 2]) TRIES.push([`N2S c gains x${k}`, (M) => tweak(M, 'N2S', 2, k)]);
for (const k of [1.3, 1.6]) TRIES.push([`N2S c gains x${k}, failure cost x0.5`, (M) => tweak(M, 'N2S', 2, k, 0.5)]);
for (const k of [1.3, 1.6, 2]) TRIES.push([`C3 c gains x${k}`, (M) => tweak(M, 'C3', 2, k)]);
for (const k of [1.3, 1.6]) TRIES.push([`C3 c gains x${k}, failure cost x0.5`, (M) => tweak(M, 'C3', 2, k, 0.5)]);
for (const k of [1.2, 1.4]) TRIES.push([`C5 c gains x${k}`, (M) => tweak(M, 'C5', 2, k)]);
for (const k of [0.9, 0.8]) TRIES.push([`C5 a gains x${k}`, (M) => tweak(M, 'C5', 0, k)]);
const ID = (s: string) => s.split(' ')[0];
const base = noBrainers(BASE, 1000);
console.log('now', ['N2S', 'C3', 'C5'].map((id) => `${id} ${base[id].join('/')}`).join(', '));
for (const [name, f] of TRIES) { const M = structuredClone(BASE); f(M); console.log(name, '->', noBrainers(M, 1000)[ID(name)].join('/')); }
if (process.argv[2]) {
  const picks = process.argv.slice(2);
  const M = structuredClone(BASE);
  for (const p of picks) TRIES.find(([n]) => n === p)![1](M);
  const nb = noBrainers(M);
  console.log('together:', Object.entries(nb).filter(([, v]) => Math.max(...v) >= 80).map(([k, v]) => `${k} ${v.join('/')}`).join(', '));
  for (const w of ['random', 'typical', 'bold', 'thoughtful70', 'expert', 'fortressSeeker70', 'hollowSeeker70']) { const a = measure(BASE, w), b = measure(M, w); console.log(`| ${w} | ${a.nearest.Steered}/${a.nearest.Fortress}/${a.nearest.Hollow}/${a.nearest.Crisis} ${a.clearly} lost ${a.lost} | ${b.nearest.Steered}/${b.nearest.Fortress}/${b.nearest.Hollow}/${b.nearest.Crisis} ${b.clearly} lost ${b.lost} |`); }
}
