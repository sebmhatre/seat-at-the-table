// The browser content loader, and each rule of npm run check:content.
import { describe, expect, it } from 'vitest';
import { content } from '../../src/content/index.ts';
import { model, mulberry32, playGame, PLAYERS } from '../../src/engine/index.ts';
import { loadContent, loadModel } from '../../scripts/lib/content.ts';
import { validate } from '../../scripts/lib/validate.ts';

describe('browser content loader', () => {
  it('loads every file and builds the model from the decision files', () => {
    expect(content.ui.title).toBe('2042 - A Seat at the Table');
    expect(content.ui.settings.showFuturesGauge).toBe(false);
    expect(Object.keys(content.decisions).sort()).toEqual([...Object.keys(model.cards), ...Object.keys(model.events)].sort());
    expect(Object.keys(model.cards)).toHaveLength(21);
    expect(Object.keys(model.events)).toHaveLength(16);
    expect(content.story.panels).toHaveLength(8); // opening, six trends, handoff
  });
  it('can name the ending of a played game (what the smoke page prints)', () => {
    const r = playGame(model, 42, PLAYERS.random(mulberry32(42)));
    expect(content.futures[r.ending.nearest].name).toBeTruthy();
    expect(r.decisions).toBe(17);
  });
});

describe('check:content rules', () => {
  const fresh = () => structuredClone(loadContent().files);
  const m = loadModel();
  const D = (f: any, id: string) => f[`decisions/${id}.yaml`];
  const errorsFor = (files: any) => validate(files, m, null).errors.filter((e) => !e.includes('reads at grade'));

  it('passes the converted content apart from reading grade', () => expect(errorsFor(fresh())).toEqual([]));
  it('catches a misspelled trend or schedule id, with a suggestion', () => {
    const f = fresh(); D(f, 'N1').trend = 'T22';
    const e = errorsFor(f).join('\n');
    expect(e).toMatch(/Decision N1 is tagged to trend "T22".*Did you mean "T2"/);
    const m2 = structuredClone(m); m2.params.schedule['2'][0] = 'N2X*';
    expect(validate(fresh(), m2, null).errors.join('\n')).toMatch(/schedules debate N2XO in era 2, but there is no debate/);
  });
  it('catches too few options, an option with no role, and a missing outcome', () => {
    const f = fresh(); delete D(f, 'N1').options.c; delete D(f, 'N1').options.b; delete D(f, 'C1').options.a.role; delete D(f, 'crash').options.a.outcomes.partial;
    const e = errorsFor(f).join('\n');
    expect(e).toMatch(/Debate N1 has 1 option\(s\). A debate needs two to four/);
    expect(e).toMatch(/Debate C1, option a, has no "role"/);
    expect(e).toMatch(/Event crash, option a, has no "partial" outcome/);
  });
  it('catches an option without backers or case, and a decision without a trend', () => {
    const f = fresh(); delete D(f, 'N1').options.b.backers; D(f, 'thaw').options.c.case = ''; delete D(f, 'leak').trend;
    const e = errorsFor(f).join('\n');
    expect(e).toMatch(/Debate N1, option b, has no "backers"/);
    expect(e).toMatch(/Event thaw, option c, has no "case"/);
    expect(e).toMatch(/Decision leak has no trend/);
  });
  it('needs success, partial and failure for every option', () => {
    const f = fresh(); delete D(f, 'N1').options.c.outcomes.partial;
    expect(errorsFor(f).join('\n')).toMatch(/Debate N1, option c, has no "partial" outcome/);
  });
  it('fails a chance at or above 0.95 or at or below 0.05 (nothing is certain), and a story over 60 words', () => {
    const f = fresh(); D(f, 'N1').options.a.chance = 1; D(f, 'N1').options.b.chance = 0.95; D(f, 'N1').options.c.chance = 0.05;
    D(f, 'C2').options.b.outcomes.success.story = Array(61).fill('word').join(' ') + '.';
    const e = errorsFor(f).join('\n');
    for (const l of ['a', 'b', 'c']) expect(e).toMatch(new RegExp(`Debate N1, option ${l}, needs a "chance" above 0.05 and below 0.95`));
    expect(e).toMatch(/61 words long/);
  });
  it('catches an unknown category, with a suggestion, and a category named by its name instead of its id', () => {
    const f = fresh(); D(f, 'N1').options.a.outcomes.success.effects = { 'Calm between big power': 1, clam: 1, Trust: 1 };
    const e = errorsFor(f).join('\n');
    expect(e).toMatch(/names a category "Calm between big power".*Did you mean "calm" \(Calm between big powers\)\?/);
    expect(e).toMatch(/names a category "clam".*Did you mean "calm"/);
    expect(e).toMatch(/names the category "Trust" by its name\. Use its id, trust, so that renaming the category is safe\./);
  });
  it('catches an extra line with a rule it does not understand', () => {
    const f = fresh(); D(f, 'N1').options.a.outcomes.success.extra = [{ when: { mood: 'angry' }, text: 'x' }, { when: { weather: 'rain' }, text: 'y' }];
    const e = errorsFor(f).join('\n');
    expect(e).toMatch(/"mood" must be tense or cooperative/);
    expect(e).toMatch(/a "when" rule it does not understand/);
  });
  it('catches an event that can never happen', () => {
    const m2 = structuredClone(m); m2.params.eventPool = m2.params.eventPool.filter((x) => x !== 'thaw');
    expect(validate(fresh(), m2, null).errors.join('\n')).toMatch(/Event thaw is not in "eventPool"/);
  });
  it('catches a trend with no debate', () => {
    const f = fresh(); for (const id of ['N4S', 'I4']) D(f, id).trend = 'T1';
    expect(errorsFor(f).join('\n')).toMatch(/Trend T7 .* feeds no debate/);
  });
  it('catches a picture slot with no file or no alt text', () => {
    const f = fresh(); f['images.yaml'].slots.extra = { file: '', alt: '' };
    const e = errorsFor(f).join('\n');
    expect(e).toMatch(/"extra" .* has no alt text/);
    expect(e).toMatch(/"extra" .* has no file/);
  });
  it('catches a futures name shown before the ending', () => {
    const f = fresh(); f['eras.yaml'].eras[0].intro += ' It looks like Fortress Blocs.';
    expect(errorsFor(f).join('\n')).toMatch(/names the future "Fortress Blocs"/);
  });
  const LONG = 'Notwithstanding numerous institutional considerations, multilateral coordination mechanisms consistently remain extraordinarily underdeveloped across participating jurisdictions.';
  const OLD = 'Comprehensive international negotiations frequently necessitate considerable diplomatic flexibility, institutional patience and sustained multilateral commitment.';
  it('fails a new line of 12 words or more above grade 7, but only warns for existing ones', () => {
    const f = fresh(); f['ui.yaml'].labels.extra = LONG; f['ui.yaml'].labels.old = OLD;
    const baseline = { package: '', measured: '', lines: { 'ui.yaml#labels.old': { text: OLD, grade: 40 } } };
    const r = validate(f, m, baseline, undefined, { edits: [], removed: [] });
    expect(r.errors.join('\n')).toMatch(/labels.extra is new and reads at grade/);
    expect(r.warnings.join('\n')).toMatch(/labels.old \(existing wording\)/);
  });
  it('never fails or warns on grade for lines under 12 words', () => {
    const f = fresh(); f['ui.yaml'].labels.extra = 'Notwithstanding institutional considerations, multilateral coordination remains underdeveloped.';
    const r = validate(f, m, null, undefined, { edits: [], removed: [] });
    expect([...r.errors, ...r.warnings].join('\n')).not.toMatch(/labels.extra/);
  });
  it('only warns for a long line the owner has approved', () => {
    const f = fresh(); f['ui.yaml'].labels.extra = LONG;
    const r = validate(f, m, null, undefined, { edits: [], removed: [], added: [{ file: 'ui.yaml', path: 'labels.extra', text: LONG }] });
    expect(r.errors.join('\n')).not.toMatch(/labels.extra/);
    expect(r.warnings.join('\n')).toMatch(/labels.extra \(approved by the owner\)/);
  });
});
