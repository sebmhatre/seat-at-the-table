// Story continuity: flags set by outcomes, and extra lines with a "when" rule (at most one shown).
import { describe, expect, it } from 'vitest';
import { extraLine, flagsFrom, linesThatHold } from '../../src/game/story.ts';
import { model } from '../../src/engine/index.ts';
import { content } from '../../src/content/index.ts';

const D = (calm: number, trust: number) => model.dials.start.map((x, i) => (i === 0 ? calm : i === 11 ? trust : x));
const outcome = {
  extra: [
    { when: { earlier: 'N1', option: 'a', outcome: 'success' }, text: 'treaty' },
    { when: { flag: 'arms_race' }, text: 'race' },
    { when: { dial: 'Trust', below: 2 }, text: 'low trust' },
    { when: { mood: 'cooperative' }, text: 'calm world' },
  ],
};

describe('extra lines', () => {
  it('shows the first line whose rule holds, and nothing when none does', () => {
    expect(extraLine(outcome, D(2.5, 2.5), [{ id: 'N1', lab: 'a', out: 'success' }])).toBe('treaty');
    expect(extraLine(outcome, D(2.5, 1.5), [{ id: 'N1', lab: 'a', out: 'failure' }])).toBe('low trust');
    expect(extraLine(outcome, D(4, 4), [])).toBe('calm world');
    expect(extraLine(outcome, D(2, 2.2), [])).toBeNull();
    expect(extraLine({}, D(4, 4), [])).toBeNull();
  });
  it('reads flags from the outcomes so far', () => {
    const N1c = content.decisions.N1.options.c.outcomes.success;
    N1c.sets = ['arms_race'];
    try {
      expect([...flagsFrom([{ id: 'N1', lab: 'c', out: 'success' }])]).toEqual(['arms_race']);
      expect(extraLine(outcome, D(2, 2.2), [{ id: 'N1', lab: 'c', out: 'success' }])).toBe('race');
    } finally { delete N1c.sets; }
  });
});

describe('remembered lines in briefings, recaps and cards', () => {
  const D = model.dials.start.slice();
  const hist = [{ id: 'N1', lab: 'a', out: 'failure' }, { id: 'N2S', lab: 'b', out: 'success' }] as any[];
  it('shows every line whose rule holds, in order; a line with no rule always shows', () => {
    const lines = [
      { when: { earlier: 'N1', option: 'a', outcome: 'success' }, text: 'held' },
      { when: { earlier: 'N1', option: 'a', outcome: ['partial', 'failure'] }, text: 'did not hold' },
      { when: { flag: 'metals_store' }, text: 'store' },
      { text: 'always' },
    ];
    expect(linesThatHold(lines as any, D, hist)).toEqual(['did not hold', 'store', 'always']);
  });
  it('does not count choices the autopilot made after a lost seat', () => {
    expect(linesThatHold([{ when: { earlier: 'N1' }, text: 'x' }] as any, D, [{ id: 'N1', lab: 'a', out: 'success', auto: true }] as any)).toEqual([]);
  });
});
