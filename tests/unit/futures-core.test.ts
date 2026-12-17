// AI Futures model core (build plan step 2). Each rule is checked against a worked example calculated by hand
// from the specification's formulas and the starting numbers. Numbers are uncalibrated: these tests check that the
// rules do what the specification says, not that the game is balanced (that is step 5).
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT } from '../../scripts/lib/game.ts';
import { loadFutureFiles } from '../../scripts/lib/futures.ts';
import { buildModel } from '../../src/futures/model.ts';
import { makeGame, type Game } from '../../src/futures/core.ts';
import { ending } from '../../src/futures/ending.ts';
import { attribution, fogRange, heading, moverOf, quoteFor, readinessParts } from '../../src/futures/explain.ts';
import { decisiveMoment, whatIf } from '../../src/futures/debrief.ts';
import { playGame, replay, PLAYERS } from '../../src/futures/play.ts';
import { mulberry32 } from '../../src/engine/rng.ts';
import {
  activation, consequenceTargets, derived, holds, locate, loopStrength, share, standing, strengthWord, support,
  surpriseWeights, weight,
} from '../../src/futures/state.ts';

const m = buildModel(loadFutureFiles(join(ROOT, 'games', 'ai-futures')));
const tractable = { environment: 'tractable', central: true };
// A seed whose first random number is below (or at least) a value: the first roll when the environment is given.
const seedWhere = (ok: (u: number) => boolean) => { for (let s = 1; ; s++) if (ok(mulberry32(s)())) return s; };
// Plays until the given decision is current, taking the planned letters, the first open response and "keep".
function playTo(g: Game, plan: Record<string, string>, until: string) {
  for (let guard = 0; guard < 60; guard++) {
    const s = g.current();
    if (s.t === 'end' || (s.t === 'decision' && s.id === until)) return s;
    g.choose(s.t === 'review' ? 'keep' : (plan[s.id] ?? s.options.find((o) => o.available)!.letter));
  }
  throw new Error('did not reach ' + until);
}
const standingOf = (g: Game) => g.standing();
const opt = (g: Game, letter: string) => { const s = g.current(); if (s.t !== 'decision' && s.t !== 'surprise') throw new Error(s.t); return s.options.find((o) => o.letter === letter)!; };

describe('the starting world (3.2, 3.7)', () => {
  const g = makeGame(m, 1, tractable);
  it('works out the drivers and derived values', () => {
    const d = derived(m, g.st.v);
    expect(d.C).toBeCloseTo(0.7 * 4 + 0.3 * 3.5, 9);            // 3.85
    expect(d.F).toBeCloseTo(0.7 * 5 + 0.3 * (14 / 3), 9);       // 4.9
    expect(d.G).toBeCloseTo(0.6 * 2.4 + 0.4 * 2, 9);            // 2.24
    expect(d.V).toBeCloseTo(0.6 * 3.2 + 0.4 * 2, 9);            // 2.72: mean(3, 3, 3, 2, 5), min 2
    expect(d.safeguards).toBeCloseTo(2.5, 9);                   // mean(GT 2.5, X 2, GN 3)
  });
  it('starts in the expensive race (T1), at the limited warning', () => {
    expect(locate(m, g.st.v)).toMatchObject({ scenario: 'S5', between: null });
    expect(g.st.places[0].scenario).toBe('S5');
    expect(g.st.warning).toBe(0);
  });
  it('starts with standing 2.55 and a national share of 0.2275 (2.4.2, 2.4.3)', () => {
    expect(standing(m, g.st)).toBeCloseTo(0.35 * 3 + 0.25 * 2 + 0.2 * 2 + 0.2 * 3, 9);
    expect(share(m, g.st)).toBeCloseTo(0.25 + 0.05 * (2.55 - 3), 9);
  });
  it('weighs the groups and works out Support (2.6.2)', () => {
    expect(weight(m, g.st, 'firms')).toBeCloseTo(1 + 0.25 * 0 + 0.25 * 0.5, 9);   // P 3, A6 3.5
    expect(weight(m, g.st, 'challengers')).toBeCloseTo(0.75, 9);                  // Alt 2
    expect(weight(m, g.st, 'allies')).toBeCloseTo(1 - 0.25 + 0.25, 9);            // GK 2, FS 5
    expect(weight(m, g.st, 'allies', 'table')).toBeCloseTo(1.5, 9);
    expect(support(m, g.st)).toBeCloseTo(3, 9);                                   // every relationship 3
    g.st.rel.firms = 5;
    expect(support(m, g.st)).toBeCloseTo((5 * 1.125 + 3 * (0.75 + 1 + 1 + 1 + 1)) / (1.125 + 4.75), 9);
    g.st.rel.firms = 3;
  });
});

