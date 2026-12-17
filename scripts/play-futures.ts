// npm run play:futures
// AI Futures in the terminal (build plan step 3): the real model core with the numbers shown, so the owner can
// judge whether the choices are interesting and cause and effect can be followed, before any screens exist.
// A developer tool, like the narrative explorer: its labels are tool wording, not game wording, and it is never part
// of the published game. Player-facing names, questions, labels, start worlds and quotations come from the game's files.
//
//   npm run play:futures                         a new game in a random start world, with the trial tuning
//   npm run play:futures -- --world wall         start in a chosen world (sprint, wall, power-crunch,
//                                                thin-cooperation, deeper-trust)
//   npm run play:futures -- --seed 42 --env persistent
//   npm run play:futures -- --rules files        the rules as they are in the files, without the trial tuning
//   npm run play:futures -- --auto random        let a computer player choose (random, first, readsOdds)
//   npm run play:futures -- --full               the developer view: every number, from the first stage
//   npm run play:futures -- --no-debrief         skip the replays at the ending (faster)
// At a prompt: a letter to choose, "?" to see the groups and readiness, "q" to stop.
import { createInterface } from 'node:readline/promises';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './lib/game.ts';
import { applyPatch, loadFutureFiles } from './lib/futures.ts';
import { buildModel } from '../src/futures/model.ts';
import { makeGame, type Game, type GameOptions, type OptionView, type Step } from '../src/futures/core.ts';
import { ending } from '../src/futures/ending.ts';
import { PLAYERS } from '../src/futures/play.ts';
import { mulberry32 } from '../src/engine/rng.ts';
import { derived, standing, strengthWord, support, weight, wordFor, WARNINGS } from '../src/futures/state.ts';
import { attribution, chanceReasons, DRIVER_PARTS, fogRange, heading, quoteFor, readinessParts, tilt } from '../src/futures/explain.ts';
import { decisiveMoment, otherFutures, otherWorlds, whatIf } from '../src/futures/debrief.ts';

const arg = (name: string) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : undefined; };
const seed = Number(arg('seed') ?? Math.floor(Math.random() * 1e6));
const env = arg('env');
const auto = arg('auto');
const full = process.argv.includes('--full');
const debrief = !process.argv.includes('--no-debrief');
const rules = arg('rules') ?? 'trial';

const GAME_DIR = join(ROOT, 'games', 'ai-futures');
const m = buildModel(loadFutureFiles(GAME_DIR));
// The trial tuning, with the candidate surprises and tipping points switched on (design/levers, start study).
if (rules === 'trial') applyPatch(m, JSON.parse(readFileSync(join(GAME_DIR, 'design', 'levers', 'wall-strategic-strong.json'), 'utf8')));
const worldIds = Object.keys(m.starts.worlds);
const wantWorld = arg('world') ?? worldIds[Math.floor(mulberry32(seed + 3)() * worldIds.length)];
const opts: GameOptions = { world: wantWorld, ...(env ? { environment: env } : {}) };
const g: Game = makeGame(m, seed, opts);
const autoPlayer = auto ? PLAYERS[auto]?.(mulberry32(seed + 1)) : null;
if (auto && !autoPlayer) throw new Error(`No player "${auto}". Players: ${Object.keys(PLAYERS).join(', ')}.`);
const rl = auto ? null : createInterface({ input: process.stdin, output: process.stdout, terminal: process.stdin.isTTY });
const lines = rl ? rl[Symbol.asyncIterator]() : null;

