// npm run play:futures
// AI Futures in the terminal (build plan step 3): the real model core with the numbers shown, so the owner can
// judge whether the choices are interesting and cause and effect can be followed, before any screens exist.
// A developer tool, like the narrative explorer: its labels are tool wording, not game wording, and it is never part
// of the published game. Player-facing names, questions and labels come from the game's files.
//
//   npm run play:futures                         a new game with a random seed and environment
//   npm run play:futures -- --seed 42 --env persistent
//   npm run play:futures -- --auto random        let a computer player choose (random, first, readsOdds)
//   npm run play:futures -- --quiet              shorter briefings
// At a prompt: a letter to choose, "?" to see the groups and programmes, "q" to stop.
import { createInterface } from 'node:readline/promises';
import { join } from 'node:path';
import { ROOT } from './lib/game.ts';
import { loadFutureFiles } from './lib/futures.ts';
import { buildModel } from '../src/futures/model.ts';
import { makeGame, type Game, type OptionView, type Step } from '../src/futures/core.ts';
import { ending } from '../src/futures/ending.ts';
import { PLAYERS } from '../src/futures/play.ts';
import { mulberry32 } from '../src/engine/rng.ts';
import { derived, standing, strengthWord, support, weight, wordFor, WARNINGS } from '../src/futures/state.ts';
import { attribution, DRIVER_PARTS } from '../src/futures/explain.ts';

const arg = (name: string) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : undefined; };
const seed = Number(arg('seed') ?? Math.floor(Math.random() * 1e6));
const env = arg('env');
const auto = arg('auto');
const quiet = process.argv.includes('--quiet');

const m = buildModel(loadFutureFiles(join(ROOT, 'games', 'ai-futures')));
const g: Game = makeGame(m, seed, env ? { environment: env } : {});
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
let ledgerSeen = 0;

// ── Screens ─────────────────────────────────────────────────────────────────────────────────────────────────────
function header() {
  const s = g.st, def = m.rules.stages[s.stage - 1];
  rule(`Stage ${s.stage} of ${m.rules.stages.length} · ${def.years} · ${def.theme}`);
  const p = place();
  out(`  Where the world is: ${scen(p.scenario)}${p.between ? `, between it and ${scen(p.between)}` : ''}`);
  out(`  Warning: ${WARNINGS[s.warning]}    Tractability: ${s.environment} (T ${f2(g.tractability())})`);
  out(`  Budget ${s.budget}   Capacity ${s.capacity}   Support ${f2(support(m, s))} (${groupWord(support(m, s))})   Standing ${f2(standing(m, s))} (${wordFor(m.rules.standing.words, standing(m, s))})   Share ${f2(g.share())}`);
}

function briefing() {
  header();
  const s = g.st, d = derived(m, s.v), p = place(), q = prevPlace();
  out('\n  The drivers');
  for (const k of ['C', 'F', 'G'] as const) {
    const change = q ? (p as any)[k] - (q as any)[k] : 0;
    const contest = Object.values<any>(m.contests).find((c) => c.driver === k);
    out(`    ${pad(name(k), 34)} ${bar(d[k])} ${f2(d[k])} ${q ? signed(change) : ''}   ${contest?.name ?? ''}`);
  }
  out('\n  The UK');
  for (const k of ['S', 'W', 'R', 'E']) out(`    ${pad(name(k), 34)} ${bar(s.v[k])} ${f2(s.v[k])}`);
  out(`    ${pad(name('V'), 34)} ${bar(d.V)} ${f2(d.V)}`);
  if (!quiet) {
    out('\n  Under the surface');
    for (const k of ['Q', 'A', 'P', 'D', 'GN', 'X', 'Alt', 'Leg', 'H', 'GK']) out(`    ${pad(name(k), 34)} ${bar(s.v[k])} ${f2(s.v[k])}`);
    out(`    Asymmetries: ${Object.entries(s.asym).map(([k, x]) => `${k} ${f2(x)}`).join('  ')}`);
  }
  const loops = Object.entries(s.loopStrengths).filter(([, x]) => x >= m.rules.loops.strength.none).sort((a, b) => b[1] - a[1]).slice(0, 4);
  if (loops.length) {
    out('\n  Strongest loops last stage');
    for (const [id, x] of loops) out(`    ${pad(`${m.loops[id].name} (${id} ${m.loops[id].framework})`, 62)} ${strengthWord(m, x)} ${f2(x)}`);
  }
  if (s.programmes.length) out(`\n  Programmes: ${s.programmes.map((pr) => `${pr.name} (${pr.status}${pr.paused ? ', paused' : ''}${pr.eroded ? ', eroding' : ''})`).join('; ')}`);
  if (Object.keys(s.commitments).length) out(`  Commitments: ${Object.keys(s.commitments).map((c) => `${m.commitments[c].name}${s.pending.some((p) => p.commitment === c) ? ' (signed, awaiting ratification)' : ''}`).join(', ')}`);
  if (s.supportLowRun === 1) out(`\n  ! The minister: support is thin. One more stage like this and you are out.`);
}