describe('uncertain starting values (3.6a)', () => {
  it('draws each within its range, the same for the same seed, and leaves the dice alone', () => {
    const a = makeGame(m, 9), b = makeGame(m, 9), c = makeGame(m, 10);
    for (const [k, [lo, hi]] of Object.entries(m.uncertain)) {
      expect(a.st.v[k]).toBeGreaterThanOrEqual(lo);
      expect(a.st.v[k]).toBeLessThanOrEqual(hi);
      expect(a.st.starts[k]).toBe(a.st.v[k]);
    }
    expect(b.st.starts).toEqual(a.st.starts);
    expect(c.st.starts).not.toEqual(a.st.starts);
    const drawn = makeGame(m, 9, { environment: 'tractable' }), central = makeGame(m, 9, tractable);
    expect(drawn.choose('C').roll).toBe(central.choose('C').roll);
    expect(makeGame(m, 9, { starts: { CS: 4 } }).st.v.CS).toBe(4);
  });
  it('always starts in the expensive race or next to it (T1)', () => {
    for (let s = 1; s <= 300; s++) {
      const p = makeGame(m, s).st.places[0];
      expect(p.scenario === 'S5' || p.between === 'S5').toBe(true);
    }
  });
});

describe('loops (3.4)', () => {
  const g = makeGame(m, 1, tractable);
  it('scores activation as ½·min + ½·mean and tilts it', () => {
    // L1: F high scores 1 (capped), Fin high (4 − 2.5)/2 = 0.75 → 0.8125; A1 = 4 tilts growth by 1.1.
    expect(activation(m, g.st, m.loops.L1.when)).toBeCloseTo(0.8125, 9);
    expect(loopStrength(m, g.st, 'L1')).toBeCloseTo(0.89375, 9);
    expect(strengthWord(m, 0.89375)).toBe('strong');
    // L10 (renewal): GK 2 scores 0 above 2, so it is off.
    expect(loopStrength(m, g.st, 'L10')).toBe(0);
    // L9 (correction) is weakened by A5 = 4: × 0.9. It needs harm and world political will (GP above 2).
    g.st.v.H = 4.5; g.st.v.GP = 4.5;
    expect(loopStrength(m, g.st, 'L9')).toBeCloseTo(1 * 0.9, 9);
  });
  it('moves capability by 0.4 × T × strength in the world update', () => {
    // D01-C and D02-C leave L1's inputs alone; a seed with no surprise in stage 1.
    for (let s = 1; s < 200; s++) {
      const g2 = makeGame(m, s, tractable);
      g2.choose('C'); g2.choose('C');
      if (g2.st.occurred.length) continue;
      const e = g2.st.ledger.find((x) => x.cause === 'loop' && x.source === 'L1' && x.v === 'Q')!;
      expect(e.before).toBe(2.5);
      expect(e.after - e.before).toBeCloseTo(0.4 * 1.2 * 0.89375, 9);
      return;
    }
    throw new Error('no seed without a surprise');
  });
});

describe('the consequence rules (3.4)', () => {
  it('sets targets for safety, welfare and resilience, and adds harm', () => {
    const v = { ...makeGame(m, 1, tractable).st.v, Q: 3.5, A: 4, H: 2, E: 2 };
    const t = consequenceTargets(m, v);
    expect(t.S).toBeCloseTo(3 + (2.5 - 3.5), 9);                                     // safeguards 2.5
    expect(t.harm).toBeCloseTo(0.2 * 1 * 4 / 5, 9);
    expect(t.W).toBeCloseTo(3 + 1 * (3 - 2.5) / 2 - 0.3 * 1 - 0.5 * 0.5, 9);          // adjustment mean(GN 3, Leg 3)
    expect(t.R).toBeCloseTo((2 + 3 + 2) / 3, 9);                                      // Alt 2, 6 − D 3, X 2
  });
  it('lets public finances recover towards a level set by how widely AI is used (17 December 2026)', () => {
    const v = { ...makeGame(m, 1, tractable).st.v, A: 4.5, E: 1.5 };
    expect(consequenceTargets(m, v).E).toBeCloseTo(2.5 + 0.5 * (4.5 - 3), 9);           // 3.25
    expect(consequenceTargets(m, { ...v, A: 1 }).E).toBeCloseTo(1.5, 9);
  });
});

