// Given the prototype's option c effects and its old parameters, the engine must play exactly the same
// games as reference/engine.js. This guards the engine's core rules through the session 3 changes.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { makeEngine, model, mulberry32, PLAYERS } from '../../src/engine/index.ts';

// reference/engine.js is a CommonJS script; this package is ESM, so load it by hand.
const REF = join(import.meta.dirname, '..', '..', 'reference');
const mod = { exports: {} as any };
new Function('module', readFileSync(join(REF, 'engine.js'), 'utf8'))(mod);
const ref = mod.exports;
const model6 = JSON.parse(readFileSync(join(REF, 'model6.json'), 'utf8'));

// The current model with the prototype's option effects and odds (option c from session 3, a and b from the
// session 5 no-brainer fixes) and the parameters before session 3.
const legacy = structuredClone(model) as typeof model;
for (const [kind, items] of [['cards', model6.cards], ['events', model6.events]] as const) {
  for (const [id, it] of Object.entries<any>(items)) {
    const cur = (legacy as any)[kind][id];
    if ('base' in it) cur.base = it.base;
    for (const o of cur.options) {
      const old = it.options.find((x: any) => x.label === o.label);
      o.effects = old.effects; delete o.rollBase;
      if ('base' in old) o.base = old.base;
    }
  }
}
Object.assign(legacy.params, {
  ...model6.params, oddsMood: 0.10, boldWin: 1, failBack: 0, luckScale: 1, eventAScale: 1,
  optionC: { gainScale: 1, costScale: 1, moodFree: false },
});

function run(make: () => any, player: (c: any) => string) {
  const e = make(); e.startEra(1);
  for (let g = 0; g < 400; g++) {
    const c = e.current();
    if (c.t === 'end') break;
    if (c.t === 'card' || c.t === 'event') { const r = e.choose(player(c)); e.advance(); if (r.lostNow) { e.autoFinish(); break; } }
    else e.advance();
  }
  return { hist: e.st.hist, D: e.st.D, cap: e.st.cap, lost: e.st.lost, nearest: e.ending().nearest, kind: e.ending().kind };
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