function groups() {
  out('\n  Groups                          feeling        weight');
  for (const id of Object.keys(m.groups)) out(`    ${pad(m.groups[id].name, 30)} ${pad(`${groupWord(g.st.rel[id])} ${f2(g.st.rel[id])}`, 15)} ${f2(weight(m, g.st, id))}`);
}

function showOption(o: OptionView) {
  const head = `  ${o.letter}  ${o.label}`;
  if (!o.available) { out(`${head}\n     ✗ ${o.closed}`); return; }
  const ch = o.chance ? `${o.word} (${o.chance[0]}% works, ${o.chance[1]}% half, ${o.chance[2]}% fails)` : 'Certain';
  out(`${head}\n     ${ch}`);
  const cost = [o.cost.budget ? `Budget ${o.cost.budget}` : '', o.cost.capacity ? `Capacity ${o.cost.capacity}` : ''].filter(Boolean).join(', ') || 'no cost';
  out(`     Cost: ${cost}`);
  const groupsLine = [...o.pleases.map((x) => `+ ${gname(x)}`), ...Object.entries(o.angers).map(([x, n]) => `− ${gname(x)} (${sizeWord(n)})`)].join('   ');
  if (groupsLine) out(`     Groups: ${groupsLine}`);
  if (o.backed) out(`     ${o.backed === 'backed' ? '✓ Backed at home' : '! Not backed at home: failure costs standing'}`);
  if (o.matches.length) out(`     Matches the ${o.matches.map((c) => m.commitments[c].name).join(', ')} commitment`);
  if (o.breaches.length) out(`     ! Breaks the ${o.breaches.map((c) => m.commitments[c].name).join(', ')} commitment`);
  const opt = m.options[o.key];
  const eff = Object.entries(opt.works).map(([k, c]) => `${k} ${signed(c.change)}${m.variables[k].scope === 'global' && !c.full ? ' (shared)' : ''}`).join(', ');
  if (eff) out(`     If it works: ${eff}`);
  if (o.modifiers.length) out(`     Chance moved by: ${o.modifiers.map((x) => `${x.why} ${x.add > 0 ? '+' : ''}${x.add}`).join(', ')}`);
}

function changesSince(title: string, filter: (cause: string) => boolean = () => true) {
  const fresh = g.st.ledger.slice(ledgerSeen).filter((e) => filter(e.cause));
  ledgerSeen = g.st.ledger.length;
  if (!fresh.length) return;
  const net: Record<string, number> = {};
  for (const e of fresh) net[e.v] = (net[e.v] ?? 0) + e.after - e.before;
  const shown = Object.entries(net).filter(([, x]) => Math.abs(x) >= 0.005);
  if (shown.length) out(wrap(`${title}: ${shown.map(([k, x]) => `${name(k)} ${signed(x)}`).join(', ')}`));
}

function recapReport() {
  const s = g.st, p = place(), q = prevPlace();
  rule(`End of stage ${p.stage}`);
  if (q && p.scenario !== q.scenario) out(`  The world moved: ${scen(q.scenario)} → ${scen(p.scenario)}`);
  else out(`  The world stays in ${scen(p.scenario)}${p.between ? `, close to ${scen(p.between)}` : ''}`);
  out(`  Warning: ${WARNINGS[p.warning]}`);
  const byCause: Record<string, Record<string, number>> = {};
  for (const e of s.ledger.slice(ledgerSeen)) {
    if (e.cause === 'decision' || e.cause === 'breach') continue;   // reported with the decision
    const key = e.cause === 'loop' ? `${m.loops[e.source].name} (${e.source})` : e.cause === 'pull' ? 'The pull of the world' : e.cause === 'programme' ? `Programme: ${e.source}` : e.cause === 'consequence' ? 'Consequences' : e.cause;
    byCause[key] ??= {};
    byCause[key][e.v] = (byCause[key][e.v] ?? 0) + e.after - e.before;
  }
  ledgerSeen = s.ledger.length;
  out('  What moved the world:');
  for (const [k, vs] of Object.entries(byCause)) {
    const shown = Object.entries(vs).filter(([, x]) => Math.abs(x) >= 0.01);
    if (shown.length) out(wrap(`${k}: ${shown.map(([v, x]) => `${v} ${signed(x)}`).join(', ')}`, '    '));
  }
  for (const id of Object.keys(m.groups)) {
    if (s.helpAt[id] === p.stage) out(`  + ${m.groups[id].name}: ${m.groups[id].help.name}`);
    if (s.troubleAt[id] === p.stage) out(`  − ${m.groups[id].name}: ${m.groups[id].trouble.name}`);
  }
  // Who moved the world (realism round): each driver's movement this stage, by mover.
  for (const [k, parts] of Object.entries(DRIVER_PARTS)) {
    const a = attribution(m, s, p.stage, parts);
    if (a.total < 0.05) continue;
    out(`  Who moved ${name(k).toLowerCase()}: the world's own dynamics ${signed(a.net.world)}, events ${signed(a.net.events)}, the UK ${signed(a.net.uk)} (the UK's part ${Math.round(100 * a.ukShare)}%)`);
  }
  if (s.ratified.length || s.failedRatification.length) out(`  Ratified so far: ${s.ratified.map((c) => m.commitments[c].name).join(', ') || 'none'}; failed: ${s.failedRatification.map((c) => m.commitments[c].name).join(', ') || 'none'}`);
  if (s.elections.some((e) => e.stage === p.stage && e.result === 'lost')) out('\n  ✗ You lost the general election, and with it the post. The world plays on without you.');
  else if (s.removed && s.removedAt === p.stage) out('\n  ✗ You have lost the post. The world plays on without you.');
  if (g.current().t !== 'end') out(`  Groups for the next stage (after drift): ${Object.keys(m.groups).map((id) => `${gname(id)} ${f2(s.rel[id])}`).join('  ')}`);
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
  out(`  Seed ${seed} · ${g.st.environment} · choices ${g.choices.join(' ')}`);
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
    if (a === 'q') { out(`Stopped. Seed ${seed}, choices so far: ${g.choices.join(' ')}`); process.exit(0); }
    if (a === '?') { groups(); continue; }
    if (valid(a)) return a;
    out('  Not a choice here. Type a letter shown, "?" for the groups, or "q" to stop.');
  }
}

