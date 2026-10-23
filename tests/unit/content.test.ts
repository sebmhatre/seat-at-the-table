// The browser content loader, and each rule of npm run check:content.
import { describe, expect, it } from 'vitest';
import { content } from '../../src/content/index.ts';
import { model, mulberry32, playGame, PLAYERS } from '../../src/engine/index.ts';
import { loadContent, loadModel } from '../../scripts/lib/content.ts';
import { validate } from '../../scripts/lib/validate.ts';

describe('browser content loader', () => {
  it('loads every file and matches debate and event ids with the model', () => {
    expect(content.ui.title).toBe('2042 - A Seat at the Table');
    expect(content.ui.settings.showFuturesGauge).toBe(false);
    expect(Object.keys(content.debates).sort()).toEqual(Object.keys(model.cards).sort());
    expect(Object.keys(content.events).sort()).toEqual(Object.keys(model.events).sort());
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
  const errorsFor = (files: any) => validate(files, m, null).errors.filter((e) => !e.includes('reads at grade'));

  it('passes the converted content apart from reading grade', () => expect(errorsFor(fresh())).toEqual([]));
  it('catches a misspelled id, with a suggestion', () => {
    const f = fresh(); f['trends.yaml'].trends.find((t: any) => t.id === 'T2').debates = ['N1', 'R3', 'C1', 'N2X'];
    const e = errorsFor(f).join('\n');
    expect(e).toMatch(/lists a debate "N2X".*Did you mean "N2S"/);
    expect(e).toMatch(/Debate N2S is not listed under any trend/);
  });
  it('catches a missing option and missing outcome text', () => {
    const f = fresh(); delete f['debates/N1.yaml'].options.c; delete f['events/crash.yaml'].options.a.partial;
    const e = errorsFor(f).join('\n');
    expect(e).toMatch(/Debate N1 has no option "c"/);
    expect(e).toMatch(/Event crash, option a, has no "partial" outcome text/);
  });
  it('catches an option without backers or case, and an event without a trend', () => {
    const f = fresh(); delete f['debates/N1.yaml'].options.b.backers; f['events/thaw.yaml'].options.c.case = ''; delete f['events/leak.yaml'].trend;
    const e = errorsFor(f).join('\n');
    expect(e).toMatch(/Debate N1, option b, has no "backers"/);
    expect(e).toMatch(/Event thaw, option c, has no "case"/);
    expect(e).toMatch(/Event leak has no trend/);
  });
  it('needs three outcomes for a rolling option c and one result for a certain one', () => {
    const f = fresh(); f['debates/C1.yaml'].options.c.result = 'x'; delete f['debates/N1.yaml'].options.c.result;
    const e = errorsFor(f).join('\n');
    expect(e).toMatch(/Debate C1, option c, has "result" text, but it rolls/);
    expect(e).toMatch(/Debate N1, option c, has no "result" outcome text/);
  });
  it('catches an outcome line over 36 words', () => {
    const f = fresh(); f['debates/C2.yaml'].options.b.success = Array(37).fill('word').join(' ') + '.';
    expect(errorsFor(f).join('\n')).toMatch(/37 words long/);
  });
  it('catches a trend with no debate', () => {
    const f = fresh(); f['trends.yaml'].trends.find((t: any) => t.id === 'T7').debates = [];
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