describe('feasibility (4.4, G1)', () => {
  it('gives each option its level, modifiers and chance word', () => {
    const g = makeGame(m, 1, tractable);
    const a = opt(g, 'A'), b = opt(g, 'B'), c = opt(g, 'C');
    expect([a.chance, a.word]).toEqual([[50, 35, 15], 'Likely']);
    // B is a home safeguards option: G 2.24 ≤ 2.5 takes 10 points (fear of acting alone, 2.4.5).
    expect([b.chance, b.word, b.modifiers]).toEqual([[40, 35, 25], 'Even', [{ why: 'world', add: -10 }]]);
    expect([c.chance, c.word]).toEqual([[40, 40, 20], 'Even']);
  });
  it('moves points from fails to works, then from half works, within the floors', () => {
    const g = makeGame(m, 1, tractable);
    g.st.now.feasibility = [{ tag: 'raisesAdoption', add: 20 }];
    expect(opt(g, 'A').chance).toEqual([70, 25, 5]);     // [50, 35, 15]: 10 from fails, then 10 from half
    expect(opt(g, 'C').chance).toEqual([40, 40, 20]);    // C does not raise adoption
    g.st.now.feasibility = [{ tag: 'raisesAdoption', add: -40 }];
    expect(opt(g, 'A').chance).toEqual([10, 35, 55]);    // works stops at 10
  });
});

describe('resolving a decision (2.6.3, G13, G15)', () => {
  it('pays, angers, rolls, applies effects and pleases', () => {
    const g = makeGame(m, seedWhere((u) => u < 0.5), tractable);   // D01-A works below 50
    const r = g.choose('A');
    expect(r.result).toBe('works');
    expect(g.st.budget).toBe(8);                                     // one pool of Resources: 10 − 2
    expect(g.st.v.A).toBeCloseTo(3.5, 9);
    expect(g.st.v.D).toBeCloseTo(3.25, 9);
    expect(g.st.v.E).toBeCloseTo(3.25, 9);
    expect(g.st.rel).toMatchObject({ firms: 3.25, allies: 3.25, treasury: 3.25, safety: 2.5 });
    expect(g.st.programmes).toEqual([]);                             // D01-A runs no programme
  });
  it('lets a national option reach a global variable only through the share', () => {
    const g = makeGame(m, seedWhere((u) => u < 0.4), tractable);   // D01-B works below 40
    expect(g.choose('B').result).toBe('works');
    expect(g.st.v.GT).toBeCloseTo(2.5 + 0.25 * 0.2275, 9);          // share taken before the decision's own effects
    expect(g.st.asym).toMatchObject({ A1: 3.5, A5: 3.5 });
  });
  it('lets down the supporters of a failure, twice as much for "supporters −some"', () => {
    const g = makeGame(m, seedWhere((u) => u >= 0.85), tractable); // D01-A fails at 85 and above
    expect(g.choose('A').result).toBe('fails');
    expect(g.st.v.E).toBeCloseTo(2.75, 9);
    expect(g.st.rel).toMatchObject({ firms: 2.5, allies: 2.5, treasury: 2.5, safety: 2.5 });
  });
});

describe('surprises (4.8, G2)', () => {
  it('weighs each surprise by its strong conditions, protection and environment', () => {
    const g = makeGame(m, 1, tractable);
    expect(Object.fromEntries(surpriseWeights(m, g.st))).toEqual({
      EV01: 8,   // F and Fin high: 4; tractable × 2
      EV02: 2,   // C high
      EV03: 1, EV04: 2, EV05: 4, EV06: 1, EV07: 1, EV09: 1,
    });           // EV08 needs GK ≥ 2.5; EV10 is never drawn
  });
});

describe('tipping points (4.8)', () => {
  const on = structuredClone(m); on.rules.surprises.exclude = [];
  it('works out readiness from standing, cooperation, governability and commitments', () => {
    const g = makeGame(on, 1, tractable);
    // 0.3 × standing 2.55 + 0.25 × GK 2 + 0.25 × GT 2.5 + 0.2 × (commitments: none, so 1)
    expect(g.readiness()).toBeCloseTo(0.3 * 2.55 + 0.25 * 2 + 0.25 * 2.5 + 0.2 * 1, 9);
    g.st.commitments = { coalition: 'D06-B', testing_network: 'D02-A' };
    expect(g.readiness()).toBeCloseTo(0.3 * standingOf(g) + 0.25 * 2 + 0.25 * 2.5 + 0.2 * 4, 9);
  });
  it('tips the ready way or the unready way, once, and at most twice a game', () => {
    let readySeen = false, unreadySeen = false;
    for (let s = 1; s <= 400 && !(readySeen && unreadySeen); s++) {
      const p = playGame(on, s, PLAYERS.random(mulberry32(s)), { environment: 'tractable' });
      const tips = p.game.st.occurred.filter((o) => on.decisions[o.id].tipping);
      expect(tips.length).toBeLessThanOrEqual(2);
      expect(new Set(tips.map((o) => o.id)).size).toBe(tips.length);
      for (const o of tips) {
        const e = p.game.st.ledger.filter((x) => x.cause === 'tipping' && x.source === o.id).map((x) => x.v);
        const want = Object.keys(o.ready ? on.decisions[o.id].ready : on.decisions[o.id].unready);
        expect(want).toEqual(expect.arrayContaining(e));
        if (o.ready) readySeen = true; else unreadySeen = true;
      }
    }
    expect(unreadySeen).toBe(true);
  });
  it('stays out of the draw while left out (rules.yaml)', () => {
    for (let s = 1; s <= 100; s++) expect(playGame(m, s, PLAYERS.random(mulberry32(s))).game.st.occurred.some((o) => m.decisions[o.id].tipping)).toBe(false);
  });
});

