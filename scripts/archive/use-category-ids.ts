// One-off (December 2026, safe category renames): rewrites a game's decision files to name categories by id instead
// of by name, in effects, shock_effects, condition, resilience_dial, likelihood terms and extra-line rules. Text
// edits only, so comments, layout and plus signs stay. Then checks that every file means exactly the same.
// Run: GAME=<game> node scripts/archive/use-category-ids.ts
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { CONTENT_DIR } from '../lib/game.ts';

const dials = parse(readFileSync(join(CONTENT_DIR, 'dials.yaml'), 'utf8')).dials as Record<string, { id: string; name: string }>;
const byName = new Map(Object.values(dials).map((d) => [d.name, d.id]));
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const names = [...byName.keys()].sort((a, b) => b.length - a.length).map(esc).join('|');
const id = (n: string) => byName.get(n)!;
const resolve = (v: unknown) => (typeof v === 'string' && byName.has(v) ? id(v) : v);

// The meaning of a decision with every category named by id, to compare before and after.
function meaning(d: any): any {
  const keys = (m: any) => (m ? Object.fromEntries(Object.entries(m).map(([k, v]) => [resolve(k), v])) : m);
  const c = structuredClone(d);
  if (c.shock_effects) c.shock_effects = keys(c.shock_effects);
  if (c.resilience_dial) c.resilience_dial = resolve(c.resilience_dial);
  for (const t of c.likelihood?.terms ?? []) t.dial = resolve(t.dial);
  for (const o of Object.values<any>(c.options ?? {})) {
    if (o?.condition) o.condition = resolve(o.condition);
    for (const x of Object.values<any>(o?.outcomes ?? {})) {
      if (x?.effects) x.effects = keys(x.effects);
      for (const e of x?.extra ?? []) if (e?.when?.dial) e.when.dial = resolve(e.when.dial);
    }
  }
  return c;
}

let changed = 0;
for (const f of readdirSync(join(CONTENT_DIR, 'decisions'))) {
  const p = join(CONTENT_DIR, 'decisions', f), before = readFileSync(p, 'utf8');
  const after = before
    .replace(new RegExp(`^(\\s+)(${names}):(?=\\s|$)`, 'gm'), (_m, sp, n) => `${sp}${id(n)}:`)
    .replace(new RegExp(`^(\\s*(?:condition|resilience_dial): )(${names})\\s*$`, 'gm'), (_m, a, n) => `${a}${id(n)}`)
    .replace(new RegExp(`(\\bdial: )(${names})(?=\\s*[,}\\n])`, 'g'), (_m, a, n) => `${a}${id(n)}`);
  if (JSON.stringify(meaning(parse(before))) !== JSON.stringify(parse(after))) throw new Error(`${f}: the rewrite changed its meaning`);
  if (after !== before) { writeFileSync(p, after); changed++; }
}
console.log(`Rewrote ${changed} decision file(s) to name categories by id.`);
