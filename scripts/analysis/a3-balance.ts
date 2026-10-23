// ANALYSIS ONLY. A3: balance with the current options and with the option c proposal (A2).
// Run: node scripts/analysis/a3-balance.ts [--search]
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import type { Label, Model } from '../../src/engine/types.ts';
import { makeEngine, type Knobs } from './engine-variant.ts';
import { FUT, ROOT, checkVariant, loadModel, optionScores, players, run, table, type Summary } from './sim.ts';
import { mulberry32 } from '../../src/engine/rng.ts';

export function proposedModel(M: Model): { model: Model; cRoll: Record<string, number> } {
  const P = parse(readFileSync(join(ROOT, 'docs', 'option-c-proposal.yaml'), 'utf8'));
  const m = structuredClone(M) as Model;
  const cRoll: Record<string, number> = {};
  for (const [id, item] of Object.entries<any>(P.debates)) {
    m.cards[id].options.find((o) => o.label === 'c')!.effects = item.c.effects;
    if (item.c.rolls !== false) cRoll[id] = item.c.rolls;
  }
  for (const [id, item] of Object.entries<any>(P.events)) {
    m.events[id].options.find((o) => o.label === 'c')!.effects = item.c.effects;
    if (item.c.rolls !== false) cRoll[id] = item.c.rolls;
  }
  return { model: m, cRoll };
}

export const WHO = ['random', 'typical', 'bold', 'modest', 'readsOdds', 'thoughtful50', 'thoughtful70', 'expert', 'fortressSeeker70', 'hollowSeeker70'];

export function ending(M: Model, knobs: Knobs, n = 2000) {
  const P = players(M);
  return WHO.map((w) => [w, run(M, P[w], n, { knobs })] as [string, Summary]);
}

// World states met at each debate and event (random player), then which option is best for Steered.
export function noBrainers(M: Model, knobs: Knobs, n = 2000) {
  const P = players(M);
  const best: Record<string, [number, number, number]> = {};
  run(M, P.random, n, {
    knobs,
    onChoice: (s, _l, e) => {
      const sc = optionScores(e as any, M, s as any);
      const b = sc.indexOf(Math.min(...sc));
      (best[s.id] ??= [0, 0, 0])[b]++;
    },
  });
  return Object.fromEntries(Object.entries(best).map(([id, c]) => { const t = c[0] + c[1] + c[2]; return [id, c.map((x) => Math.round((100 * x) / t)) as [number, number, number]]; }));
}

// Share of a, b and c chosen by a player in each debate and event.
export function spread(M: Model, who: string, knobs: Knobs, n = 2000) {
  const P = players(M);
  const cnt: Record<string, [number, number, number]> = {};
  run(M, P[who], n, { knobs, onChoice: (s, l) => { (cnt[s.id] ??= [0, 0, 0])['abc'.indexOf(l)]++; } });
  return Object.fromEntries(Object.entries(cnt).map(([id, c]) => { const t = c[0] + c[1] + c[2]; return [id, c.map((x) => Math.round((100 * x) / t)) as [number, number, number]]; }));
}

export const ORDER = ['N1', 'C1', 'I1', 'N2O', 'N2S', 'C2', 'I2', 'N3O', 'N3S', 'C3', 'R3', 'N4O', 'N4S', 'C4', 'R4', 'I3', 'N5O', 'N5S', 'C5', 'R5', 'I4',
  'pandemic', 'crash', 'aiincident', 'climatedisaster', 'energyspike', 'flareup', 'leak', 'tariffs', 'exportban', 'ailawdelay', 'mediapurchase', 'rejoin', 'cleanbreakthrough', 'audittools', 'reformwave', 'thaw'];

export function report(label: string, M: Model, knobs: Knobs) {
  const out: string[] = [`### ${label}`, '', table(ending(M, knobs)), ''];
  const nb = noBrainers(M, knobs), ex = spread(M, 'expert', knobs), ro = spread(M, 'readsOdds', knobs);
  const flagged = Object.entries(nb).filter(([, v]) => Math.max(...v) >= 80);
  out.push(`No-brainers (one option best for Steered in 80% or more of the world states where it appears): ${flagged.length} of ${Object.keys(nb).length}`, '');
  out.push('| Item | best a / b / c (share of states) | expert a / b / c | reads-the-odds a / b / c |', '|---|---|---|---|');
  for (const id of ORDER) {
    if (!nb[id]) continue;
    const mark = (v: number[]) => v.map((x) => (x < 15 ? `**${x}**` : String(x))).join(' / ');
    out.push(`| ${id}${Math.max(...nb[id]) >= 80 ? ' (no-brainer)' : ''} | ${nb[id].join(' / ')} | ${ex[id] ? mark(ex[id]) : '-'} | ${ro[id] ? mark(ro[id]) : '-'} |`);
  }
  const low = (s: Record<string, number[]>) => Object.values(s).reduce((a, v) => a + v.filter((x) => x < 15).length, 0);
  out.push('', `Options chosen less than 15% of the time: expert ${low(ex)}, reads-the-odds ${low(ro)} (of ${3 * Object.keys(ex).length}). Bold in brackets of 15%: shown in bold.`, '');
  return out.join('\n');
}

// Candidate parameter sets (on top of the option c proposal). Found with a3-search.ts and a3-climb.ts.
export const SETS: Record<string, Knobs> = {
  'Set 1, gentle': { cFlat: true, fbUp: 0.3, fbDn: 0.3, luckScale: 0.6, failTrust: 0.7, failBack: 0.15, eventAScale: 0.85 },
  'Set 2, read the room (recommended)': { boldWin: 0.95, boldPartial: 0.95, failTrust: 0.8, fbUp: 0.35, fbDn: 0.3, luckScale: 0.7, eventAScale: 0.85, cGain: 1.1, cCost: 0.9, cFlat: true, oddsMood: 0.11, failBack: 0.2 },
  'Set 3, hard on boldness': { boldWin: 0.85, boldPartial: 0.85, failPrice: 1.2, failTrust: 0.8, fbUp: 0.4, fbDn: 0.3, luckScale: 0.7, eventAScale: 0.85, cGain: 1.1, cCost: 0.9, cFlat: true, oddsMood: 0.16, failBack: 0.35 },
};

if (import.meta.url === `file://${process.argv[1]}`) {
  const M = loadModel();
  checkVariant(M);
  const { model: MP, cRoll } = proposedModel(M);
  console.log(report('Current options, current parameters', M, {}));
  console.log(report('Proposed option c (A2), current parameters', MP, { cRoll }));
  for (const [name, k] of Object.entries(SETS)) {
    console.log(report(`Current options, ${name}`, M, k).split('\n').slice(0, 15).join('\n') + '\n');
    console.log(report(`Proposed option c, ${name}`, MP, { cRoll, ...k }));
  }
}
void FUT; void makeEngine; void mulberry32; export type { Label };
