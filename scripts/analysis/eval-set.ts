// ANALYSIS ONLY. Ending table for one knob set (on top of the option c proposal).
// Run: node scripts/analysis/eval-set.ts '{"failBack":0.2}'
import { evaluate, score } from './a3-search.ts';
import { proposedModel } from './a3-balance.ts';
import { loadModel, table } from './sim.ts';
const { cRoll } = proposedModel(loadModel());
const k = JSON.parse(process.argv[2]);
const r = evaluate({ cRoll, ...k }, 2000);
console.log('score', score(r).toFixed(0)); console.log(table(Object.entries(r)));
