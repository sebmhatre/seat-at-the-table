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
