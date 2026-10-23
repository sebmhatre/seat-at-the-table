// ANALYSIS ONLY. A3: hill-climb from a starting knob set, scoring targets plus no-brainers.
// Run: node scripts/analysis/a3-climb.ts '<start knobs json>' [iterations] [seed] [nbWeight]
import { mulberry32 } from '../../src/engine/rng.ts';
import type { Knobs } from './engine-variant.ts';
import { loadModel } from './sim.ts';
import { noBrainers, proposedModel } from './a3-balance.ts';
import { evaluate, score } from './a3-search.ts';

const { model: M, cRoll } = proposedModel(loadModel());
const RANGES: Record<string, [number, number, number]> = {
  boldWin: [0.5, 1.1, 0.05], failPrice: [1, 3, 0.1], failTrust: [0.3, 1.5, 0.1], coopDecay: [0, 0.3, 0.05],
  fbUp: [0.05, 0.5, 0.05], fbDn: [0.1, 0.6, 0.05], luckScale: [0.2, 1, 0.05], eventAScale: [0.5, 1.1, 0.05],
  cGain: [0.5, 2, 0.1], cCost: [0.6, 2, 0.1], oddsMood: [0.08, 0.3, 0.02], failBack: [0, 0.8, 0.05],
};
const nbWeight = Number(process.argv[5] ?? 15);
const evalK = (k: Knobs) => {
  const kk = { ...k, boldPartial: k.boldWin, cRoll };
  const r = evaluate(kk);
  const nb = Object.values(noBrainers(M, kk, 400)).filter((v) => Math.max(...v) >= 80).length;
  return { e: score(r) + nbWeight * nb, nb, t: score(r) };
};
let cur: Knobs = JSON.parse(process.argv[2]);
let best = evalK(cur);
const rng = mulberry32(Number(process.argv[4] ?? 3));
const iters = Number(process.argv[3] ?? 80);
for (let i = 0; i < iters; i++) {
  const next: any = { ...cur };
  const keys = Object.keys(RANGES);
  for (let j = 0; j < (rng() < 0.5 ? 1 : 2); j++) {
    const key = keys[Math.floor(rng() * keys.length)], [lo, hi, st] = RANGES[key];
    const v = (next[key] ?? (key === 'failBack' || key === 'coopDecay' ? 0 : key === 'oddsMood' ? 0.1 : 1)) + (rng() < 0.5 ? -1 : 1) * st * (1 + Math.floor(rng() * 2));
    next[key] = Math.round(Math.min(hi, Math.max(lo, v)) * 100) / 100;
  }
  const r = evalK(next);
  if (r.e < best.e) { best = r; cur = next; console.log(i, 'score', r.t.toFixed(0), 'nb', r.nb, JSON.stringify(cur)); }
}
console.log('FINAL', best.t.toFixed(0), best.nb, JSON.stringify(cur));
