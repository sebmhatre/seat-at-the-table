// npm run templates:export [-- --out <folder>] [-- --blank]
// Writes the game as co-creation templates: one CSV file per tab (categories, groups, endings, rounds, decisions,
// events, options, outcomes, sources) and a README.md with the instructions and the game's scales. Open the CSV
// files as tabs of one workbook (Google Sheets or Excel). With --blank, the tabs have headings only.
// Default folder: games/<game>/templates. How it works: docs/make-a-game.md.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { GAME, GAME_DIR, ROOT } from './lib/game.ts';
import { context, exportTabs, gameTexts, headerOf, parsed, TABS } from './lib/templates.ts';
import { fmt, parseCsv } from './lib/sheet.ts';

const args = process.argv.slice(2);
const at = args.indexOf('--out');
const out = at >= 0 ? resolve(args[at + 1]) : join(GAME_DIR, 'templates');
const blank = args.includes('--blank');

const docs = parsed(gameTexts(GAME_DIR));
const ctx = context(docs, docs['model/rules.yaml']);
mkdirSync(out, { recursive: true });
const tabs = exportTabs(ctx, blank);
for (const [name, csv] of Object.entries(tabs)) writeFileSync(join(out, `${name}.csv`), csv);

// The read me: the instructions (scripts/templates/readme.md) with this game's columns, categories and scales.
const words = (s: Record<string, number> = {}) => Object.entries(s).map(([w, n]) => `- ${w}: ${n > 0 ? '+' : ''}${fmt(n)}`).join('\n') || '- (none: use numbers)';
const fill: Record<string, string> = {
  game: GAME,
  // Tabs with a column per category say so, rather than list every category.
  columns: TABS.map((t) => `- **${t.name}**: ${[...t.keys, ...t.columns({ ...ctx, cats: [] }), ...(t.catColumns ? ['(one column per category)'] : []), ...headerOf(t, ctx).slice(t.keys.length + t.columns({ ...ctx, cats: [] }).length + (t.catColumns ? ctx.cats.length : 0))].join(', ')}`).join('\n'),
  categories: ctx.cats.map((c) => `- ${c.id}: ${c.name}`).join('\n') || '- (none yet)',
  roles: Object.keys(docs['model/rules.yaml']?.optionRoles ?? {}).join(', ') || '(none)',
  effects: words(ctx.scales.effects), chances: words(ctx.scales.chances),
  certain: docs['model/rules.yaml']?.uncertainty === 'certain' ? 'yes' : 'no',
};
const readme = readFileSync(join(ROOT, 'scripts', 'templates', 'readme.md'), 'utf8').replace(/\{(\w+)\}/g, (m, k) => fill[k] ?? m);
writeFileSync(join(out, 'README.md'), readme);

console.log(`Wrote ${TABS.length} tabs and README.md to ${relative(ROOT, out)}/${blank ? ' (headings only)' : ''}.`);
if (!blank) console.log(TABS.map((t) => `  ${t.name}: ${parseCsv(tabs[t.name]).length - 1} row(s)`).join('\n'));
