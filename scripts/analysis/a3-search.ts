// ANALYSIS ONLY. A3: random search over balance knobs, on top of the option c proposal.
// Run: node scripts/analysis/a3-search.ts [samples] [seed]
import { mulberry32 } from '../../src/engine/rng.ts';
import type { Knobs } from './engine-variant.ts';
import { checkVariant, loadModel, players, run, type Summary } from './sim.ts';
import { noBrainers, proposedModel } from './a3-balance.ts';

const M0 = loadModel();
checkVariant(M0);
const { model: M, cRoll } = proposedModel(M0);
const P = players(M);
const WHO = ['random', 'typical', 'bold', 'thoughtful70', 'expert', 'fortressSeeker70', 'hollowSeeker70'];

// How far a result is from the session 3 targets (0 = all met).
export function score(r: Record<string, Summary>) {
  const sq = (x: number) => x * x;
  let e = 0;
  e += sq(r.random.nearest.Steered - 5) + sq(r.typical.nearest.Steered - 8);
  e += sq(Math.max(0, r.bold.nearest.Steered - 30));
  e += sq(r.thoughtful70.nearest.Steered - 25) + sq(r.thoughtful70.clearlySteered - 10);
  e += sq(r.expert.nearest.Steered - 45) + sq(Math.max(0, Math.abs(r.expert.clearlySteered - 27.5) - 2.5));
  e += 4 * sq(Math.max(0, r.random.clearlySteered - 1)) + 4 * sq(Math.max(0, r.typical.clearlySteered - 1));
  for (const w of ['random', 'typical']) { const s = r[w].nearest; const top = Math.max(s.Fortress, s.Hollow, s.Steered); e += 4 * sq(Math.max(0, top - s.Crisis + 2)); }
  e += 2 * sq(Math.max(0, 55 - r.fortressSeeker70.nearest.Fortress)) + 2 * sq(Math.max(0, 55 - r.hollowSeeker70.nearest.Hollow));
  e += 4 * sq(Math.max(0, 15 - r.typical.lost)) + 4 * sq(Math.max(0, r.typical.lost - 30));
  return e;
}
export const evaluate = (knobs: Knobs, n = 1000) => Object.fromEntries(WHO.map((w) => [w, run(M, P[w], n, { knobs })])) as Record<string, Summary>;

if (import.meta.url === `file://${process.argv[1]}`) {
  const samples = Number(process.argv[2] ?? 150), rng = mulberry32(Number(process.argv[3] ?? 7));
  const pick = (lo: number, hi: number, step = 0.05) => Math.round((lo + rng() * (hi - lo)) / step) * step;
  const results: { k: Knobs; e: number }[] = [];
  for (let i = 0; i < samples; i++) {
    const k: Knobs = {
      cRoll, boldWin: pick(0.55, 1), failPrice: pick(1, 2.5, 0.1), failTrust: pick(0.4, 1.2, 0.1),
      coopDecay: pick(0, 0.3), fbUp: pick(0.1, 0.4), fbDn: pick(0.2, 0.5), luckScale: pick(0.3, 1), eventAScale: pick(0.5, 1),
      cGain: pick(0.6, 1.6, 0.1), cCost: pick(0.8, 2, 0.1), cFlat: rng() < 0.8, oddsMood: pick(0.1, 0.3, 0.02), failBack: pick(0, 0.7),
    };
    if (process.env.WIDE) { k.failPrice = pick(1, 3.5, 0.1); k.failTrust = pick(0.4, 1.6, 0.1); k.boldWin = pick(0.5, 1); }
    k.boldPartial = k.boldWin;
    const e0 = score(evaluate(k));
    const nb = e0 < 400 ? Object.values(noBrainers(M, k, 400)).filter((v) => Math.max(...v) >= 80).length : 37;
    results.push({ k, e: e0 + 15 * nb, nb } as any);
  }
  results.sort((a, b) => a.e - b.e);
  for (const r of results.slice(0, 8)) { const { cRoll: _c, ...rest } = r.k; void _c; console.log(r.e.toFixed(0), 'nb', (r as any).nb, JSON.stringify(rest, (_k, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v))); }
}
