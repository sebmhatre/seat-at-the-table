import { describe, expect, it } from 'vitest';
import { makeEngine, model, playGame, playMany, PLAYERS, mulberry32 } from '../../src/engine/index.ts';

const flat = (v: number) => Array(16).fill(v) as number[];
const eng = () => makeEngine(model, 1);

describe('odds', () => {
  it('gives the bold option its base odds plus the shift at a neutral world', () => {
    const D = flat(2.5); // mood gauge 2.5, institutions 2.5
    expect(eng().oddsFor(D, 0.4, 'a')).toBeCloseTo(0.4 + model.params.odds_shift);
  });
  it('raises bold odds with mood and institutions', () => {
    const D = flat(2.5); D[0] = 3.5; D[11] = 3.5; D[13] = 3.5;
    expect(eng().oddsFor(D, 0.4, 'a')).toBeCloseTo(0.4 + model.params.oddsMood + 0.05 + model.params.odds_shift);
  });
  it('keeps bold odds between 0.08 and 0.9', () => {
    expect(eng().oddsFor(flat(1), 0.1, 'a')).toBe(0.08);
    expect(eng().oddsFor(flat(5), 0.9, 'a')).toBe(0.9);
  });
  it('gives the modest option 0.85 at a neutral mood, between 0.6 and 0.95', () => {
    expect(eng().oddsFor(flat(2.5), 0.4, 'b')).toBeCloseTo(0.85);
    expect(eng().oddsFor(flat(5), 0.4, 'b')).toBe(0.95);
  });
  it('never rolls option c', () => {
    expect(eng().oddsFor(flat(1), 0.4, 'c')).toBe(1);
  });
});

describe('effects', () => {
  const D = flat(3); // gauge 3, so gains are scaled by 0.35 * 3 = 1.05
  const W = model.params.boldWin;
  it('scales gains by mood and by the outcome (bold gains also by boldWin)', () => {
    expect(eng().applyEffects(D, { 1: 1 }, null, 'b', 1)[0]).toBeCloseTo(4.05);
    expect(eng().applyEffects(D, { 1: 1 }, null, 'a', 1)[0]).toBeCloseTo(3 + 1.05 * W);
    expect(eng().applyEffects(D, { 1: 1 }, null, 'a', 0.5)[0]).toBeCloseTo(3 + 0.525 * W);
    expect(eng().applyEffects(D, { 1: 1 }, null, 'b', 0)[0]).toBeCloseTo(3);
  });
  it('makes a failed bold option backfire on the dials it aimed to raise', () => {
    expect(eng().applyEffects(D, { 1: 1 }, null, 'a', 0)[0]).toBeCloseTo(3 - model.params.failBack);
  });
  it('gives option c its gains whatever the mood, scaled by optionC', () => {
    const C = model.params.optionC;
    const tense = flat(1.5); // gauge 1.5: mood scaling would give 0.525
    expect(eng().applyEffects(tense, { 2: 1 }, null, 'c', 1)[1]).toBeCloseTo(1.5 + (C.moodFree ? 1 : 0.525) * C.gainScale);
    expect(eng().applyEffects(D, { 2: -1 }, null, 'c', 1)[1]).toBeCloseTo(3 - model.params.neg_scale * C.costScale);
  });
  it('scales gains of option a on events by eventAScale', () => {
    expect(eng().applyEffects(D, { 1: 1 }, null, 'a', 1, true)[0]).toBeCloseTo(3 + 1.05 * W * model.params.eventAScale);
  });
  it('always applies prices, scaled by neg_scale', () => {
    expect(eng().applyEffects(D, { 2: -1 }, null, 'a', 0)[1]).toBeCloseTo(3 - model.params.neg_scale);
  });
  it('costs trust when a bold option fails', () => {
    expect(eng().applyEffects(D, {}, null, 'a', 0)[11]).toBeCloseTo(3 - model.params.fail_trust);
  });
  it('lets fairness and information spill into trust', () => {
    expect(eng().applyEffects(D, { 10: 1 }, null, 'b', 1)[11]).toBeCloseTo(3 + 0.3 * 1.05);
  });
  it('weakens conditional gains when institutions or calm are low', () => {
    const low = flat(3); low[13] = 2; low[0] = 2;
    const m = Math.min(1.4, Math.max(0.5, 0.35 * ((low[0] + low[11]) / 2)));
    expect(eng().applyEffects(low, { 4: 1 }, 'cap', 'b', 1)[3]).toBeCloseTo(3 + m * 0.7);
    expect(eng().applyEffects(low, { 4: 1 }, 'd1', 'b', 1)[3]).toBeCloseTo(3 + m * 0.6);
  });
  it('caps AI rules and shock resistance at 3.5 when trust is 2 or less', () => {
    const lowTrust = flat(5); lowTrust[11] = 2;
    const out = eng().applyEffects(lowTrust, {}, null, 'b', 1);
    expect(out[3]).toBe(3.5); expect(out[14]).toBe(3.5);
  });
  it('keeps every dial between 1 and 5', () => {
    const out = eng().applyEffects(flat(4.9), { 1: 5, 2: -9 }, null, 'a', 1);
    expect(out[0]).toBe(5); expect(out[1]).toBe(1);
  });
});

