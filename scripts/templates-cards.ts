// npm run templates:cards [<folder or CSV file> ...] [-- --out <file>]
// Writes printable cards for a workshop: one card per decision and event (its question, its options, and what each
// outcome changes, as effect words where they match the game's scales), then blank cards to fill in by hand. With
// templates given, the cards show the game as the import would leave it. The card words are in
// scripts/templates/cards.yaml. Default file: cards.html in the first folder given, or the game's review folder.
import { readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { parse } from 'yaml';
import { GAME_DIR, REVIEW_DIR, ROOT } from './lib/game.ts';
import { fmt } from './lib/sheet.ts';
import { applyChanges, categories, decisionFile, decisionIds, gameTexts, OUTS, parsed, planImport, readInputs } from './lib/templates.ts';

const args = process.argv.slice(2);
const at = args.indexOf('--out');
const paths = args.filter((a, i) => !a.startsWith('--') && (at < 0 || i !== at + 1));
const W = parse(readFileSync(join(ROOT, 'scripts', 'templates', 'cards.yaml'), 'utf8'));

let docs = parsed(gameTexts(GAME_DIR));
if (paths.length) {
  const plan = planImport(docs, docs['model/rules.yaml'], readInputs(paths));
  if (plan.problems.length) { console.log('Problems in the templates. Run npm run templates:import for the list.'); process.exit(1); }
  docs = { ...docs, ...parsed(applyChanges(gameTexts(GAME_DIR), plan.changes, plan.names)) };
}
const out = at >= 0 ? resolve(args[at + 1]) : paths[0] ? join(statSync(paths[0]).isDirectory() ? paths[0] : dirname(paths[0]), 'cards.html') : join(REVIEW_DIR, 'cards.html');

const esc = (s: unknown) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const rules = docs['model/rules.yaml'] ?? {};
const effectWords: Record<string, number> = rules.scales?.effects ?? {}, chanceWords: Record<string, number> = rules.scales?.chances ?? {};
const certain = rules.uncertainty === 'certain';
const cats = categories(docs);
// A number as its word when the scale has it exactly; otherwise the number with its sign.
const asWord = (v: unknown, words: Record<string, number>) => {
  if (typeof v !== 'number') return String(v);
  const w = Object.entries(words).find(([, n]) => Math.abs(n - v) < 1e-9);
  return w ? w[0] : v > 0 ? `+${fmt(v)}` : fmt(v);
};
const catName = (k: string) => cats.find((c) => c.name === k || c.id === k)?.name ?? k;
const effects = (e: Record<string, unknown> | undefined) => {
  const list = Object.entries(e ?? {}).map(([k, v]) => `<li>${esc(catName(k))}: <b>${esc((Array.isArray(v) ? v : [v]).map((x) => asWord(x, effectWords)).join(' and '))}</b></li>`);
  return list.length ? `<ul class="fx">${list.join('')}</ul>` : `<p class="none">${esc(W.noChange)}</p>`;
};
const line = (label: string, v: unknown) => (v ? `<p><span class="k">${esc(label)}</span> ${esc(v)}</p>` : '');

function card(id: string): string {
  const d = docs[decisionFile(id)], event = d.type === 'event';
  const head = `<header><span>${esc(event ? W.event : W.decision)} ${esc(id)}</span>${d.era ? `<span>${esc(W.round)} ${esc(d.era)}</span>` : ''}</header>`;
  const top = event ? `<h2>${esc(d.title)}</h2>${line(W.setup, d.setup)}${line(W.shock, d.shock)}` : `<h2>${esc(d.ask)}</h2>${line(W.why, d.why)}`;
  const opts = Object.entries<any>(d.options ?? {}).map(([lab, o]) => `
    <section class="opt"><h3>${esc(W.option)} ${esc(lab)}: ${esc(o.label)}</h3>
      ${line(W.backers, o.backers)}${line(W.case, o.case)}${line(W.price, o.price)}
      ${!certain && o.chance !== undefined ? line(W.chance, asWord(o.chance, chanceWords)) : ''}${o.cost ? line(W.cost, o.cost) : ''}
      <div class="outs">${OUTS.filter((x) => o.outcomes?.[x] && (!certain || x === 'success')).map((x) => {
        const t = o.outcomes[x];
        return `<div class="out"><h4>${esc(W.outcomes[x])}</h4>${t.headline ? `<p class="hl">${esc(t.headline)}</p>` : ''}${t.story ? `<p class="st">${esc(t.story)}</p>` : ''}${effects(t.effects)}</div>`;
      }).join('')}</div>
    </section>`).join('');
  return `<article class="card">${head}${top}${opts}</article>`;
}

const ruled = (label: string, n = 1) => `<div class="blank"><span class="k">${esc(label)}</span>${'<div class="rule"></div>'.repeat(n)}</div>`;
const words = Object.entries(effectWords).sort((a, b) => a[1] - b[1]).map(([w]) => w);
const blankDecision = `<article class="card">
  <header><span>${esc(W.blankDecision)}</span><span>${esc(W.round)} ____</span></header>
  ${ruled(W.id)}${ruled(W.source)}${ruled(W.question, 2)}${ruled(W.why, 2)}
  ${['a', 'b', 'c'].map((l) => `<section class="opt"><h3>${esc(W.option)} ${l}</h3>${ruled(W.label)}${ruled(W.case)}${ruled(W.price)}${certain ? '' : `<div class="blank"><span class="k">${esc(W.chance)}</span> ${Object.keys(chanceWords).map((w) => `☐ ${esc(w)}`).join('&nbsp;&nbsp; ')}</div>`}</section>`).join('')}
</article>`;
const blankOutcome = `<article class="card">
  <header><span>${esc(W.blankOutcome)}</span><span>${esc(W.decision)} ____ · ${esc(W.option)} ____</span></header>
  <p>${OUTS.filter((x) => !certain || x === 'success').map((x) => `☐ ${esc(W.outcomes[x])}`).join('&nbsp;&nbsp; ')}</p>
  ${ruled(W.headline)}${ruled(W.story, 3)}${ruled(W.legacy)}
  <p class="k">${esc(W.effects)}</p><p class="hint">${esc(W.blankHint)}</p>
  <table><thead><tr><th></th>${words.map((w) => `<th>${esc(w)}</th>`).join('')}</tr></thead>
  <tbody>${cats.map((c) => `<tr><td>${esc(c.name)}</td>${words.map(() => '<td>☐</td>').join('')}</tr>`).join('')}</tbody></table>
</article>`;

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(W.title)}</title><style>
body{font:14px/1.4 system-ui,sans-serif;color:#111;background:#fff;margin:16px}
.card{border:1.5px solid #333;border-radius:8px;padding:12px 14px;margin:0 auto 16px;max-width:760px;break-inside:avoid;page-break-inside:avoid}
header{display:flex;justify-content:space-between;font-size:12px;text-transform:uppercase;letter-spacing:.05em;color:#555}
h2{font-size:18px;margin:6px 0 8px}h3{font-size:15px;margin:0 0 4px}h4{font-size:12px;margin:0 0 2px;text-transform:uppercase;color:#555}
p{margin:2px 0}.k{font-weight:600}.opt{border-top:1px solid #bbb;margin-top:8px;padding-top:6px}
.outs{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;margin-top:6px}
.out{border:1px dashed #999;border-radius:6px;padding:6px}.hl{font-weight:600}.st{font-size:12px}.fx{margin:4px 0 0;padding-left:16px;font-size:12px}.none{font-size:12px;color:#555}
.blank{margin:6px 0}.rule{border-bottom:1px solid #999;height:22px}.hint{font-size:12px;color:#555}
table{border-collapse:collapse;font-size:12px;width:100%}td,th{border:1px solid #bbb;padding:3px;text-align:center}td:first-child{text-align:left}
@page{size:A4;margin:12mm}@media print{body{margin:0}.card{max-width:none}}
</style></head><body>
${decisionIds(docs).map(card).join('\n')}
${blankDecision}
${blankOutcome}
</body></html>
`;
writeFileSync(out, html);
console.log(`Wrote ${relative(ROOT, out)}: ${decisionIds(docs).length} decision and event cards, and 2 blank cards. Open it in a browser and print it.`);
