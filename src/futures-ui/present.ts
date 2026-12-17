// AI Futures screens: what each screen shows, worked out from the game (build plan step 6). Pure: no DOM, and no
// words of its own; every word comes from the game's files (content/ui.yaml screens, decisions, groups).
import type { Game, OptionView } from '../futures/core.ts';
import { attribution, chanceReasons, DRIVER_PARTS } from '../futures/explain.ts';
import type { FuturesModel } from '../futures/model.ts';
import { derived, holds, wordFor } from '../futures/state.ts';

export const fill = (s: string, vals: Record<string, string | number> = {}) => String(s ?? '').replace(/\{(\w+)\}/g, (_, k) => String(vals[k] ?? ''));

// A value as a word: good-is-up measures (Strong … Poor), good-is-down ones (Very high … Low) and neutral ones.
export function levelWord(m: FuturesModel, id: string, x: number): string {
  const L = m.ui.screens.levels, good = m.variables[id]?.good ?? m.derived[id]?.good ?? 'none';
  return wordFor(good === 'up' ? L.good : good === 'down' ? L.bad : L.plain, x);
}

// What backs a table option at home, in words (owner's request, 17 December 2026): when it is backed, what backs it
// ("Easier because of …"); when it is not, what would ("Would help: …"). Backing is a list of tests that must all
// hold, each a single test or { any: [...] }; the parts are options in place, commitments and values.
export function backingLine(m: FuturesModel, g: Game, o: OptionView): { backed: boolean; text: string } | null {
  const tests = m.options[o.key]?.backing;
  if (!o.backed || !tests) return null;
  const T = m.ui.screens.decision, st = g.st;
  const leaves = tests.flatMap((t: any) => ('any' in t ? t.any : [t]));
  const any = tests.length === 1 && 'any' in tests[0];
  const quote = (k: string) => `“${m.options[k]?.label ?? k}”`;
  const part = (t: any) => ('commitment' in t ? fill(T.backingCommitment, { x: String(m.commitments[t.commitment]?.name ?? t.commitment).toLowerCase() })
    : 'var' in t ? T.backingVars?.[t.var] ?? t.var : quote(t.inPlace));
  // "“A” or “B” at home, or a strong ability to steer AI": options in place first, grouped, then the rest.
  const words = (ts: any[], conj: string) => {
    const home = ts.filter((t) => 'inPlace' in t).map((t) => quote(t.inPlace));
    const items = [...(home.length ? [fill(T.backingHome, { x: home.join(` ${conj} `) })] : []), ...ts.filter((t) => !('inPlace' in t)).map(part)];
    return items.length > 1 ? `${items.slice(0, -1).join(', ')}, ${conj} ${items[items.length - 1]}` : items[0] ?? '';
  };
  if (o.backed === 'backed') return { backed: true, text: fill(T.backedBy, { x: words(leaves.filter((t: any) => holds(m, st, t)), T.and) }) };
  return { backed: false, text: fill(T.wouldHelp, { x: words(leaves, any ? T.or : T.and) }) };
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

// Sentences joined into one paragraph, leaving out any that are empty.
const join = (...xs: (string | undefined | null)[]) => xs.filter(Boolean).join(' ');

// A scenario's name inside a sentence: "the expensive race", not "The expensive race".
const inner = (m: FuturesModel, id: string) => scenName(m, id).replace(/^The /, 'the ');

// The debrief as a story (owner's request, 16 December 2026): the start world, each stage's choices with what they
// cost and how they turned out, the events and how the world was or was not ready, where the world moved, the
// elections, and the end. Told only from the game's own record (state.played, occurred, places, elections), so it is
// accurate; every word comes from content/ui.yaml screens.story and the decision files.
export function story(m: FuturesModel, g: Game, e: { named: string; scenario: string; position: string; mandate: Record<string, { verdict: string }> }) {
  const step = m.rules.resources.boost?.price ?? 1;   // Resources per step of backing
  const T = m.ui.screens.story, st = g.st, world = m.starts.worlds[st.world!];
  // What happened: "It worked." and the option's story; a certain response has no result to announce.
  const told = (key: string, result: string) => {
    const s = (m.options[key]?.stories as any)?.[result] ?? '';
    return m.options[key]?.feasibility ? `${T.results?.[result] ?? ''} ${s}`.trim() : s;
  };
  const paras: { head?: string; text: string[] }[] = [];
  paras.push({ text: [T.lead] });
  paras.push({ text: [fill(T.opening, { world: world.name, assumption: world.assumption, scenario: inner(m, st.places[0].scenario), description: m.scenarios[st.places[0].scenario].description })] });
  const last = Math.min(st.stage, m.rules.stages.length), toldLoops = new Set<string>();
  let lastLoop: string | null = null;
  for (let s = 1; s <= last; s++) {
    const def = m.rules.stages[s - 1], text: string[] = [];
    for (const p of st.played.filter((x) => x.stage === s)) {
      const d = m.decisions[p.decision], o = m.options[p.option];
      if (d.type === 'decision') {
        const res = p.price === 1 ? T.resOne : T.resMany;
        const cost = p.extra ? fill(T.backed, { price: p.price, n: p.extra * step, res }) : p.price ? fill(T.price, { price: p.price, res }) : T.free;
        text.push(join(fill(d.level === 'home' ? T.home : T.table, { label: o.label, cost }), told(p.option, p.result)));
      } else {
        const occ = st.occurred.find((x) => x.id === p.decision && x.stage === s);
        text.push(join(d.election ? T.election : fill(d.tipping ? T.tipping : T.event, { title: d.title }),
          d.tipping && occ ? fill(occ.ready ? T.ready : T.notReady, { x: occ.ready ? d.readyText : d.unreadyText }) : d.text,
          fill(T.response, { label: o.label }), told(p.option, p.result)));
      }
    }
    const a = st.places[s - 1], b = st.places[s], reflect: string[] = [];
    // The framework's contests: the force that moved most this stage, if it moved clearly.
    if (a && b) {
      const [k, dx] = (['C', 'F', 'G'] as const).map((x) => [x, (b as any)[x] - (a as any)[x]] as const).sort((p, q) => Math.abs(q[1]) - Math.abs(p[1]))[0];
      if (Math.abs(dx) >= 0.15 && T.contests?.[k]) reflect.push(T.contests[k][dx > 0 ? 'up' : 'down']);
    }
    // The loop that pushed hardest this stage, by how much it moved the world.
    const push: Record<string, number> = {};
    for (const x of st.ledger) if (x.cause === 'loop' && x.stage === s) push[x.source] = (push[x.source] ?? 0) + Math.abs(x.after - x.before);
    // A loop not yet told is preferred when it pushed nearly as hard; one already told is only mentioned again briefly.
    const ranked = Object.entries(push).sort((p, q) => q[1] - p[1]);
    const top = ranked.find(([id, x]) => !toldLoops.has(id) && x >= 0.4 * ranked[0][1]) ?? ranked[0];
    if (top && top[1] >= 0.1 && T.loops?.[top[0]] && top[0] !== lastLoop) {
      const loop = m.loops[top[0]].name.toLowerCase();
      reflect.push(toldLoops.has(top[0]) ? fill(T.driverAgain, { loop }) : fill(T.driver, { loop, line: T.loops[top[0]] }));
      toldLoops.add(top[0]);
    }
    lastLoop = top?.[0] ?? null;
    if (a && b) reflect.push(a.scenario !== b.scenario ? fill(T.moved, { a: inner(m, a.scenario), b: inner(m, b.scenario) }) : fill(T.stayed, { a: inner(m, b.scenario) }));
    const el = st.elections.find((x) => x.stage === s);   // a lost election has no event of its own to tell it
    if (el?.result === 'lost') reflect.push(T.replaced);    // the adviser is replaced by the new government (2.7)
    else if (st.removed && st.removedAt === s) reflect.push(T.removed);
    if ((st.windows ?? []).some((w) => w.opened === s + 1)) reflect.push(T.windowOpened);   // a window for radical action
    text.push(join(...reflect));
    paras.push({ head: fill(T.stage, { years: def.years, theme: def.theme }), text: text.filter(Boolean) });
  }
  const named = m.endings.named.find((x: any) => x.id === e.named)?.title ?? m.scenarios[e.scenario].name;
  const pos = m.endings.positions.find((x: any) => x.id === e.position)?.title ?? '';
  const spent = st.played.reduce((t, p) => t + p.price, 0), backedTotal = st.played.reduce((t, p) => t + p.extra * step, 0);
  const list = Object.entries(e.mandate).map(([id, x]) => `${m.endings.mandate.aims[id].name.toLowerCase()}, ${x.verdict.toLowerCase()}`).join('; ');
  paras.push({ text: [
    fill(T.ending, { years: m.rules.stages[m.rules.stages.length - 1].years, named, description: m.scenarios[e.scenario].description }),
    fill(T.position, { position: pos }),
    fill(T.mandate, { list }),
  ] });
  // The framework's ideas at the end: societal agency, lock-in, the imbalance that tilted the decade, and its insight.
  const V = derived(m, st.v).V, reflect: string[] = [fill(T.agency, { word: levelWord(m, 'V', V).toLowerCase() })];
  if (st.v.P >= 4) reflect.push(T.lockP);
  if (st.v.D >= 4) reflect.push(T.lockD);
  const [asym, level] = Object.entries(st.asym).sort((p, q) => q[1] - p[1])[0];
  if (level >= 4 && T.asyms?.[asym]) reflect.push(fill(T.tilt, { asym: ((m.asymmetries[asym] as any).framework ?? m.asymmetries[asym].name).toLowerCase(), line: T.asyms[asym].charAt(0).toLowerCase() + T.asyms[asym].slice(1) }));
  reflect.push(backedTotal ? fill(T.spent, { n: spent, b: backedTotal }) : fill(T.noneBacked, { n: spent }), T.closing);
  paras.push({ text: reflect });
  return { title: T.title, paras };
}
