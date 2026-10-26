// ANALYSIS ONLY. Session 5: test the content fixes for the 12 no-brainers (docs/balance-proposal.md) on the live engine.
// Run: node scripts/analysis/nb-fixes.ts
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FUTURES, makeEngine } from '../../src/engine/engine.ts';
import { bestFor, makePlayers, playMany } from '../../src/engine/play.ts';
import { mulberry32 } from '../../src/engine/rng.ts';
import type { Label, Model } from '../../src/engine/types.ts';

const r = (f: string) => JSON.parse(readFileSync(join(import.meta.dirname, '..', '..', 'model', `${f}.json`), 'utf8'));
const model = { dials: r('dials'), cards: r('cards'), events: r('events'), params: r('params') } as Model;
const N = 2000;
function noBrainers(M: Model) {
  const best: Record<string, [number, number, number]> = {};
  const P = makePlayers(M);
  for (let i = 0; i < N; i++) {
    const e = makeEngine(M, i + 1), pl = P.random(mulberry32(1_000_000 + i));
    e.startEra(1);
    for (let g = 0; g < 400; g++) {
      const c = e.current();
      if (c.t === 'end') break;
      if (c.t === 'card' || c.t === 'event') {
        if (!e.st.lost) (best[c.id] ??= [0, 0, 0])['abc'.indexOf(bestFor(e, M, c, 'Steered'))]++;
        const r = e.choose(pl(c, e)); e.advance();
        if (r.lostNow) { e.autoFinish(); break; }
      } else e.advance();
    }
  }
  return Object.fromEntries(Object.entries(best).map(([id, c]) => { const t = c[0] + c[1] + c[2]; return [id, c.map((x) => Math.round((100 * x) / t))]; }));
}
const opt = (M: any, id: string, lab: Label) => (M.cards[id] ?? M.events[id]).options.find((o: any) => o.label === lab);
type Fix = [string, string, (M: any) => void];
export const FIXES: Fix[] = [
  ['N1', 'b: calm -0.2 (arsenals keep growing)', (M) => { opt(M, 'N1', 'b').effects['1'] = 0.5; }],
  ['N1', 'alt: a base odds 0.40 -> 0.45', (M) => { M.cards.N1.base = 0.45; }],
  ['I1', 'b: trade -0.1 (rich move money)', (M) => { opt(M, 'I1', 'b').effects['2'] = -0.1; }],
  ['N2O', 'a: rules for AI +2.5 -> +2.0', (M) => { opt(M, 'N2O', 'a').effects['4'] = 2.0; }],
  ['N2O', 'alt: a: trade -0.2 -> -0.5', (M) => { opt(M, 'N2O', 'a').effects['2'] = -0.5; }],
  ['C2', 'a: trade -0.2 -> -0.5 (lenders\' costs)', (M) => { opt(M, 'C2', 'a').effects['2'] = -0.5; }],
  ['N3O', 'a: calm -0.3 (oil states lose income)', (M) => { opt(M, 'N3O', 'a').effects['1'] = -0.3; }],
  ['N3S', 'b: emissions +0.3 -> 0', (M) => { delete opt(M, 'N3S', 'b').effects['7']; }],
  ['N4O', 'a: trade -0.2 (funders pay)', (M) => { opt(M, 'N4O', 'a').effects['2'] = -0.2; }],
  ['C4', 'a: speed AI -0.2 (research slows)', (M) => { opt(M, 'C4', 'a').effects['5'] = -0.2; }],
  ['N5S', 'a: trust -0.3 (backlash)', (M) => { opt(M, 'N5S', 'a').effects['12'] = 0; }],
  ['aiincident', 'a: speed AI -0.2 -> -0.4', (M) => { opt(M, 'aiincident', 'a').effects['5'] = -0.4; }],
  ['energyspike', 'c: energy +0.3 -> +0.2', (M) => { opt(M, 'energyspike', 'c').effects['6'] = 0.2; }],
  ['rejoin', 'a: institutions +0.6 -> +0.3', (M) => { opt(M, 'rejoin', 'a').effects['14'] = 0.3; }],
];
const WHO = ['random', 'typical', 'bold', 'thoughtful70', 'expert'];
function cal(M: Model) {
  return Object.fromEntries(WHO.map((w) => { const r = playMany(M, w, N); const p = (n: number) => Math.round((1000 * n) / N) / 10;
    return [w, { ...Object.fromEntries(FUTURES.map((f) => [f, p(r.filter((x) => x.ending.nearest === f).length)])), clearlySteered: p(r.filter((x) => x.ending.nearest === 'Steered' && x.ending.kind === 'clearly').length), lost: p(r.filter((x) => x.lost).length) }]; }));
}
const base = noBrainers(model);
console.log('Now:', Object.entries(base).filter(([, v]) => Math.max(...v) >= 80).map(([k, v]) => `${k} ${v.join('/')}`).join(', '));
for (const [id, label, f] of FIXES) {
  const M = structuredClone(model); f(M);
  const nb = noBrainers(M);
  console.log(`${id} | ${label} | before ${base[id].join('/')} | after ${nb[id].join('/')} | total no-brainers ${Object.values(nb).filter((v) => Math.max(...v) >= 80).length}`);
}
const ALL = structuredClone(model);
for (const [, label, f] of FIXES) if (!label.startsWith('alt')) f(ALL);
const nbAll = noBrainers(ALL);
console.log('All main fixes together:', Object.entries(nbAll).filter(([, v]) => Math.max(...v) >= 80).map(([k, v]) => `${k} ${v.join('/')}`).join(', ') || 'none');
console.log('Calibration now:', JSON.stringify(cal(model)));
console.log('Calibration with all:', JSON.stringify(cal(ALL)));

