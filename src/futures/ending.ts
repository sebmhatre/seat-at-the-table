// AI Futures: the ending (specification 5, defaults G5 and G12), worked out from a finished game's state.
import type { FuturesModel } from './model.ts';
import { holds, read, scenarioNow, standing, type State } from './state.ts';

export interface Ending {
  scenario: string; between: string | null; named: string;   // the named ending's id, or the scenario's id
  route: string[];                                            // the scenario at the start and after each stage
  position: string;                                           // the UK's position (5.4)
  mandate: Record<string, { score: number; verdict: string }>;
  ukVsWorld: Record<string, { uk: number; world: number }>;    // S, W, R against the final scenario's reference
  contributions: { decision: string; option: string; total: number }[];
  luck: { option: string; chance: number; result: string; kind: 'lucky' | 'unlucky' }[];
  removed: boolean; removedAt: number | null;
  standing: number;
  starts: Record<string, number>;                             // the uncertain starting values, revealed (3.6a)
  environment: string;
}

export function ending(m: FuturesModel, st: State, rolls: { option: string; chance: number; result: string }[] = []): Ending {
  const place = scenarioNow(st), E = m.endings;
  const first = (list: any[]) => list.find((e) => holds(m, st, e.when ?? []));
  const named = first(E.named)?.id ?? place.scenario;
  const position = first(E.positions).id;
  const mandate: Ending['mandate'] = {};
  for (const [id, aim] of Object.entries<any>(E.mandate.aims)) {
    const xs = aim.measure.map((t: any) => (t.inv ? 6 - read(m, st, t.inv) : read(m, st, t.var)));
    const score = xs.reduce((a: number, b: number) => a + b, 0) / xs.length;
    const th = E.mandate.thresholds, w = E.mandate.verdicts;
    const verdict = aim.criticalWhen && holds(m, st, aim.criticalWhen) ? w.critical : score >= th.good ? w.good : score >= th.mixed ? w.mixed : w.poor;
    mandate[id] = { score, verdict };
  }
  const ref = m.scenarios[place.scenario].reference;
  const ukVsWorld = Object.fromEntries(['S', 'W', 'R'].map((k) => [k, { uk: st.v[k], world: ref[k] }]));
  // G5: each decision's direct effects as recorded, summed as absolute changes to driver components and outcomes.
  const counted = new Set([...Object.values(m.variables).filter((x) => x.driver).map((x) => x.id), 'S', 'W', 'R', 'E']);
  const totals: Record<string, number> = {};
  for (const e of st.ledger) if (e.cause === 'decision' && counted.has(e.v)) totals[e.source] = (totals[e.source] ?? 0) + Math.abs(e.after - e.before);
  const contributions = Object.entries(totals).map(([option, total]) => ({ decision: option.split('-')[0], option, total }))
    .sort((a, b) => b.total - a.total || a.option.localeCompare(b.option)).slice(0, m.rules.ending.contributions);
  const L = m.rules.ending.luck;
  const luck: Ending['luck'] = [];
  for (const r of rolls) {
    if (r.result === 'works' && r.chance < L.luckyBelow) luck.push({ ...r, kind: 'lucky' });
    else if (r.result === 'fails' && r.chance >= L.unluckyFrom) luck.push({ ...r, kind: 'unlucky' });
  }
  return {
    scenario: place.scenario, between: place.between, named, route: st.places.map((p) => p.scenario), position,
    mandate, ukVsWorld, contributions, luck, removed: st.removed, removedAt: st.removedAt, standing: standing(m, st),
    starts: st.starts, environment: st.environment,
  };
}