describe('option c', () => {
  it('is certain where the model gives no rollBase, and rolls where it does (C1, flareup)', () => {
    const rolling = new Set([...Object.entries(model.cards), ...Object.entries(model.events)]
      .filter(([, x]: any) => x.options.find((o: any) => o.label === 'c').rollBase !== undefined).map(([id]) => id));
    expect([...rolling].sort()).toEqual(['C1', 'flareup']);
    let certain = 0, rolled = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const e = makeEngine(model, seed); e.startEra(1);
      for (let g = 0; g < 400; g++) {
        const c = e.current();
        if (c.t === 'end') break;
        if (c.t === 'card' || c.t === 'event') {
          const o = c.options.find((x) => x.lab === 'c')!;
          expect(o.rolls).toBe(rolling.has(c.id));
          const r = e.choose('c');
          if (rolling.has(c.id)) { expect(r.u).not.toBeNull(); rolled++; } else { expect(r.u).toBeNull(); expect(r.out).toBe('success'); certain++; }
          e.advance(); if (r.lostNow) { e.autoFinish(); break; }
        } else e.advance();
      }
    }
    expect(rolled).toBeGreaterThan(100);
    expect(certain).toBeGreaterThan(1000);
  });
  it('gives every option c at least one gain and one cost', () => {
    for (const x of [...Object.values(model.cards), ...Object.values(model.events)] as any[]) {
      const v = Object.values<number>(x.options.find((o: any) => o.label === 'c').effects);
      expect(v.some((n) => n > 0) && v.some((n) => n < 0)).toBe(true);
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
  it('charges -2 for failure, -1 for partial, +1 for a bold success, and never goes above 8', () => {
    for (const { log } of games('random', 300))
      for (const r of log.filter((x) => 'lab' in x)) {
        expect(r.capAfter).toBeLessThanOrEqual(8);
        if (r.capBefore <= 0) continue;
        const want = r.out === 'failure' ? -2 : r.out === 'partial' ? -1 : r.lab === 'a' ? Math.min(8, r.capBefore + 1) - r.capBefore : 0;
        expect(r.capDelta).toBe(want);
        expect(r.capAfter).toBe(Math.max(r.capBefore + want, 0));
      }
  });
  it('gives 1 back each era, up to 8, while the seat is held', () => {
    const e = makeEngine(model, 3); e.startEra(1);
    e.st.cap = 5;
    while (e.current().t !== 'recap') { const c = e.current(); if (c.t === 'card' || c.t === 'event') e.choose('c'); e.advance(); }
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
