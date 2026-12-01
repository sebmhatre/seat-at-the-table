// The general-engine work (docs/engine-architecture.md) must not change how 2042 plays. Games recorded before
// it began: one hash per game of its choices, outcomes, chances, ending and final dials, across eight player
// types (tests/fixtures/parity-engine.json, from commit f6f3fc7). Record again only after a balance change the
// owner has approved: RECORD_PARITY=1 npx vitest run tests/unit/parity-engine.test.ts
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { makeEngine, makePlayers, model, mulberry32 } from '../../src/engine/index.ts';
import { playerSeed } from '../../src/engine/play.ts';

const FILE = join(import.meta.dirname, '..', 'fixtures', 'parity-engine.json');
const PLAN: [string, number][] = [['random', 1000], ['typical', 1000], ['bold', 1000], ['modest', 500], ['readsOdds', 500], ['thoughtful70', 500], ['expert', 300], ['fortressSeeker70', 300], ['hollowSeeker70', 300]];
// Values rounded down after a small offset, so an exact short decimal never sits on a rounding boundary.
const q = (x: number) => Math.floor(x * 1e6 + 0.3141);
const P = makePlayers(model);

export function trace(kind: string, i: number): string {
  const e = makeEngine(model, i + 1), pl = P[kind](mulberry32(playerSeed(i)));
  e.startEra(1);
  for (let g = 0; g < 400; g++) {
    const c = e.current();
    if (c.t === 'end') break;
    if (c.t === 'card' || c.t === 'event') { const r = e.choose(pl(c, e)); e.advance(); if (r.lostNow) { e.autoFinish(); break; } }
    else e.advance();
  }
  const end = e.ending();
  return e.st.hist.map((h) => `${h.kind[0]}${h.id}:${h.lab}${h.out[0]}${h.rolled ? 'r' : ''}${h.auto ? 'x' : ''}@${q(h.p)}`).join(' ')
    + `|${end.nearest}/${end.kind}/${end.luckTail}/${e.st.cap}/${e.st.lost}|${e.st.D.map(q).join(',')}`;
}
const hash = (s: string) => createHash('sha256').update(s).digest('hex').slice(0, 16);

if (process.env.RECORD_PARITY || !existsSync(FILE)) {
  const games: Record<string, string[]> = {}, examples: Record<string, string[]> = {};
  for (const [kind, n] of PLAN) { games[kind] = []; for (let i = 0; i < n; i++) { const t = trace(kind, i); games[kind].push(hash(t)); if (i < 2) (examples[kind] ??= []).push(t); } }
  writeFileSync(FILE, JSON.stringify({ note: 'Recorded at commit f6f3fc7, before the general-engine work. See tests/unit/parity-engine.test.ts.', games, examples }, null, 1) + '\n');
}

const fx = JSON.parse(readFileSync(FILE, 'utf8'));
describe('2042 plays the same games through the general-engine work', () => {
  for (const [kind, hashes] of Object.entries<string[]>(fx.games)) {
    it(`${kind}: ${hashes.length} games with the same rolls, outcomes and ending`, () => {
      expect(trace(kind, 0)).toBe(fx.examples[kind][0]);
      const differ = hashes.map((h, i) => (hash(trace(kind, i)) === h ? -1 : i)).filter((i) => i >= 0);
      expect(differ, 'games that differ (seed = index + 1)').toEqual([]);
    });
  }
});
