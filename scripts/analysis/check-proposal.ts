// ANALYSIS ONLY. Checks docs/option-c-proposal.yaml against the writing rules: reading grade 7 or below
// (text-readability), outcome lines at most 36 words, and every option has backers and case.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { grade } from '../lib/readability.ts';
import { ROOT } from './sim.ts';

const P = parse(readFileSync(join(ROOT, 'docs', 'option-c-proposal.yaml'), 'utf8'));
const problems: string[] = [];
let lines = 0, maxG = 0;
const words = (s: string) => s.trim().split(/\s+/).length;
for (const group of ['debates', 'events'] as const)
  for (const [id, item] of Object.entries<any>(P[group])) {
    for (const lab of ['a', 'b', 'c']) {
      const o = item[lab];
      if (!o?.backers || !o?.case) problems.push(`${id}.${lab}: missing backers or case`);
      for (const k of ['label', 'price', 'backers', 'case', 'result', 'success', 'partial', 'failure']) {
        const t = o?.[k];
        if (typeof t !== 'string') continue;
        lines++;
        const g = grade(t); maxG = Math.max(maxG, g);
        if (g > 7) problems.push(`${id}.${lab}.${k}: grade ${g}: ${t}`);
        if (['result', 'success', 'partial', 'failure'].includes(k) && words(t) > 36) problems.push(`${id}.${lab}.${k}: ${words(t)} words`);
      }
    }
    const c = item.c;
    if (c.rolls === false && !c.result) problems.push(`${id}: certain c needs result`);
    if (c.rolls !== false && !(c.success && c.partial && c.failure)) problems.push(`${id}: rolling c needs three outcomes`);
    const e = Object.values<number>(c.effects);
    if (!e.some((v) => v > 0) || !e.some((v) => v < 0)) problems.push(`${id}: c needs a gain and a cost`);
  }
console.log(`${lines} new lines checked, highest grade ${maxG}.`);
console.log(problems.length ? problems.join('\n') : 'All lines pass.');
