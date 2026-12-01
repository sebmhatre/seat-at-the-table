// Named categories, endings and roles (engine stage 3): a game can have any number of categories and endings,
// the rules find categories by role, and a rule whose role is missing does nothing.
import { describe, expect, it } from 'vitest';
import { buildModel, buildWorld, futuresOf, makeEngine, model, moodGauge, mulberry32, playGame, PLAYERS, ROUNDS } from '../../src/engine/index.ts';
import { loadContent } from '../../scripts/lib/content.ts';
import { validate } from '../../scripts/lib/validate.ts';

// A made-up game: three categories, two endings, one round of two decisions, no roles.
const dials = {
  '1': { id: 'air', name: 'Clean air', start: 2, weight: 1 },
  '2': { id: 'jobs', name: 'Good jobs', start: 3, weight: 1 },
  '3': { id: 'budget', name: 'Budget', start: 3, weight: 2 },
};
const futures = { green: { target: { air: 5, jobs: 3, budget: 2 }, radius: 0.2 }, grey: { target: { air: 1, jobs: 4, budget: 4 }, radius: 0.2 } };
const option = (label: string, effects: Record<string, number>) => ({
  label, chance: 0.8, partial_share: 0.4,
  outcomes: { success: { story: 'x', effects }, partial: { story: 'x', effects: {} }, failure: { story: 'x', effects: {} } },
});
const decision = (id: string) => ({ id, type: 'debate', era: 1, options: { a: option('a', { air: 1 }), b: option('b', { jobs: 0.5 }), c: option('c', { budget: 0.5, air: -0.3 }) } });
// Its rules file: one round, no events, no capital, and every rule but mood gains switched off.
const params = {
  rounds: { schedule: { 1: ['D1', 'D2'] } }, roles: {}, optionRoles: {},
  rules: {
    capital: { on: false }, moodGains: { on: true, perGauge: 0.35, min: 0.5, max: 1.4 }, conditions: { on: false },
    trustFeedback: { on: false }, failPenalty: { on: false }, lowTrustCaps: { on: false }, roundFeedback: { on: false },
    drift: { on: false }, secondLooks: { on: false }, events: { on: false },
  },
};

describe('a game of any size, with no roles', () => {
  const M = buildModel({ D1: decision('D1'), D2: decision('D2') }, dials, futures, params);
  it('builds three categories and two endings, by name', () => {
    expect(M.dials.ids).toEqual(['air', 'jobs', 'budget']);
    expect(futuresOf(M)).toEqual(['green', 'grey']);
    expect(M.cards.D1.options[0].outcomes.success).toEqual([[1, 1]]);
  });
  it('plays to an ending, with the mood rules off', () => {
    expect(moodGauge(M, [1, 1, 1])).toBe(2.5);
    const r = playGame(M, 7, PLAYERS.bold(mulberry32(7)));
    expect(r.decisions).toBe(2);
    expect(['green', 'grey']).toContain(r.ending.nearest);
  });
  it('with capital off, charges nothing and never loses the seat', () => {
    expect(M.params.capitalOn).toBe(false);
    for (let s = 1; s <= 50; s++) { const r = playGame(M, s, PLAYERS.bold(mulberry32(s))); expect(r.lost).toBe(false); expect(r.hist.every((h) => !h.auto)).toBe(true); }
  });
  it('turns each switched-off rule into its "does nothing" setting', () => {
    const P = M.params;
    expect([P.fail_trust, P.trustFeedback.dials, P.lowTrust.caps, P.feedback.up, P.drift, P.conditions, P.eventPool, P.secondLooks]).toEqual([0, [], [], [], {}, {}, [], false]);
  });
});