describe('home and the table (2.4)', () => {
  it('closes binding standards after voluntary safeguards at home', () => {
    const g = makeGame(m, 3, tractable);
    playTo(g, { D03: 'B' }, 'D04');
    expect(opt(g, 'A')).toMatchObject({ available: false, closed: 'The UK cannot ask others to accept binding rules it has not adopted at home.' });
  });
  it('marks collective options backed or unbacked', () => {
    const g = makeGame(m, 1, tractable);
    g.choose('C');
    const a = opt(g, 'A');
    expect(a.backed).toBe('unbacked');                                // D01-B not in place, X below 3.5
    expect(a.modifiers).toContainEqual({ why: 'unbacked', add: -10 });
    expect(opt(g, 'B').backed).toBeNull();                            // national
    expect(opt(g, 'C').backed).toBe('backed');                        // D01-C in place backs the right to switch
  });
  it('makes a commitment, and a later choice breaks it', () => {
    for (let s = 1; s < 300; s++) {
      const g = makeGame(m, s, tractable);
      playTo(g, { D01: 'A', D02: 'A' }, 'D03');                       // D01-A's pledge welcomes D03-C, so only the commitment breaks
      if (!('testing_network' in g.st.commitments)) continue;
      const before = g.st.recordShift, gk = g.st.v.GK;
      expect(opt(g, 'C').breaches).toEqual(['testing_network']);
      g.choose('C');
      expect(g.st.broken).toEqual(['testing_network']);
      expect(g.st.recordShift).toBeCloseTo(before - 0.5, 9);
      expect(g.st.v.GK).toBeCloseTo(gk - 0.25, 9);
      return;
    }
    throw new Error('no seed where the testing arrangement worked');
  });
  it('pulls adoption, power and dependency towards the scenario (2.4.5)', () => {
    const g = makeGame(m, 1, tractable);
    g.choose('C'); g.choose('C');
    while (g.current().t === 'surprise') g.choose('A');
    const pull = g.st.ledger.find((x) => x.cause === 'pull' && x.v === 'P')!;
    expect(pull.after - pull.before).toBeCloseTo(0.2 * (3.5 - pull.before), 9);   // S5's P is 3.5
  });
});

describe('lock-in (3.9)', () => {
  it('weakens, then closes, options that confront power, unless Support is high', () => {
    const g = makeGame(m, 1, tractable);
    playTo(g, {}, 'D05');
    g.st.v.P = 4.2;
    expect(opt(g, 'B').modifiers).toContainEqual({ why: 'lockIn', add: -20 });
    g.st.v.P = 4.6;
    expect(opt(g, 'B').closed).toMatch(/^Closed: power is too concentrated/);
    for (const k of Object.keys(g.st.rel)) g.st.rel[k] = 5;
    expect(opt(g, 'B').available).toBe(true);
  });
});

describe('the groups at the recap (2.6.5, 2.6.6)', () => {
  it('a hostile Treasury squeezes next stage\'s budget', () => {
    const g = makeGame(m, 1, tractable);
    g.st.rel.treasury = 1;
    g.choose('A'); g.choose('C');                                     // 10 − 2 − 4 = 4 left (Budget and Capacity costs together)
    let before = g.st.budget;
    if (g.current().t === 'surprise') {
      const s = g.current();
      const cheap = s.t === 'surprise' ? [...s.options].filter((o) => o.available).sort((x, y) => x.cost.budget - y.cost.budget)[0] : null;
      before -= cheap!.cost.budget;
      g.choose(cheap!.letter);
    }
    expect(g.st.troubleAt.treasury).toBe(1);
    expect(g.st.stage).toBe(2);
    // Stage 2: what was left, plus round(6 + (E − 3) + (GN − 3)), minus 2 for the squeeze, within 0 to 12.
    const gain = Math.round(6 + (g.st.v.E - 3) + (g.st.v.GN - 3));
    expect(g.st.budget).toBe(Math.min(12, Math.max(0, before + gain - 2)));
  });
  it('removes the player when two heavyweight groups are hostile, and the world plays on', () => {
    // Without the finance recovery rule, so finances stay at 1 and the Treasury keeps its weight to the recap.
    const noRecovery = structuredClone(m); delete noRecovery.rules.consequences.finances;
    const g = makeGame(noRecovery, 1, tractable);
    g.st.rel.firms = 1; g.st.rel.treasury = 1;
    g.st.v.P = 5; g.st.v.E = 1;                                       // both weigh 1.5 or more
    expect(weight(m, g.st, 'firms')).toBeGreaterThanOrEqual(1.5);
    g.choose('C'); g.choose('A');                                     // D02-A leaves the firms' weight alone
    while (g.current().t === 'surprise') g.choose('A');
    expect(g.st.removed).toBe(true);
    g.autoFinish();
    expect(g.current().t).toBe('end');
    expect(Object.keys(g.st.chosen)).toHaveLength(12);
  });
});