// Sweep: for each no-brainer, the smallest change that brings its best option under 75% of world states.
if (process.env.SWEEP) {
  const NB = Object.entries(base).filter(([, v]) => Math.max(...v) >= 80).map(([k]) => k);
  for (const id of NB) {
    const dom = (['a', 'b', 'c'] as Label[])[base[id].indexOf(Math.max(...base[id]))];
    const tries: [string, (M: any) => void][] = [];
    for (const k of [0.9, 0.8, 0.7, 0.6, 0.5, 0.4]) tries.push([`${dom} gains x${k}`, (M) => { const o = opt(M, id, dom); for (const d in o.effects) if (o.effects[d] > 0) o.effects[d] = Math.round(o.effects[d] * k * 100) / 100; }]);
    if (dom !== 'a') for (const db of [0.05, 0.1, 0.15, 0.2]) tries.push([`a odds +${db}`, (M) => { const it = M.cards[id] ?? M.events[id]; if (M.cards[id]) it.base = Math.round((it.base + db) * 100) / 100; else opt(M, id, 'a').base = Math.round((opt(M, id, 'a').base + db) * 100) / 100; }]);
    if (dom === 'a') for (const k of [1.2, 1.4, 1.6]) tries.push([`b gains x${k}`, (M) => { const o = opt(M, id, 'b'); for (const d in o.effects) if (o.effects[d] > 0) o.effects[d] = Math.round(o.effects[d] * k * 100) / 100; }]);
    const found: string[] = [];
    for (const [label, f] of tries) {
      const M = structuredClone(model); f(M);
      const v = noBrainers(M)[id];
      if (Math.max(...v) <= 75) { found.push(`${label} -> ${v.join('/')}`); if (found.length >= 2 || !label.includes('gains x')) {} }
    }
    console.log(`${id} (best ${dom}, ${base[id].join('/')}): ${found.slice(0, 4).join(' ; ') || 'nothing in range'}`);
  }
}

