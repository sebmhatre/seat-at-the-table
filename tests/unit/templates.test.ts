// The co-creation templates (engine stage 8): the game as tabs, the import with its merge, clashes, checks and dry
// run, the review record, and the printable cards.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parse } from 'yaml';
import { describe, expect, it } from 'vitest';
import { buildModel } from '../../src/engine/decisions.ts';
import { ROOT, decisionsOf } from '../../scripts/lib/content.ts';
import { GAME_DIR } from '../../scripts/lib/game.ts';
import { parseCsv } from '../../scripts/lib/csv.ts';
import { applyChanges, context, contentOf, exportTabs, gameTexts, parsed, planImport, tabOf, type Input } from '../../scripts/lib/templates.ts';

const texts = gameTexts(GAME_DIR), docs = parsed(texts), rules = docs['model/rules.yaml'];
const tabs = exportTabs(context(docs, rules));
const csv = (file: string, lines: string[]): Input => ({ file, text: lines.join('\n') + '\n' });
const plan = (...inputs: Input[]) => planImport(docs, rules, inputs);
const says = (p: ReturnType<typeof plan>) => p.changes.map((c) => c.say).filter(Boolean);

// A new decision from one workshop group, written with words.
const group = [
  csv('decisions.csv', ['id,round,trend,question,why,source,status', 'X1,1,T2,Should cities share a water plan?,Sharing costs money now.,S1,draft']),
  csv('options.csv', ['decision,option,role,label,backers,case,price,chance,partial share,source',
    'X1,a,bold,One plan for all cities,river towns,Rivers cross borders.,Slow to agree.,Unlikely,0.4,S1',
    'X1,b,steady,Each city plans alone,big cities,Quick to start.,Gaps between plans.,Likely,0.4,S1']),
  csv('outcomes.csv', ['decision,option,outcome,headline,story,legacy,sets,trust,Coping with climate harm',
    ...['a', 'b'].flatMap((o) => ['success', 'partial', 'failure'].map((x) => `X1,${o},${x},Head ${o} ${x},Story.,Legacy.,${o === 'a' && x === 'success' ? 'water_plan' : ''},${x === 'failure' ? 'Down a little' : 'up a little'},${x === 'success' ? 'up some' : ''}`))]),
  csv('Workshop 3 - Sources.csv', ['source,session,date,group', 'S1,Water workshop,2026-11-30,Group A']),
];

describe('the game as templates', () => {
  it('has a tab for each kind of item, with one row per item', () => {
    expect(Object.keys(tabs)).toEqual(['game', 'categories', 'groups', 'endings', 'rounds', 'decisions', 'events', 'options', 'outcomes', 'sources']);
    const rows = (k: string) => parseCsv(tabs[k]).length - 1;
    expect([rows('categories'), rows('endings'), rows('rounds'), rows('decisions'), rows('events')]).toEqual([16, 4, 5, 21, 16]);
    expect(parseCsv(tabs.outcomes)[0].slice(0, 7)).toEqual(['decision', 'option', 'outcome', 'headline', 'story', 'legacy', 'sets']);
  });
  it('gives no changes when exported and imported again', () => {
    const p = plan(...Object.entries(tabs).map(([k, v]) => ({ file: `${k}.csv`, text: v })));
    expect([p.changes, p.problems, p.notes]).toEqual([[], [], []]);
  });
  it('finds a tab by its file name, also as Google Sheets names a downloaded tab', () => {
    expect([tabOf('outcomes.csv')?.name, tabOf('x/Workshop 3 - Outcomes.csv')?.name, tabOf('notes.csv')]).toEqual(['outcomes', 'outcomes', undefined]);
  });
});

