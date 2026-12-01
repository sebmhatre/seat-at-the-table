import { describe, expect, it } from 'vitest';
import { lookKey, makeEngine, model, playGame, playMany, PLAYERS, mulberry32 } from '../../src/engine/index.ts';

const flat = (v: number) => Array(16).fill(v) as number[];
const eng = () => makeEngine(model, 1);

describe('odds (params.odds)', () => {
  const A = model.params.optionRoles.bold.odds!;
  it('gives option a its chance plus the bonus at a neutral world', () => {
    const D = flat(2.5); // mood gauge 2.5, institutions 2.5
    expect(eng().oddsFor(D, 0.4, 'bold')).toBeCloseTo(0.4 + A.bonus);
  });
  it('raises option a with mood and institutions', () => {
    const D = flat(2.5); D[0] = 3.5; D[11] = 3.5; D[13] = 3.5;
    expect(eng().oddsFor(D, 0.4, 'bold')).toBeCloseTo(0.4 + A.mood + A.institutions + A.bonus);
  });
  it('keeps option a between its min and max', () => {
    expect(eng().oddsFor(flat(1), 0.1, 'bold')).toBe(A.min);
    expect(eng().oddsFor(flat(5), 0.9, 'bold')).toBe(A.max);
  });
  it('gives option b its chance at a neutral mood, within its min and max', () => {
    expect(eng().oddsFor(flat(2.5), 0.85, 'steady')).toBeCloseTo(0.85);
    expect(eng().oddsFor(flat(5), 0.85, 'steady')).toBe(model.params.optionRoles.steady.odds!.max);
  });
  it('never rolls an option with a chance of 1, and moves a rolling option c with the mood', () => {
    expect(eng().oddsFor(flat(1), 1, 'alone')).toBe(1);
    expect(eng().oddsFor(flat(3.5), 0.4, 'alone')).toBeCloseTo(0.4 + model.params.optionRoles.alone.odds!.mood);
  });
});

describe('rules on the explicit effects', () => {
  const D = flat(3); // gauge 3, so gains are scaled by 0.35 * 3 = 1.05
  const m = model.params.moodGain.perGauge * 3;
  it('scales gains by the mood and applies costs as written', () => {
    expect(eng().applyEffects(D, [[1, 1]], null, 'steady', 'success')[0]).toBeCloseTo(3 + m);
    expect(eng().applyEffects(D, [[1, 1]], null, 'bold', 'partial')[0]).toBeCloseTo(3 + m);
    expect(eng().applyEffects(D, [[2, -0.5]], null, 'steady', 'failure')[1]).toBeCloseTo(2.5);
  });
  it('gives option c its gains whatever the mood', () => {
    const tense = flat(1.5); // gauge 1.5: mood scaling would give 0.525
    expect(eng().applyEffects(tense, [[2, 1]], null, 'alone', 'success')[1]).toBeCloseTo(1.5 + (model.params.optionRoles.alone.moodFree ? 1 : 0.525));
  });
  it('costs trust when option a fails, on top of its effects', () => {
    expect(eng().applyEffects(D, [], null, 'bold', 'failure')[11]).toBeCloseTo(3 - model.params.fail_trust);
    expect(eng().applyEffects(D, [], null, 'steady', 'failure')[11]).toBeCloseTo(3);
  });
  it('lets gains to fairness and information spill into trust', () => {
    expect(eng().applyEffects(D, [[10, 1]], null, 'steady', 'success')[11]).toBeCloseTo(3 + model.params.trustFeedback.share * m);
    expect(eng().applyEffects(D, [[10, -1]], null, 'steady', 'success')[11]).toBeCloseTo(3); // a cost's trust effect is written in the data
  });
  it('weakens gains under a condition when its dial is low', () => {
    const low = flat(3); low[13] = 2; low[0] = 2;
    const g = Math.min(1.4, Math.max(0.5, 0.35 * ((low[0] + low[11]) / 2)));
    expect(eng().applyEffects(low, [[4, 1]], 14, 'steady', 'success')[3]).toBeCloseTo(3 + g * 0.7);
    expect(eng().applyEffects(low, [[4, 1]], 1, 'steady', 'success')[3]).toBeCloseTo(3 + g * 0.6);
  });
  it('caps AI rules and shock resistance at 3.5 when trust is 2 or less', () => {
    const lowTrust = flat(5); lowTrust[11] = 2;
    const out = eng().applyEffects(lowTrust, [], null, 'steady', 'success');
    expect(out[3]).toBe(3.5); expect(out[14]).toBe(3.5);
  });
  it('applies a dial listed twice (a gain and a fixed cost) as both', () => {
    expect(eng().applyEffects(D, [[12, 0.2], [12, -0.06]], null, 'steady', 'success')[11]).toBeCloseTo(3 + 0.2 * m - 0.06);
  });
  it('keeps every dial between 1 and 5', () => {
    const out = eng().applyEffects(flat(4.9), [[1, 5], [2, -9]], null, 'bold', 'success');
    expect(out[0]).toBe(5); expect(out[1]).toBe(1);
  });
});

