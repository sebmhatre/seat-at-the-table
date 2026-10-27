// One-time conversion of the prototype (reference/content6.json, reference/model6.json and the
// interface strings in reference/template.html) into content/*.yaml and model/*.json.
// Run with: npx tsx scripts/convert-reference.ts
// It copies wording exactly. Approved wording edits are made afterwards, by hand, in content/.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { stringify } from 'yaml';

const ROOT = join(import.meta.dirname, '..');
const ref = (f: string) => JSON.parse(readFileSync(join(ROOT, 'reference', f), 'utf8'));
const C = ref('content6.json');
const M = ref('model6.json');

const out = (rel: string, data: unknown, header: string) => {
  const path = join(ROOT, rel);
  mkdirSync(join(path, '..'), { recursive: true });
  if (rel.endsWith('.json')) writeFileSync(path, JSON.stringify(data, null, 2) + '\n');
  else writeFileSync(path, `# ${header}\n` + stringify(data, { lineWidth: 0 }));
};

// ---------------------------------------------------------------- content
const intro = Object.fromEntries(C.intro.map((s: { id: string }) => [s.id, s]));

out('content/ui.yaml', {
  title: C.title,
  subtitle: C.subtitle,
  settings: { showFuturesGauge: false },
  welcome: { heading: intro.welcome.heading, body: intro.welcome.body },
  outcomeHeads: C.outcomeHeads,
  oddsWords: C.oddsWords,
  // Interface strings, copied from reference/template.html. {name} marks a value filled in by the game.
  labels: {
    aboutTime: 'About 15 minutes. Nothing you do here leaves your device.',
    begin: 'Begin',
    back: 'Back',
    next: 'Next',
    takeSeat: 'Take your seat',
    firstEraHeading: 'January 2027',
    newEraHeading: 'A new era begins',
    debatesThisEra: '{n} debates this era.',
    openFirstDebate: 'Open the first debate',
    chooseAnswer: 'Choose an answer',
    decide: 'Decide',
    noRoll: 'No roll',
    inTheNews: 'In the news',
    thinEvidence: 'The evidence here is thin.',
    debateTag: 'Debate',
    yourChoices: 'Your choices',
    howRespond: 'How do you respond?',
    rollTag: 'The roll',
    rollHelp: 'The bar shows the odds. The marker lands where the dice fall.',
    rollSuccess: 'It works',
    rollPartial: 'Half a win',
    rollFailure: 'It fails',
    heldBack: 'You held back',
    whatChanged: 'What changed',
    continue: 'Continue',
    seatLostTag: 'Seat lost',
    seeWhereWorldEnded: 'See where the world ended up',
    eraOver: '{years} is over',
    lastDecisions: 'The last decisions are made',
    whereWorldStands: 'Where the world stands',
    eraRecapNote: 'Over three years the climate keeps warming, and demand for energy keeps growing.',
    seeWorld2042: 'See the world in 2042',
    startNextEra: 'Start the next era',
    decisionCount: 'Decision {n} of {total}',
    capital: 'Capital',
    capitalAria: 'Political capital {cap} of 8',
    stateOfWorld: 'State of the world',
    showDetail: 'Show detail',
    hideDetail: 'Hide detail',
    rose: 'rose',
    fell: 'fell',
    steady: 'steady',
    endTag: 'January 2042',
    seatLostAutopilot: 'Seat lost, then autopilot',
    onAutopilot: ', on autopilot',
    yourDecisions: 'Your decisions',
    dialByDial: 'The world in 2042, dial by dial',
    howCloseEach: 'How close each future is',
    gameNumber: 'Game number {seed}.',
    copyResult: 'Copy result',
    copied: 'Copied',
  },
}, 'Buttons, labels, hints and settings. Text only: no odds or effects here.');

out('content/story.yaml', {
  panels: Array.from({ length: 10 }, (_, i) => ({
    id: `p${String(i + 1).padStart(2, '0')}`, text: '', image: '', transition: 'line-by-line',
  })),
}, 'Illustrated story intro. Placeholder: ten empty panels, written in session 3.');

out('content/trends.yaml', {
  heading: intro.trends.heading,
  intro: intro.trends.body,
  trends: C.trends,
}, 'The eight trends, with the debates each feeds. Ids never change.');

out('content/eras.yaml', { moods: C.moods, eras: C.eras },
  'Era years and briefings. Eras 2-5 have one briefing per mood: O cooperative, S tense.');

out('content/clusters.yaml', {
  clusters: C.clusters,
  short: ['Peace', 'Planet', 'Tech & truth', 'Fairness', 'Trust'],
  states: C.clusterStates,
}, 'Five status bars, their short labels, and the words Fragile, Mixed and Solid.');

out('content/dials.yaml', { dials: C.dials }, '16 dials: name, meaning, low, mid and high wording.');

