// AI Futures: who moved the world (realism round, 16 December 2026). Reads the record of every change and its cause
// (state.ledger) and splits a stage's movement between the UK's own actions, world events and the world's own
// dynamics, so briefings and recaps can say honestly how much of a change was the UK's doing (specification 2.4).
import type { FuturesModel } from './model.ts';
import type { LedgerEntry, State } from './state.ts';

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
