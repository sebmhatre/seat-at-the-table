// A finished game with a forced ending, for /dev/ending/ and the tests (session 6, D3). Plays seed 1 to the end
// (bold choices, so the seat may be lost when asked), then moves the world to a future's profile, then
// part of the way toward another profile or the start, until the ending is the kind asked for. Developer-only.
import { makeEngine, model, type Engine, type FutureId, type Label } from '../engine/index.ts';

export type Kind = 'clearly' | 'leaning' | 'between';
export function forcedEnding(future: FutureId, kind: Kind, lost = false, seed = 1): Engine {
  // A lost seat: try seeds from the one given until a game of bold choices loses it.
  if (lost) for (let s = seed; s < seed + 200; s++) { const e = played(future, kind, s, true); if (e.st.lost) return e; }
  return played(future, kind, seed, false);
}

function played(future: FutureId, kind: Kind, seed: number, bold: boolean): Engine {
  const e = makeEngine(model, seed);
  e.startEra(1);
  const pick: Label = bold ? 'a' : 'b';
  for (let g = 0; g < 400; g++) {
    const c = e.current();
    if (c.t === 'end') break;
    if (c.t === 'card' || c.t === 'event') { const r = e.choose(pick); e.advance(); if (r.lostNow) { e.autoFinish(); break; } }
    else e.advance();
  }
  // Move from the future's profile toward each other profile (and the start) until the ending reads as asked.
  const S = model.dials.scenarios, a = S[future];
  const targets = [...(Object.keys(S) as FutureId[]).filter((f) => f !== future).map((f) => S[f]), model.dials.start];
  for (const b of targets) for (let t = 0; t <= 1; t += 0.005) {
    e.st.D = a.map((v, i) => v + (b[i] - v) * t);
    const en = e.ending();
    if (en.nearest === future && en.kind === kind) return e;
  }
  throw new Error(`No forced ending for ${future}, ${kind}`);
  return e;
}