describe('realism round (16 December 2026)', () => {
  // Plays the first stage with the given letters, answering any surprise with its first open response.
  const stage1 = (g: Game, home: string, table: string) => {
    g.choose(home); g.choose(table);
    while (g.current().t === 'surprise') g.choose((g.current() as any).options.find((o: any) => o.available).letter);
  };
  it('splits a stage\'s movement between the UK, events and the world (who moved the world)', () => {
    const g = makeGame(m, 1, tractable);
    stage1(g, 'B', 'A');
    const a = attribution(m, g.st, 1, ['GP', 'GI', 'GK', 'GT', 'GL']);
    const sum = g.st.ledger.filter((e) => e.stage === 1 && ['GP', 'GI', 'GK', 'GT', 'GL'].includes(e.v)).reduce((s, e) => s + e.after - e.before, 0);
    expect(a.net.uk + a.net.events + a.net.world).toBeCloseTo(sum, 9);
    expect(a.ukShare).toBeGreaterThanOrEqual(0);
    expect(a.ukShare).toBeLessThanOrEqual(1);
    expect(moverOf({ stage: 1, cause: 'surprise', source: 'EV01', v: 'Q', before: 2, after: 2.5 })).toBe('events');
    expect(moverOf({ stage: 1, cause: 'surprise', source: 'EV01-A', v: 'FS', before: 4, after: 4.1 })).toBe('uk');
  });
  it('makes the national strategy a pledge: fitting options are easier, a U-turn costs standing and supporters', () => {
    const g = makeGame(m, seedWhere((u) => u < 0.5), tractable);   // D01-A works
    stage1(g, 'A', 'C');
    while (g.current().t === 'review') g.choose('keep');
    expect(g.st.commitments).toHaveProperty('pledge_partners');
    const s = g.current();
    if (s.t !== 'decision') throw new Error(s.t);
    expect(s.options.find((o) => o.letter === 'C')!.matches).toContain('pledge_partners');   // D03-C light touch fits
    expect(s.options.find((o) => o.letter === 'A')!.breaches).toContain('pledge_partners');  // D03-A safeguards is a U-turn
    const before = { shift: g.st.recordShift, firms: g.st.rel.firms };
    g.choose('A');
    expect(g.st.recordShift).toBeCloseTo(before.shift - 0.25, 9);
    expect(g.st.rel.firms).toBeLessThan(before.firms);                                    // let down, and angered by D03-A
    expect(g.st.commitments).not.toHaveProperty('pledge_partners');
  });
  it('holds the election at the end of stage 2, decided by public mood: re-elected, a new government, or the post lost', () => {
    const at = (rel: number) => {
      const g = makeGame(m, 2, tractable);
      stage1(g, 'C', 'C');
      while (g.current().t === 'review') g.choose('keep');
      for (const k of Object.keys(g.st.rel)) g.st.rel[k] = rel;
      g.choose((g.current() as any).options.find((o: any) => o.available).letter);
      g.choose((g.current() as any).options.find((o: any) => o.available).letter);
      return g;
    };
    // Public mood = 0.5 × the five measures + 0.5 × the six groups (the measures near 2.4 by the vote here); the first
    // election re-elects at 2.86 and loses below 2.56.
    const high = at(4), mid = at(2.9), low = at(1);   // mid not 3, so "the groups start afresh" is a real change
    expect(high.st.election).toBe('reelected');
    expect((high.current() as any).id).toBe('EL01');
    expect(mid.st.election).toBe('newGovernment');
    expect((mid.current() as any).id).toBe('EL02');
    expect(Object.values(mid.st.rel).every((x) => x === 3)).toBe(true);                   // the groups start afresh
    expect(low.st.election).toBe('lost');
    expect(low.st.removed).toBe(true);
  });
  it('holds a second election at the end of stage 5', () => {
    for (let s = 1; s <= 50; s++) {
      const p = playGame(m, s, PLAYERS.first(mulberry32(s)), { environment: 'tractable' });
      const stages = p.game.st.elections.map((e) => e.stage);
      if (p.game.st.elections[0]?.result === 'lost') { expect(stages).toEqual([2]); continue; }
      expect(stages).toEqual([2, 5]);
      return;
    }
    throw new Error('no game reached the second election');
  });
  it('lets a new government lapse the UK\'s commitments, at a cost to standing and cooperation', () => {
    const g = makeGame(m, 2, tractable);
    stage1(g, 'C', 'C');
    while (g.current().t === 'review') g.choose('keep');
    g.choose((g.current() as any).options.find((o: any) => o.available).letter);   // D03
    g.st.commitments = { coalition: 'D06-B', pledge_governance: 'D01-B' };
    for (const k of Object.keys(g.st.rel)) g.st.rel[k] = 2.4;   // D04-C then leaves Support between the thresholds
    g.choose('C');                                                                 // D04: stay outside
    expect((g.current() as any).id).toBe('EL02');
    const shift = g.st.recordShift;
    g.choose('B');                                            // the response ends the stage, so the recap follows
    expect(g.st.commitments).toEqual({});
    expect(g.st.recordShift).toBeCloseTo(shift - 0.5 + 0.25, 9);   // −0.5 for lapsing, then the recap fades it by 0.25
    const lapse = g.st.ledger.find((e) => e.cause === 'breach' && e.source === 'EL02-B:coalition')!;
    expect(lapse.after - lapse.before).toBeCloseTo(-0.25, 9);       // cooperation falls for the lapsed commitment
    expect(g.st.broken).toContain('coalition');
  });
  it('signs an agreement with half its effect, ratifies the rest next stage, and fails if cooperation falls', () => {
    for (let s = 1; s < 400; s++) {
      const g = makeGame(m, s, tractable);
      g.choose('B');
      const gtBefore = g.st.v.GT, sheet = (g.current() as any).options.find((o: any) => o.letter === 'A');
      if (!sheet.available) continue;
      const r = g.choose('A');                                  // D02-A: the Manchester Compact
      if (r.result !== 'works') continue;
      if (g.current().t === 'surprise') continue;               // keep the stage plain
      const signed = g.st.ledger.find((e) => e.cause === 'decision' && e.source === 'D02-A' && e.v === 'GT')!;
      expect(signed.after - signed.before).toBeCloseTo(0.5 * 0.5, 9);    // half of "up some" at signing
      while (g.current().t === 'review') g.choose('keep');
      const rat = g.st.ledger.find((e) => e.cause === 'ratification' && e.source === 'D02-A' && e.v === 'GT');
      if (g.st.ratified.includes('testing_network')) expect(rat!.after - rat!.before).toBeCloseTo(0.5 * 0.5, 9);
      else expect(g.st.failedRatification).toContain('testing_network');
      void gtBefore;
      return;
    }
    throw new Error('no seed where the agreement worked in a plain stage');
  });
  it('ratifies every pending agreement at once when a tipping point meets a ready world', () => {
    const on = structuredClone(m); on.rules.surprises.exclude = [];
    for (let s = 1; s <= 600; s++) {
      const p = playGame(on, s, PLAYERS.random(mulberry32(s)), { environment: 'tractable' });
      const tip = p.game.st.occurred.find((o) => on.decisions[o.id].tipping && o.ready);
      if (!tip) continue;
      // Ordinary ratification comes at a stage's start; one after the tipping point, in its stage, is the crisis speed-up.
      const tipAt = p.game.st.ledger.findIndex((e) => e.cause === 'tipping' && e.source === tip.id);
      const after = p.game.st.ledger.slice(tipAt + 1).filter((e) => e.cause === 'ratification' && e.stage === tip.stage);
      if (!after.length) continue;
      expect(p.game.st.pending.some((x) => x.stage === tip.stage - 1)).toBe(false);   // nothing signed before it is left waiting
      return;
    }
    throw new Error('no game where a ready tipping point found a pending agreement');
  });
});