describe('options of any id and number, with roles', () => {
  // One decision with two options, "spend" and "save"; a made-up role with its own rules; a role with none.
  const two = { id: 'D1', type: 'debate', era: 1, options: { spend: { ...option('Spend', { air: 1 }), role: 'bold' }, save: { ...option('Save', { budget: 0.5 }), role: 'careful' } } };
  const p2 = { ...params, rounds: { schedule: { 1: ['D1'] } }, roles: { mood: ['air'], trust: 'jobs' },
    rules: { ...params.rules, failPenalty: { on: true, amount: 0.5 } },
    optionRoles: { bold: { odds: { mood: 0, institutions: 0, bonus: 0, min: 0.1, max: 0.9 }, failPenalty: true }, careful: { autopilot: true } } };
  const M = buildModel({ D1: two }, dials, futures, p2);
  const e = makeEngine(M, 3); e.startEra(1); e.current(); e.advance();
  const step = e.current();
  it('offers the options in file order, with their roles', () => {
    expect(step.t === 'card' && step.options.map((o) => [o.lab, o.role])).toEqual([['spend', 'bold'], ['save', 'careful']]);
  });
  it('applies the rules of a role: the bold failure penalty falls on the trust role, a plain role has none', () => {
    const D = [3, 3, 3];
    expect(e.applyEffects(D, [], null, 'bold', 'failure')[1]).toBeCloseTo(2.5);
    expect(e.applyEffects(D, [], null, 'careful', 'failure')[1]).toBe(3);
    expect(e.oddsFor(D, 0.95, 'bold')).toBe(0.9);
    expect(e.oddsFor(D, 0.5, 'careful')).toBe(0.5); // no odds rule: the chance as written
  });
  it('lets the test players and the autopilot pick by role', () => {
    expect(step.t === 'card' && PLAYERS.bold(mulberry32(1))(step)).toBe('spend');
    expect(step.t === 'card' && PLAYERS.modest(mulberry32(1))(step)).toBe('spend'); // no steady option: the first one
    const r = playGame(M, 5, PLAYERS.random(mulberry32(5)));
    expect(['spend', 'save']).toContain(r.hist[0].lab);
  });
});

describe('certain mode and fixed costs', () => {
  // The made-up game with no dice, capital on (start 3), and an option that costs 2.
  const sure = (label: string, effects: Record<string, number>, cost?: number) => ({ label, role: label === 'Spend' ? 'bold' : 'steady', ...(cost ? { cost } : {}), outcomes: { success: { story: 'x', effects } } });
  const d = (id: string) => ({ id, type: 'debate', era: 1, options: { spend: sure('Spend', { air: 1 }, 2), save: sure('Save', { budget: 0.5 }) } });
  const file = { ...params, uncertainty: 'certain', rounds: { schedule: { 1: ['D1', 'D2'] } },
    rules: { ...params.rules, capital: { on: true, setting: 'D', settings: { D: { start: 3, fail: 2, partial: 1, win: 1, era: 1, winFor: [] } } } } };
  const M = buildModel({ D1: d('D1'), D2: d('D2') }, dials, futures, file);
  it('offers every option at a chance of 1, with no roll, and it turns out as its success', () => {
    const e = makeEngine(M, 1); e.startEra(1); e.current(); e.advance();
    const s = e.current();
    expect(s.t === 'card' && s.options.map((o) => [o.p, o.rolls])).toEqual([[1, false], [1, false]]);
    const r = e.choose('spend');
    expect([r.out, r.u, r.after[0] - r.before[0] > 0]).toEqual(['success', null, true]);
  });
  it('charges a fixed cost, and the seat is lost when capital runs out', () => {
    const e = makeEngine(M, 1); e.startEra(1); e.current(); e.advance();
    expect(e.choose('spend').capDelta).toBe(-2); e.advance();
    const r = e.choose('spend');
    expect([r.capAfter, r.lostNow]).toEqual([0, true]);
  });
  it('needs only a success outcome and no chance, in the check', () => {
    const f = structuredClone(loadContent().files);
    delete f['decisions/N1.yaml'].options.c.outcomes.partial; delete f['decisions/N1.yaml'].options.c.chance;
    const r = validate(f, { ...model, params: { ...model.params, certain: true } }, null);
    expect(r.errors.join('\n')).not.toMatch(/N1, option c/);
    expect(r.warnings.join('\n')).toMatch(/Debate N1, option b, has a "partial" outcome, which certain mode never uses/);
  });
});

