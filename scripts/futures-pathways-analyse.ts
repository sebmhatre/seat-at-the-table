// node scripts/futures-pathways-analyse.ts [review/ai-futures-pathways.json] [--out review/ai-futures-pathways-summary.json]
// Patterns in the AI Futures narrative pathways (scripts/futures-pathways.ts): endings, routes, the shape of each
// journey, the turning points that precede each ending, which decisions are hinges, luck, warnings and groups,
// with example pathways told in short form. Prints a summary and writes it as JSON for the report page.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './lib/game.ts';
import { loadFutureFiles } from './lib/futures.ts';
import { buildModel } from '../src/futures/model.ts';
import type { Pathway } from './futures-pathways.ts';

const file = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : join(ROOT, 'review', 'ai-futures-pathways.json');
const outI = process.argv.indexOf('--out');
const OUT = outI > 0 ? process.argv[outI + 1] : join(ROOT, 'review', 'ai-futures-pathways-summary.json');
const P: Pathway[] = JSON.parse(readFileSync(file, 'utf8'));
const m = buildModel(loadFutureFiles(join(ROOT, 'games', 'ai-futures')));
const END = ['S1', 'S2', 'S5', 'S6', 'S7', 'S8'];
const SNAME: Record<string, string> = Object.fromEntries(Object.entries<any>(m.scenarios).map(([k, s]) => [k, s.name]));
const pct = (a: number, b: number) => (b ? Math.round((1000 * a) / b) / 10 : 0);
const count = <T,>(xs: T[], f: (x: T) => string) => { const c: Record<string, number> = {}; for (const x of xs) { const k = f(x); c[k] = (c[k] ?? 0) + 1; } return c; };
const top = (c: Record<string, number>, n: number) => Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, n);
const routeOf = (p: Pathway) => { const r = [p.ending.route[0]]; for (const s of p.ending.route.slice(1)) if (s !== r[r.length - 1]) r.push(s); return r; };
const seekers = P.filter((p) => END.includes(p.player)), unguided = P.filter((p) => !END.includes(p.player));
const byEnd = (xs: Pathway[]) => Object.fromEntries(END.map((e) => [e, xs.filter((p) => p.ending.scenario === e)]));
const S: any = { pathways: P.length, starts: count(P, (p) => p.start), endingNames: SNAME };

// A. Endings
S.endings = {
  all: count(P, (p) => p.ending.scenario),
  byStart: Object.fromEntries(['A', 'B'].map((s) => [s, count(P.filter((p) => p.start === s), (p) => p.ending.scenario)])),
  unguided: count(unguided, (p) => p.ending.scenario),
  seekerSuccess: Object.fromEntries(END.map((e) => {
    const xs = seekers.filter((p) => p.player === e);
    return [e, Object.fromEntries(['A', 'B'].map((s) => { const ys = xs.filter((p) => p.start === s); return [s, pct(ys.filter((p) => p.ending.scenario === e).length, ys.length)]; }))];
  })),
  named: Object.fromEntries(END.map((e) => [e, top(count(byEnd(P)[e], (p) => p.ending.named), 6)])),
  positions: Object.fromEntries(END.map((e) => [e, top(count(byEnd(P)[e], (p) => p.ending.position), 7)])),
  mandate: Object.fromEntries(END.map((e) => { const xs = byEnd(P)[e]; return [e, Object.fromEntries(['future', 'welfare', 'choose'].map((a) => [a, count(xs, (p) => p.ending.mandate[a].verdict)]))]; })),
};

// B. Routes
const routes = P.map((p) => routeOf(p).join(' → '));
S.routes = {
  distinct: new Set(routes).size,
  topByEnding: Object.fromEntries(END.map((e) => [e, top(count(byEnd(P)[e], (p) => routeOf(p).join(' → ')), 6).map(([r, n]) => [r, n, pct(n, byEnd(P)[e].length)])])),
  // The framework's particularly important trajectories, as consecutive steps of a route.
  trajectories: m.trajectories.map((t: string[]) => {
    const key = t.join(' → ');
    const n = P.filter((p) => routeOf(p).join(' → ').includes(key)).length;
    return [key, n, pct(n, P.length)];
  }),
  // Steps between scenarios, how often each happens.
  steps: top(count(P.flatMap((p) => { const r = routeOf(p); return r.slice(1).map((x, i) => `${r[i]} → ${x}`); }), (x) => x), 20),
};

