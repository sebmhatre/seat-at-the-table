// ANALYSIS ONLY. A1: how often each trend appears, and how much it matters.
// Run: node scripts/analysis/a1-trends.ts
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { FUT, ROOT, checkVariant, loadModel, players, run } from './sim.ts';

const M = loadModel();
checkVariant(M);
const trends = parse(readFileSync(join(ROOT, 'content', 'trends.yaml'), 'utf8')).trends as { id: string; title: string; debates: string[] }[];
const trendOf: Record<string, string> = {};
for (const t of trends) for (const d of t.debates) trendOf[d] = t.id;

// Proposed event-to-trend mapping, for this analysis only (no tagging is applied to the game).
export const EVENT_TREND: Record<string, string> = {
  aiincident: 'T1', ailawdelay: 'T1', audittools: 'T1',
  flareup: 'T2', thaw: 'T2',
  exportban: 'T3',
  climatedisaster: 'T4',
  energyspike: 'T5', cleanbreakthrough: 'T5',
  leak: 'T6',
  mediapurchase: 'T7', reformwave: 'T7',
  pandemic: 'T8', crash: 'T8', rejoin: 'T8', tariffs: 'T8',
};

const P = players(M);
const MERGE = !!process.env.MERGE;
if (MERGE) { for (const d in trendOf) trendOf[d] = ({ T3: 'T2', T5: 'T4' } as Record<string, string>)[trendOf[d]] ?? trendOf[d];
  for (const e in EVENT_TREND) EVENT_TREND[e] = ({ T3: 'T2', T5: 'T4' } as Record<string, string>)[EVENT_TREND[e]] ?? EVENT_TREND[e]; }
const WHO = ['random', 'typical', 'bold', 'modest', 'thoughtful70', 'expert'];
const N = 2000;
const ids = trends.map((t) => t.id).filter((t) => !MERGE || (t !== 'T3' && t !== 'T5'));
const missing: Record<string, number[]> = {};

console.log('## Appearance: share of games where the player meets the trend (debates only / debates and events)\n');
console.log(`| Trend | ${WHO.join(' | ')} |`);
console.log(`|---|${WHO.map(() => '---').join('|')}|`);
const appear: Record<string, Record<string, [number, number]>> = {};
for (const w of WHO) {
  const deb: Record<string, number> = {}, all: Record<string, number> = {};
  let game = { deb: new Set<string>(), all: new Set<string>() };
  let lastSeed = -1, seed = -1;
  run(M, P[w], N, {
    onChoice: (s, _l, e) => {
      seed = e.st.hist.length === 0 && e.st.era === 1 ? seed + 1 : seed;
      if (seed !== lastSeed) {
        if (lastSeed >= 0) (missing[w] ??= []).push(ids.filter((t) => !game.all.has(t)).length);
        for (const t of game.deb) deb[t] = (deb[t] ?? 0) + 1;
        for (const t of game.all) all[t] = (all[t] ?? 0) + 1;
        game = { deb: new Set(), all: new Set() }; lastSeed = seed;
      }
      if (e.st.lost) return;
      const t = s.t === 'card' ? trendOf[s.id] : EVENT_TREND[s.id];
      if (s.t === 'card') game.deb.add(t);
      game.all.add(t);
    },
  });
  (missing[w] ??= []).push(ids.filter((t) => !game.all.has(t)).length);
  for (const t of game.deb) deb[t] = (deb[t] ?? 0) + 1;
  for (const t of game.all) all[t] = (all[t] ?? 0) + 1;
  for (const t of ids) (appear[t] ??= {})[w] = [Math.round((100 * (deb[t] ?? 0)) / N), Math.round((100 * (all[t] ?? 0)) / N)];
}
for (const t of trends.filter((x) => ids.includes(x.id))) console.log(`| ${t.id} ${t.title} | ${WHO.map((w) => `${appear[t.id][w][0]} / ${appear[t.id][w][1]}`).join(' | ')} |`);
console.log('\n## Games where at least one trend never reaches the table (debates and events)\n');
console.log(`| ${WHO.join(' | ')} |\n|${WHO.map(() => '---').join('|')}|`);
console.log(`| ${WHO.map((w) => `${Math.round((100 * missing[w].filter((x) => x > 0).length) / missing[w].length)}%`).join(' | ')} |`);
if (MERGE) process.exit(0);

console.log('\n## Weight: ending shift when the trend\'s debates are always answered with option c\n');
console.log('Shift = half the sum of the changes in the four ending shares (0 = no change, 100 = completely different). Steered change in brackets.\n');
console.log(`| Trend | ${WHO.join(' | ')} | Average |`);
console.log(`|---|${WHO.map(() => '---').join('|')}|---|`);
const base = Object.fromEntries(WHO.map((w) => [w, run(M, P[w], N)]));
for (const t of trends) {
  const cells: string[] = []; let sum = 0;
  for (const w of WHO) {
    const r = run(M, P[w], N, { override: (s, l) => (s.t === 'card' && trendOf[s.id] === t.id ? 'c' : l) });
    const shift = FUT.reduce((a, f) => a + Math.abs(r.nearest[f] - base[w].nearest[f]), 0) / 2;
    sum += shift;
    cells.push(`${shift.toFixed(1)} (${(r.nearest.Steered - base[w].nearest.Steered).toFixed(1)})`);
  }
  console.log(`| ${t.id} ${t.title} | ${cells.join(' | ')} | ${(sum / WHO.length).toFixed(1)} |`);
}