// ── Formatting ──────────────────────────────────────────────────────────────────────────────────────────────────
const W = 78;
const out = (s = '') => console.log(s);
const rule = (title = '') => out(`\n── ${title} ${'─'.repeat(Math.max(0, W - title.length - 4))}`);
const f2 = (x: number) => x.toFixed(2);
const signed = (x: number) => `${x >= 0 ? '+' : '−'}${Math.abs(x).toFixed(2)}`;
// A movement in words (playtest round 2): the default view says how much, not the number.
const lower = (s: string) => (/^[A-Z][A-Z]/.test(s) ? s : s[0].toLowerCase() + s.slice(1));
const moveWord = (x: number) => `${x > 0 ? 'up' : 'down'} ${Math.abs(x) < 0.15 ? 'a little' : Math.abs(x) < 0.4 ? 'some' : 'a lot'}`;
const bar = (x: number) => { const n = Math.round((x - 1) / 4 * 10); return '█'.repeat(n) + '░'.repeat(10 - n); };
const pad = (s: string, n: number) => (s.length >= n ? s : s + ' '.repeat(n - s.length));
const wrap = (s: string, indent = '  ') => {
  const words = s.split(/\s+/), rows: string[] = [];
  let row = indent;
  for (const w of words) { if (row.length + w.length > W) { rows.push(row.trimEnd()); row = indent; } row += w + ' '; }
  rows.push(row.trimEnd());
  return rows.join('\n');
};
const name = (id: string) => m.variables[id]?.name ?? m.derived[id]?.name ?? id;
const gname = (id: string) => m.groups[id].short;
const sizeWord = (n: number) => Object.keys(m.rules.scales.sizes).find((k) => m.rules.scales.sizes[k] === n) ?? String(n);
const scen = (id: string | null) => (id ? `${m.scenarios[id].name} (${id})` : '');
const place = () => g.st.places[g.st.places.length - 1];
const prevPlace = () => g.st.places[g.st.places.length - 2];
const groupWord = (x: number) => wordFor(m.rules.groups.words, x);
const asymName = (a: string) => `${m.asymmetries[a].name} (${a})`;
const loopName = (id: string) => `${m.loops[id].name} (${id})`;
const shownQuotes = new Set<string>();
// Ideas introduced so far (playtest round): each gets its one-line introduction the first time it matters.
const learned = new Set<string>();
const learn = (id: string, indent = '  ') => { if (learned.has(id)) return; learned.add(id); const s = m.ui.learn?.[id]; if (s) out(wrap(s.replace('{stages}', String(m.rules.stages.length)), indent)); };
let ledgerSeen = 0;

// A variable's value, or a range under fog (A5 Information).
const valueOf = (k: string) => { const r = fogRange(m, g.st, k, seed); return r ? `between ${f2(r[0])} and ${f2(r[1])} (fog)` : f2(g.st.v[k]); };
const barOf = (k: string) => (fogRange(m, g.st, k, seed) ? '░'.repeat(10) : bar(g.st.v[k]));

// ── Screens ─────────────────────────────────────────────────────────────────────────────────────────────────────
function opening() {
  const w = m.starts.worlds[g.st.world!];
  rule('AI Futures');
  for (const b of m.starts.beats ?? [m.starts.common]) { out(wrap(b)); out(''); }
  out(`  Your world: ${w.name}. ${w.assumption}`);
  out(wrap(w.text));
  out('');
  learn('play');
}

function header() {
  const s = g.st, def = m.rules.stages[s.stage - 1];
  rule(`Stage ${s.stage} of ${m.rules.stages.length} · ${def.years} · ${def.theme}`);
  const p = place();
  out(`  Where the world is: ${scen(p.scenario)}${p.between ? `, between it and ${scen(p.between)}` : ''}`);
  const h = heading(m, s);
  if (h) out(`  If nothing changes, it is heading towards: ${scen(h.scenario)}`);
  if (full) out(`  Warning: ${WARNINGS[s.warning]}    Tractability: ${s.environment} (T ${f2(g.tractability())})`);
  const res = m.rules.resources.merged ? `Resources ${s.budget}` : `Budget ${s.budget}   Capacity ${s.capacity}`;
  if (!full) { out(`  ${res}   Support ${groupWord(support(m, s))}   Standing ${wordFor(m.rules.standing.words, standing(m, s))}`); return; }
  out(`  ${res}   Support ${f2(support(m, s))} (${groupWord(support(m, s))})   Standing ${f2(standing(m, s))} (${wordFor(m.rules.standing.words, standing(m, s))})   Share ${f2(g.share())}`);
}

function readinessLine(indent = '  ') {
  const r = readinessParts(m, g.st);
  const n = Math.round(Math.min(5, r.value) * 2), need = Math.round(r.readyAt * 2);
  const gauge = Array.from({ length: 10 }, (_, i) => (i < n ? '█' : i === need - 1 ? '│' : '░')).join('');
  const parts = r.parts.map((p: any) => `${p.part === 'commitments' ? `commitments in force (${r.commitments})` : p.part === 'standing' ? 'UK standing' : name(p.part)} ${f2(p.value)}`).join(', ');
  out(`${indent}Readiness for a crisis: ${gauge} ${f2(r.value)} of ${f2(r.readyAt)} needed — ${r.ready ? 'READY' : 'not ready'}`);
  out(wrap(`Built from: ${parts}.`, indent + '  '));
}