describe('second look (R3 after N1)', () => {
  const r3 = (n1: string) => {
    const e = makeEngine(model, 1); e.startEra(3);
    e.st.prior.N1 = n1; e.st.eraCards = ['R3']; e.st.steps = [{ t: 'card', i: 0 }]; e.st.si = 0;
    return e.current() as Extract<ReturnType<typeof e.current>, { t: 'card' }>;
  };
  const mod = model.cards.R3.secondLook!.mod;
  it('multiplies option a on the dials its success raises, and moves its chance', () => {
    const base = model.cards.R3.options[0].outcomes;
    const step = r3('a'), a = step.options[0];
    expect(a.shift).toBe(mod.a[2]);
    expect(a.outcomes.success![0][1]).toBeCloseTo(base.success![0][1] * mod.a[0]);
    expect(a.outcomes.failure![0][1]).toBeCloseTo(base.failure![0][1] * (base.success!.some(([k, v]) => k === base.failure![0][0] && v > 0) ? mod.a[0] : 1));
  });
  it('depends on how the earlier choice turned out: a half win counts as option b, a failure as option c', () => {
    const shift = (k: string) => r3(k).options[0].shift;
    expect([shift('a_success'), shift('a_partial'), shift('a_failure')]).toEqual([mod.a[2], mod.b[2], mod.c[2]]);
    expect([shift('b'), shift('b_failure'), shift('c')]).toEqual([mod.b[2], mod.c[2], mod.c[2]]);
    expect([lookKey('a', 'failure', 'bold'), lookKey('b', 'partial', 'steady'), lookKey('b', 'failure', 'steady'), lookKey('c', 'failure', 'alone')]).toEqual(['a_failure', 'b', 'b_failure', 'c']);
    expect(r3('a_failure').ctxKey).toBe('a_failure');
  });
  it('remembers the outcome when N1 is played', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const e = makeEngine(model, seed); e.startEra(1); e.current(); e.advance(); e.current();
      const r = e.choose('a');
      expect(e.st.prior.N1).toBe(`a_${r.out}`);
    }
  });
  it('multiplies option c\'s costs only', () => {
    const base = model.cards.R3.options[2].outcomes.success!;
    const c = r3('c').options[2].outcomes.success!;
    c.forEach(([, v], i) => expect(v).toBeCloseTo(base[i][1] < 0 ? base[i][1] * mod.c[1] : base[i][1]));
  });
});

describe('every option rolls (session 6)', () => {
  it('rolls every option, option c included, and charges capital for it', () => {
    for (const x of [...Object.values(model.cards), ...Object.values(model.events)]) for (const o of x.options) expect(o.chance).toBeLessThan(0.95);
    let c = 0, cFailed = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const e = makeEngine(model, seed); e.startEra(1);
      for (let g = 0; g < 400; g++) {
        const st = e.current();
        if (st.t === 'end') break;
        if (st.t === 'card' || st.t === 'event') {
          expect(st.options.every((o) => o.rolls)).toBe(true);
          const r = e.choose('c'); c++;
          expect(r.u).not.toBeNull();
          if (r.out === 'failure' && r.capBefore > 0) { cFailed++; expect(r.capDelta).toBe(-2); }
          e.advance(); if (r.lostNow) { e.autoFinish(); break; }
        } else e.advance();
      }
    }
    expect(c).toBeGreaterThan(1000);
    expect(cFailed).toBeGreaterThan(50);
  });
  it('gives every option c success at least one gain and one cost, and keeps the cost when it fails', () => {
    for (const x of [...Object.values(model.cards), ...Object.values(model.events)]) {
      const o = x.options[2], v = o.outcomes.success!.map(([, n]) => n);
      expect(v.some((n) => n > 0) && v.some((n) => n < 0)).toBe(true);
      expect(o.outcomes.failure!.filter(([, n]) => n < 0).length).toBeGreaterThan(0);
    }
  });
});

describe('era end', () => {
  it('rewards a calm, trusting world', () => {
    const out = eng().eraEnd(flat(3));
    expect(out[0]).toBeCloseTo(3 + model.params.fb_up);
    expect(out[13]).toBeCloseTo(3 + model.params.fb_up);
    expect(out[7]).toBeCloseTo(3 + model.params.drift[8]); // climate stability drifts down
  });
  it('punishes a tense world', () => {
    const out = eng().eraEnd(flat(1.5));
    expect(out[0]).toBeCloseTo(1.5 - model.params.fb_dn);
    expect(out[13]).toBeCloseTo(1.5); // institutions untouched by the tense penalty
  });
  it('leaves a middling world to drift only', () => {
    const out = eng().eraEnd(flat(2.5));
    expect(out[0]).toBeCloseTo(2.5);
    expect(out[5]).toBeCloseTo(2.5 + model.params.drift[6]);
  });
});