// C. The shape of the journey
const shape = (p: Pathway) => {
  const r = routeOf(p), moves = r.length - 1;
  const reached = p.ending.route.findIndex((s) => s === p.ending.scenario);
  const revisit = r.some((s, i) => r.indexOf(s) < i);
  return moves === 0 ? 'Never moves' : revisit ? 'Turns back' : moves >= 3 ? 'Winding' : reached >= 5 ? 'Late turn' : reached <= 2 ? 'Early break' : 'Steady shift';
};
S.shapes = {
  definitions: {
    'Never moves': 'The world ends where it started',
    'Early break': 'Reaches its final scenario by stage 2 and stays',
    'Steady shift': 'Reaches its final scenario in stage 3 or 4, without turning back',
    'Late turn': 'Reaches its final scenario only in stage 5 or 6',
    'Turns back': 'Returns to a scenario it had left',
    Winding: 'Three or more moves without returning',
  },
  byEnding: Object.fromEntries(END.map((e) => [e, count(byEnd(P)[e], shape)])),
  firstMove: Object.fromEntries(END.map((e) => [e, count(byEnd(P)[e], (p) => { const i = p.ending.route.findIndex((s, j) => j > 0 && s !== p.ending.route[0]); return i < 0 ? 'never' : `stage ${i}`; })])),
};

// D. Turning points: the event in the stage in which the world first entered its final scenario.
const tpName = (id: string) => m.decisions[id]?.title ?? id;
S.turning = {
  tippingByEnding: Object.fromEntries(END.map((e) => {
    const xs = byEnd(P)[e];
    const c: Record<string, [number, number]> = {};
    for (const p of xs) for (const st of p.stages) if (st.event?.tipping) { c[st.event.id] ??= [0, 0]; c[st.event.id][0]++; if (st.event.ready) c[st.event.id][1]++; }
    return [e, Object.entries(c).sort().map(([id, [n, r]]) => [id, tpName(id), pct(n, xs.length), pct(r, n)])];
  })),
  atArrival: Object.fromEntries(END.filter((e) => e !== 'S5').map((e) => {
    const xs = byEnd(P)[e].filter((p) => p.ending.route[0] !== e);
    const c = count(xs, (p) => {
      const i = p.ending.route.findIndex((s, j) => j > 0 && s === e);
      const ev = p.stages[i - 1]?.event;
      return !ev ? 'No surprise that stage' : ev.tipping ? `${tpName(ev.id)} (${ev.ready ? 'ready' : 'not ready'})` : `Surprise: ${tpName(ev.id)}`;
    });
    return [e, top(c, 6).map(([k, n]) => [k, n, pct(n, xs.length)])];
  })),
  readyShare: Object.fromEntries(END.map((e) => { const evs = byEnd(P)[e].flatMap((p) => p.stages.map((s) => s.event).filter((x) => x?.tipping)); return [e, pct(evs.filter((x) => x!.ready).length, evs.length)]; })),
};

// E. Hinges: in unguided games (random choices), how much each decision's option shifts the ending.
const randomAll = P.filter((p) => p.player === 'random');
const tvd = (a: Record<string, number>, b: Record<string, number>) => 0.5 * END.reduce((s, e) => s + Math.abs((a[e] ?? 0) - (b[e] ?? 0)), 0);
const norm = (c: Record<string, number>) => { const t = Object.values(c).reduce((x, y) => x + y, 0); return Object.fromEntries(Object.entries(c).map(([k, v]) => [k, v / t])); };
const hingesFor = (randomGames: Pathway[]) => m.rules.stages.flatMap((st: any, i: number) => ['home', 'table'].map((lvl) => {
  const id = st[lvl], rows: Record<string, Pathway[]> = {};
  for (const p of randomGames) { const s = p.stages[i]; if (!s || p.ending.removed && p.ending.removedAt! <= i) continue; const o = s[lvl as 'home' | 'table'].opt; (rows[o] ??= []).push(p); }
  const dists = Object.fromEntries(Object.entries(rows).map(([o, xs]) => [o, norm(count(xs, (p) => p.ending.scenario))]));
  let spread = 0; const ks = Object.keys(dists);
  for (const a of ks) for (const b of ks) spread = Math.max(spread, tvd(dists[a], dists[b]));
  const leans = Object.fromEntries(ks.map((o) => { const best = END.map((e) => [e, (dists[o][e] ?? 0)] as [string, number]).sort((x, y) => y[1] - x[1]); return [o, best.slice(0, 2).map(([e, v]) => `${e} ${Math.round(v * 100)}%`).join(', ')]; }));
  return { decision: id, title: m.decisions[id].title, level: lvl, spread: Math.round(spread * 100), options: Object.fromEntries(ks.map((o) => [o, m.options[`${id}-${o}`].label])), leans, n: Object.fromEntries(ks.map((o) => [o, rows[o].length])) };
})).sort((a: any, b: any) => b.spread - a.spread);
// Hinges within each start, so the starts' different endings do not masquerade as the effect of a choice.
S.hinges = { A: hingesFor(randomAll.filter((p) => p.start === 'A')), B: hingesFor(randomAll.filter((p) => p.start === 'B')) };
// Results matter too: for each seeker, success when its decisions mostly worked versus mostly failed.
S.luck = Object.fromEntries(END.map((e) => {
  const xs = seekers.filter((p) => p.player === e);
  const works = (p: Pathway) => p.stages.reduce((s, st) => s + (st.home.result === 'works' ? 1 : 0) + (st.table.result === 'works' ? 1 : 0), 0);
  const lo = xs.filter((p) => works(p) <= 4), hi = xs.filter((p) => works(p) >= 8);
  return [e, { fewWorks: pct(lo.filter((p) => p.ending.scenario === e).length, lo.length), manyWorks: pct(hi.filter((p) => p.ending.scenario === e).length, hi.length), nFew: lo.length, nMany: hi.length }];
}));