function briefing() {
  header();
  const s = g.st, d = derived(m, s.v), p = place(), q = prevPlace();
  out('\n  The drivers');
  learn('drivers', '    ');
  for (const k of ['C', 'F', 'G'] as const) {
    const change = q ? (p as any)[k] - (q as any)[k] : 0;
    const contest = Object.values<any>(m.contests).find((c) => c.driver === k);
    out(`    ${pad(name(k), 34)} ${bar(d[k])} ${f2(d[k])} ${q ? signed(change) : ''}   ${contest?.name ?? ''}`);
  }
  out('\n  The UK');
  learn('uk', '    ');
  for (const k of ['S', 'W', 'R', 'E']) out(`    ${pad(name(k), 34)} ${barOf(k)} ${valueOf(k)}`);
  if (!full && fogRange(m, s, 'S', seed) && !learned.has('fog')) { learned.add('fog'); out(wrap('Fog: no one can yet measure how safe these systems are, so safety shows only as a range. Public expertise narrows it.', '    ')); }
  out(`    ${pad(name('V'), 34)} ${bar(d.V)} ${f2(d.V)}`);
  if (full) { out(''); readinessLine(); }
  if (full) {
    out('\n  Under the surface');
    for (const k of ['Q', 'A', 'P', 'D', 'GN', 'X', 'Alt', 'Leg', 'H', 'GK']) out(`    ${pad(name(k), 34)} ${barOf(k)} ${valueOf(k)}`);
    out('    The asymmetries (higher tilts the world towards growth and entrenchment):');
    for (const [a, x] of Object.entries(s.asym)) out(`      ${pad(asymName(a), 48)} ${f2(x)}`);
    if (fogRange(m, s, 'Q', seed)) out(wrap(`Fog: ${asymName('A5')} is ${f2(s.asym.A5)}, so capability, safety and harm show only as ranges. Strong public expertise narrows them.`, '    '));
  }
  const loops = Object.entries(s.loopStrengths).filter(([, x]) => x >= m.rules.loops.strength.none).sort((a, b) => b[1] - a[1]).slice(0, 4);
  if (loops.length) {
    out('\n  Strongest loops last stage');
    learn('loops', '    ');
    for (const [id, x] of loops) {
      const t = tilt(m, s, id), pct = Math.round((t.factor - 1) * 100);
      out(`    ${pad(`${m.loops[id].name} (${id} ${m.loops[id].framework})`, 62)} ${strengthWord(m, x)} ${f2(x)}`);
      if (pct && !learned.has('asymmetries')) learn('asymmetries', '      ');
      if (pct) out(`      ${pct > 0 ? 'strengthened' : 'weakened'} ${Math.abs(pct)}% by ${asymName(t.asym)}`);
    }
  }
  if (s.programmes.length) out(`\n  Programmes: ${s.programmes.map((pr) => `${pr.name} (${pr.status}${pr.paused ? ', paused' : ''}${pr.eroded ? ', eroding' : ''})`).join('; ')}`);
  if (Object.keys(s.commitments).length) learn('commitments');
  if (Object.keys(s.commitments).length) out(`  Commitments: ${Object.keys(s.commitments).map((c) => `${m.commitments[c].name}${s.pending.some((p) => p.commitment === c) ? ' (signed, awaiting ratification)' : ''}`).join(', ')}`);
  if (m.rules.election?.on && m.rules.election.stages.includes(s.stage)) out('\n  ! A general election comes at the end of this stage. Public mood decides it.');
  if ((g.st.windows ?? []).some((w) => g.st.stage >= w.opened && g.st.stage <= w.until)) out('\n  ! The mood has shifted: radical options are open at the international table this stage.');
  if (s.supportLowRun === 1) out(`\n  ! The minister: support is thin. One more stage like this and you are out.`);
}

function groups(withReadiness = false) {
  if (withReadiness && !full) {
    out('\n  Under the surface');
    for (const k of ['Q', 'A', 'P', 'D', 'GN', 'X', 'Alt', 'Leg', 'H', 'GK']) out(`    ${pad(name(k), 34)} ${barOf(k)} ${valueOf(k)}`);
  }
  out('\n  Groups                          feeling        weight');
  for (const id of Object.keys(m.groups)) out(`    ${pad(m.groups[id].name, 30)} ${pad(`${groupWord(g.st.rel[id])} ${f2(g.st.rel[id])}`, 15)} ${f2(weight(m, g.st, id))}`);
  out(`    Public mood (decides elections): ${f2(g.publicMood())}`);
  if (withReadiness) readinessLine('    ');
}

const WHY: Record<string, string> = {
  'collective action': `${m.asymmetries.A2.name} (A2)`, cooperation: 'world cooperation', standing: 'UK standing', backed: 'backed at home',
  unbacked: 'not backed at home', world: 'world governance', commitment: 'matches a commitment', lockIn: 'lock-in', expertise: 'UK expertise', support: 'Support',
};
// Home and table share a stage's Budget and Capacity: the table options a home choice would leave out of reach.
function tableSqueeze(o: OptionView): string[] {
  const s = g.current();
  if (s.t !== 'decision' || s.level !== 'home') return [];
  const table = Object.values(m.decisions).find((d) => d.stage === s.stage && d.level === 'table');
  if (!table) return [];
  const b = g.st.budget - o.cost.budget, c = g.st.capacity - o.cost.capacity;
  return table.options.filter((x) => (x.cost.budget <= g.st.budget && x.cost.capacity <= g.st.capacity) && (x.cost.budget > b || x.cost.capacity > c)).map((x) => x.label);
}

