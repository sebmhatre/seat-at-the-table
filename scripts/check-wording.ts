// npm run check:wording
// A guard for Claude's sessions: compares every line of text in content/ with the prototype wording
// (reference/content6.json and reference/template.html) and prints each difference, old and new together.
// Only what review/approved-wording.yaml (in the game folder) lists is allowed. The owner's own edits are always allowed:
// after editing by hand, run npm run wording:accept to record them. Not part of npm test or the build.
import { compareWording } from './lib/wording.ts';

const { diffs } = compareWording();
// ---- report
const bad = diffs.filter((d) => d.status.startsWith('NOT'));
const show = (v: unknown) => (typeof v === 'string' ? v : JSON.stringify(v));
console.log(`Wording check: content/ compared with reference/content6.json and reference/template.html\n`);
if (!diffs.length) console.log('No differences.');
for (const d of diffs) {
  console.log(`${d.status.startsWith('NOT') ? '✗' : '•'} ${d.path}  [${d.status}]`);
  console.log(`    old: ${show(d.old)}`);
  console.log(`    new: ${show(d.new)}\n`);
}
const allowed = diffs.length - bad.length;
console.log(`${diffs.length} difference(s): ${allowed} allowed, ${bad.length} not allowed.`);
process.exit(bad.length ? 1 : 0);