describe('effect and chance words', () => {
  const words = { ...params, scales: { effects: { 'down some': -0.5, 'up a lot': 1 }, chances: { Likely: 0.7 } } };
  const worded = { id: 'D1', type: 'debate', era: 1, options: {
    a: { ...option('a', {}), chance: 'Likely', outcomes: { success: { story: 'x', effects: { air: 'up a lot', budget: 'Down  Some' } }, partial: { story: 'x', effects: {} }, failure: { story: 'x', effects: {} } } },
    b: option('b', { jobs: 0.5 }) } };
  it('turns words into the numbers of the scales, ignoring case and spaces', () => {
    const M = buildModel({ D1: worded }, dials, futures, { ...words, rounds: { schedule: { 1: ['D1'] } } });
    expect(M.cards.D1.options[0].chance).toBe(0.7);
    expect(M.cards.D1.options[0].outcomes.success).toEqual([[1, 1], [3, -0.5]]);
  });
  it('names a word the game does not know, with the words it does', () => {
    const bad = structuredClone(worded); (bad.options.a.outcomes.success.effects as any).air = 'up loads';
    expect(() => buildModel({ D1: bad }, dials, futures, { ...words, rounds: { schedule: { 1: ['D1'] } } })).toThrow(/"up loads" is not a number or one of the effect words \(down some, up a lot\)/);
    const f = structuredClone(loadContent().files); f['decisions/N1.yaml'].options.a.chance = 'Maybe';
    expect(validate(f, model, null).errors.join('\n')).toMatch(/Debate N1, option a, chance: "Maybe" is not a number or one of the chance words \(Long shot, /);
  });
});

describe('2042 by roles', () => {
  it('has five rounds, and each option a, b and c carries the role bold, steady or alone', () => {
    expect(ROUNDS).toBe(5);
    for (const c of [...Object.values(model.cards), ...Object.values(model.events)]) expect(c.options.map((o) => o.role)).toEqual(['bold', 'steady', 'alone']);
  });
  it('reads its mood from calm and trust, and its institutions and trust from their ids', () => {
    const R = model.params.roles, ids = model.dials.ids;
    expect(R.mood.map((k) => ids[k - 1])).toEqual(['calm', 'trust']);
    expect([ids[R.institutions! - 1], ids[R.trust! - 1]]).toEqual(['institutions', 'trust']);
    expect(futuresOf(model)).toEqual(['Steered', 'Fortress', 'Hollow', 'Crisis']);
    const e = makeEngine(model, 1), D = model.dials.start.slice();
    expect(e.posture(D)).toBe(moodGauge(model, D) >= model.params.moodThreshold ? 'O' : 'S');
  });
});

describe('plain-English problems in the world files', () => {
  it('names an ending with a missing target, and a role or rule that names no category', () => {
    expect(() => buildWorld(dials, { green: { target: { air: 5, jobs: 3 }, radius: 0.2 } }, params)).toThrow(/ending "green" has no target for the category "budget"/);
    expect(() => buildWorld(dials, futures, { ...params, roles: { mood: ['air', 'happiness'] } })).toThrow(/roles\.mood: there is no category .* "happiness"/);
    expect(() => buildWorld(dials, futures, { ...params, rules: { ...params.rules, drift: { on: true, smog: 0.1 } } })).toThrow(/drift: there is no category .* "smog"/);
    expect(() => buildWorld(dials, futures, { ...params, rules: { ...params.rules, weather: { on: true } } })).toThrow(/unknown rule "weather"/);
  });
  it('catches a category id used twice, a start level out of range, and a single ending', () => {
    const f = structuredClone(loadContent().files);
    f['dials.yaml'].dials['2'].id = 'calm'; f['dials.yaml'].dials['3'].start = 7;
    const m = { ...model, dials: { ...model.dials, scenarios: { Steered: model.dials.scenarios.Steered } } };
    const e = validate(f, m, null).errors.join('\n');
    expect(e).toMatch(/the id "calm" is used twice/);
    expect(e).toMatch(/category "wars" needs a start level from 1 to 5/);
    expect(e).toMatch(/needs at least two endings/);
  });
});
