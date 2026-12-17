// AI Futures: who moved the world (realism round, 16 December 2026). Reads the record of every change and its cause
// (state.ledger) and splits a stage's movement between the UK's own actions, world events and the world's own
// dynamics, so briefings and recaps can say honestly how much of a change was the UK's doing (specification 2.4).
import type { FuturesModel } from './model.ts';
import { international, locateDrivers, read, readiness, type LedgerEntry, type State } from './state.ts';

export type Mover = 'uk' | 'events' | 'world';

// The UK: its decisions, its responses to surprises, its programmes, breaches and lapses.
// Events: surprises, tipping points, elections, and help or trouble from groups.
// The world: loops, the world pull and the consequence rules.
export function moverOf(e: LedgerEntry): Mover {
  if (e.cause === 'decision' || e.cause === 'breach' || e.cause === 'programme' || e.cause === 'erosion' || e.cause === 'ratification') return 'uk';
  if (e.cause === 'surprise' || e.cause === 'tipping' || e.cause === 'election') return /-[A-Z]$/.test(e.source) ? 'uk' : 'events';
  if (e.cause === 'help' || e.cause === 'trouble') return 'events';
  return 'world';
}

// The groups of variables a briefing talks about: each driver's components.
export const DRIVER_PARTS: Record<string, string[]> = {
  C: ['CS', 'CM'],
  F: ['FC', 'FS', 'FO'],
  G: ['GP', 'GI', 'GK', 'GT', 'GL'],
};

export interface Attribution { net: Record<Mover, number>; gross: Record<Mover, number>; ukShare: number; total: number }

// The signed net change to a set of variables in one stage, by mover, and the UK's share of all the movement, up and
// down. The share uses gross movement, because the world's loops push both ways and would otherwise cancel out,
// making one small UK move look like most of the change.
export function attribution(m: FuturesModel, st: State, stage: number, vars: string[]): Attribution {
  void m;
  const net: Record<Mover, number> = { uk: 0, events: 0, world: 0 }, gross: Record<Mover, number> = { uk: 0, events: 0, world: 0 };
  for (const e of st.ledger) if (e.stage === stage && vars.includes(e.v)) { const d = e.after - e.before; net[moverOf(e)] += d; gross[moverOf(e)] += Math.abs(d); }
  const total = gross.uk + gross.events + gross.world;
  return { net, gross, total, ukShare: total ? gross.uk / total : 0 };
}

// Readiness for a tipping point, part by part (4.8), so the player can see what builds it.
export function readinessParts(m: FuturesModel, st: State) {
  const r = m.rules.readiness;
  const n = international(m, st).length;
  const parts = r.terms.map((t: any) => {
    const value = t.commitments ? Math.min(r.commitments.max, r.commitments.base + r.commitments.perCommitment * n) : read(m, st, t.var);
    return { part: t.commitments ? 'commitments' : t.var, value, weighted: t.w * value, weight: t.w };
  });
  const value = readiness(m, st);
  return { value, readyAt: r.readyAt, ready: value >= r.readyAt - 1e-9, parts, commitments: n };
}

// Where the world is heading: the drivers moved on by their last stage's change. Null when that is where it is.
export function heading(m: FuturesModel, st: State): { scenario: string; between: string | null } | null {
  if (st.places.length < 2) return null;
  const a = st.places[st.places.length - 2], b = st.places[st.places.length - 1];
  const next = locateDrivers(m, { C: b.C + (b.C - a.C), F: b.F + (b.F - a.F), G: b.G + (b.G - a.G) });
  return next.scenario === b.scenario ? null : { scenario: next.scenario, between: next.between };
}

// Fog (6.1): while the information gap is wide, a range in place of the value, the same for a seed, stage and
// variable, always containing the true value.
export function fogRange(m: FuturesModel, st: State, id: string, seed: number): [number, number] | null {
  const f = m.rules.fog;
  if (!f || !f.vars.includes(id) || st.asym.A5 < f.at - 1e-9 || st.now.noFog) return null;
  const w = f.halfWidth - (st.v.X >= f.expertiseAt - 1e-9 ? f.expertiseNarrows : 0);
  let h = (seed * 2654435761 + st.stage * 40503 + id.charCodeAt(0) * 97) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0;
  const offset = ((h % 1000) / 1000 - 0.5) * w;
  const x = st.v[id];
  return [Math.max(1, x + offset - w), Math.min(5, x + offset + w)];
}

// How an asymmetry tilts a loop now: its name and the factor (above 1 strengthens the loop).
export function tilt(m: FuturesModel, st: State, loopId: string) {
  const l = m.loops[loopId], a = l.tilt, k = m.rules.loops.tilt, x = st.asym[a] - 3;
  const factor = l.family === 'growth' || l.family === 'entrenchment' ? 1 + k * x : 1 - k * x;
  return { asym: a, name: m.asymmetries[a].name, level: st.asym[a], factor };
}

// A quotation for a decision or surprise (6.4): one tagged to it that this game has not shown, highest rating first.
// Only quotations the fact check confirmed (or verified word for word) are shown (owner's choice, 17 December 2026).
export function quoteFor(m: FuturesModel, id: string, shown: Set<string>) {
  return [...m.quotes].filter((q) => (q.confirmed || q.verified) && (q.at ?? []).includes(id) && !shown.has(q.id)).sort((a, b) => b.rating - a.rating || a.id.localeCompare(b.id))[0] ?? null;
}

// An option's chance in real-world words (playtest round, 16 December 2026): how hard it is to begin with, then what
// helps and what hurts now, from content/ui.yaml chance. A modifier with no words is left out rather than shown as code.
export function chanceReasons(m: FuturesModel, key: string, mods: { why: string; add: number }[]) {
  const c = m.ui.chance ?? {}, o = m.options[key];
  const helps = new Set<string>(), hurts = new Set<string>();
  for (const x of mods) {
    const [kind, arg] = x.why.startsWith('hostile:') ? ['hostile', x.why.slice(8)] : x.why.startsWith('group:') ? ['group', ''] : [x.why, ''];
    const text: string | undefined = c.reasons?.[kind]?.[x.add > 0 ? 'up' : 'down'];
    if (text) (x.add > 0 ? helps : hurts).add(text.replace('{group}', arg ? m.groups[arg].name : ''));
  }
  return { base: o.hard || (o.feasibility && c.base?.[o.feasibility]) || '', helps: [...helps], hurts: [...hurts] };
}
