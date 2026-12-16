// AI Futures screens: what each screen shows, worked out from the game (build plan step 6). Pure: no DOM, and no
// words of its own; every word comes from the game's files (content/ui.yaml screens, decisions, groups).
import type { Game, OptionView } from '../futures/core.ts';
import { attribution, chanceReasons, DRIVER_PARTS } from '../futures/explain.ts';
import type { FuturesModel } from '../futures/model.ts';
import { wordFor } from '../futures/state.ts';

export const fill = (s: string, vals: Record<string, string | number> = {}) => String(s ?? '').replace(/\{(\w+)\}/g, (_, k) => String(vals[k] ?? ''));

// A value as a word: good-is-up measures (Strong … Poor), good-is-down ones (Very high … Low) and neutral ones.
export function levelWord(m: FuturesModel, id: string, x: number): string {
  const L = m.ui.screens.levels, good = m.variables[id]?.good ?? m.derived[id]?.good ?? 'none';
  return wordFor(good === 'up' ? L.good : good === 'down' ? L.bad : L.plain, x);
}

// A movement as words: "up a little", from the game's effect sizes.
export function moveWord(m: FuturesModel, x: number): string {
  const sizes = Object.entries<number>(m.rules.scales.sizes).sort((a, b) => a[1] - b[1]);
  const size = sizes.reduce((best, s) => (Math.abs(Math.abs(x) - s[1]) < Math.abs(Math.abs(x) - best[1]) ? s : best), sizes[0])[0];
  return `${x > 0 ? m.ui.screens.move.up : m.ui.screens.move.down} ${size}`;
}

export const varName = (m: FuturesModel, id: string) => m.variables[id]?.name ?? m.derived[id]?.name ?? id;
export const scenName = (m: FuturesModel, id: string | null) => (id ? m.scenarios[id].name : '');

// The net change to each variable over part of the record, as words, biggest first.
export function changes(m: FuturesModel, g: Game, from: number, keep: (cause: string, source: string) => boolean = () => true) {
  const net: Record<string, number> = {};
  for (const e of g.st.ledger.slice(from)) if (keep(e.cause, e.source)) net[e.v] = (net[e.v] ?? 0) + e.after - e.before;
  return Object.entries(net).filter(([k, x]) => Math.abs(x) >= 0.05 && !m.variables[k]?.hidden)
    .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).map(([k, x]) => ({ id: k, name: varName(m, k), word: moveWord(m, x), up: x > 0, good: m.variables[k]?.good }));
}

// Home and table share a stage's Budget and Capacity: the table options a home choice would leave out of reach.
export function tableSqueeze(m: FuturesModel, g: Game, o: OptionView): string[] {
  const s = g.current();
  if (s.t !== 'decision' || s.level !== 'home') return [];
  const table = Object.values(m.decisions).find((d) => d.stage === s.stage && d.level === 'table');
  if (!table) return [];
  const b = g.st.budget - o.cost.budget, c = g.st.capacity - o.cost.capacity;
  return table.options.filter((x) => x.cost.budget <= g.st.budget && x.cost.capacity <= g.st.capacity && (x.cost.budget > b || x.cost.capacity > c)).map((x) => x.label);
}

// Why a result went the way it did, in real-world terms: the option's story, then what weighed on it or helped.
export function resultWhy(m: FuturesModel, v: OptionView, result: string) {
  const o = m.options[v.key], S = m.ui.screens.outcome, story: string = (o.stories as any)?.[result] ?? '';
  if (!v.chance) return { story, why: null as null | { title: string; text: string } };
  const r = chanceReasons(m, v.key, v.modifiers);
  if (result === 'works') return { story, why: r.helps.length ? { title: S.helped, text: r.helps.join(' ') } : null };
  if (!r.hurts.length && v.chance[0] >= 40) return { story, why: { title: S.hard, text: fill(S.fair, { n: v.chance[0] }) } };
  return { story, why: { title: S.hard, text: [r.base, ...r.hurts].filter(Boolean).join(' ') } };
}

