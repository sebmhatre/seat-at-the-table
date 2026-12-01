// One-off (December 2026): experiments for loosening 2042's mood lock-in and keeping the headline debates (AI law,
// ending fossil fuels) in front of every player. Changes the model in memory only; the game files are untouched.
// Run: node scripts/archive/mood-experiments.ts
import { loadModel } from '../lib/content.ts';
import { makeEngine } from '../../src/engine/engine.ts';
import { makePlayers } from '../../src/engine/play.ts';
import { mulberry32 } from '../../src/engine/rng.ts';
import type { Model } from '../../src/engine/types.ts';

const base = loadModel();
const N = 2000, PLAYERS = ['typical', 'random', 'expert', 'bold'];
const idx = (id: string) => base.dials.ids.indexOf(id) + 1;
const CALM = idx('calm'), TRUST = idx('trust');

// ---- the levers
type Change = (M: Model) => void;
const threshold = (t: number): Change => (M) => { M.params.moodThreshold = t; };
const softerSpiral = (down: number, below: number): Change => (M) => { (M.params as any).fb_dn = down; (M.params as any).feedbackTense = below; };
// Each tense debate (N2S..N5S) gets a route back: its bold option rebuilds calm and trust on success (half on a half
// win), and its steady option a little trust.
const tenseRoutes = (calm: number, trust: number): Change => (M) => {
  for (const id of ['N2S', 'N3S', 'N4S', 'N5S']) for (const o of M.cards[id].options) {
    if (o.role === 'bold') { o.outcomes.success!.push([CALM, calm], [TRUST, trust]); o.outcomes.partial!.push([CALM, calm / 2], [TRUST, trust / 2]); }
    if (o.role === 'steady') o.outcomes.success!.push([TRUST, trust / 2]);
  }
};
// The headline debates for everyone: round 2 is always N2O (AI law) and round 3 always N3O (fossil fuels); the tense
// versions (N2S metals, N3S energy access) leave the schedule.
const headlines: Change = (M) => {
  const s = M.params.schedule as Record<string, string[]>;
  s['2'] = s['2'].map((x) => (x === 'N2*' ? 'N2O' : x));
  s['3'] = s['3'].map((x) => (x === 'N3*' ? 'N3O' : x));
};

// Only AI law for everyone (round 2 is always N2O); round 3 keeps its two versions.
const aiForAll: Change = (M) => { const s = M.params.schedule as Record<string, string[]>; s['2'] = s['2'].map((x) => (x === 'N2*' ? 'N2O' : x)); };

// A draft tense version of round 2 about AI instead of metals: AI rules among rival blocs. N2S takes N2O's options,
// and because a pact between rivals also calms them, its bold and steady options add calm (+0.4, +0.25 on success).
// Metals stay in the game through the export-ban surprise.
const aiAmongRivals: Change = (M) => {
  M.cards.N2S.options = structuredClone(M.cards.N2O.options);
  for (const o of M.cards.N2S.options) {
    if (o.role === 'bold') { o.outcomes.success!.push([CALM, 0.4]); o.outcomes.partial!.push([CALM, 0.2]); }
    if (o.role === 'steady') o.outcomes.success!.push([CALM, 0.25]);
  }
};

function variant(...changes: Change[]): Model {
  const M = structuredClone(base);
  for (const c of changes) c(M);
  return M;
}