const { start, fail, partial, win, era, ...capitalText } = C.capital;
void start; void fail; void partial; void win; void era;
out('content/capital.yaml', { capital: capitalText }, 'Political capital messages. The numbers live in model/params.json.');

out('content/futures.yaml', { futures: C.futures }, 'The four futures. Shown only at the ending.');
out('content/ending.yaml', { ending: C.ending }, 'Ending templates, luck lines and share text.');

out('content/images.yaml', {
  slots: {
    'world-scene': {
      generated: true,
      file: '',
      alt: 'An illustrated world that changes with your choices',
      caption: '',
    },
  },
}, 'Every picture slot: file in assets/, alt text and caption. generated: true means drawn in code.');

for (const [id, d] of Object.entries(C.debates)) out(`content/debates/${id}.yaml`, d, `Debate ${id}`);
for (const [id, e] of Object.entries(C.events)) out(`content/events/${id}.yaml`, e, `Event ${id}`);

// ---------------------------------------------------------------- model
const futureIds = Object.keys(M.scenarios);
out('model/dials.json', {
  count: M.dials.length,
  start: M.start,
  weights: M.weights,
  scenarios: Object.fromEntries(futureIds.map((k) => [k, M.scenarios[k]])),
}, '');

const cards: Record<string, unknown> = {};
for (const [id, c] of Object.entries<any>(M.cards)) {
  cards[id] = {
    era: c.era,
    base: c.base,
    options: c.options,
    ...(M.prior[id] ? { secondLook: { after: M.prior[id], mod: M.mod[id] } } : {}),
  };
}
out('model/cards.json', cards, '');

// Event weights: in the prototype these were functions in engine.js (EVENT_WEIGHT).
// Term {dial, coef, from, dir}: dir "down" adds coef * (from - dial), "up" adds coef * (dial - from).
// Term {dial, below, add}: adds `add` when the dial is below `below`.
const down = (dial: number, coef: number, from = 3) => ({ dial, coef, from, dir: 'down' });
const up = (dial: number, coef: number, from = 3) => ({ dial, coef, from, dir: 'up' });
const WEIGHT: Record<string, { base: number; terms: unknown[] }> = {
  pandemic: { base: 1.0, terms: [down(15, 0.35), down(12, 0.2)] },
  crash: { base: 1.0, terms: [down(10, 0.3), down(15, 0.2)] },
  aiincident: { base: 0.8, terms: [up(5, 0.3), down(4, 0.3)] },
  climatedisaster: { base: 1.2, terms: [down(8, 0.3)] },
  energyspike: { base: 1.0, terms: [down(6, 0.25), down(7, 0.2)] },
  flareup: { base: 0.8, terms: [down(1, 0.5)] },
  leak: { base: 0.8, terms: [{ dial: 16, below: 2.5, add: 0.2 }] },
  tariffs: { base: 1.0, terms: [down(1, 0.3)] },
  exportban: { base: 0.9, terms: [down(1, 0.3), down(15, 0.2)] },
  ailawdelay: { base: 1.0, terms: [up(5, 0.2)] },
  mediapurchase: { base: 0.8, terms: [down(16, 0.35), up(5, 0.2)] },
  cleanbreakthrough: { base: 0.9, terms: [] },
  thaw: { base: 0.6, terms: [up(1, 0.15, 2)] },
  audittools: { base: 0.9, terms: [] },
  reformwave: { base: 0.8, terms: [] },
  rejoin: { base: 0.7, terms: [up(1, 0.1, 2)] },
};
const events: Record<string, unknown> = {};
for (const [id, e] of Object.entries<any>(M.events)) {
  if (!WEIGHT[id]) throw new Error(`No weight for event ${id}`);
  events[id] = { kind: e.kind, resilienceDial: e.resilienceDial, shock: e.shock, weight: WEIGHT[id], options: e.options };
}
out('model/events.json', events, '');

out('model/params.json', {
  ...M.params,
  capital: M.capital,
  eventsAfterFirstDecision: M.eventsAfterFirstDecision,
  totalDecisions: 17,
  // Debates per era, in order. "*" is replaced by the mood: O cooperative, S tense.
  schedule: {
    1: ['N1', 'C1', 'I1'],
    2: ['N2*', 'C2', 'I2'],
    3: ['N3*', 'C3', 'R3'],
    4: ['N4*', 'C4', 'R4', 'I3'],
    5: ['N5*', 'C5', 'R5', 'I4'],
  },
  moodThreshold: 2.5,
  partialShare: 0.4,
  endingRadius: { Steered: 0.175, Fortress: 0.175, Hollow: 0.18, Crisis: 0.18 },
  betweenGap: 0.03,
  luckMargin: 1.2,
}, '');

if (!existsSync(join(ROOT, 'assets'))) mkdirSync(join(ROOT, 'assets'));
writeFileSync(join(ROOT, 'assets', '.gitkeep'), '');
console.log('Converted reference into content/ and model/.');
