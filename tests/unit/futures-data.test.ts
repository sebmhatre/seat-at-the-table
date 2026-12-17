// AI Futures, build plan step 1: the data files pass their check, match the specification's catalogue, and the
// checks catch mistakes. The model core itself is step 2.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT } from '../../scripts/lib/game.ts';
import { loadFutureFiles, isFuturesGame } from '../../scripts/lib/futures.ts';
import { compareWithSpec } from '../../scripts/check-futures-spec.ts';
import { validateFutures } from '../../src/futures/validate.ts';
import { buildModel } from '../../src/futures/model.ts';

const DIR = join(ROOT, 'games', 'ai-futures');
const SPEC = readFileSync(join(DIR, 'design', 'specification.md'), 'utf8');
const fresh = () => loadFutureFiles(DIR);

describe('AI Futures data', () => {
  it('is a futures game, and the other games are not', () => {
    expect(isFuturesGame(DIR)).toBe(true);
    expect(isFuturesGame(join(ROOT, 'games', 'seat-2042'))).toBe(false);
  });

  it('passes its check with no problems', () => {
    expect(validateFutures(fresh()).errors).toEqual([]);
  });

  it('matches the specification catalogue', () => {
    expect(compareWithSpec(buildModel(fresh()), SPEC)).toEqual([]);
  });

  it('builds the model with words turned into numbers and tags worked out', () => {
    const m = buildModel(fresh());
    expect(Object.keys(m.decisions)).toHaveLength(39);   // 12 decisions, 10 surprises, 10 candidate surprises, 5 tipping points, 2 election results
    const d09a = m.options['D09-A'];
    expect(d09a.works.A).toEqual({ change: 0.5, full: false });
    expect(d09a.half.A.change).toBe(0.25);
    expect(d09a.angers).toEqual({ challengers: 0.5 });
    expect(d09a.tags).toContain('raisesAdoption');
    expect(m.options['D10-A'].tags).toEqual(expect.arrayContaining(['approval', 'confrontsPower', 'collective']));
    expect(m.options['D02-A'].works.GT.full).toBe(true);   // collective: reaches the world in full
    expect(m.options['D03-A'].works.GT.full).toBe(false);  // national: through the share
    expect(m.options['EV05-A'].works.GK.full).toBe(true);  // marked full in the file
    expect(m.options['D10-C'].half).toEqual({});           // "half works: no change"
    expect(m.options['D01-A'].letDownScale).toBe(2);       // supporters −some
    expect(m.decisions.EV01.tractability).toBe(0.3);
  });

  it('catches mistakes in the files', () => {
    const f = fresh();
    f.decisions.D09.options.A.works.Zz = 'up some';
    f.decisions.D09.options.B.angers = {};
    f.decisions.D10.options.C.national = false;
    f.decisions.D02.options.A.backing = { inPlace: 'D05-A' };
    f.decisions.D04.options.B.pleases = ['nobody'];
    f.decisions.D03.options.A.feasibility = 'easy';
    const v = validateFutures(f), errs = v.errors.join('\n');
    expect(errs).toContain('D09.yaml option A works: unknown variable "Zz"');
    expect(errs).toContain('D09.yaml option B: every option must anger at least one group');
    expect(v.warnings.join('\n')).toContain('D10.yaml: no national option');   // guidance, not a rule (17 December 2026)
    expect(errs).toContain('"D05-A" does not come before D02-A');
    expect(errs).toContain('pleases unknown group "nobody"');
    expect(errs).toContain('feasibility "easy" is not a level');
  });

  it('notices when a file drifts from the specification', () => {
    const f = fresh();
    f.decisions.D05.options.B.works.P = 'down a little';
    f.decisions.D07.options.A.cost = { budget: 3 };
    const diffs = compareWithSpec(buildModel(f), SPEC).join('\n');
    expect(diffs).toContain('D05-B: works effects differ');
    expect(diffs).toContain('D07-A: cost');
  });
});
