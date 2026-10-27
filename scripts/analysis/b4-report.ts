// ANALYSIS ONLY (session 6, Stage B). Writes the tables for docs/balance-proposal.md to stdout.
// Run: node scripts/analysis/b4-report.ts > $TMPDIR/tables.md
import { BASE, WHO, measure, noBrainers, spread, table, type Knobs } from './b4-balance.ts';
import type { Model } from '../../src/engine/types.ts';

// Sets act on the current files (every option rolls, former certain options at 0.8): option b's and option c's
// chances, and which successes earn capital back.
const chances = (b: number, c: number) => (M: Model) => {
  for (const items of [M.cards, M.events]) for (const it of Object.values(items)) {
    it.options[1].chance = b;
    if (it.options[2].chance === 0.8) it.options[2].chance = c;
  }
};
export const SETS: Record<string, { what: string; k: Knobs }> = {
  'Now (Stage B data, no set)': { what: 'option b 0.85, former certain options c 0.8, only option a earns capital back', k: {} },
  'Set 1': { what: 'option b 0.9, option c 0.8, a success of option a or c earns 1 capital back', k: { params: { capitalSettings: { D: { winFor: ['a', 'c'] } } }, edit: chances(0.9, 0.8) } },
  'Set 2': { what: 'option b 0.9, option c 0.9, only option a earns capital back', k: { edit: chances(0.9, 0.9) } },
  'Set 3': { what: 'option b 0.9, option c 0.7, a success of option a or c earns 1 capital back', k: { params: { capitalSettings: { D: { winFor: ['a', 'c'] } } }, edit: chances(0.9, 0.7) } },
};
const apply = (k: Knobs): Model => { const M = structuredClone(BASE); const merge = (a: any, b: any) => { for (const [x, v] of Object.entries(b)) { if (v && typeof v === 'object' && !Array.isArray(v)) merge(a[x] ??= {}, v); else a[x] = v; } }; if (k.params) merge(M.params, k.params); k.edit?.(M); return M; };
const ORDER = ['N1', 'C1', 'I1', 'N2O', 'N2S', 'C2', 'I2', 'N3O', 'N3S', 'C3', 'R3', 'N4O', 'N4S', 'C4', 'R4', 'I3', 'N5O', 'N5S', 'C5', 'R5', 'I4',
  'pandemic', 'crash', 'aiincident', 'climatedisaster', 'energyspike', 'flareup', 'leak', 'tariffs', 'exportban', 'ailawdelay', 'mediapurchase', 'rejoin', 'cleanbreakthrough', 'audittools', 'reformwave', 'thaw'];

for (const [name, { what, k }] of Object.entries(SETS)) {
  const M = apply(k);
  const rows = Object.fromEntries(WHO.map((w) => [w, measure(M, w)]));
  const nb = noBrainers(M), ex = spread(M, 'expert'), th = spread(M, 'thoughtful70');
  const flagged = ORDER.filter((id) => nb[id] && Math.max(...nb[id]) >= 80);
  console.log(`### ${name}: ${what}\n\n${table(rows)}\n`);
  console.log(`Seat lost, by era, typical player: ${rows.typical.lostByEra.join(' / ')} (%). Seat lost on an option c roll: typical ${rows.typical.lostOnC}%, random ${rows.random.lostOnC}%.\n`);
  console.log(`No-brainers (one option best for a steered world in 80% or more of the world states met): ${flagged.length} of 37: ${flagged.map((id) => `${id} (${nb[id].join('/')})`).join(', ')}.\n`);
  const low = (s: Record<string, number[]>) => Object.values(s).reduce((a, v) => a + v.filter((x) => x < 15).length, 0);
  console.log(`Options chosen less than 15% of the time: expert ${low(ex)} of 111, thoughtful 70% ${low(th)} of 111.\n`);
  if (name === 'Set 1') {
    console.log('| Item | best a / b / c (share of world states) | expert a / b / c | thoughtful 70% a / b / c |\n|---|---|---|---|');
    for (const id of ORDER) console.log(`| ${id}${Math.max(...nb[id]) >= 80 ? ' (no-brainer)' : ''} | ${nb[id].join(' / ')} | ${ex[id]?.join(' / ') ?? '-'} | ${th[id]?.join(' / ') ?? '-'} |`);
    console.log('');
  }
}