describe('batch test fixes (16 December 2026)', () => {
  it('lets a tipping point open in an election stage, with the vote after its response', () => {
    const on = structuredClone(m); on.rules.surprises.exclude = []; on.rules.tipping.chance = 1;
    for (let s = 1; s <= 300; s++) {
      const p = playGame(on, s, PLAYERS.random(mulberry32(s)), { environment: 'tractable' });
      const st = p.game.st;
      const tip = st.occurred.find((o) => on.decisions[o.id].tipping && on.rules.election.stages.includes(o.stage));
      if (!tip) continue;
      const vote = st.occurred.find((o) => on.decisions[o.id].election && o.stage === tip.stage);
      if (!vote) continue;                                       // the post can be lost at the vote: no response then
      expect(st.occurred.indexOf(vote)).toBeGreaterThan(st.occurred.indexOf(tip));
      expect(st.elections.some((e) => e.stage === tip.stage)).toBe(true);
      return;
    }
    throw new Error('no game with a tipping point in an election stage');
  });
});

describe('one pool of Resources, backing and programmes in the briefing (16 December 2026)', () => {
  it('prices an option at its Budget and Capacity costs together', () => {
    const g = makeGame(m, 4, tractable), s = g.current();
    if (s.t !== 'decision') throw new Error('expected a decision');
    expect(g.st.budget).toBe(10);
    expect(s.options.find((o) => o.letter === 'B')!.cost).toEqual({ budget: 3, capacity: 0 });   // D01-B: B1 C2
  });
  it('lets extra Resources back a choice: each step costs 2 and raises its odds by 15 points', () => {
    const g = makeGame(m, 4, tractable), s = g.current();
    if (s.t !== 'decision') throw new Error('expected a decision');
    const a = s.options.find((o) => o.letter === 'A')!, p = g.preview('A', 2)!;
    expect(a.boostMax).toBe(2);
    expect(p.chance![0]).toBe(a.chance![0] + 30);
    expect(p.cost.budget).toBe(a.cost.budget + 4);
    g.choose('A+2');
    expect(g.st.budget).toBe(10 - a.cost.budget - 4);
    expect(() => makeGame(m, 4, tractable).choose('A+3')).toThrow();
  });
  it('ends a programme from the briefing, letting down the groups that backed it', () => {
    const g = makeGame(m, seedWhere((u) => u < 0.4), tractable);
    g.choose('C');                                                    // D01-C creates the British capability programme
    for (let i = 0; i < 10 && g.st.stage === 1; i++) g.choose(g.autoChoice());
    expect(g.current().t).toBe('decision');                         // no separate review screen
    const challengers = g.st.rel.challengers;
    g.choose('end:sovereign_capability');
    expect(g.st.programmes.length).toBe(0);
    expect(g.st.rel.challengers).toBeCloseTo(challengers - 0.25, 9);
    expect(g.current().t).toBe('decision');                         // still the home decision
  });
});