const scale = (M: any, id: string, lab: Label, k: number) => { const o = opt(M, id, lab); for (const d in o.effects) if (o.effects[d] > 0) o.effects[d] = Math.round(o.effects[d] * k * 100) / 100; };
const setBase = (M: any, id: string, v: number) => { if (M.cards[id]) M.cards[id].base = v; else opt(M, id, 'a').base = v; };
if (process.env.SWEEP2) {
  const T: [string, string, (M: any) => void][] = [];
  for (const b of [0.5, 0.55, 0.6]) for (const k of [1, 0.8, 0.6]) T.push(['N1', `a odds ${b}, b gains x${k}`, (M) => { setBase(M, 'N1', b); scale(M, 'N1', 'b', k); }]);
  for (const k of [1.3, 1.6, 2]) T.push(['N1', `a gains x${k}`, (M) => scale(M, 'N1', 'a', k)]);
  for (const k of [2, 3, 4]) T.push(['N4O', `b gains x${k}`, (M) => scale(M, 'N4O', 'b', k)]);
  for (const [ka, kb] of [[0.7, 2], [0.6, 2], [0.5, 1.5], [0.7, 3]]) T.push(['N4O', `a x${ka}, b x${kb}`, (M) => { scale(M, 'N4O', 'a', ka); scale(M, 'N4O', 'b', kb); }]);
  for (const b of [0.3, 0.35]) T.push(['N4O', `a odds ${b}`, (M) => setBase(M, 'N4O', b)]);
  for (const k of [2, 2.5, 3]) T.push(['N3O', `b gains x${k}`, (M) => scale(M, 'N3O', 'b', k)]);
  for (const [ka, kb] of [[0.7, 1.5], [0.6, 1.5], [0.7, 2], [0.8, 2]]) T.push(['N3O', `a x${ka}, b x${kb}`, (M) => { scale(M, 'N3O', 'a', ka); scale(M, 'N3O', 'b', kb); }]);
  for (const k of [1.2, 1.3]) T.push(['N2O', `b gains x${k}`, (M) => scale(M, 'N2O', 'b', k)]);
  for (const [ka, kb] of [[0.8, 1.2], [0.9, 1.2]]) T.push(['N2O', `a x${ka}, b x${kb}`, (M) => { scale(M, 'N2O', 'a', ka); scale(M, 'N2O', 'b', kb); }]);
  for (const k of [1.2, 1.4]) T.push(['N5S', `b gains x${k}`, (M) => scale(M, 'N5S', 'b', k)]);
  T.push(['N5S', `a x0.8, b x1.2`, (M) => { scale(M, 'N5S', 'a', 0.8); scale(M, 'N5S', 'b', 1.2); }]);
  for (const k of [1.2, 1.4]) T.push(['aiincident', `b gains x${k}`, (M) => scale(M, 'aiincident', 'b', k)]);
  for (const k of [1.2, 1.4]) T.push(['rejoin', `b gains x${k}`, (M) => scale(M, 'rejoin', 'b', k)]);
  T.push(['C4', `a x0.8, b x1.3`, (M) => { scale(M, 'C4', 'a', 0.8); scale(M, 'C4', 'b', 1.3); }]);
  for (const k of [0.6, 0.8]) T.push(['I1', `a odds 0.45, b x${k}`, (M) => { setBase(M, 'I1', 0.45); scale(M, 'I1', 'b', k); }]);
  for (const [id, label, f] of T) { const M = structuredClone(model); f(M); console.log(`${id} | ${label} | ${noBrainers(M)[id].join('/')}`); }
}

// The revised set (session 5), checked together.
export const REVISED: [string, string, (M: any) => void][] = [
  ['I1', 'a odds 0.30 -> 0.45', (M) => setBase(M, 'I1', 0.45)],
  ['N2O', 'a gains x0.9, b gains x1.2', (M) => { scale(M, 'N2O', 'a', 0.9); scale(M, 'N2O', 'b', 1.2); }],
  ['C2', 'b gains x1.2', (M) => scale(M, 'C2', 'b', 1.2)],
  ['N3S', 'b emissions +0.3 -> 0', (M) => { delete opt(M, 'N3S', 'b').effects['7']; }],
  ['C4', 'a gains x0.8, b gains x1.3', (M) => { scale(M, 'C4', 'a', 0.8); scale(M, 'C4', 'b', 1.3); }],
  ['N5S', 'a gains x0.8, b gains x1.2', (M) => { scale(M, 'N5S', 'a', 0.8); scale(M, 'N5S', 'b', 1.2); }],
  ['aiincident', 'b gains x1.2', (M) => scale(M, 'aiincident', 'b', 1.2)],
  ['energyspike', 'c energy +0.3 -> +0.2', (M) => { opt(M, 'energyspike', 'c').effects['6'] = 0.2; }],
  ['rejoin', 'a gains x0.8', (M) => scale(M, 'rejoin', 'a', 0.8)],
];
if (process.env.FINAL) {
  const M = structuredClone(model);
  for (const [, , f] of REVISED) f(M);
  const nb = noBrainers(M);
  for (const [id, l] of REVISED) console.log(`${id} | ${l} | ${base[id].join('/')} -> ${nb[id].join('/')}`);
  console.log('Still no-brainers:', Object.entries(nb).filter(([, v]) => Math.max(...v) >= 80).map(([k, v]) => `${k} ${v.join('/')}`).join(', '));
  console.log('Calibration revised:', JSON.stringify(cal(M)));
}