describe('importing a new decision', () => {
  const p = plan(...group);
  const written = applyChanges(texts, p.changes, p.names);
  const after = { ...docs, ...parsed(written) };
  it('lists the changes in plain words, with words from the scales', () => {
    expect(p.problems).toEqual([]);
    expect(says(p)).toContain('Decision X1: a new decision');
    expect(says(p)).toContain('X1 option a: adds chance Unlikely');
    expect(says(p)).toContain('X1 option a, failure: adds Trust Down a little');
  });
  it('writes a new decision file the game can play, with its words as numbers', () => {
    const text = written['content/decisions/X1.yaml'];
    expect(text).toMatch(/^# Debate X1: its words and its mechanics in one file/);
    expect(text).toMatch(/sets: \[ water_plan \]/);
    const d = after['content/decisions/X1.yaml'];
    expect([d.id, d.type, d.era, d.options.a.role, d.options.a.outcomes.success.effects]).toEqual(['X1', 'debate', 1, 'bold', { trust: 'up a little', coping: 'up some' }]);
    const c = contentOf(after);
    const M = buildModel(decisionsOf(c), c['dials.yaml'].dials, c['futures.yaml'].futures, rules);
    expect(M.cards.X1.options[0].chance).toBe(0.4);
    expect(M.cards.X1.options[0].outcomes.success).toEqual([[9, 0.5], [12, 0.2]]);
  });
  it('records where each item came from and its review status', () => {
    const rec = parse(written['review/sources.yaml']);
    expect(rec.sources.S1).toEqual({ session: 'Water workshop', date: '2026-11-30', group: 'Group A' });
    expect(rec.items['decision X1']).toEqual({ status: 'draft', sources: ['S1'] });
    expect(rec.items['option X1.b']).toEqual({ sources: ['S1'] });
  });
});

describe('editing the game through templates', () => {
  it('changes only the columns given, keeping comments; an empty cell removes, a missing column keeps', () => {
    const p = plan(csv('decisions.csv', ['id,question', 'N1,Should the nuclear powers agree new limits on warheads?']),
      csv('options.csv', ['decision,option,chance', 'N1,a,Even']), csv('outcomes.csv', ['decision,option,outcome,Trust,Wars contained', 'N1,a,success,up a little,']));
    expect(says(p)).toEqual([
      'Decision N1: question changes\n      from: Should the nuclear powers agree new limits on their weapons?\n      to:   Should the nuclear powers agree new limits on warheads?',
      'N1 option a: chance 0.4 → Even', 'N1 option a, success: removes Wars contained (was +0.475)', 'N1 option a, success: Trust +0.285 → up a little']);
    const before = texts['content/decisions/N1.yaml'], after = applyChanges(texts, p.changes, p.names)['content/decisions/N1.yaml'];
    expect(after.startsWith('# Debate N1: its words and its mechanics in one file.')).toBe(true);
    expect(after).toContain('calm: +1.425');
    expect(after.split('\n').length).toBe(before.split('\n').length - 1);
  });
  it('renames a category in one place: decision files name it by id, so nothing else changes and the game still checks', () => {
    const p = plan(csv('categories.csv', ['id,name', 'trust,Public trust']));
    expect([p.problems, says(p)]).toEqual([[], ['Category trust: name Trust → Public trust']]);
    const written = applyChanges(texts, p.changes, p.names);
    expect(Object.keys(written)).toEqual(['content/dials.yaml']);
    const c = contentOf({ ...docs, ...parsed(written) });
    expect(() => buildModel(decisionsOf(c), c['dials.yaml'].dials, c['futures.yaml'].futures, rules)).not.toThrow();
  });
  it('adds a category, which outcomes can then use, and a round, which updates the decision count', () => {
    const p = plan(csv('categories.csv', ['id,name,meaning,low,mid,high,start,weight', 'water,Safe water,How many people have safe water.,Dry,Patchy,Safe,2,1']),
      csv('outcomes.csv', ['decision,option,outcome,water', 'N1,b,success,up a lot']),
      csv('rounds.csv', ['round,years,intro,decisions', '6,2042-44,The last round.,X9; N1']));
    expect(p.problems).toEqual([]);
    expect(says(p)).toEqual(expect.arrayContaining(['Category water: a new category', 'N1 option b, success: adds Safe water up a lot', 'Round 6: a new round', 'Rounds: decisions per game 17 → 19']));
    const after = parsed(applyChanges(texts, p.changes, p.names));
    expect(after['content/dials.yaml'].dials['17']).toMatchObject({ id: 'water', name: 'Safe water', start: 2 });
    expect(after['content/eras.yaml'].eras[5]).toEqual({ n: 6, years: '2042-44', intro: 'The last round.' });
    expect(after['model/rules.yaml'].rounds.schedule['6']).toEqual(['X9', 'N1']);
  });
});

describe('several groups, and problems', () => {
  it('merges the same row from two groups, and names a clash', () => {
    const same = csv('b/options.csv', ['decision,option,role,label,backers,case,price,chance,partial share,source,status', 'X1,a,bold,One plan for all cities,river towns,Rivers cross borders.,Slow to agree.,Unlikely,0.4,S2,discussed']);
    const p = plan(...group, same, csv('b/sources.csv', ['source,group', 'S2,Group B']));
    expect(p.problems).toEqual([]);
    expect(parse(applyChanges(texts, p.changes, p.names)['review/sources.yaml']).items['option X1.a']).toEqual({ status: 'discussed', sources: ['S1', 'S2'] });
    const clash = { ...same, text: same.text.replace('Unlikely', 'Even') };
    expect(plan(...group, clash).problems.join('\n')).toMatch(/X1 option a is in two places that disagree on chance: options\.csv row 2 and b\/options\.csv row 2/);
  });
  it('names each problem with its file and row, and changes nothing', () => {
    const p = plan(
      csv('options.csv', ['decision,option,label,chance', 'Z9,a,Something,Likely', 'N1,a,Something,Maybe']),
      csv('outcomes.csv', ['decision,option,outcome,Trsut,trust', 'N1,a,win,,', 'N1,a,success,,up loads']),
      csv('decisions.csv', ['id,status,source', 'N1,done,S7']),
    );
    const all = p.problems.join('\n');
    expect(all).toMatch(/options\.csv row 2 \(Z9 option a\): there is no decision "Z9"/);
    expect(all).toMatch(/options\.csv row 3 \(N1 option a\): chance: "Maybe" is not a number or one of the chance words \(Long shot, /);
    expect(all).toMatch(/outcomes\.csv row 2 \(N1 option a, win\): the outcome must be success, partial, failure/);
    expect(all).toMatch(/outcomes\.csv row 3 .*: Trust: "up loads" is not a number or one of the effect words/);
    expect(all).toMatch(/decisions\.csv row 2 \(Decision N1\): status must be draft, discussed, agreed or empty, not "done"/);
    expect(all).toMatch(/source "S7" is not in the sources tab/);
    expect(p.notes.join('\n')).toMatch(/the column "Trsut" is not used \(did you mean "Trust"\?\)/);
  });
});

describe('the scripts', () => {
  const dir = mkdtempSync(join(tmpdir(), 'templates-'));
  const run = (script: string, ...args: string[]) => spawnSync(process.execPath, [join(ROOT, 'scripts', script), ...args], { encoding: 'utf8' });
  it('export the game, import it with no changes, and print cards', () => {
    expect(run('templates-export.ts', '--out', dir).status).toBe(0);
    expect(readFileSync(join(dir, 'README.md'), 'utf8')).toMatch(/- up a lot: \+1/);
    const imp = run('templates-import.ts', dir);
    expect([imp.status, imp.stdout.trim().split('\n').pop()]).toEqual([0, 'No changes: the templates match the game.']);
    expect(run('templates-cards.ts', dir).status).toBe(0);
    const html = readFileSync(join(dir, 'cards.html'), 'utf8');
    expect(html).toContain('Should the nuclear powers agree new limits on their weapons?');
    expect(html).toContain('Calm between big powers: <b>+1.425</b>');
    expect(html).toContain('Tick one box for each category');
  });
});