describe('learning layer (16 December 2026)', () => {
  it('starts in a start world with the UK as it is today', () => {
    const g = makeGame(m, 4, { world: 'wall', environment: 'tractable' });
    expect(g.st.world).toBe('wall');
    expect(g.st.v.CS).toBe(4.75);
    expect(g.st.v.D).toBe(4);   // the UK today (content/starts.yaml)
    expect(g.st.places[0].scenario).toBe('S5');
  });
  it('reports each choice\'s effect on the loops, readiness by part, fog and the heading', () => {
    const g = makeGame(m, 4, { world: 'sprint', environment: 'tractable' });
    const r = readinessParts(m, g.st);
    expect(r.value).toBeCloseTo(r.parts.reduce((s: number, p: any) => s + p.weighted, 0), 9);
    const f = fogRange(m, g.st, 'Q', 4)!;                       // A5 starts at 4: fog
    expect(f[0]).toBeLessThanOrEqual(g.st.v.Q); expect(f[1]).toBeGreaterThanOrEqual(g.st.v.Q);
    expect(fogRange(m, g.st, 'W', 4)).toBeNull();               // welfare is never fogged
    const res = g.choose('A');
    expect(typeof res.loops).toBe('object');
    g.choose('C');
    while (g.current().t === 'surprise') g.choose((g.current() as any).options.find((o: any) => o.available).letter);
    const h = heading(m, g.st);
    expect(h === null || Object.keys(m.scenarios).includes(h.scenario)).toBe(true);
    expect(quoteFor(m, 'D01', new Set())?.at).toContain('D01');
  });
  it('debriefs: the decisive moment, and what a different choice would have done', () => {
    const p = playGame(m, 6, PLAYERS.random(mulberry32(6)), { world: 'deeper-trust', environment: 'tractable' });
    const dm = decisiveMoment(m, p.game.st);
    if (dm) expect(dm.to).toBe(p.ending.scenario);
    const w = whatIf(m, 6, { world: 'deeper-trust', environment: 'tractable' }, p.game.choices, 'D04');
    expect(w).toHaveLength(3);
    expect(w.filter((x) => x.chosen)).toHaveLength(1);
    // The option actually chosen, replayed, ends where the game ended.
    expect(w.find((x) => x.chosen)!.scenario).toBe(p.ending.scenario);
  });
});

