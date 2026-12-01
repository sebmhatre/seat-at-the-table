// npm run compare -- <git commit, branch or tag, or a copy of the game folder> [--balance] [--out <file>]
// What changed in the game since then ("what did Tuesday's workshop change?"), in plain words: every change the
// templates cover (as templates:import would list it), the items removed, and every other change by its place in the
// file (rules, second looks, screen words). With --balance, also how the balance moved (where games end, the seat).
// With --out, also writes the report to a Markdown file.
import { execFileSync } from 'node:child_process';
import { existsSync, statSync, writeFileSync } from 'node:fs';
import { relative } from 'node:path';
import { buildModel } from '../src/engine/decisions.ts';
import { decisionsOf } from './lib/content.ts';
import { GAME, GAME_DIR, ROOT } from './lib/game.ts';
import { balance } from './lib/balance.ts';
import { fmt, parseCsv } from './lib/sheet.ts';
import { applyChanges, context, contentOf, exportTabs, gameTexts, parsed, planImport, RECORD, TABS } from './lib/templates.ts';

const args = process.argv.slice(2);
const at = args.indexOf('--out');
const from = args.find((a, i) => !a.startsWith('--') && (at < 0 || i !== at + 1));
if (!from) { console.error('Usage: npm run compare -- <git commit, branch or tag, or a game folder> [--balance] [--out <file>]'); process.exit(1); }

// The game then: a folder, or the game's files at a git commit.
function textsAt(ref: string): Record<string, string> {
  if (existsSync(ref) && statSync(ref).isDirectory()) return gameTexts(ref);
  const dir = relative(ROOT, GAME_DIR);
  const git = (...a: string[]) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  let list: string[];
  try { list = git('ls-tree', '-r', '--name-only', ref, '--', `${dir}/`).split('\n').filter(Boolean); }
  catch { console.error(`"${ref}" is not a folder, and git does not know it as a commit, branch or tag.`); process.exit(1); }
  const out: Record<string, string> = {};
  for (const f of list) {
    const rel = f.slice(dir.length + 1);
    if (rel.endsWith('.yaml') && (rel.startsWith('content/') || rel === 'model/rules.yaml' || rel === RECORD)) out[rel] = git('show', `${ref}:${f}`);
  }
  if (!Object.keys(out).length) { console.error(`At ${ref}, there is no game in ${dir}/.`); process.exit(1); }
  return out;
}

const oldTexts = textsAt(from), newTexts = gameTexts(GAME_DIR);
const oldDocs = parsed(oldTexts), newDocs = parsed(newTexts);
const lines: string[] = [];
const out = (s = '') => lines.push(s);

// 1. Everything the templates cover: the new game's tabs, imported over the old game.
const newTabs = exportTabs(context(newDocs, newDocs['model/rules.yaml']));
const plan = planImport(oldDocs, oldDocs['model/rules.yaml'], Object.entries(newTabs).map(([k, v]) => ({ file: `${k}.csv`, text: v })));
// 2. Items the new game no longer has.
const oldTabs = exportTabs(context(oldDocs, oldDocs['model/rules.yaml']));
const keysOf = (csv: string, tab: (typeof TABS)[number]) => {
  const [head = [], ...rows] = parseCsv(csv);
  return new Map(rows.map((r) => { const row = Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])); return [tab.keys.map((k) => row[k]).join('|'), tab.label(row)]; }));
};
const removed: string[] = [];
for (const tab of TABS) {
  const now = keysOf(newTabs[tab.name], tab);
  for (const [k, label] of keysOf(oldTabs[tab.name], tab)) if (!now.has(k)) removed.push(label);
}
const removedFiles = new Set(Object.keys(oldDocs).filter((f) => !newDocs[f]));