function showOption(o: OptionView) {
  const head = `  ${o.letter}  ${o.label}${m.options[o.key]?.radical ? '  [RADICAL]' : ''}`;
  if (!o.available) { out(`${head}\n     ✗ ${o.closed}`); return; }
  const ch = o.chance ? `${o.word} (${o.chance[0]}% works, ${o.chance[1]}% half, ${o.chance[2]}% fails)` : 'Certain';
  out(`${head}\n     ${ch}`);
  const opt = m.options[o.key];
  if (opt.what) out(wrap(`What it means: ${opt.what}`, '     '));
  if (opt.case) out(wrap(`Who backs it: ${opt.case}`, '     '));
  if (opt.upside) out(wrap(`Could lead to: ${opt.upside}`, '     '));
  if (opt.risk) out(wrap(`Risk: ${opt.risk}`, '     '));
  const cost = [o.cost.budget ? `Budget ${o.cost.budget} of ${g.st.budget}` : '', o.cost.capacity ? `Capacity ${o.cost.capacity} of ${g.st.capacity}` : ''].filter(Boolean).join(', ') || 'no cost';
  out(`     Cost: ${cost}`);
  const squeezed = tableSqueeze(o);
  if (squeezed.length) out(wrap(`! Leaves too little for ${squeezed.map((x) => `“${x}”`).join(' or ')} at the table this stage`, '     '));
  const groupsLine = [...o.pleases.map((x) => `+ ${gname(x)}`), ...Object.entries(o.angers).map(([x, n]) => `− ${gname(x)} (${sizeWord(n)})`)].join('   ');
  if (groupsLine) out(`     Groups: ${groupsLine}`);
  if (o.backed) out(`     ${o.backed === 'backed' ? '✓ Backed at home' : '! Not backed at home: failure costs standing'}`);
  if (o.matches.length) out(`     Fits the ${o.matches.map((c) => m.commitments[c].name).join(', ')}`);
  if (o.breaches.length) out(`     ! Breaks the ${o.breaches.map((c) => m.commitments[c].name).join(', ')}`);
  if (!full) {
    const why = o.chance ? chanceReasons(m, o.key, o.modifiers) : null;
    if (why?.base) out(wrap(`${o.chance![0] >= 50 ? 'Why it is easier' : 'Why it is hard'}: ${why.base}`, '     '));
    if (why && (why.helps.length || why.hurts.length)) out(wrap(`Right now: ${[...why.helps.map((x) => `+ ${x}`), ...why.hurts.map((x) => `− ${x}`)].join(' ')}`, '     '));
    return;
  }
  const eff = Object.entries(opt.works).map(([k, c]) => `${k} ${signed(c.change)}${m.variables[k].scope === 'global' && !c.full ? ' (shared)' : ''}`).join(', ');
  if (eff) out(`     If it works: ${eff}`);
  for (const [a, x] of Object.entries(opt.asymmetries)) out(`     ${x < 0 ? 'Narrows' : 'Widens'}: ${asymName(a)} by ${Math.abs(x)}`);
  if (opt.collective && opt.commitment && m.rules.diplomacy?.on) out('     An agreement: half its effect when signed, the rest when ratified next stage');
  if (o.modifiers.length) out(`     Chance moved by: ${o.modifiers.map((x) => `${WHY[x.why] ?? x.why} ${x.add > 0 ? '+' : ''}${x.add}`).join(', ')}`);
}

// What happened, in real-world terms (playtest round): the option's story for the result, then what weighed on it.
function explainResult(v: OptionView, result: string) {
  const opt = m.options[v.key], story = (opt.stories as any)[result];
  if (story) out(wrap(story, '  '));
  if (!v.chance) return;
  if (result === 'works' && !story) return;
  const why = chanceReasons(m, v.key, v.modifiers);
  if (result === 'works') { if (why.helps.length) out(wrap(`It helped that: ${why.helps.join(' ')}`, '  ')); return; }
  if (!why.hurts.length && v.chance[0] >= 40) { out(wrap(`The odds were fair (${v.chance[0]}% works), but plans like this do not always come together.`, '  ')); return; }
  out(wrap(`Why it was hard: ${[why.base, ...why.hurts].filter(Boolean).join(' ')}`, '  '));
}

