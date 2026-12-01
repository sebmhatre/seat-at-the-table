// npm run wording:accept
// For the owner: after editing content/ by hand, records the current wording as approved in
// review/approved-wording.yaml (in the game folder), so that npm run check:wording passes again. It lists what it recorded.
// Options are recorded whole, by fingerprint; other lines as edits, additions or removals.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseDocument } from 'yaml';
import { relative } from 'node:path';
import { REVIEW_DIR, ROOT } from './lib/game.ts';
import { fingerprint } from './lib/approvals.ts';
import { compareWording } from './lib/wording.ts';

const FILE = join(REVIEW_DIR, 'approved-wording.yaml');
const today = new Date().toISOString().slice(0, 10);
const note = `Accepted by the owner (npm run wording:accept, ${today}).`;
const { diffs, debates, events } = compareWording();
const todo = diffs.filter((d) => d.status.startsWith('NOT'));
if (!todo.length) { console.log('Nothing to accept: all wording is already approved.'); process.exit(0); }

const doc = parseDocument(readFileSync(FILE, 'utf8'));
const list = (key: string) => { if (!doc.get(key)) doc.set(key, doc.createNode([])); return doc.get(key) as any; };
const recorded: string[] = [];
const options = new Set<string>();

for (const d of todo) {
  if (d.option) { options.add(d.option); continue; }
  if (d.kind === 'changed') {
    const edits = list('edits');
    const i = edits.items.findIndex((e: any) => e.get('path') === d.path);
    const entry = doc.createNode({ path: d.path, file: d.file, at: d.at, old: d.old, new: d.new, note });
    if (i >= 0) edits.items[i] = entry; else edits.add(entry);
    recorded.push(`edit     ${d.path}: ${d.new}`);
  } else if (d.kind === 'missing') {
    list('removed').add(doc.createNode({ path: d.path, reason: note }));
    recorded.push(`removed  ${d.path}`);
  } else {
    const added = list('added');
    const i = added.items.findIndex((e: any) => e.get('file') === d.file && e.get('path') === d.at);
    const entry = doc.createNode({ file: d.file, path: d.at, text: d.new });
    if (i >= 0) added.items[i] = entry; else added.add(entry);
    recorded.push(`added    ${d.file} ${d.at}: ${d.new}`);
  }
}
for (const key of options) {
  const [id, lab] = key.split('.');
  const item = debates[id] ?? events[id];
  doc.setIn(['options', id, lab], fingerprint(item.options[lab]));
  recorded.push(`option   ${key}: ${item.options[lab].label}`);
}
writeFileSync(FILE, doc.toString({ lineWidth: 0 }));
console.log(`Recorded ${recorded.length} approval(s) in ${relative(ROOT, FILE)}:\n`);
for (const r of recorded) console.log(`  ${r}`);
