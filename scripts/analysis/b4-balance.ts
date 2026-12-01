// ANALYSIS ONLY (session 6, Stage B). Every option rolls: balance on the live engine and decision files.
// Run: node scripts/analysis/b4-balance.ts [set names...]   (sets are defined in SETS below)
import { loadModel } from '../lib/content.ts';
import { makeEngine, futuresOf } from '../../src/engine/engine.ts';
import { bestFor, makePlayers, playerSeed } from '../../src/engine/play.ts';
import { mulberry32 } from '../../src/engine/rng.ts';
import type { Label, Line, Model, OptionModel } from '../../src/engine/types.ts';

export const BASE = loadModel();
const FUTURES = futuresOf(BASE);
export const WHO = ['random', 'typical', 'bold', 'modest', 'readsOdds', 'thoughtful50', 'thoughtful70', 'expert', 'fortressSeeker70', 'hollowSeeker70'];

// A certain option made to roll: its result is the success; half a win keeps half the gains and the full
// cost; failure keeps only the cost (the rule options a and b already follow).
// rule 'split' (the brief, literally): success is the gain, half a win half of each, failure the cost.
export type Rule = 'keep' | 'split';
const r10 = (x: number) => Math.round(x * 1e10) / 1e10;
export function rolling(o: OptionModel, chance: number, rule: Rule = 'keep'): OptionModel {
  const s = o.outcomes.success!;
  const scale = (L: Line[], g: number, c: number): Line[] => L.flatMap(([d, v]): Line[] => { const k = v > 0 ? g : c; return k ? [[d, r10(v * k)]] : []; });
  return rule === 'keep'
    ? { ...o, chance, outcomes: { success: s, partial: scale(s, 0.5, 1), failure: scale(s, 0, 1) } }
    : { ...o, chance, outcomes: { success: scale(s, 1, 0), partial: scale(s, 0.5, 0.5), failure: scale(s, 0, 1) } };
}

export interface Knobs { cChance?: number | Record<string, number>; rule?: Rule; params?: Record<string, any>; edit?: (M: Model) => void }
export function variant(k: Knobs): Model {
  const M = structuredClone(BASE);
  for (const items of [M.cards, M.events]) for (const [id, it] of Object.entries<any>(items))
    it.options = it.options.map((o: OptionModel) => {
      if (o.chance < 1) return o;
      const c = typeof k.cChance === 'number' ? k.cChance : k.cChance?.[id] ?? (k.cChance as any)?.default ?? 0.75;
      return rolling(o, c, k.rule);
    });
  const merge = (a: any, b: any) => { for (const [x, v] of Object.entries(b)) { if (v && typeof v === 'object' && !Array.isArray(v)) merge(a[x] ??= {}, v); else a[x] = v; } };
  if (k.params) merge(M.params, k.params);
  k.edit?.(M);
  return M;
}

export interface Row { nearest: Record<string, number>; clearly: number; lost: number; lostBefore3: number; lostByEra: number[]; lostOnC: number }
export function measure(M: Model, who: string, n = 2000): Row {
  const P = makePlayers(M);
  const near: Record<string, number> = Object.fromEntries(FUTURES.map((f) => [f, 0]));
  let clearly = 0, lost = 0, onC = 0;
  const byEra = [0, 0, 0, 0, 0];
  for (let i = 0; i < n; i++) {
    const e = makeEngine(M, i + 1), pl = P[who](mulberry32(playerSeed(i)));
    e.startEra(1);
    for (let g = 0; g < 400; g++) {
      const c = e.current();
      if (c.t === 'end') break;
      if (c.t === 'card' || c.t === 'event') { const r = e.choose(pl(c, e)); if (r.lostNow) { byEra[e.st.era - 1]++; if (r.lab === 'c') onC++; } e.advance(); if (r.lostNow) { e.autoFinish(); break; } }
      else e.advance();
    }
    const end = e.ending();
    near[end.nearest]++;
    if (end.nearest === 'Steered' && end.kind === 'clearly') clearly++;
    if (e.st.lost) lost++;
  }
  const pc = (x: number) => Math.round((1000 * x) / n) / 10;
  return { nearest: Object.fromEntries(FUTURES.map((f) => [f, pc(near[f])])), clearly: pc(clearly), lost: pc(lost), lostBefore3: pc(byEra[0] + byEra[1]), lostByEra: byEra.map(pc), lostOnC: pc(onC) };
}