// ---- the measures
const pct = (x: number) => `${Math.round(100 * x)}%`;
function measure(M: Model) {
  const P = makePlayers(M), out: Record<string, any> = {};
  for (const kind of PLAYERS) {
    const end: Record<string, number> = {}, coop = [0, 0, 0, 0, 0], seen: Record<string, number> = {};
    let lost = 0, tenseR2 = 0, tenseR2Steered = 0, changed = 0;
    for (let i = 0; i < N; i++) {
      const e = makeEngine(M, i + 1), pl = P[kind](mulberry32(1_000_000 + i)), moods: string[] = [], met = new Set<string>();
      e.startEra(1);
      for (let g = 0; g < 400; g++) {
        const c = e.current();
        if (c.t === 'end') break;
        if (c.t === 'brief') { moods[c.era - 1] = c.mood; e.advance(); continue; }
        if (c.t === 'card' || c.t === 'event') { met.add(c.id); const r = e.choose(pl(c, e)); e.advance(); if (r.lostNow) { e.autoFinish(); break; } }
        else e.advance();
      }
      const en = e.ending().nearest;
      end[en] = (end[en] ?? 0) + 1;
      if (e.st.lost) lost++;
      moods.forEach((m, r) => { if (m === 'O') coop[r]++; });
      if (new Set(moods.slice(1).filter((m) => m === 'O' || m === 'S')).size > 1) changed++;
      if (moods[1] === 'S') { tenseR2++; if (en === 'Steered') tenseR2Steered++; }
      for (const id of ['N2O', 'N3O', 'N4O', 'N5O']) if (met.has(id)) seen[id] = (seen[id] ?? 0) + 1;
    }
    out[kind] = { end, lost, coop, tenseR2, tenseR2Steered, seen, changed };
  }
  return out;
}

const SCENARIOS: [string, Model][] = [
  ['A. Now', variant()],
  ['B. Mood threshold 2.5 -> 2.3', variant(threshold(2.3))],
  ['C. Softer tense spiral (drop 0.3 -> 0.15)', variant(softerSpiral(0.15, 2.0))],
  ['D. Routes back in tense debates (+0.3 calm, +0.2 trust)', variant(tenseRoutes(0.3, 0.2))],
  ['E. Headline debates for everyone (N2O, N3O)', variant(headlines)],
  ['F. C + D', variant(softerSpiral(0.15, 2.0), tenseRoutes(0.3, 0.2))],
  ['G. C + D + E', variant(softerSpiral(0.15, 2.0), tenseRoutes(0.3, 0.2), headlines)],
  ['H. Stronger routes back (+0.5 calm, +0.3 trust)', variant(tenseRoutes(0.5, 0.3))],
  ['I. H + C', variant(tenseRoutes(0.5, 0.3), softerSpiral(0.15, 2.0))],
  ['J. H + C + E', variant(tenseRoutes(0.5, 0.3), softerSpiral(0.15, 2.0), headlines)],
  ['K. AI law for everyone only (N2O)', variant(aiForAll)],
  ['L. H + C + K', variant(tenseRoutes(0.5, 0.3), softerSpiral(0.15, 2.0), aiForAll)],
  ['M. AI among rivals in tense round 2', variant(aiAmongRivals)],
  ['N. H + M', variant(tenseRoutes(0.5, 0.3), aiAmongRivals)],
  ['O. H + C + M', variant(tenseRoutes(0.5, 0.3), softerSpiral(0.15, 2.0), aiAmongRivals)],
];
const ENDS = Object.keys(base.dials.scenarios);
for (const [name, M] of SCENARIOS) {
  const r = measure(M), t = r.typical;
  console.log(`\n${name}`);
  console.log(`  typical: mood changes during the game in ${pct(t.changed / N)}; cooperative at rounds 2-5 ${t.coop.slice(1).map((c: number) => pct(c / N)).join(' ')}; Steered after a tense round 2 ${pct(t.tenseR2Steered / Math.max(t.tenseR2, 1))}; meets ${['N2O', 'N3O', 'N4O', 'N5O'].map((id) => `${id} ${pct((t.seen[id] ?? 0) / N)}`).join(', ')}`);
  for (const k of PLAYERS) console.log(`  ${k.padEnd(8)} ${ENDS.map((e) => `${e} ${pct((r[k].end[e] ?? 0) / N)}`).join('  ')}  lost ${pct(r[k].lost / N)}`);
}
