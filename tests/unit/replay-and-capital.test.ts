import { describe, expect, it } from 'vitest';
import { makeEngine, model, mulberry32, playGame, PLAYERS, replay, type Label } from '../../src/engine/index.ts';

// Play a game, recording each choice the player makes (not autopilot ones).
function record(seed: number, kind: keyof typeof PLAYERS) {
  const choices: Label[] = [];
  const p = PLAYERS[kind](mulberry32(seed * 7));
  const result = playGame(model, seed, (c) => { const l = p(c); choices.push(l); return l; });
  return { choices, result };
}

describe('replay from a seed and a list of choices', () => {
  it('gives the same ending as the original game', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const { choices, result } = record(seed, 'typical');
      const { engine, last } = replay(model, seed, choices);
      if (last?.lostNow) engine.advance(), engine.autoFinish();
      else { engine.advance(); while (engine.current().t !== 'end') engine.advance(); }
      expect(engine.ending()).toEqual(result.ending);
      expect(engine.st.hist.filter((h) => !h.auto).map((h) => h.lab)).toEqual(choices);
    }
  });
  it('restores a game part-way through to the same state', () => {
    const { choices } = record(5, 'random');
    const half = choices.slice(0, 9);
    const a = replay(model, 5, half).engine, b = replay(model, 5, half).engine;
    expect(a.st.D).toEqual(b.st.D);
    expect(a.st.cap).toBe(b.st.cap);
    a.advance(); b.advance();
    expect(a.current()).toEqual(b.current());
  });
});

describe('capital settings', () => {
  it('uses setting D by default', () => {
    expect(model.params.capitalSetting).toBe('D');
    expect(model.params.capitalSettings.D).toEqual({ start: 8, fail: 2, partial: 0, win: 1, era: 1, winFor: ['bold', 'alone'] }); // Set 1 (session 6); a half win free (December 2026)
  });
  it('setting C charges nothing for a partial win, and otherwise matches D', () => {
    expect(model.params.capitalSettings.C).toEqual({ start: 8, fail: 2, partial: 0, win: 1, era: 1, winFor: ['bold'] });
    let partials = 0;
    for (let seed = 1; seed <= 300; seed++) {
      const e = makeEngine(model, seed, { capitalSetting: 'C' }); e.startEra(1);
      for (let g = 0; g < 400; g++) {
        const c = e.current();
        if (c.t === 'end') break;
        if (c.t === 'card' || c.t === 'event') {
          const r = e.choose('a');
          if (r.capBefore > 0) {
            const want = r.out === 'failure' ? -2 : r.out === 'partial' ? 0 : Math.min(8, r.capBefore + 1) - r.capBefore;
            expect(r.capDelta).toBe(want);
            if (r.out === 'partial') partials++;
          }
          e.advance();
          if (r.lostNow) { e.autoFinish(); break; }
        } else e.advance();
      }
    }
    expect(partials).toBeGreaterThan(100);
  });
  // Since half wins became free in D too (December 2026), C and D differ only in option c's wins, which bold
  // players never take.
  it('settings C and D lose the same seats for bold players', () => {
    let lostC = 0, lostD = 0;
    for (let i = 0; i < 1000; i++) {
      if (playGame(model, i + 1, PLAYERS.bold(mulberry32(i)), { capitalSetting: 'C' }).lost) lostC++;
      if (playGame(model, i + 1, PLAYERS.bold(mulberry32(i))).lost) lostD++;
    }
    expect(lostC).toBe(lostD);
  });
});