// Which option is best for Steered, per decision, over the world states random games meet.
export function noBrainers(M: Model, n = 2000) {
  const best: Record<string, number[]> = {};
  const P = makePlayers(M);
  for (let i = 0; i < n; i++) {
    const e = makeEngine(M, i + 1), pl = P.random(mulberry32(playerSeed(i)));
    e.startEra(1);
    for (let g = 0; g < 400; g++) {
      const c = e.current();
      if (c.t === 'end') break;
      if (c.t === 'card' || c.t === 'event') {
        if (!e.st.lost) (best[c.id] ??= [0, 0, 0])['abc'.indexOf(bestFor(e, M, c, 'Steered'))]++;
        const r = e.choose(pl(c, e)); e.advance(); if (r.lostNow) { e.autoFinish(); break; }
      } else e.advance();
    }
  }
  return Object.fromEntries(Object.entries(best).map(([id, c]) => { const t = c[0] + c[1] + c[2]; return [id, c.map((x) => Math.round((100 * x) / t))]; }));
}

export function spread(M: Model, who: string, n = 2000) {
  const cnt: Record<string, number[]> = {};
  const P = makePlayers(M);
  for (let i = 0; i < n; i++) {
    const e = makeEngine(M, i + 1), pl = P[who](mulberry32(playerSeed(i)));
    e.startEra(1);
    for (let g = 0; g < 400; g++) {
      const c = e.current();
      if (c.t === 'end') break;
      if (c.t === 'card' || c.t === 'event') { const l: Label = pl(c, e); if (!e.st.lost) (cnt[c.id] ??= [0, 0, 0])['abc'.indexOf(l)]++; const r = e.choose(l); e.advance(); if (r.lostNow) { e.autoFinish(); break; } }
      else e.advance();
    }
  }
  return Object.fromEntries(Object.entries(cnt).map(([id, c]) => { const t = c[0] + c[1] + c[2]; return [id, c.map((x) => Math.round((100 * x) / t))]; }));
}

// Distance from the targets (0 = all met), for searching.
export function score(rows: Record<string, Row>): number {
  let s = 0;
  const pen = (x: number, lo: number, hi: number) => (x < lo ? lo - x : x > hi ? x - hi : 0);
  for (const w of ['random', 'typical']) { const r = rows[w]; const crisis = r.nearest.Crisis; const other = Math.max(r.nearest.Steered, r.nearest.Fortress, r.nearest.Hollow); s += 2 * Math.max(0, other - crisis + 3); }
  s += pen(rows.bold.nearest.Steered, 0, 30);
  s += pen(rows.thoughtful70.nearest.Steered, 22, 28) + pen(rows.thoughtful70.clearly, 8, 12);
  s += pen(rows.expert.nearest.Steered, 42, 48) + pen(rows.expert.clearly, 25, 30);
  s += pen(rows.fortressSeeker70.nearest.Fortress, 55, 100) + pen(rows.hollowSeeker70.nearest.Hollow, 55, 100);
  s += pen(rows.typical.lost, 15, 30) + 2 * pen(rows.typical.lostBefore3, 0, 3);
  return Math.round(s * 10) / 10;
}

export const table = (rows: Record<string, Row>) => [
  '| Player | Steered | Fortress | Hollow | Crisis | Clearly Steered | Lost seat | Lost before era 3 |',
  '|---|---|---|---|---|---|---|---|',
  ...Object.entries(rows).map(([w, r]) => `| ${w} | ${r.nearest.Steered} | ${r.nearest.Fortress} | ${r.nearest.Hollow} | ${r.nearest.Crisis} | ${r.clearly} | ${r.lost} | ${r.lostBefore3} |`),
].join('\n');

if (import.meta.url === `file://${process.argv[1]}`) {
  const SETS: Record<string, Knobs | 'base'> = { now: 'base', c65: { cChance: 0.65 }, c75: { cChance: 0.75 }, c85: { cChance: 0.85 } };
  for (const name of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(SETS)) {
    const k = SETS[name];
    const M = k === 'base' ? BASE : variant(k);
    const rows = Object.fromEntries(WHO.map((w) => [w, measure(M, w)]));
    const nb = Object.entries(noBrainers(M)).filter(([, v]) => Math.max(...v) >= 80).map(([id]) => id);
    console.log(`\n## ${name} (score ${score(rows)}; no-brainers ${nb.length}: ${nb.join(', ')})\n${table(rows)}`);
  }
}