// F. Warnings, removal and groups
S.warnings = Object.fromEntries(END.map((e) => { const xs = byEnd(P)[e]; return [e, {
  critical: pct(xs.filter((p) => p.stages.some((s) => s.warning >= 2)).length, xs.length),
  emergency: pct(xs.filter((p) => p.stages.some((s) => s.event?.id === 'EV10')).length, xs.length),
  removed: pct(xs.filter((p) => p.ending.removed).length, xs.length),
  trouble: top(count(xs.flatMap((p) => p.stages.flatMap((s) => s.trouble)), (x) => x), 3).map(([g, n]) => [m.groups[g].name, pct(n, xs.length)]),
}]; }));

// G. Example pathways, told briefly: the commonest route to each ending, from games aimed at it.
const tell = (p: Pathway) => p.stages.map((s) => {
  const res = (r: string) => (r === 'works' ? 'it worked' : r === 'half' ? 'it half worked' : 'it failed');
  const ev = s.event ? (m.decisions[s.event.id].tipping ? ` Then ${m.decisions[s.event.id].title.toLowerCase()} came, and the world was ${s.event.ready ? 'ready' : 'not ready'}; the UK chose to ${m.options[`${s.event.id}-${s.event.response}`].label.toLowerCase()}.` : ` Then a surprise: ${m.decisions[s.event.id].title.toLowerCase()}; the UK chose to ${m.options[`${s.event.id}-${s.event.response}`].label.toLowerCase()}.`) : '';
  const where = `The world: ${SNAME[s.scenario]}${s.between ? ` (near ${SNAME[s.between]})` : ''}.`;
  return { stage: s.stage, years: m.rules.stages[s.stage - 1].years, text: `At home: ${m.options[`${s.home.id}-${s.home.opt}`].label.toLowerCase()}, and ${res(s.home.result)}. At the table: ${m.options[`${s.table.id}-${s.table.opt}`].label.toLowerCase()}, and ${res(s.table.result)}.${ev} ${where}`, scenario: s.scenario, trouble: s.trouble.map((g) => m.groups[g].name) };
});
S.examples = Object.fromEntries(END.map((e) => {
  const xs = seekers.filter((p) => p.player === e && p.ending.scenario === e && !p.ending.removed);
  const r = top(count(xs, (p) => routeOf(p).join(' → ')), 2).map(([k]) => k);
  const picks = r.map((k) => xs.find((p) => routeOf(p).join(' → ') === k)!).filter(Boolean);
  return [e, picks.map((p) => ({ start: p.start, env: p.env, route: routeOf(p).join(' → '), named: p.ending.named, position: p.ending.position, story: tell(p) }))];
}));

// H. The realism round: the election, ratification and pledges
S.realism = {
  election: Object.fromEntries(END.map((e) => [e, count(byEnd(P)[e], (p) => p.election ?? 'none')])),
  electionAll: count(P, (p) => p.election ?? 'none'),
  removed: pct(P.filter((p) => p.ending.removed).length, P.length),
  ratified: pct(P.reduce((s, p) => s + (p.ratified?.length ?? 0), 0), Math.max(1, P.reduce((s, p) => s + (p.ratified?.length ?? 0) + (p.failedRatification?.length ?? 0), 0))),
  pledgeBroken: pct(P.filter((p) => (p.broken ?? []).some((c) => c.startsWith('pledge_'))).length, P.length),
};
writeFileSync(OUT, JSON.stringify(S, null, 1));
const show = (k: string, v: unknown) => console.log(`\n== ${k}\n${JSON.stringify(v, null, 0)}`);
for (const k of ['endings', 'routes', 'shapes', 'turning', 'luck', 'warnings', 'realism']) show(k, S[k]);
for (const s of ['A', 'B']) show(`hinges, start ${s}`, S.hinges[s].map((h: any) => `${h.decision} ${h.title} (${h.level}) ${h.spread}: ${Object.entries(h.leans).map(([o, l]) => `${o} ${l}`).join(' | ')}`));