describe('whole games', () => {
  it('replays exactly from the seed and choices', () => {
    const p = playGame(m, 42, PLAYERS.random(mulberry32(7)));
    const r = replay(m, 42, p.game.choices);
    expect(r.current().t).toBe('end');
    expect(JSON.stringify(r.st)).toBe(JSON.stringify(p.game.st));
  });
  it('finishes every game with a scenario, a named ending and a position', () => {
    for (let s = 1; s <= 60; s++) {
      const p = playGame(m, s, PLAYERS.random(mulberry32(s)));
      expect(p.game.current().t).toBe('end');
      expect(p.ending.route).toHaveLength(7);
      expect(Object.keys(m.scenarios)).toContain(p.ending.scenario);
      expect(p.ending.position).toBeTruthy();
      expect(Object.keys(p.ending.mandate)).toEqual(['future', 'welfare', 'choose']);
    }
  });
  it('picks named endings and positions by the first matching rule (5.2, 5.4)', () => {
    const p = playGame(m, 5, PLAYERS.first(mulberry32(1)));
    const st = structuredClone(p.game.st);
    st.places.push({ stage: 7, scenario: 'S7', between: null, C: 4, F: 2, G: 2, warning: 0 });
    st.v.P = 4.2; st.v.D = 4.4; st.v.E = 3;                 // E 3: not a reckoning, which comes first
    expect(ending(m, st).named).toBe('inherited_empire');     // the route passed through S5 (the start)
    st.places = st.places.filter((x) => x.scenario !== 'S5' && x.scenario !== 'S1');
    expect(ending(m, st).named).toBe('platform_society');
    st.v.GN = 1; st.v.X = 1; st.v.Alt = 1; st.recordShift = 0; st.commitments = {};
    expect(holds(m, st, [{ var: 'standing', below: 2 }])).toBe(true);
    expect(ending(m, st).position).toBe('client_state');      // D ≥ 4 and standing < 2.5 comes before bystander
  });
});

describe('what backs a table option, in words (17 December 2026)', () => {
  it('names what would help when unbacked, and what backs it when backed', async () => {
    const { backingLine } = await import('../../src/futures-ui/present.ts');
    const reach = (d05: string) => {
      for (let s = 1; s < 300; s++) {
        const g = makeGame(m, s, tractable);
        playTo(g, { D05: d05 }, 'D06');
        if (g.st.chosen.D05?.letter === d05 && g.st.chosen.D05.result !== 'fails' && g.current().t === 'decision') return g;
      }
      throw new Error('no seed');
    };
    const g = makeGame(m, 1, tractable);
    playTo(g, { D09: 'A' }, 'D10');                                         // the integrated platform backs nothing
    expect(backingLine(m, g, opt(g, 'A'))).toEqual({ backed: false, text: 'Would help: “Buy with the right to leave” at home. Without backing, failure costs standing.' });
    const backed = reach('C');
    expect(backingLine(m, backed, opt(backed, 'B'))).toEqual({ backed: true, text: 'Easier because of “Open and interoperable market” at home.' });
    expect(backingLine(m, backed, opt(backed, 'C'))).toBeNull();                   // national: no backing
  });
});

describe('windows for radical action (17 December 2026)', () => {
  it('opens after a shock while political will is high, shows the radical options while open, and closes', () => {
    const g = makeGame(m, 1, tractable);
    expect(opt(g, 'A')).toBeDefined();
    expect((g.current() as any).options.map((o: any) => o.letter)).toEqual(['A', 'B', 'C']);
    // Stage 1 ends with political will high and harm at the bar: the window opens for stages 2 and 3.
    for (let guard = 0; guard < 10 && g.st.stage === 1; guard++) {
      if (g.current().t === 'decision' && (g.current() as any).id === 'D02') { g.st.v.GP = 4; g.st.v.H = 2.6; }
      g.choose(g.autoChoice());
    }
    expect(g.st.windows).toEqual([{ opened: 2, until: 3, cause: 'harm' }]);
    playTo(g, {}, 'D04');
    expect((g.current() as any).options.map((o: any) => o.letter)).toEqual(['A', 'B', 'C', 'D']);
    expect(m.options['D04-D'].radical).toBe(true);
  });
  it('keeps the radical options hidden when no window is open', () => {
    const g = makeGame(m, 1, tractable);
    playTo(g, {}, 'D04');
    if (!g.st.windows.some((w) => g.st.stage >= w.opened && g.st.stage <= w.until)) expect((g.current() as any).options.map((o: any) => o.letter)).toEqual(['A', 'B', 'C']);
  });
});