function showQuote(id: string) {
  const q = quoteFor(m, id, shownQuotes);
  if (!q) return;
  shownQuotes.add(q.id);
  out(wrap(`“${q.text}”`, '    '));
  out(wrap(`— ${q.source} (${q.type}${q.verified ? '' : ', quotation not yet verified'})`, '      '));
}

function loopEffect(loops: Record<string, number>) {
  const up = Object.entries(loops).filter(([, x]) => x > 0).sort((a, b) => b[1] - a[1]);
  const down = Object.entries(loops).filter(([, x]) => x < 0).sort((a, b) => a[1] - b[1]);
  if (!up.length && !down.length) return;
  const fmt = (xs: [string, number][]) => xs.map(([id, x]) => `${loopName(id)} ${signed(x)}`).join(', ');
  out(wrap(`Effect on the loops: ${[up.length ? `strengthens ${fmt(up)}` : '', down.length ? `weakens ${fmt(down)}` : ''].filter(Boolean).join('; ')}.`));
}

function changesSince(title: string, filter: (cause: string) => boolean = () => true) {
  const fresh = g.st.ledger.slice(ledgerSeen).filter((e) => filter(e.cause));
  ledgerSeen = g.st.ledger.length;
  if (!fresh.length) return;
  const net: Record<string, number> = {};
  for (const e of fresh) net[e.v] = (net[e.v] ?? 0) + e.after - e.before;
  const shown = Object.entries(net).filter(([, x]) => Math.abs(x) >= 0.005);
  if (shown.length) out(wrap(`${title}: ${shown.map(([k, x]) => `${name(k)} ${full ? signed(x) : moveWord(x)}`).join(', ')}`));
}

function recapReport() {
  const s = g.st, p = place(), q = prevPlace();
  rule(`End of stage ${p.stage}`);
  if (q && p.scenario !== q.scenario) out(`  The world moved: ${scen(q.scenario)} → ${scen(p.scenario)}`);
  else out(`  The world stays in ${scen(p.scenario)}${p.between ? `, close to ${scen(p.between)}` : ''}`);
  const h = heading(m, s);
  if (h) out(`  If nothing changes, it is heading towards ${scen(h.scenario)}`);
  out(`  Warning: ${WARNINGS[p.warning]}`);
  const byCause: Record<string, Record<string, number>> = {};
  for (const e of s.ledger.slice(ledgerSeen)) {
    if (e.cause === 'decision' || e.cause === 'breach') continue;   // reported with the decision
    const ev = m.decisions[e.source]?.title;
    const key = e.cause === 'loop' ? loopName(e.source) : e.cause === 'pull' ? 'The pull of the world' : e.cause === 'programme' ? `Programme: ${e.source}`
      : e.cause === 'consequence' ? 'Knock-on effects' : (e.cause === 'surprise' || e.cause === 'tipping' || e.cause === 'election') && ev ? ev
      : e.cause === 'ratification' ? 'Agreements coming into force' : e.cause === 'erosion' ? 'Programmes wearing down' : e.cause;
    byCause[key] ??= {};
    byCause[key][e.v] = (byCause[key][e.v] ?? 0) + e.after - e.before;
  }
  ledgerSeen = s.ledger.length;
  if (!full) { recapInWords(byCause); return; }
  out('  What moved the world:');
  for (const [k, vs] of Object.entries(byCause)) {
    const shown = Object.entries(vs).filter(([, x]) => Math.abs(x) >= 0.01);
    if (shown.length) out(wrap(`${k}: ${shown.map(([v, x]) => `${v} ${signed(x)}`).join(', ')}`, '    '));
  }
  for (const id of Object.keys(m.groups)) {
    if (s.helpAt[id] === p.stage) out(`  + ${m.groups[id].name}: ${m.groups[id].help.name}`);
    if (s.troubleAt[id] === p.stage) out(`  − ${m.groups[id].name}: ${m.groups[id].trouble.name}`);
  }
  for (const [k, parts] of Object.entries(DRIVER_PARTS)) {
    const a = attribution(m, s, p.stage, parts);
    if (a.total < 0.05) continue;
    out(`  Who moved ${name(k).toLowerCase()}: the world's own dynamics ${signed(a.net.world)}, events ${signed(a.net.events)}, the UK ${signed(a.net.uk)} (the UK's part ${Math.round(100 * a.ukShare)}%)`);
  }
  if (s.ratified.length || s.failedRatification.length) out(`  Ratified so far: ${s.ratified.map((c) => m.commitments[c].name).join(', ') || 'none'}; failed: ${s.failedRatification.map((c) => m.commitments[c].name).join(', ') || 'none'}`);
  const el = s.elections.find((e) => e.stage === p.stage);
  if (el) out(`  General election: public mood ${f2(el.mood)} — ${el.result === 'reelected' ? 'the government is re-elected' : el.result === 'newGovernment' ? 'a new government takes office' : 'the government is defeated'}`);
  if (el?.result === 'lost') out('\n  ✗ You lost the general election, and with it the post. The world plays on without you.');
  else if (s.removed && s.removedAt === p.stage) out('\n  ✗ You have lost the post. The world plays on without you.');
  if (g.current().t !== 'end') out(`  Groups for the next stage (after drift): ${Object.keys(m.groups).map((id) => `${gname(id)} ${f2(s.rel[id])}`).join('  ')}`);
}

