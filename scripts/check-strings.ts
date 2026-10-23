// npm run check:strings
// A simple check that no visible English text is written into src/. It looks for JSX text and for
// aria-label, title, placeholder and alt attributes with literal words. Every word a player sees
// must come from content/. Exempt: tests, console messages, comments and developer-only pages.
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { ROOT } from './lib/content.ts';

const EXEMPT = ['src/smoke.ts', 'src/types/', 'src/dev/']; // developer-only pages

const files: string[] = [];
const walk = (d: string) => {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(ts|tsx)$/.test(e.name) && !/\.test\.ts$/.test(e.name)) files.push(p);
  }
};
walk(join(ROOT, 'src'));

const problems: string[] = [];
for (const f of files) {
  const rel = relative(ROOT, f);
  if (EXEMPT.some((x) => rel.startsWith(x))) continue;
  const lines = readFileSync(f, 'utf8').split('\n');
  let inBlock = false;
  lines.forEach((raw, i) => {
    let line = raw;
    // drop comments and console messages
    if (inBlock) { const end = line.indexOf('*/'); if (end < 0) return; line = line.slice(end + 2); inBlock = false; }
    line = line.replace(/\/\*.*?\*\//g, '');
    const start = line.indexOf('/*'); if (start >= 0) { line = line.slice(0, start); inBlock = true; }
    line = line.replace(/(^|\s)\/\/.*$/, '');
    if (/\bconsole\.\w+\(/.test(line)) return;
    const at = `${rel}:${i + 1}`;
    // attributes with literal words
    for (const m of line.matchAll(/\b(aria-label|title|placeholder|alt)=(["'])([^"']*)\2/g))
      if (/[A-Za-z]{2,}/.test(m[3]) && !m[3].includes('${'))
        problems.push(`${at} has the words "${m[3]}" written into its ${m[1]} attribute. Put them in content/ and read them from there.`);
    // JSX text between tags, in .tsx files
    if (f.endsWith('.tsx'))
      for (const m of line.matchAll(/(?<![=-])>([^<>{}]*)</g)) { // not after => or ->
        const t = m[1].trim();
        if (/[A-Za-z]{2,}/.test(t) && !/[=();&|?:]/.test(t))
          problems.push(`${at} has the words "${t}" written into the page. Put them in content/ and read them from there.`);
      }
  });
}

console.log(`String check: ${files.length} files in src/\n`);
if (problems.length) {
  for (const p of problems) console.log(`  ✗ ${p}`);
  console.log(`\nString check failed: ${problems.length} problem(s).`);
  process.exit(1);
}
console.log('String check passed: no hard-coded visible text found.');
