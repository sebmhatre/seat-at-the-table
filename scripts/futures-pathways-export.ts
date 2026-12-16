// node scripts/futures-pathways-export.ts [review/ai-futures-pathways-summary.json] [--out review/pathways-data]
// Turns the pathway analysis (scripts/futures-pathways-analyse.ts) into one JSON file per table, {rows, meta}, for the
// AI Futures Pathways report page. Each file carries this script's own text, so a reader can see how it was made.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './lib/game.ts';

const src = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : join(ROOT, 'review', 'ai-futures-pathways-summary.json');
const oi = process.argv.indexOf('--out');
const OUT = oi > 0 ? process.argv[oi + 1] : join(ROOT, 'review', 'pathways-data');
mkdirSync(OUT, { recursive: true });
const S = JSON.parse(readFileSync(src, 'utf8'));
const me = readFileSync(new URL(import.meta.url), 'utf8');
const END = ['S1', 'S2', 'S5', 'S6', 'S7', 'S8'];
const name = (e: string) => S.endingNames[e];
const pct = (a: number, b: number) => Math.round((1000 * a) / b) / 10;
const meta = (what: string) => [
  { label: 'What', value: what },
  { label: 'Input', value: `${S.pathways} simulated pathways from the common start to an ending (scripts/futures-pathways.ts), analysed by scripts/futures-pathways-analyse.ts` },
  { label: 'Model', value: 'AI Futures, uncalibrated, with the trial tuning (design/levers/wall-strategic-strong.json), all candidate surprises and tipping points; Start A: scientific barriers low; Start B: cooperation stronger and AI more capable' },
  { label: 'futures-pathways-export.ts', value: me, type: 'code', lang: 'typescript' },
];
const write = (file: string, what: string, rows: unknown[]) => writeFileSync(join(OUT, file), JSON.stringify({ rows, meta: meta(what) }));

// Where the pathways end, by start
const endRows: any[] = [];
for (const s of ['A', 'B']) {
  const c = S.endings.byStart[s], total = Object.values<number>(c).reduce((x, y) => x + y, 0);
  for (const e of END) endRows.push({ start: s, ending: e, ending_name: name(e), games: c[e] ?? 0, share: pct(c[e] ?? 0, total) });
}
write('endings.json', 'Final scenario of each pathway, by start (the two pause scenarios, under 0.3%, left out)', endRows);

// How often a player aiming at each ending reaches it
write('steer.json', 'Share of games in which a player aiming at an ending reached it, by start', END.map((e) => ({ ending: e, ending_name: name(e), start_a: S.endings.seekerSuccess[e].A, start_b: S.endings.seekerSuccess[e].B })));

// Routes
const routeRows: any[] = [];
for (const e of END) S.routes.topByEnding[e].forEach(([route, games, share]: [string, number, number], i: number) => routeRows.push({ key: `${e}-${i + 1}`, ending: e, ending_name: name(e), route, games, share }));
write('routes.json', 'The most common routes to each ending (scenarios in order, repeats removed)', routeRows);
write('trajectories.json', "How many pathways follow each of the framework's particularly important trajectories", S.routes.trajectories.map(([trajectory, games, share]: [string, number, number]) => ({ trajectory, games, share })));

// Shapes
const shapeRows: any[] = [];
const SHAPES = ['Never moves', 'Early break', 'Steady shift', 'Late turn', 'Turns back', 'Winding'];
for (const e of END) { const c = S.shapes.byEnding[e], t = Object.values<number>(c).reduce((x, y) => x + y, 0); for (const sh of SHAPES) shapeRows.push({ ending: e, ending_name: name(e), shape: sh, games: c[sh] ?? 0, share: pct(c[sh] ?? 0, t), definition: S.shapes.definitions[sh] }); }
write('shapes.json', 'The shape of each journey, by ending', shapeRows);

// Tipping points and turning points
const tipRows: any[] = [];
for (const e of END) for (const [id, title, present, ready] of S.turning.tippingByEnding[e]) tipRows.push({ key: `${e}-${id}`, ending: e, ending_name: name(e), tipping_point: id, title, present, ready });
write('tipping.json', 'Share of pathways to each ending in which each tipping point opened, and the share of those in which the world was ready', tipRows);
const arrRows: any[] = [];
for (const e of Object.keys(S.turning.atArrival)) S.turning.atArrival[e].forEach(([event, games, share]: [string, number, number], i: number) => arrRows.push({ key: `${e}-${i + 1}`, ending: e, ending_name: name(e), event, games, share }));
write('arrival.json', 'What happened in the stage in which the world first entered its final scenario', arrRows);

// Hinges
const hingeRows: any[] = [];
for (const s of ['A', 'B']) S.hinges[s].forEach((h: any) => hingeRows.push({ key: `${s}-${h.decision}`, start: s, decision: h.decision, title: h.title, level: h.level === 'home' ? 'At home' : 'At the table', spread: h.spread }));
write('hinges.json', 'How far the option chosen at each decision shifts where the world ends (random choices; the largest difference between two options in the share of games ending in each scenario, in points)', hingeRows);

// Luck, warnings, groups
write('pressures.json', 'Per ending: luck, warnings, removal and trouble from the leading firms', END.map((e) => ({
  ending: e, ending_name: name(e),
  aimed_few_works: S.luck[e].fewWorks, aimed_many_works: S.luck[e].manyWorks,
  critical: S.warnings[e].critical, emergency: S.warnings[e].emergency, removed: S.warnings[e].removed,
  firm_trouble_per_game: Math.round((S.warnings[e].trouble.find((t: any) => t[0] === 'Leading AI firms')?.[1] ?? 0)) / 100,
  rule_maker: pct((S.endings.positions[e].find((p: any) => p[0] === 'rule_maker')?.[1] ?? 0), Object.values<number>(Object.fromEntries(S.endings.positions[e])).reduce((x, y) => x + y, 0)),
})));

// Example pathways
const exRows: any[] = [];
for (const e of END) S.examples[e].forEach((x: any, i: number) => x.story.forEach((st: any) => exRows.push({ key: `${e}-${i + 1}-${st.stage}`, ending: e, ending_name: name(e), example: i + 1, start: x.start, environment: x.env, route: x.route, stage: st.stage, years: st.years, text: st.text })));
write('examples.json', 'Example pathways to each ending, stage by stage (the two commonest routes among games aimed at it); placeholder labels', exRows);

console.log(`Wrote ${OUT}`);