// The recap in words (playtest round 2): the three biggest pushes, who did the moving, and what happened to the UK.
function recapInWords(byCause: Record<string, Record<string, number>>) {
  const s = g.st, p = place();
  const pushes = Object.entries(byCause).map(([k, vs]) => [k, Object.entries(vs).filter(([, x]) => Math.abs(x) >= 0.05).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))] as const)
    .filter(([, vs]) => vs.length).sort((a, b) => b[1].reduce((t, [, x]) => t + Math.abs(x), 0) - a[1].reduce((t, [, x]) => t + Math.abs(x), 0)).slice(0, 3);
  if (pushes.length) {
    out('  What moved the world this stage:');
    for (const [k, vs] of pushes) out(wrap(`• ${k.replace(/ \(L\d+\)$/, '')}: ${vs.slice(0, 3).map(([v, x]) => `${lower(name(v))} ${moveWord(x)}`).join(', ')}`, '    '));
  }
  let uk = 0, all = 0;
  for (const parts of Object.values(DRIVER_PARTS)) { const a = attribution(m, s, p.stage, parts); uk += a.ukShare * a.total; all += a.total; }
  if (all >= 0.05) { const sh = uk / all; out(wrap(`The UK's own part in that: ${sh < 0.15 ? 'small. The world moved mostly on its own momentum and events.' : sh < 0.35 ? 'real, but most of the movement came from elsewhere.' : 'large. This stage, the UK helped move the world.'}`, '  ')); }
  for (const id of Object.keys(m.groups)) {
    if (s.helpAt[id] === p.stage) out(`  + ${m.groups[id].name}: ${m.groups[id].help.name}`);
    if (s.troubleAt[id] === p.stage) out(`  − ${m.groups[id].name}: ${m.groups[id].trouble.name}`);
  }
  if (s.ratified.length || s.failedRatification.length) out(wrap(`Agreements ratified: ${s.ratified.map((c) => m.commitments[c].name).join(', ') || 'none'}${s.failedRatification.length ? `; failed: ${s.failedRatification.map((c) => m.commitments[c].name).join(', ')}` : ''}`, '  '));
  const el = s.elections.find((e) => e.stage === p.stage);
  if (el) out(`  General election: ${el.result === 'reelected' ? 'the government is re-elected' : el.result === 'newGovernment' ? 'a new government takes office' : 'the government is defeated'}`);
  if (el?.result === 'lost') out('\n  ✗ You lost the general election, and with it the post. The world plays on without you.');
  else if (s.removed && s.removedAt === p.stage) out('\n  ✗ You have lost the post. The world plays on without you.');
  if (g.current().t !== 'end') out(`  Next stage: Budget ${s.budget}, Capacity ${s.capacity}`);
}