out(`AI Futures · text play · seed ${seed}${env ? ` · ${env}` : ''}`);
out(wrap('A developer view of the real model with placeholder words and uncalibrated numbers. Type a letter to choose, "?" to see the groups, "q" to stop.', ''));
let lastStage = 0;
for (let guard = 0; guard < 200; guard++) {
  const s = g.current();
  if (s.t === 'end') break;
  if (s.t === 'decision') {
    if (s.stage !== lastStage) { briefing(); groups(); lastStage = s.stage; ledgerSeen = g.st.ledger.length; }
    const d = m.decisions[s.id];
    rule(`${s.level === 'home' ? 'At home' : 'At the table'} · ${d.id} ${d.title}`);
    out(wrap(d.question));
    out('');
    for (const o of s.options) showOption(o);
    const pick = (await ask('\n  Your choice: ', (a) => s.options.some((o) => o.letter === a.toUpperCase() && o.available), s)).toUpperCase();
    const v = s.options.find((o) => o.letter === pick)!;
    const placesBefore = g.st.places.length;
    const r = g.choose(pick);
    if (v.chance) rolls.push({ option: v.key, chance: v.chance[0], result: r.result! });
    out(`\n  ${v.key} ${v.label}: ${r.result === 'works' ? 'it works' : r.result === 'half' ? 'it half works' : 'it fails'}${r.roll !== null ? ` (rolled ${Math.round(r.roll * 100)})` : ''}`);
    // Only the decision's own changes here; the world update (if it ran) is reported in the recap.
    const own = g.st.ledger.slice(ledgerSeen).filter((e) => e.cause === 'decision' || e.cause === 'breach');
    if (own.length) { const net: Record<string, number> = {}; for (const e of own) net[e.v] = (net[e.v] ?? 0) + e.after - e.before; out(wrap(`Changes: ${Object.entries(net).map(([k, x]) => `${name(k)} ${signed(x)}`).join(', ')}`)); }
    if (g.st.places.length > placesBefore) recapReport();
    else { out(`  Groups now: ${Object.keys(m.groups).map((id) => `${gname(id)} ${f2(g.st.rel[id])}`).join('  ')}`); ledgerSeen = g.st.ledger.length; }
  } else if (s.t === 'surprise') {
    const d = m.decisions[s.id];
    rule(`Surprise · ${d.id} ${d.title}`);
    changesSince('It brings');
    for (const o of s.options) showOption(o);
    const pick = (await ask('\n  Your response: ', (a) => s.options.some((o) => o.letter === a.toUpperCase() && o.available), s)).toUpperCase();
    const v = s.options.find((o) => o.letter === pick)!;
    const r = g.choose(pick);
    if (v.chance) rolls.push({ option: v.key, chance: v.chance[0], result: r.result! });
    out(`\n  ${v.label}: ${r.result === 'works' ? 'done' : r.result === 'half' ? 'half done' : 'it fails'}`);
    recapReport();
  } else if (s.t === 'review') {
    rule('Programme review');
    s.programmes.forEach((p, i) => out(`  ${i + 1}  ${p.name} (${p.status}), upkeep ${m.rules.programmes.upkeep} a stage`));
    out('  Type "keep", or the numbers of programmes to end, separated by spaces.');
    const a = await ask('  Review: ', (x) => x === 'keep' || x.split(/\s+/).every((n) => Number(n) >= 1 && Number(n) <= s.programmes.length), s);
    g.choose(a === 'keep' ? 'keep' : `end:${a.split(/\s+/).map((n) => s.programmes[Number(n) - 1].id).join(',')}`);
  }
}
endReport();
rl?.close();