describe('event timing and the 17 decisions', () => {
  const plan = (seed: number) => {
    const e = makeEngine(model, seed); e.startEra(1);
    const eras: string[][] = [];
    for (let g = 0; g < 400; g++) {
      const c = e.current();
      if (c.t === 'end') break;
      (eras[e.st.era - 1] ??= []).push(c.t);
      if (c.t === 'card' || c.t === 'event') e.choose('b');
      e.advance();
    }
    return { eras, decisions: e.st.nDec };
  };
  it('has five eras and 17 decisions', () => {
    for (let s = 1; s <= 50; s++) {
      const { eras, decisions } = plan(s);
      expect(eras).toHaveLength(5);
      expect(decisions).toBe(17);
      expect(eras.map((x) => x.filter((t) => t === 'card').length)).toEqual([3, 3, 3, 4, 4]);
    }
  });
  it('holds the first event until after the first decision', () => {
    for (let s = 1; s <= 50; s++) expect(plan(s).eras[0]).toEqual(['brief', 'card', 'event', 'card', 'card', 'recap']);
  });
  it('opens later eras with an event, and puts any second event before the third debate', () => {
    for (let s = 1; s <= 200; s++) {
      for (const era of plan(s).eras.slice(1)) {
        expect(era.slice(0, 2)).toEqual(['event', 'brief']);
        const rest = era.slice(2);
        const events = rest.filter((t) => t === 'event').length;
        expect(events).toBeLessThanOrEqual(1);
        if (events) expect(rest.slice(0, 3)).toEqual(['card', 'card', 'event']);
      }
    }
  });
});

describe('political capital (setting D)', () => {
  const games = (kind: keyof typeof PLAYERS, n: number) => {
    const out = [];
    for (let i = 0; i < n; i++) {
      const e = makeEngine(model, i + 1); const p = PLAYERS[kind](mulberry32(99 + i)); e.startEra(1);
      const log: any[] = [];
      for (let g = 0; g < 400; g++) {
        const c = e.current();
        if (c.t === 'end') break;
        if (c.t === 'card' || c.t === 'event') {
          const r = e.choose(p(c)); log.push({ ...r });
          e.advance();
          if (r.lostNow) { e.autoFinish(); break; }
        } else { const capBefore = e.st.cap; const lost = e.st.lost; e.advance(); log.push({ recap: c.t === 'recap', capBefore, lost, cap: e.st.cap }); }
      }
      out.push({ log, e });
    }
    return out;
  };
  it('starts at 8', () => expect(makeEngine(model, 1).st.cap).toBe(8));
  it('charges -2 for failure, nothing for a half win, +1 for a success of option a or c, and never goes above 8', () => {
    for (const { log } of games('random', 300))
      for (const r of log.filter((x) => 'lab' in x)) {
        expect(r.capAfter).toBeLessThanOrEqual(8);
        if (r.capBefore <= 0) continue;
        const want = r.out === 'failure' ? -2 : r.out === 'partial' ? 0 : r.lab !== 'b' ? Math.min(8, r.capBefore + 1) - r.capBefore : 0;
        expect(r.capDelta).toBe(want);
        expect(r.capAfter).toBe(Math.max(r.capBefore + want, 0));
      }
  });
  it('gives 1 back each era, up to 8, while the seat is held', () => {
    const e = makeEngine(model, 3); e.startEra(1);
    // Stop just before the recap step is shown (showing it applies the refill).
    while (e.st.steps[e.st.si].t !== 'recap') { const c = e.current(); if (c.t === 'card' || c.t === 'event') e.choose('b'); e.advance(); }
    e.st.cap = 5;
    e.current(); // the recap step applies the era refill
    expect(e.st.cap).toBe(6);
    e.st.cap = 8;
    expect(makeEngine(model, 3).st.cap).toBe(8);
  });
  it('loses the game at 0, checked after every roll, events included', () => {
    let onEvent = 0, onCard = 0;
    for (const { log, e } of games('bold', 2000)) {
      const lostAt = log.findIndex((r) => r.lostNow);
      if (lostAt < 0) { expect(e.st.lost).toBe(false); continue; }
      expect(log[lostAt].capAfter).toBe(0);
      if (log[lostAt].kind === 'event') onEvent++; else onCard++;
      expect(e.st.lost).toBe(true);
    }
    expect(onEvent).toBeGreaterThan(0);
    expect(onCard).toBeGreaterThan(0);
  });
  it('plays the rest on autopilot with modest choices and no further charges', () => {
    let checked = 0;
    for (let i = 0; i < 500; i++) {
      const r = playGame(model, i + 1, PLAYERS.bold(mulberry32(i)));
      if (!r.lost) continue;
      const first = r.hist.findIndex((h) => h.auto);
      if (first < 0) continue;
      checked++;
      expect(r.hist.slice(first).every((h) => h.auto && h.lab === 'b')).toBe(true);
      expect(r.cap).toBe(0);
      expect(r.decisions).toBe(17);
    }
    expect(checked).toBeGreaterThan(50);
  });
  it('gives the same game for the same seed', () => {
    const a = playMany(model, 'typical', 20), b = playMany(model, 'typical', 20);
    expect(a.map((r) => r.ending)).toEqual(b.map((r) => r.ending));
  });
});