function endReport() {
  const e = ending(m, g.st, rolls);
  rule('The ending');
  const named = m.endings.named.find((x: any) => x.id === e.named)?.title ?? m.scenarios[e.scenario].name;
  const pos = m.endings.positions.find((x: any) => x.id === e.position).title;
  out(`  ${named}`);
  out(`  The UK's position: ${pos}`);
  out(`  Where the world ended: ${scen(e.scenario)}${e.between ? `, between it and ${scen(e.between)}` : ''}`);
  out(`  The route: ${e.route.join(' → ')}`);
  out('\n  The mandate');
  for (const [id, r] of Object.entries(e.mandate)) out(`    ${pad(m.endings.mandate.aims[id].name, 42)} ${pad(r.verdict, 9)} ${f2(r.score)}`);
  out('\n  The UK against the world (the final scenario\'s levels)');
  for (const [k, r] of Object.entries(e.ukVsWorld)) out(`    ${pad(name(k), 20)} UK ${f2(r.uk)}   world ${f2(r.world)}`);
  out('\n  Your largest contributions');
  for (const c of e.contributions) out(`    ${c.option} ${m.options[c.option].label} (${f2(c.total)})`);
  if (e.luck.length) out(`  Luck: ${e.luck.map((l) => `${l.option} ${l.kind} (${l.chance}%, ${l.result})`).join('; ')}`);
  out(`\n  Standing ${f2(e.standing)} (${wordFor(m.rules.standing.words, e.standing)})${e.removed ? `   Removed after stage ${e.removedAt}` : ''}`);

  // The debrief (learning round): the decisive moment, other futures, what-ifs, other worlds.
  rule('Debrief');
  const dm = decisiveMoment(m, g.st);
  if (!dm) out(wrap(`The world never left ${scen(e.route[0])}. The loops that held it there were strongest at the end: ${Object.entries(g.st.loopStrengths).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id]) => loopName(id)).join(', ')}.`));
  else {
    const ev = dm.event ? (dm.event.tipping ? `${dm.event.title}, and the world was ${dm.event.ready ? 'ready' : 'not ready'}` : dm.event.title) : 'no surprise';
    out(wrap(`The decisive moment: ${dm.years}, when the world moved from ${scen(dm.from)} to ${scen(dm.to)}. That stage brought ${ev}. Your choices then: ${dm.chosen.map((c) => `${m.options[c.option].label} (${c.result})`).join('; ')}.`));
  }
  if (!debrief) { out(`\n  Seed ${seed} · ${g.st.environment} · world ${g.st.world} · choices ${g.choices.join(' ')}`); return; }
  const top = e.contributions[0]?.decision;
  if (top) {
    out(`\n  What if, at ${top} ${m.decisions[top].title}, you had chosen differently? (Everything else as you chose; the dice may fall differently.)`);
    for (const w of whatIf(m, seed, opts, g.choices, top)) out(`    ${w.chosen ? '•' : ' '} ${w.letter} ${pad(w.label, 44)} → ${scen(w.scenario)}`);
  }
  out(`\n  The futures within reach of ${m.starts.worlds[g.st.world!].name} (how often a player aiming at each gets there):`);
  for (const f of otherFutures(m, opts)) out(`    ${pad(scen(f.scenario), 46)} ${Math.round(100 * f.share)}%`);
  out('\n  Your choices, as far as they fit, in the other start worlds:');
  for (const w of otherWorlds(m, seed, opts, g.choices)) out(`    ${pad(w.name, 22)} → ${scen(w.scenario)}`);
  out(wrap('Questions to think about: which of these worlds do you think we are in today? Which of your decisions would you make again, and why?', '\n  '));
  out(`\n  Seed ${seed} · ${g.st.environment} · world ${g.st.world} · rules ${rules} · choices ${g.choices.join(' ')}`);
}

// ── The game loop ───────────────────────────────────────────────────────────────────────────────────────────────
const rolls: { option: string; chance: number; result: string }[] = [];
async function ask(prompt: string, valid: (s: string) => boolean, step: Exclude<Step, { t: 'end' }>): Promise<string> {
  if (g.st.removed) return g.autoChoice();
  if (autoPlayer) { const c = autoPlayer(step, g); out(`${prompt}${c}`); return c; }
  for (;;) {
    process.stdout.write(prompt);
    const r = await lines!.next();
    if (r.done) { out('\n(input ended)'); process.exit(0); }
    const a = String(r.value).trim();
    if (!process.stdin.isTTY) out(a);
    if (a === 'q') { out(`Stopped. Seed ${seed}, world ${g.st.world}, choices so far: ${g.choices.join(' ')}`); process.exit(0); }
    if (a === '?') { groups(true); continue; }
    if (valid(a)) return a;
    out('  Not a choice here. Type a letter shown, "?" for the groups, readiness and the values under the surface, or "q" to stop.');
  }
}

