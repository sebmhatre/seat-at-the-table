// Given the prototype's option effects and odds and its old parameters, the engine must play exactly the same
// games as reference/engine.js. This guards the engine's core rules through every later change. The prototype's
// model is converted to explicit outcome effects the same way the decision files were (scripts/lib/legacy.ts).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { makeEngine, model, mulberry32, PLAYERS } from '../../src/engine/index.ts';
import { convertModel } from '../../scripts/lib/legacy.ts';

// reference/engine.js is a CommonJS script; this package is ESM, so load it by hand.
const REF = join(import.meta.dirname, '..', '..', 'reference');
const mod = { exports: {} as any };
new Function('module', readFileSync(join(REF, 'engine.js'), 'utf8'))(mod);
const ref = mod.exports;
const model6 = JSON.parse(readFileSync(join(REF, 'model6.json'), 'utf8'));

// Today's schedule, second looks and event details, with the prototype's options and the parameters before session 3.
const legacy = convertModel({
  dials: model.dials,
  cards: Object.fromEntries(Object.entries<any>(model6.cards).map(([id, c]) =>
    [id, { era: c.era, base: c.base, options: c.options, ...(model.cards[id].secondLook ? { secondLook: model.cards[id].secondLook } : {}) }])),
  events: Object.fromEntries(model.params.eventPool.map((id) => [id, { ...model.events[id], options: model6.events[id].options }])),
  params: {
    ...(model.params as any), ...model6.params, oddsMood: 0.10, boldWin: 1, failBack: 0, luckScale: 1, eventAScale: 1,
    secondLookBy: 'option',
    // The prototype's own capital setting D (a half win cost 1; only option a earned capital back).
    capitalSettings: { ...model.params.capitalSettings, D: { start: 8, fail: 2, partial: 1, win: 1, era: 1, winFor: ['bold'] } },
    optionC: { gainScale: 1, costScale: 1, moodFree: false },
  },
});

function run(make: () => any, player: (c: any) => string) {
  const e = make(); e.startEra(1);
  for (let g = 0; g < 400; g++) {
    const c = e.current();
    if (c.t === 'end') break;
    if (c.t === 'card' || c.t === 'event') { const r = e.choose(player(c)); e.advance(); if (r.lostNow) { e.autoFinish(); break; } }
    else e.advance();
  }
  // Effects are now multiplied out in the data, so values can differ in the last binary digit: compare them to
  // six decimals, rounded down after a small offset so an exact short decimal never sits on a boundary.
  const q = (x: number) => Math.floor(x * 1e6 + 0.3141);
  return { hist: e.st.hist.map(({ moved, ...h }: any) => (void moved, { ...h, p: q(h.p) })) /* moved: added in session 6 */, D: e.st.D.map(q), cap: e.st.cap, lost: e.st.lost, nearest: e.ending().nearest, kind: e.ending().kind };
}

describe('parity with reference/engine.js', () => {
  for (const kind of Object.keys(PLAYERS) as (keyof typeof PLAYERS)[]) {
    it(`plays identical ${kind} games for 300 seeds`, () => {
      for (let i = 0; i < 300; i++) {
        const a = run(() => makeEngine(legacy, i + 1), PLAYERS[kind](mulberry32(7 + i)));
        const b = run(() => ref.makeEngine(model6, i + 1), PLAYERS[kind](mulberry32(7 + i)));
        expect(a).toEqual(b);
      }
    });
  }
});