// The stage recap in words: the biggest pushes this stage and how much of the movement was the UK's.
export function recap(m: FuturesModel, g: Game, from: number) {
  const s = g.st, p = s.places[s.places.length - 1], byCause: Record<string, Record<string, number>> = {};
  for (const e of s.ledger.slice(from)) {
    if (e.cause === 'decision' || e.cause === 'breach') continue;
    const named = m.ui.screens.recap.causes?.[e.cause];
    const key = e.cause === 'loop' ? m.loops[e.source].name : named ? named
      : m.decisions[e.source]?.title ?? m.options[e.source]?.label ?? s.programmes.find((x) => x.id === e.source)?.name ?? e.source;
    byCause[key] ??= {};
    byCause[key][e.v] = (byCause[key][e.v] ?? 0) + e.after - e.before;
  }
  const pushes = Object.entries(byCause)
    .map(([k, vs]) => ({ cause: k, total: Object.values(vs).reduce((t, x) => t + Math.abs(x), 0), moves: Object.entries(vs).filter(([v, x]) => Math.abs(x) >= 0.05 && !m.variables[v]?.hidden).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 3).map(([v, x]) => ({ name: varName(m, v), word: moveWord(m, x) })) }))
    .filter((x) => x.moves.length).sort((a, b) => b.total - a.total).slice(0, 3);
  let uk = 0, all = 0;
  for (const parts of Object.values(DRIVER_PARTS)) { const a = attribution(m, s, p.stage, parts); uk += a.ukShare * a.total; all += a.total; }
  const share = all >= 0.05 ? uk / all : null;
  return { pushes, ukPart: share === null ? null : share < 0.15 ? 'small' : share < 0.35 ? 'real' : 'large' };
}

// A scenario's name inside a sentence: "the expensive race", not "The expensive race".
const inner = (m: FuturesModel, id: string) => scenName(m, id).replace(/^The /, 'the ');

// The debrief as a story (owner's request, 16 December 2026): the start world, each stage's choices with what they
// cost and how they turned out, the events and how the world was or was not ready, where the world moved, the
// elections, and the end. Told only from the game's own record (state.played, occurred, places, elections), so it is
// accurate; every word comes from content/ui.yaml screens.story and the decision files.
export function story(m: FuturesModel, g: Game, e: { named: string; scenario: string; position: string; mandate: Record<string, { verdict: string }> }) {
  const T = m.ui.screens.story, R = m.ui.screens.recap, st = g.st, world = m.starts.worlds[st.world!];
  const told = (key: string, result: string) => (m.options[key]?.stories as any)?.[result] ?? '';
  const paras: { head?: string; text: string[] }[] = [];
  paras.push({ text: [fill(T.opening, { world: world.name, assumption: world.assumption, scenario: inner(m, st.places[0].scenario), description: m.scenarios[st.places[0].scenario].description })] });
  const last = Math.min(st.stage, m.rules.stages.length);
  for (let s = 1; s <= last; s++) {
    const def = m.rules.stages[s - 1], text: string[] = [];
    for (const p of st.played.filter((x) => x.stage === s)) {
      const d = m.decisions[p.decision], o = m.options[p.option];
      if (d.type === 'decision') {
        const cost = p.extra ? fill(T.backed, { price: p.price, n: p.extra }) : p.price ? fill(T.price, { price: p.price }) : T.free;
        text.push(fill(d.level === 'home' ? T.home : T.table, { label: o.label, cost }), told(p.option, p.result));
      } else {
        const occ = st.occurred.find((x) => x.id === p.decision && x.stage === s);
        text.push(d.election ? T.election : fill(d.tipping ? T.tipping : T.event, { title: d.title }));
        if (d.tipping && occ) text.push(fill(occ.ready ? T.ready : T.notReady, { x: occ.ready ? d.readyText : d.unreadyText }));
        else if (d.text) text.push(d.text);
        text.push(fill(T.response, { label: o.label }), told(p.option, p.result));
      }
    }
    const a = st.places[s - 1], b = st.places[s];
    if (a && b) text.push(a.scenario !== b.scenario ? fill(T.moved, { a: inner(m, a.scenario), b: inner(m, b.scenario) }) : fill(T.stayed, { a: inner(m, b.scenario) }));
    const el = st.elections.find((x) => x.stage === s);   // a lost election has no event of its own to tell it
    if (el?.result === 'lost') text.push(R.defeated);
    if (st.removed && st.removedAt === s) text.push(T.removed);
    paras.push({ head: fill(T.stage, { years: def.years, theme: def.theme }), text: text.filter(Boolean) });
  }
  const named = m.endings.named.find((x: any) => x.id === e.named)?.title ?? m.scenarios[e.scenario].name;
  const pos = m.endings.positions.find((x: any) => x.id === e.position)?.title ?? '';
  const spent = st.played.reduce((t, p) => t + p.price, 0), backedTotal = st.played.reduce((t, p) => t + p.extra, 0);
  const list = Object.entries(e.mandate).map(([id, x]) => `${m.endings.mandate.aims[id].name.toLowerCase()}, ${x.verdict.toLowerCase()}`).join('; ');
  paras.push({ text: [
    fill(T.ending, { years: m.rules.stages[m.rules.stages.length - 1].years, named, description: m.scenarios[e.scenario].description }),
    fill(T.position, { position: pos }),
    fill(T.mandate, { list }),
    backedTotal ? fill(T.spent, { n: spent, b: backedTotal }) : fill(T.noneBacked, { n: spent }),
  ] });
  return { title: T.title, paras };
}