out(`AI Futures · text play · seed ${seed}${env ? ` · ${env}` : ''} · rules: ${rules === 'trial' ? 'trial tuning, with candidate surprises and tipping points' : 'as in the files'}`);
out(wrap('A developer view of the real model with placeholder words and uncalibrated numbers. Type a letter to choose, "?" to see more, "q" to stop. Add --full for every number.', ''));
opening();
let lastStage = 0;
for (let guard = 0; guard < 200; guard++) {
  const s = g.current();
  if (s.t === 'end') break;
  if (s.t === 'decision') {
    if (s.stage !== lastStage) { briefing(); if (full || s.stage > 1) { groups(); learn('groups', '    '); } lastStage = s.stage; ledgerSeen = g.st.ledger.length; }
    const d = m.decisions[s.id];
    rule(`${s.level === 'home' ? 'At home' : 'At the table'} · ${d.id} ${d.title}`);
    out(wrap(d.question));
    if (!learned.has('resources')) { learn('resources'); out(''); }
    if (d.stakes) out(wrap(`Why it matters: ${d.stakes}`, '  '));
    if (d.today) out(wrap(`Today: ${d.today} (to be checked)`, '  '));
    showQuote(s.id);
    if (s.level === 'table') { if (!learned.has('readiness')) learn('readiness'); readinessLine(); }
    out('');
    for (const o of s.options) showOption(o);
    const pick = (await ask('\n  Your choice: ', (a) => s.options.some((o) => o.letter === a.toUpperCase() && o.available), s)).toUpperCase();
    const v = s.options.find((o) => o.letter === pick)!;
    const placesBefore = g.st.places.length, progBefore = g.st.programmes.length;
    const r = g.choose(pick);
    if (v.chance) rolls.push({ option: v.key, chance: v.chance[0], result: r.result! });
    out(`\n  ${v.key} ${v.label}: ${r.result === 'works' ? 'it works' : r.result === 'half' ? 'it half works' : 'it fails'}${r.roll !== null ? ` (rolled ${Math.round(r.roll * 100)})` : ''}`);
    explainResult(v, r.result!);
    const own = g.st.ledger.slice(ledgerSeen).filter((e) => e.cause === 'decision' || e.cause === 'breach');
    if (own.length) { const net: Record<string, number> = {}; for (const e of own) net[e.v] = (net[e.v] ?? 0) + e.after - e.before; out(wrap(`Changes: ${Object.entries(net).filter(([, x]) => Math.abs(x) >= 0.005).map(([k, x]) => `${name(k)} ${full ? signed(x) : moveWord(x)}`).join(', ')}`)); }
    if (full) loopEffect(r.loops);
    const opt = m.options[v.key];
    if (r.result !== 'fails') for (const [a, x] of Object.entries(opt.asymmetries)) out(`  ${x < 0 ? 'Narrowed' : 'Widened'}: ${asymName(a)}, now ${f2(g.st.asym[a])}`);
    if (g.st.programmes.length > progBefore && g.st.programmes[g.st.programmes.length - 1].status === 'developing') out(full ? `  ${asymName('A1')}: the new programme takes a stage to start working.` : `  ${m.asymmetries.A1.name}: the new programme takes a stage to start working.`);
    if (opt.collective && opt.commitment && g.st.pending.some((p) => p.option === v.key)) out('  Signed. The rest of its effect comes when it is ratified next stage, if it holds.');
    if (g.st.places.length > placesBefore) recapReport();
    else { if (full) out(`  Groups now: ${Object.keys(m.groups).map((id) => `${gname(id)} ${f2(g.st.rel[id])}`).join('  ')}`); ledgerSeen = g.st.ledger.length; }
  } else if (s.t === 'surprise') {
    const d = m.decisions[s.id];
    rule(`${d.tipping ? 'Tipping point' : d.election ? 'General election' : 'Surprise'} · ${d.id} ${d.title}`);
    if (d.tipping) {
      const occ = g.st.occurred.find((o) => o.id === s.id);
      out(wrap(`The world was ${occ?.ready ? 'ready' : 'not ready'}: ${occ?.ready ? d.readyText : d.unreadyText}`));
      readinessLine();
    }
    if (d.text) out(wrap(d.text));
    if (full && d.why) out(wrap(`Design note: ${d.why}`));
    changesSince('It brings');
    showQuote(s.id);
    for (const o of s.options) showOption(o);
    const pick = (await ask('\n  Your response: ', (a) => s.options.some((o) => o.letter === a.toUpperCase() && o.available), s)).toUpperCase();
    const v = s.options.find((o) => o.letter === pick)!;
    const r = g.choose(pick);
    if (v.chance) rolls.push({ option: v.key, chance: v.chance[0], result: r.result! });
    out(`\n  ${v.label}: ${r.result === 'works' ? (v.chance ? 'it works' : 'done') : r.result === 'half' ? 'it half works' : 'it fails'}`);
    explainResult(v, r.result!);
    if (full) loopEffect(r.loops);
    recapReport();
  } else if (s.t === 'review') {
    rule('Programme review');
    s.programmes.forEach((p, i) => out(`  ${i + 1}  ${p.name} (${p.status}), upkeep ${m.rules.programmes.upkeep} a stage`));
    if (g.st.asym.A3 >= 3.5) out(`  ${asymName('A3')} is ${f2(g.st.asym.A3)}: ending a programme costs its upkeep once more.`);
    out('  Type "keep", or the numbers of programmes to end, separated by spaces.');
    const a = await ask('  Review: ', (x) => x === 'keep' || x.split(/\s+/).every((n) => Number(n) >= 1 && Number(n) <= s.programmes.length), s);
    g.choose(a === 'keep' ? 'keep' : `end:${a.split(/\s+/).map((n) => s.programmes[Number(n) - 1].id).join(',')}`);
  }
}
endReport();
rl?.close();
