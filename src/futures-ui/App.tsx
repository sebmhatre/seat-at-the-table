// AI Futures screens (build plan step 6; specification 6.1): the start, each stage's briefing, the decisions and
// surprises, each outcome, the recap, the programme review and the ending with its debrief. A game is a seed, a start
// world and the choices, saved on this device so it can be resumed. Every word comes from the game's files.
import { useEffect, useMemo, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { makeGame, type ChoiceResult, type Game, type OptionView, type Step } from '../futures/core.ts';
import { decisiveMoment, otherFutures, otherWorlds, whatIf } from '../futures/debrief.ts';
import { ending } from '../futures/ending.ts';
import { chanceReasons, fogRange, heading, quoteFor, readinessParts, tilt } from '../futures/explain.ts';
import type { FuturesModel } from '../futures/model.ts';
import { derived, standing, strengthWord, support, weight, wordFor, WARNINGS } from '../futures/state.ts';
import { Picture } from './art/Picture.tsx';
import { images, themes } from './load.ts';
import { ICONS } from './icons.tsx';
import { makeCode } from './code.ts';
import { backingLine, changes, fill, levelWord, moveWord, recap, resultWhy, scenName, story, tableSqueeze, varName } from './present.ts';

const SAVE = 'ai-futures-save-v1';
interface Saved { seed: number; world: string; choices: string[]; numbers: boolean; rolls: { option: string; chance: number; result: string }[] }
const load = (): Saved | null => { try { const s = localStorage.getItem(SAVE); return s ? JSON.parse(s) : null; } catch { return null; } };
const store = (s: Saved | null) => { try { if (s) localStorage.setItem(SAVE, JSON.stringify(s)); else localStorage.removeItem(SAVE); } catch { /* storage unavailable: the game still plays */ } };

type View =
  | { k: 'start' } | { k: 'brief' } | { k: 'step' } | { k: 'recap' } | { k: 'end' }
  | { k: 'outcome'; v: OptionView; id: string; r: ChoiceResult; from: number; placesBefore: number; progBefore: number };

export function App({ m }: { m: FuturesModel }) {
  const T = m.ui.screens;
  const [saved, setSaved] = useState<Saved | null>(load);
  const [game, setGame] = useState<Game | null>(null);
  const [view, setView] = useState<View>({ k: 'start' });
  const [sheet, setSheet] = useState<'groups' | null>(null);

  useEffect(() => { window.scrollTo(0, 0); }, [view.k, view.k === 'outcome' ? view.id : '', game?.choices.length]);

  function begin(world: string, numbers: boolean) {
    const ids = Object.keys(m.starts.worlds), seed = Math.floor(Math.random() * 1e9);
    const w = world === 'random' ? ids[seed % ids.length] : world;
    const s: Saved = { seed, world: w, choices: [], numbers, rolls: [] };
    store(s); setSaved(s); setGame(makeGame(m, seed, { world: w })); setView({ k: 'brief' });
  }
  function resume(s: Saved) {
    const g = makeGame(m, s.seed, { world: s.world });
    // A save from an earlier version of the rules may not replay: start afresh rather than fail.
    try { for (const c of s.choices) g.choose(c); } catch { store(null); setSaved(null); return; }
    const cur = g.current();
    setGame(g); setView({ k: cur.t === 'end' ? 'end' : cur.t === 'decision' && cur.level === 'home' ? 'brief' : 'step' });
  }
  function save(g: Game, roll?: { option: string; chance: number; result: string }) {
    const s = { ...saved!, choices: [...g.choices], rolls: roll ? [...saved!.rolls, roll] : saved!.rolls };
    store(s); setSaved(s);
  }
  // After an outcome or a recap: the next screen, with a briefing at the start of each stage.
  function next(g: Game) {
    if (g.st.removed && g.current().t !== 'end') { g.autoFinish(); save(g); }
    const s = g.current();
    if (s.t === 'end') return setView({ k: 'end' });
    setView({ k: s.t === 'decision' && s.level === 'home' ? 'brief' : 'step' });
  }
  function choose(g: Game, v0: OptionView, extra = 0) {
    const s = g.current() as Exclude<Step, { t: 'end' | 'review' }>;
    const v = extra ? g.preview(v0.letter, extra) ?? v0 : v0;
    const from = g.st.ledger.length, placesBefore = g.st.places.length, progBefore = g.st.programmes.length;
    const r = g.choose(extra ? `${v.letter}+${extra}` : v.letter);
    save(g, v.chance ? { option: v.key, chance: v.chance[0], result: r.result! } : undefined);
    setView({ k: 'outcome', v, id: s.id, r, from, placesBefore, progBefore });
  }
  function review(g: Game, end: string[]) {
    g.choose(end.length ? `end:${end.join(',')}` : 'keep'); save(g); next(g);
  }
  function restart() { store(null); setSaved(null); setGame(null); setView({ k: 'start' }); }

  if (!game || view.k === 'start') return <Start m={m} saved={saved} onBegin={begin} onResume={resume} />;
  const g = game, s = g.current(), numbers = saved?.numbers ?? false;
  let body: ComponentChildren;
  if (view.k === 'brief') body = <Briefing m={m} g={g} seed={saved!.seed} onGo={() => setView({ k: 'step' })} onEnd={(id) => { g.choose(`end:${id}`); save(g); setView({ k: 'brief' }); }} />;
  else if (view.k === 'outcome') body = <Outcome m={m} g={g} view={view} onGo={() => (g.st.places.length > view.placesBefore ? setView({ k: 'recap' }) : next(g))} />;
  else if (view.k === 'recap') body = <Recap m={m} g={g} onGo={() => next(g)} />;
  else if (view.k === 'end' || s.t === 'end') body = <Ending m={m} g={g} saved={saved!} onAgain={restart} />;
  else if (s.t === 'review') body = <Review m={m} g={g} step={s} onGo={(end) => review(g, end)} />;
  else body = <DecisionScreen m={m} g={g} step={s} numbers={numbers} onChoose={(v, extra) => choose(g, v, extra)} />;

  return (
    <div class="fx">
      <Header m={m} g={g} onSheet={setSheet} />
      <div class="fx-cols">
        <main class="fx-main" key={`${view.k}-${g.choices.length}`}>{body}</main>
        <aside class="fx-side" aria-label={T.sheets.mapTitle}><SidePanel m={m} g={g} seed={saved!.seed} /></aside>
      </div>
      {sheet && (
        <Sheet title={T.sheets.groupsTitle} close={T.sheets.close} onClose={() => setSheet(null)}>
          <Groups m={m} g={g} seed={saved!.seed} more />
        </Sheet>
      )}
      <p class="fx-foot">{T.playtest} <button class="fx-link" onClick={restart}>{T.start.restart}</button></p>
    </div>
  );
}

// ── Start ────────────────────────────────────────────────────────────────────────────────────────────────────────
function Start({ m, saved, onBegin, onResume }: { m: FuturesModel; saved: Saved | null; onBegin: (w: string, numbers: boolean) => void; onResume: (s: Saved) => void }) {
  const T = m.ui.screens.start, [world, setWorld] = useState('random'), [numbers, setNumbers] = useState(false);
  return (
    <div class="fx fx-start">
      <header class="fx-hero"><h1>{m.ui.title}</h1><p>{m.ui.subtitle}</p>{m.ui.intro && <p class="fx-intro">{m.ui.intro}</p>}</header>
      <Picture slot="opening" />
      {saved && saved.choices.length > 0 && <button class="fx-btn" onClick={() => onResume(saved)}>{T.resume}</button>}
      <section class="fx-card fx-beats">{(m.starts.beats ?? [m.starts.common]).map((b: string) => <p>{b}</p>)}
        <p class="fx-note">{fill(m.ui.learn.play, { stages: m.rules.stages.length })}</p></section>
      <section class="fx-card">
        <p>{T.chooseWorld}</p>
        <div class="fx-worlds" role="radiogroup">
          <label class={world === 'random' ? 'on' : ''}><input type="radio" name="world" checked={world === 'random'} onChange={() => setWorld('random')} /><b>{T.random}</b></label>
          {Object.entries<any>(m.starts.worlds).map(([id, w]) => (
            <label class={world === id ? 'on' : ''}><input type="radio" name="world" checked={world === id} onChange={() => setWorld(id)} />
              <b>{w.name}</b><span>{w.assumption}</span></label>
          ))}
        </div>
        <label class="fx-check"><input type="checkbox" checked={numbers} onChange={(e) => setNumbers((e.target as HTMLInputElement).checked)} /> {T.numbers}</label>
        <button class="fx-btn" onClick={() => onBegin(world, numbers)}>{T.begin}</button>
      </section>
      <p class="fx-foot">{m.ui.screens.playtest}</p>
    </div>
  );
}

// ── Header and side column ───────────────────────────────────────────────────────────────────────────────────────
// Resources drawn as tokens: filled for what there is, hollow for what a choice would spend.
const Tokens = ({ n, spend = 0 }: { n: number; spend?: number }) => (
  <span class="fx-tokens" aria-hidden="true">{Array.from({ length: Math.min(14, Math.max(n, spend)) }, (_, i) => <i class={i < n - spend ? 'on' : i < n ? 'spend' : 'short'} />)}</span>
);

const UK = ['S', 'W', 'R', 'E'];
// The UK's measures in the order of the minister's aims (content/ui.yaml aims), falling back to the plain list.
const UK_ALL = (m: FuturesModel): string[] => (m.ui.aims ? m.ui.aims.flatMap((a: any) => a.measures) : [...UK, 'V']);
function Header({ m, g, onSheet }: { m: FuturesModel; g: Game; onSheet: (s: 'groups') => void }) {
  const T = m.ui.screens.header, st = g.st, stage = Math.min(st.stage, m.rules.stages.length), def = m.rules.stages[stage - 1];
  const p = st.places[st.places.length - 1], sup = support(m, st);
  return (
    <header class="fx-head">
      <div class="fx-head-row">
        <span class="fx-stage">{fill(T.stage, { n: stage, total: m.rules.stages.length })} · {def.years}</span>
        <span class="fx-progress" aria-hidden="true">{m.rules.stages.map((_: any, i: number) => <i class={i < stage ? 'on' : ''} />)}</span>
      </div>
      <div class="fx-head-row">
        <span class="fx-chip">{scenName(m, p.scenario)}</span>
        <span class={`fx-warn w${p.warning}`}>{fill(T.warning, { x: WARNINGS[p.warning] })}</span>
      </div>
      <div class="fx-head-row fx-res">
        <span class="fx-res-pool">{T.budget} <Tokens n={st.budget} /> <b>{st.budget}</b></span>
        {!m.rules.resources.merged && <span>{T.capacity} <b>{st.capacity}</b></span>}
        <button class="fx-chip small" onClick={() => onSheet('groups')}>{T.support} <b>{wordFor(m.rules.groups.words, sup)}</b></button>
      </div>
      <div class="fx-strip">{UK_ALL(m).map((k) => <span><small>{m.ui.measures?.[k]?.short ?? varName(m, k)}</small> {levelWord(m, k, k in m.variables ? st.v[k] : g.derived()[k])}</span>)}</div>
    </header>
  );
}

function SidePanel({ m, g, seed }: { m: FuturesModel; g: Game; seed: number }) {
  const T = m.ui.screens, st = g.st;
  return (
    <div class="fx-side-in">
      <p class="fx-small"><b>{scenName(m, st.places[st.places.length - 1].scenario)}</b>. {m.scenarios[st.places[st.places.length - 1].scenario].description}</p>
      <h3>{T.brief.uk}</h3>
      <AimMeasures m={m} g={g} seed={seed} />
      <p class="fx-small">{T.header.standing}: <b>{wordFor(m.rules.standing.words, standing(m, st))}</b></p>
      <h3>{T.sheets.groupsTitle}</h3>
      <Groups m={m} g={g} seed={seed} />
    </div>
  );
}

function Measures({ m, g, seed, ids }: { m: FuturesModel; g: Game; seed: number; ids: string[] }) {
  const d = derived(m, g.st.v);
  return (
    <ul class="fx-measures">
      {ids.map((k) => {
        const x = k in m.variables ? g.st.v[k] : d[k], fog = fogRange(m, g.st, k, seed);
        return (<li title={m.ui.measures?.[k]?.text ?? ''}><span>{varName(m, k)}</span><Bar x={fog ? null : x} /><b>{fog ? m.ui.screens.brief.fog : levelWord(m, k, x)}</b></li>);
      })}
    </ul>
  );
}
// The UK's measures grouped under the minister's three aims; with define, each with its plain-words meaning.
function AimMeasures({ m, g, seed, define = false }: { m: FuturesModel; g: Game; seed: number; define?: boolean }) {
  if (!m.ui.aims) return <Measures m={m} g={g} seed={seed} ids={[...UK, 'V']} />;
  return (<div class="fx-aims">{m.ui.aims.map((a: any) => (
    <div class="fx-aim"><p class="fx-aim-name">{a.name}</p><Measures m={m} g={g} seed={seed} ids={a.measures} />
      {define && <ul class="fx-defs">{a.measures.map((k: string) => <li><b>{varName(m, k)}:</b> {m.ui.measures?.[k]?.text}</li>)}</ul>}</div>
  ))}</div>);
}
const Bar = ({ x }: { x: number | null }) => <span class={`fx-bar${x === null ? ' fog' : ''}`} aria-hidden="true"><i style={{ width: x === null ? '100%' : `${((x - 1) / 4) * 100}%` }} /></span>;

function Groups({ m, g, seed, more }: { m: FuturesModel; g: Game; seed: number; more?: boolean }) {
  const T = m.ui.screens.sheets, st = g.st;
  return (
    <div class="fx-groups">
      {more && <p class="fx-small">{T.groupsText}</p>}
      {/* A header row names the two columns: how each group feels, and how much it counts (owner's playtest note,
          17 December 2026: the dots were unexplained). */}
      <ul><li class="fx-groups-head" aria-hidden="true"><span /><span>{T.feeling}</span><span>{T.weight}</span></li>
        {Object.keys(m.groups).map((id) => {
          const n = Math.max(1, Math.round(weight(m, st, id) * 2));
          return <li><span>{m.groups[id].name}</span><b class={`rel r${Math.round(st.rel[id])}`}>{wordFor(m.rules.groups.words, st.rel[id])}</b>
            <span class="fx-dots" title={T.weight} aria-label={fill(T.weightOf, { n })}>{'●'.repeat(n)}</span></li>;
        })}</ul>
      <p class="fx-small">{T.weightNote}</p>
      {more && <>
        <p class="fx-small">{fill(T.mood, { x: wordFor(m.rules.groups.words, g.publicMood()) })}</p>
        <Readiness m={m} g={g} />
        <h3>{T.more}</h3>
        <Measures m={m} g={g} seed={seed} ids={['Q', 'A', 'P', 'D', 'GN', 'X', 'Alt', 'Leg', 'H']} />
      </>}
    </div>
  );
}

function Readiness({ m, g }: { m: FuturesModel; g: Game }) {
  const r = readinessParts(m, g.st), T = m.ui.screens.decision;
  return (<div class="fx-ready"><p class="fx-small">{fill(T.readiness, { x: r.ready ? T.readyWord : T.notReadyWord })}</p>
    <span class="fx-bar ready" aria-hidden="true"><i style={{ width: `${Math.min(100, (r.value / 5) * 100)}%` }} /><em style={{ left: `${(r.readyAt / 5) * 100}%` }} /></span></div>);
}

function Sheet({ title, close, onClose, children }: { title: string; close: string; onClose: () => void; children: ComponentChildren }) {
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  return (
    <div class="fx-sheet-bg" onClick={onClose}>
      <div class="fx-sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div class="fx-sheet-head"><h2>{title}</h2><button class="fx-btn ghost" onClick={onClose}>{close}</button></div>
        {children}
      </div>
    </div>
  );
}

// ── Briefing ─────────────────────────────────────────────────────────────────────────────────────────────────────
// How a value moved over the last stage: the sum of every recorded change to it then.
function lastMove(g: Game, k: string): number {
  return g.st.ledger.filter((e) => e.v === k && e.stage === g.st.stage - 1).reduce((s, e) => s + e.after - e.before, 0);
}
// good, mid or bad for a value whose direction is good (content/world.yaml good: up or down); '' when neither.
function tone(m: FuturesModel, k: string, x: number): string {
  const good = m.variables[k]?.good ?? m.derived[k]?.good;
  if (good !== 'up' && good !== 'down') return '';
  const y = good === 'up' ? x : 6 - x;
  return y >= 3.25 ? 'good' : y >= 2.5 ? 'mid' : 'bad';
}
// A tile: icon, name, a five-step meter, the level as a word, the last stage's move as an arrow, and its meaning.
function Tile({ m, k, x, move, fog, text }: { m: FuturesModel; k: string; x: number; move: number; fog?: boolean; text?: string }) {
  const good = m.variables[k]?.good ?? m.derived[k]?.good, dir = Math.abs(move) < 0.05 ? 0 : Math.sign(move);
  const better = good === 'up' ? dir > 0 : good === 'down' ? dir < 0 : null;
  return (
    <div class={`fx-tile ${fog ? '' : tone(m, k, x)}`}>
      <div class="fx-tile-head">{ICONS[k]?.()}<span>{varName(m, k)}</span></div>
      <div class="fx-tile-row">
        <span class="fx-steps" aria-hidden="true">{[1, 2, 3, 4, 5].map((i) => <i class={!fog && Math.round(x) >= i ? 'on' : ''} />)}</span>
        <b>{fog ? m.ui.screens.brief.fog : levelWord(m, k, x)}</b>
        {dir !== 0 && <span class={`fx-move ${better === null ? '' : better ? 'up' : 'down'}`} aria-label={dir > 0 ? m.ui.screens.move.up : m.ui.screens.move.down}>{dir > 0 ? '▲' : '▼'}</span>}
      </div>
      {text && <small class="fx-def">{text}</small>}
    </div>
  );
}

function Briefing({ m, g, seed, onGo, onEnd }: { m: FuturesModel; g: Game; seed: number; onGo: () => void; onEnd: (id: string) => void }) {
  const T = m.ui.screens.brief, L = m.ui.learn, st = g.st, def = m.rules.stages[st.stage - 1], p = st.places[st.places.length - 1], q = st.places[st.places.length - 2];
  const d = derived(m, st.v), world = m.starts.worlds[st.world!], h = heading(m, st);
  const prevV = Object.fromEntries(Object.entries(st.v).map(([k, x]) => [k, x - lastMove(g, k)])), dPrev = derived(m, prevV);
  const loops = Object.entries(st.loopStrengths).filter(([, x]) => x >= m.rules.loops.strength.none).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const commitments = Object.keys(st.commitments);
  const win = (st.windows ?? []).find((w) => st.stage >= w.opened && st.stage <= w.until);   // a window for radical action
  const last = st.stage > 1 ? [
    ...Object.values(m.decisions).filter((x) => x.stage === st.stage - 1 && x.level).sort((a) => (a.level === 'home' ? -1 : 1)).map((x) => ({ id: x.id, result: st.chosen[x.id]?.result ?? null })),
    ...st.occurred.filter((o) => o.stage === st.stage - 1).map((o) => ({ id: o.id, result: null as string | null })),
  ] : [];
  return (
    <section>
      <h2>{fill(T.title, { n: st.stage, theme: def.theme })}</h2>
      {st.stage === 1 && <div class="fx-card"><p><b>{world.name}.</b> {world.assumption}</p><p>{world.text}</p></div>}
      {win && <div class="fx-card fx-window"><h3>{T.window.title}</h3><p>{fill(T.window.text, { cause: win.cause === 'harm' ? T.window.harm : m.decisions[win.cause]?.title ?? win.cause, when: win.until > st.stage ? T.window.two : T.window.one })}</p></div>}
      <div class={`fx-where w${p.warning}`}>
        <p class="fx-kicker">{T.where}</p>
        <h3>{scenName(m, p.scenario)}</h3>
        <p>{m.scenarios[p.scenario].description}</p>
        {p.between && <p class="fx-small">{fill(T.between, { a: scenName(m, p.scenario), b: scenName(m, p.between) })}</p>}
        {q && q.scenario !== p.scenario && <p class="fx-where-move">{fill(m.ui.screens.recap.moved, { a: scenName(m, q.scenario), b: scenName(m, p.scenario) })}</p>}
        {h && <p class="fx-where-next">➜ {fill(T.heading, { x: scenName(m, h.scenario) })}</p>}
        <span class={`fx-warn w${p.warning}`}>{fill(m.ui.screens.header.warning, { x: WARNINGS[p.warning] })}</span>
      </div>
      {last.length > 0 && <div class="fx-card"><h3>{T.lastStage}</h3>
        <div class="fx-thumbs">{last.map((x) => (
          <div class="fx-thumb"><Picture slot={x.id} result={x.result as any} /><small>{m.decisions[x.id].title}</small>
            {x.result && <span class={`fx-result ${x.result}`}>{(m.ui.screens.outcome as any)[x.result]}</span>}</div>
        ))}</div></div>}
      <div class="fx-card">
        <h3>{T.drivers}</h3>{st.stage === 1 && <p class="fx-note">{L.drivers}</p>}
        <div class="fx-tiles three">{(['C', 'F', 'G'] as const).map((k) => <Tile m={m} k={k} x={d[k]} move={q ? (p as any)[k] - (q as any)[k] : 0} text={m.ui.forces?.[k]} />)}</div>
      </div>
      <div class="fx-card">
        <h3>{T.uk}</h3>{st.stage === 1 && <p class="fx-note">{L.uk}</p>}
        {(m.ui.aims ?? [{ name: '', measures: [...UK, 'V'] }]).map((a: any) => (
          <div class="fx-aim"><p class="fx-aim-name">{a.name}</p>
            <div class="fx-tiles">{a.measures.map((k: string) => <Tile m={m} k={k} x={k in st.v ? st.v[k] : d[k]} move={(k in st.v ? st.v[k] : d[k]) - (k in st.v ? prevV[k] : dPrev[k])}
              fog={!!fogRange(m, st, k, seed)} text={m.ui.measures?.[k]?.text} />)}</div></div>
        ))}
        {fogRange(m, st, 'S', seed) && <p class="fx-note">{T.fogNote}</p>}
      </div>
      {loops.length > 0 && <div class="fx-card"><h3>{T.loops}</h3>{st.stage === 2 && <p class="fx-note">{L.loops}</p>}
        <div class="fx-loops">{loops.map(([id, x]) => { const t = tilt(m, st, id), pct = Math.round((t.factor - 1) * 100); return (
          <div class="fx-loop">{ICONS.loop()}<div><b>{m.loops[id].name}</b><small>{strengthWord(m, x)}{pct !== 0 ? ` · ${fill(T.tilted, { dir: pct > 0 ? T.stronger : T.weaker, asym: m.asymmetries[t.asym].name.toLowerCase() })}` : ''}</small></div></div>); })}</div>
        {st.stage === 2 && <p class="fx-note">{L.asymmetries}</p>}</div>}
      {(st.programmes.length > 0 || commitments.length > 0) && <div class="fx-card">
        {st.programmes.length > 0 && <><h3>{T.programmes}</h3><p class="fx-note">{T.programmesNote}</p>
          {st.programmes.map((x) => {
            // What it adds each stage while it runs: its ongoing effect (often on expertise, which is otherwise hidden).
            const gives = Object.entries(x.ongoing).map(([k, y]) => `${varName(m, k)} ${moveWord(m, y)}`).join(', ');
            return (<div class="fx-prog">
              <div><b>{x.name}</b>
                <p class="fx-small">{fill(T.gave, { x: gives })}</p>
                {(x.status === 'developing' || x.eroded) && <p class="fx-small">{x.status === 'developing' ? T.starting : T.eroding}</p>}
                <p class="fx-small">{T.upkeep}</p></div>
              {m.rules.programmes.inBriefing && g.current().t === 'decision' && <button class="fx-btn ghost" onClick={() => onEnd(x.id)}>{T.stop}</button>}
            </div>);
          })}</>}
        {commitments.length > 0 && <><h3>{T.commitments}</h3><p class="fx-note">{L.commitments}</p>
          <ul class="fx-list">{commitments.map((c) => <li>{m.commitments[c].name}{st.pending.some((x) => x.commitment === c) ? ` (${T.awaiting})` : ''}</li>)}</ul></>}
      </div>}
      {st.stage > 1 && <div class="fx-card"><h3>{m.ui.screens.sheets.groupsTitle}</h3>{st.stage === 2 && <p class="fx-note">{L.groups}</p>}<Groups m={m} g={g} seed={seed} /></div>}
      {m.rules.election?.on && m.rules.election.stages.includes(st.stage) && <p class="fx-alert">{T.election}</p>}
      {st.supportLowRun === 1 && <p class="fx-alert">{T.thinSupport}</p>}
      <button class="fx-btn" onClick={onGo}>{T.go}</button>
    </section>
  );
}

// ── Decisions and surprises ──────────────────────────────────────────────────────────────────────────────────────
function DecisionScreen({ m, g, step, numbers, onChoose }: { m: FuturesModel; g: Game; step: Exclude<Step, { t: 'end' | 'review' }>; numbers: boolean; onChoose: (v: OptionView, extra: number) => void }) {
  const T = m.ui.screens.decision, d = m.decisions[step.id];
  const quote = useMemo(() => quoteFor(m, step.id, new Set()), [step.id]);
  const occ = g.st.occurred.find((o) => o.id === step.id && o.stage === g.st.stage);
  const brings = step.t === 'surprise' ? changes(m, g, 0, (c, src) => (c === 'surprise' || c === 'tipping' || c === 'election') && src === step.id).filter(() => true) : [];
  const kind = step.t === 'decision' ? (step.level === 'home' ? T.home : T.table) : d.tipping ? T.tipping : d.election ? T.election : T.surprise;
  return (
    <section>
      <p class="fx-kicker">{kind}{images[step.id]?.theme ? <span class={`fx-theme t-${images[step.id].theme}`}>{themes[images[step.id].theme!]}</span> : null}</p>
      <h2>{d.title}</h2>
      <Picture slot={step.id} />
      {step.t === 'decision' ? <p class="fx-lead">{d.question}</p> : d.text && <p class="fx-lead">{d.text}</p>}
      {d.tipping && occ && <p class={`fx-alert ${occ.ready ? 'good' : ''}`}>{occ.ready ? T.ready : T.notReady} {occ.ready ? d.readyText : d.unreadyText}</p>}
      {brings.length > 0 && <p class="fx-small"><b>{T.brings}:</b> {brings.map((c) => `${c.name} ${c.word}`).join(', ')}</p>}
      {step.t === 'decision' && step.stage === 1 && step.level === 'home' && <p class="fx-note">{m.ui.learn.resources}</p>}
      {d.stakes && <div class="fx-card"><h3>{T.stakes}</h3><p>{d.stakes}</p>
        {d.today && <p class="fx-small"><b>{T.today}:</b> {d.today}{T.check && <i> {T.check}</i>}</p>}</div>}
      {quote && <blockquote class="fx-quote"><p>“{quote.text}”</p><footer>— {quote.source}</footer></blockquote>}
      {step.t === 'decision' && step.level === 'table' && <div class="fx-card">{step.stage === 1 && <p class="fx-note">{m.ui.learn.readiness}</p>}<Readiness m={m} g={g} /></div>}
      {step.options.some((o) => o.chance) && <ChanceKey m={m} />}
      <div class="fx-options">{step.options.map((o) => <OptionCard m={m} g={g} o={o} numbers={numbers} surprise={step.t === 'surprise'} onChoose={(extra) => onChoose(o, extra)} />)}</div>
    </section>
  );
}

// The chance of working, half working and failing as one bar (owner's playtest note, 17 December 2026: half works is
// common, and the word alone hid it), with a key once above the options.
function ChanceBar({ m, chance: [w, h, f] }: { m: FuturesModel; chance: [number, number, number] }) {
  return (
    <div class="fx-chance" role="img" aria-label={fill(m.ui.screens.decision.chanceBar, { w, h, f })}>
      <i class="w" style={{ width: `${w}%` }} /><i class="h" style={{ width: `${h}%` }} /><i class="f" style={{ width: `${f}%` }} />
    </div>
  );
}
function ChanceKey({ m }: { m: FuturesModel }) {
  const K = m.ui.screens.decision.chanceKey;
  return <p class="fx-small fx-chance-key" aria-hidden="true"><span class="w" />{K.works} <span class="h" />{K.half} <span class="f" />{K.fails}</p>;
}

function OptionCard({ m, g, o: base, numbers, surprise, onChoose }: { m: FuturesModel; g: Game; o: OptionView; numbers: boolean; surprise: boolean; onChoose: (extra: number) => void }) {
  const [extra, setExtra] = useState(0), o = extra ? g.preview(base.letter, extra) ?? base : base;
  const T = m.ui.screens.decision, opt = m.options[o.key], sizes: Record<string, number> = m.rules.scales.sizes;
  const why = o.chance ? chanceReasons(m, o.key, o.modifiers) : null, squeeze = tableSqueeze(m, g, o), backs = backingLine(m, g, o);
  const dots = (n: number) => '●'.repeat(Math.max(1, Math.round(n / (sizes.some ?? 0.5))));
  const merged = !!m.rules.resources.merged;
  const cost = merged ? '' : [o.cost.budget ? `${m.ui.screens.header.budget} ${fill(T.of, { n: o.cost.budget, left: g.st.budget })}` : '', o.cost.capacity ? `${m.ui.screens.header.capacity} ${fill(T.of, { n: o.cost.capacity, left: g.st.capacity })}` : ''].filter(Boolean).join(' · ') || T.noCost;
  return (
    <article class={`fx-option${o.available ? '' : ' closed'}`}>
      <header><span class="fx-letter">{o.letter}</span><h3>{o.label}</h3>{opt.radical && <span class="fx-radical">{T.radical}</span>}</header>
      <p class="fx-odds"><b>{o.chance ? o.word : T.certain}</b>{o.chance && numbers && <span> · {o.chance[0]}% / {o.chance[1]}% / {o.chance[2]}%</span>}{!merged && <span class="fx-cost">{cost}</span>}</p>
      {o.chance && <ChanceBar m={m} chance={o.chance} />}
      {merged && <p class="fx-price"><span>{T.price}</span><Tokens n={g.st.budget} spend={o.cost.budget} /><b>{o.cost.budget || T.noCost}</b><span class="fx-small">{fill(T.leaves, { n: Math.max(0, g.st.budget - o.cost.budget) })}</span></p>}
      {!o.available && <p class="fx-alert">{o.closed}</p>}
      {opt.what && <p>{opt.what}</p>}
      {(o.pleases.length > 0 || Object.keys(o.angers).length > 0) && <p class="fx-marks">
        {o.pleases.map((x) => <span class="plus">+ {m.groups[x].short}</span>)}
        {Object.entries(o.angers).map(([x, n]) => <span class="minus">− {m.groups[x].short} {dots(n)}</span>)}</p>}
      {squeeze.length > 0 && <p class="fx-alert">{fill(T.squeeze, { x: squeeze.map((x) => `“${x}”`).join(' / ') })}</p>}
      {o.breaches.length > 0 && <p class="fx-alert">{fill(T.breaks, { x: o.breaches.map((c) => m.commitments[c].name).join(', ') })}</p>}
      {o.matches.length > 0 && <p class="fx-good">{fill(T.fits, { x: o.matches.map((c) => m.commitments[c].name).join(', ') })}</p>}
      {backs && <p class={backs.backed ? 'fx-good' : 'fx-alert'}>{backs.text}</p>}
      <details>
        <summary>{T.backs} · {T.lead} · {T.risk}</summary>
        {opt.case && <p><b>{T.backs}:</b> {opt.case}</p>}
        {opt.upside && <p><b>{T.lead}:</b> {opt.upside}</p>}
        {opt.risk && <p><b>{T.risk}:</b> {opt.risk}</p>}
        {why?.base && <p><b>{o.chance![0] >= 50 ? T.easier : T.harder}:</b> {why.base}</p>}
        {why && (why.helps.length > 0 || why.hurts.length > 0) && <p><b>{T.now}:</b> {[...why.helps.map((x) => `+ ${x}`), ...why.hurts.map((x) => `− ${x}`)].join(' ')}</p>}
        {opt.ideas.map((i) => m.ui.ideas[i] && <p class="fx-idea"><b>{fill(T.idea, { x: m.ui.ideas[i].name })}</b> {m.ui.ideas[i].text}</p>)}
        {opt.collective && opt.commitment && m.rules.diplomacy?.on && <p class="fx-small">{T.agreement}</p>}
      </details>
      {base.available && base.boostMax > 0 && <div class="fx-back"><span>{T.back}</span>
        <div class="fx-toggle">{Array.from({ length: base.boostMax + 1 }, (_, n) => <button class={extra === n ? 'on' : ''} onClick={() => setExtra(n)}>+{n * (m.rules.resources.boost?.price ?? 1)}</button>)}</div>
        <small class="fx-small">{fill(T.backNote, { n: m.rules.resources.boost?.price ?? 1, add: m.rules.resources.boost?.add ?? 10 })}</small></div>}
      <button class="fx-btn" disabled={!o.available} onClick={() => onChoose(extra)}>{o.available ? (surprise ? T.respond : T.choose) : o.closed === m.ui.closed?.cost ? T.short : T.closed}</button>
    </article>
  );
}

// ── Outcome ──────────────────────────────────────────────────────────────────────────────────────────────────────
function Outcome({ m, g, view, onGo }: { m: FuturesModel; g: Game; view: Extract<View, { k: 'outcome' }>; onGo: () => void }) {
  const T = m.ui.screens.outcome, { v, r } = view, opt = m.options[v.key];
  const res = r.result ?? 'works', w = resultWhy(m, v, res);
  const own = changes(m, g, view.from, (c, src) => (c === 'decision' || c === 'breach') && src.startsWith(view.id));
  const title = !v.chance ? T.done : T[res];
  return (
    <section>
      <p class="fx-kicker">{m.decisions[view.id].title}</p>
      <h2>{v.label}</h2>
      <Picture slot={view.id} result={v.chance ? res : 'works'} />
      <p class={`fx-result ${res}`}>{title}</p>
      {w.story && <p class="fx-lead">{w.story}</p>}
      {w.why && <div class="fx-card"><h3>{w.why.title}</h3><p>{w.why.text}</p></div>}
      {own.length > 0 && <div class="fx-card"><h3>{T.changes}</h3><ul class="fx-list">{own.map((c) => <li class={c.good === 'up' || c.good === 'down' ? (c.up === (c.good === 'up') ? 'good' : 'bad') : ''}>{c.name} {c.word}</li>)}</ul></div>}
      {g.st.programmes.length > view.progBefore && g.st.programmes[g.st.programmes.length - 1].status === 'developing' && <p class="fx-note">{T.programme}</p>}
      {opt.collective && opt.commitment && g.st.pending.some((p) => p.option === v.key) && <p class="fx-note">{T.signed}</p>}
      <button class="fx-btn" onClick={onGo}>{T.next}</button>
    </section>
  );
}

// ── Recap ────────────────────────────────────────────────────────────────────────────────────────────────────────
function Recap({ m, g, onGo }: { m: FuturesModel; g: Game; onGo: () => void }) {
  const T = m.ui.screens.recap, st = g.st, p = st.places[st.places.length - 1], q = st.places[st.places.length - 2];
  const from = st.ledger.findIndex((e) => e.stage === p.stage), r = recap(m, g, from < 0 ? st.ledger.length : from);
  const el = st.elections.find((e) => e.stage === p.stage), h = heading(m, st);
  return (
    <section>
      <h2>{fill(T.title, { n: p.stage })}</h2>
      <p class="fx-lead">{q && q.scenario !== p.scenario ? fill(T.moved, { a: scenName(m, q.scenario), b: scenName(m, p.scenario) }) : fill(T.stays, { a: scenName(m, p.scenario) })}
        {p.between ? ` ${fill(T.close, { b: scenName(m, p.between) })}` : ''}</p>
      {h && <p>{fill(m.ui.screens.brief.heading, { x: scenName(m, h.scenario) })}</p>}
      {r.pushes.length > 0 && <div class="fx-card"><h3>{T.pushes}</h3><ul class="fx-list">{r.pushes.map((x) => <li><b>{x.cause}:</b> {x.moves.map((y) => `${y.name.charAt(0).toLowerCase() + y.name.slice(1)} ${y.word}`).join(', ')}</li>)}</ul>
        {r.ukPart && <p class="fx-small">{T[r.ukPart]}</p>}</div>}
      {Object.keys(m.groups).filter((id) => st.helpAt[id] === p.stage || st.troubleAt[id] === p.stage).map((id) => (
        <p class={st.helpAt[id] === p.stage ? 'fx-good' : 'fx-alert'}>{m.groups[id].name}: {st.helpAt[id] === p.stage ? m.groups[id].help.name : m.groups[id].trouble.name}</p>))}
      {st.ratified.length > 0 && <p class="fx-small">{fill(T.ratified, { x: st.ratified.map((c) => m.commitments[c].name).join(', ') })}</p>}
      {st.failedRatification.length > 0 && <p class="fx-small">{fill(T.failed, { x: st.failedRatification.map((c) => m.commitments[c].name).join(', ') })}</p>}
      {(st.windows ?? []).some((w) => w.opened === p.stage + 1) && <p class="fx-alert fx-window">{T.windowOpens}</p>}
      {(st.windows ?? []).some((w) => w.until === p.stage) && !(st.windows ?? []).some((w) => w.opened === p.stage + 1) && <p class="fx-small">{T.windowCloses}</p>}
      {el && <p class="fx-lead">{el.result === 'reelected' ? T.reelected : el.result === 'newGovernment' ? T.newGovernment : T.defeated}</p>}
      {el?.result === 'lost' ? <p class="fx-alert">{T.lostElection}</p> : st.removed && st.removedAt === p.stage && <p class="fx-alert">{T.removed}</p>}
      {g.current().t !== 'end' && !st.removed && <p class="fx-small">{fill(T.next, { b: st.budget })}</p>}
      <button class="fx-btn" onClick={onGo}>{T.go}</button>
    </section>
  );
}

// ── Programme review ─────────────────────────────────────────────────────────────────────────────────────────────
function Review({ m, g, step, onGo }: { m: FuturesModel; g: Game; step: Extract<Step, { t: 'review' }>; onGo: (end: string[]) => void }) {
  const T = m.ui.screens.review, [end, setEnd] = useState<string[]>([]);
  return (
    <section>
      <h2>{T.title}</h2><p>{T.text}</p>
      {g.st.asym.A3 >= 3.5 && <p class="fx-note">{T.exitCost}</p>}
      {step.programmes.map((p) => (
        <div class="fx-card fx-prog"><div><b>{p.name}</b><p class="fx-small">{fill(T.upkeep, { n: m.rules.programmes.upkeep })}</p></div>
          <div class="fx-toggle"><button class={end.includes(p.id) ? '' : 'on'} onClick={() => setEnd(end.filter((x) => x !== p.id))}>{T.keep}</button>
            <button class={end.includes(p.id) ? 'on' : ''} onClick={() => setEnd([...end.filter((x) => x !== p.id), p.id])}>{T.end}</button></div></div>
      ))}
      <button class="fx-btn" onClick={() => onGo(end)}>{T.go}</button>
    </section>
  );
}

// The decade told as a story, stage by stage.
function StoryBlock({ m, g, e }: { m: FuturesModel; g: Game; e: Parameters<typeof story>[2] }) {
  const s = story(m, g, e);
  return (
    <div class="fx-story">
      <h2>{s.title}</h2>
      {s.paras.map((p) => <div class="fx-story-part">{p.head && <h3>{p.head}</h3>}{p.text.map((x) => <p>{x}</p>)}</div>)}
    </div>
  );
}

// ── Ending and debrief ───────────────────────────────────────────────────────────────────────────────────────────
// The feedback card on the ending (owner's request, 17 December 2026): a link to the owner's form, when set, and the
// game code to paste into it.
function Feedback({ m, code }: { m: FuturesModel; code: string }) {
  const F = m.ui.screens.feedback, [copied, setCopied] = useState(false);
  if (!F) return null;
  const url = F.url ? String(F.url).replace('{code}', encodeURIComponent(code)) : '';
  const copy = () => { navigator.clipboard?.writeText(code).then(() => setCopied(true), () => {}); };
  return (
    <div class="fx-card fx-feedback">
      <h3>{F.title}</h3>
      <p>{F.text}</p>
      {url && <a class="fx-btn" href={url} target="_blank" rel="noopener noreferrer">{F.button}</a>}
      <p class="fx-small">{F.code}: <code class="fx-code">{code}</code> <button class="fx-link" onClick={copy}>{copied ? F.copied : F.copy}</button></p>
      <p class="fx-small">{F.codeNote}</p>
    </div>
  );
}

function Ending({ m, g, saved, onAgain }: { m: FuturesModel; g: Game; saved: Saved; onAgain: () => void }) {
  const T = m.ui.screens.ending, e = ending(m, g.st, saved.rolls);
  const named = m.endings.named.find((x: any) => x.id === e.named)?.title ?? m.scenarios[e.scenario].name;
  const pos = m.endings.positions.find((x: any) => x.id === e.position)?.title;
  const dm = decisiveMoment(m, g.st);
  const [deb, setDeb] = useState<null | { what: ReturnType<typeof whatIf> | null; top: string | null; futures: ReturnType<typeof otherFutures>; worlds: ReturnType<typeof otherWorlds> }>(null);
  useEffect(() => {
    const t = setTimeout(() => {
      const opts = { world: saved.world }, top = e.contributions[0]?.decision ?? null;
      setDeb({ top, what: top ? whatIf(m, saved.seed, opts, g.choices, top) : null, futures: otherFutures(m, opts), worlds: otherWorlds(m, saved.seed, opts, g.choices) });
    }, 50);
    return () => clearTimeout(t);
  }, []);
  return (
    <section>
      <p class="fx-kicker">{T.title}</p>
      <h2>{named}</h2>
      <Picture slot={`ending-${e.named}`} />
      <p class="fx-lead">{T.position}: <b>{pos}</b></p>
      <Picture slot={`position-${e.position}`} />
      <p>{T.where}: <b>{scenName(m, e.scenario)}</b>. {m.scenarios[e.scenario].description}</p>
      <p class="fx-small">{T.route}: {e.route.map((s) => scenName(m, s)).join(' → ')}</p>
      {e.removed && <p class="fx-alert">{fill(T.removed, { n: e.removedAt ?? '' })}</p>}
      <div class="fx-card"><h3>{T.mandate}</h3><ul class="fx-measures">{Object.entries(e.mandate).map(([id, x]) => <li><span>{m.endings.mandate.aims[id].name}</span><Bar x={x.score} /><b>{x.verdict}</b></li>)}</ul></div>
      <div class="fx-card"><h3>{T.contributions}</h3><ul class="fx-list">{e.contributions.map((c) => <li>{m.decisions[c.decision].title}: <b>{m.options[c.option].label}</b></li>)}</ul>
        {e.luck.length > 0 && <p class="fx-small">{T.luck}: {e.luck.map((l) => `${m.options[l.option].label} (${(m.ui.screens.outcome as any)[l.result]})`).join('; ')}</p>}</div>
      <StoryBlock m={m} g={g} e={e} />
      <h2>{T.debrief}</h2>
      <div class="fx-card">
        {dm ? <p>{fill(T.decisive, { years: dm.years, a: scenName(m, dm.from), b: scenName(m, dm.to) })}{dm.event ? ` ${m.decisions[dm.event.id].title}.` : ''}</p> : <p>{fill(T.never, { a: scenName(m, e.route[0]) })}</p>}
      </div>
      {!deb ? <p class="fx-small">{T.working}</p> : <>
        {deb.what && deb.top && <div class="fx-card"><h3>{fill(T.whatIf, { d: m.decisions[deb.top].title })}</h3>
          <ul class="fx-list">{deb.what.map((w) => <li class={w.chosen ? 'chosen' : ''}>{w.label} → <b>{scenName(m, w.scenario)}</b></li>)}</ul></div>}
        <div class="fx-card"><h3>{fill(T.futures, { w: m.starts.worlds[saved.world].name })}</h3>
          <ul class="fx-measures">{deb.futures.map((f) => <li><span>{scenName(m, f.scenario)}</span><Bar x={1 + 4 * f.share} /><b>{Math.round(100 * f.share)}%</b></li>)}</ul></div>
        <div class="fx-card"><h3>{T.worlds}</h3><ul class="fx-list">{deb.worlds.map((w) => <li>{w.name} → <b>{scenName(m, w.scenario)}</b></li>)}</ul></div>
      </>}
      <p class="fx-lead">{T.questions}</p>
      <Feedback m={m} code={makeCode({ world: saved.world, seed: saved.seed, choices: g.choices })} />
      <button class="fx-btn" onClick={onAgain}>{T.again}</button>
    </section>
  );
}
