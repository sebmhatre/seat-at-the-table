// One-time: applies the approved docs/option-c-proposal.yaml (session 3) to content/ and model/.
// Adds backers and case to every option, replaces option c's wording, and sets option c's effects.
// Option c that rolls gets rollBase in the model and three outcome texts in content.
// Run once with: node scripts/apply-option-c.ts
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse, parseDocument } from 'yaml';
import { ROOT } from './lib/content.ts';

const P = parse(readFileSync(join(ROOT, 'docs', 'option-c-proposal.yaml'), 'utf8'));
const cards = JSON.parse(readFileSync(join(ROOT, 'model', 'cards.json'), 'utf8'));
const events = JSON.parse(readFileSync(join(ROOT, 'model', 'events.json'), 'utf8'));

function apply(folder: 'debates' | 'events', id: string, item: any, model: any) {
  const file = join(ROOT, 'content', folder, `${id}.yaml`);
  const doc = parseDocument(readFileSync(file, 'utf8'));
  for (const lab of ['a', 'b']) {
    doc.setIn(['options', lab, 'backers'], item[lab].backers);
    doc.setIn(['options', lab, 'case'], item[lab].case);
  }
  const c = item.c;
  const old = doc.getIn(['options', 'c']) as any;
  for (const k of ['label', 'price', 'result', 'success', 'partial', 'failure']) if (old.has(k)) old.delete(k);
  doc.setIn(['options', 'c', 'label'], c.label);
  doc.setIn(['options', 'c', 'price'], c.price);
  doc.setIn(['options', 'c', 'backers'], c.backers);
  doc.setIn(['options', 'c', 'case'], c.case);
  if (c.rolls === false) doc.setIn(['options', 'c', 'result'], c.result);
  else for (const k of ['success', 'partial', 'failure']) doc.setIn(['options', 'c', k], c[k]);
  writeFileSync(file, doc.toString({ lineWidth: 0 }));

  const opt = model[id].options.find((o: any) => o.label === 'c');
  opt.effects = Object.fromEntries(Object.entries(c.effects).map(([k, v]) => [String(k), v]));
  if (c.rolls === false) delete opt.rollBase; else opt.rollBase = c.rolls;
}

for (const [id, item] of Object.entries<any>(P.debates)) apply('debates', id, item, cards);
for (const [id, item] of Object.entries<any>(P.events)) apply('events', id, item, events);
writeFileSync(join(ROOT, 'model', 'cards.json'), JSON.stringify(cards, null, 2) + '\n');
writeFileSync(join(ROOT, 'model', 'events.json'), JSON.stringify(events, null, 2) + '\n');
console.log(`Applied option c to ${Object.keys(P.debates).length} debates and ${Object.keys(P.events).length} events.`);