// 3. Everything else, by its place in the file: the old game with the template changes made, against the new game.
const changed = { ...oldDocs, ...parsed(applyChanges(oldTexts, plan.changes, plan.names)) };
const show = (v: unknown): string => (v === undefined ? '(none)' : typeof v === 'number' ? fmt(v) : typeof v === 'string' ? (v.length > 60 ? `"${v.slice(0, 57)}..."` : `"${v}"`) : Array.isArray(v) && v.every((x) => typeof x !== 'object') ? `[${v.map(show).join(', ')}]` : '(a list or group)');
function diff(a: any, b: any, path: string[], acc: string[]) {
  if (JSON.stringify(a) === JSON.stringify(b)) return;
  const obj = (x: any) => x && typeof x === 'object' && !Array.isArray(x);
  if (obj(a) && obj(b)) { for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) diff(a[k], b[k], [...path, k], acc); return; }
  if (Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.some((x) => typeof x === 'object')) { a.forEach((x, i) => diff(x, b[i], [...path, String(i)], acc)); return; }
  acc.push(`${path.join('.')}: ${a === undefined ? `added ${show(b)}` : b === undefined ? `removed (was ${show(a)})` : `${show(a)} → ${show(b)}`}`);
}
const other: [string, string[]][] = [];
for (const f of [...new Set([...Object.keys(changed), ...Object.keys(newDocs)])].sort()) {
  if (removedFiles.has(f) || f === RECORD) continue;
  const acc: string[] = [];
  diff(changed[f], newDocs[f], [], acc);
  if (acc.length) other.push([f, acc]);
}

out(`# What changed in ${GAME} since ${from}`);
out();
const files = [...new Set(plan.changes.map((c) => c.file))];
if (plan.problems.length) { out('The comparison could not read every item:'); for (const p of plan.problems) out(`- ${p}`); out(); }
out(plan.changes.length ? `## Changes to items (${plan.changes.filter((c) => c.say).length})` : '## Changes to items: none');
for (const f of files) {
  out(); out(`**${f}**${oldTexts[f] === undefined ? ' (new file)' : ''}`); out();
  for (const c of plan.changes.filter((x) => x.file === f && x.say)) out(`- ${c.say.replace(/\n\s*/g, ' ')}`);
}
out(); out(removed.length ? `## Removed (${removed.length})` : '## Removed: none');
for (const r of removed) out(`- ${r}`);
out(); out(other.length ? '## Other changes (rules, second looks, screen words and more)' : '## Other changes: none');
for (const [f, acc] of other) {
  out(); out(`**${f}**${oldTexts[f] === undefined ? ' (new file)' : ''}`); out();
  for (const x of acc.slice(0, 40)) out(`- ${x}`);
  if (acc.length > 40) out(`- and ${acc.length - 40} more`);
}

// 4. With --balance: how the balance moved.
if (args.includes('--balance')) {
  out(); out('## Balance');
  try {
    const model = (docs: Record<string, any>) => { const c = contentOf(docs); return buildModel(decisionsOf(c), c['dials.yaml'].dials, c['futures.yaml'].futures, docs['model/rules.yaml']); };
    const names = Object.fromEntries(Object.entries<any>(newDocs['content/futures.yaml']?.futures ?? {}).map(([k, v]) => [k, v?.name ?? k]));
    const a = balance(model(oldDocs), 500, { endings: names }), b = balance(model(newDocs), 500, { endings: names });
    const pct = (x?: number) => (x === undefined ? '(none)' : `${Math.round(x * 100)}%`);
    out();
    for (const f of new Set([...Object.keys(a.endings), ...Object.keys(b.endings)])) out(`- ${names[f] ?? f}: random games ${pct(a.endings[f]?.random)} → ${pct(b.endings[f]?.random)}; aiming for it ${pct(a.endings[f]?.aiming)} → ${pct(b.endings[f]?.aiming)}`);
    for (const k of new Set([...Object.keys(a.seatLoss ?? {}), ...Object.keys(b.seatLoss ?? {})])) out(`- Seat lost, ${k === 'random' ? 'choosing at random' : `always ${k}`}: ${pct(a.seatLoss?.[k])} → ${pct(b.seatLoss?.[k])}`);
    for (const w of b.warnings.filter((w) => !a.warnings.includes(w))) out(`- New warning: ${w}`);
    for (const w of a.warnings.filter((w) => !b.warnings.includes(w))) out(`- Warning gone: ${w}`);
  } catch (e) { out(); out(`Could not play the old or the new game: ${(e as Error).message}`); }
}

const text = lines.join('\n') + '\n';
console.log(text);
if (at >= 0) { writeFileSync(args[at + 1], text); console.log(`Wrote ${args[at + 1]}.`); }
