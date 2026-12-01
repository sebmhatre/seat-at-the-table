// Session 6, Stage A: the decision files (content/decisions/, explicit outcome effects) must play exactly the
// same games as the model they replaced (model/cards.json and model/events.json, now in git history). The
// games were recorded before the change: one hash per game of its choices, outcomes, chances, ending and final
// dials, for 5,100 games across eight player types. Values are rounded down after a small offset, so a value
// that is an exact short decimal never sits on a rounding boundary.
// Stage B changed play on purpose, so this runs today's engine on Stage A's data, read from git (commit f751019).
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { assembleModel, makeEngine, makePlayers, mulberry32 } from '../../src/engine/index.ts';
import { LEGACY_WORLD, LETTER_ROLES, legacyOptionRoles } from '../../scripts/lib/legacy.ts';
import { playerSeed } from '../../src/engine/play.ts';

const fx = JSON.parse(readFileSync(join(import.meta.dirname, '..', 'fixtures', 'parity-traces.json'), 'utf8'));
const ROOT = join(import.meta.dirname, '..', '..'), STAGE_A = 'f751019';
const git = (...args: string[]) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' });
const show = (path: string) => git('show', `${STAGE_A}:${path}`);
const decisions = Object.fromEntries(git('ls-tree', '--name-only', STAGE_A, 'content/decisions/').trim().split('\n')
  .map((f) => parse(show(f))).map((d) => [d.id, d]));
// Stage A's layout had no category ids, roles or ending radii in its files: add 2042's original ones.
// Nor option roles: the letters stood for them, and only option a earned capital back.
const oldDials = JSON.parse(show('model/dials.json')), oldParams = JSON.parse(show('model/params.json'));
for (const d of Object.values<any>(decisions)) for (const [l, o] of Object.entries<any>(d.options)) o.role = LETTER_ROLES[l];
oldParams.optionRoles = legacyOptionRoles(oldParams);
for (const c of Object.values<any>(oldParams.capitalSettings)) c.winFor = ['bold'];
const model = assembleModel(decisions, parse(show('content/dials.yaml')).dials,
  { ...oldDials, ids: oldDials.start.map((_: number, i: number) => String(i + 1)), radius: oldParams.endingRadius }, { ...oldParams, ...LEGACY_WORLD });
const q = (x: number) => Math.floor(x * 1e6 + 0.3141);
const P = makePlayers(model);

function trace(kind: string, i: number): string {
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

describe('the decision files play the same games as the old model', () => {
  for (const [kind, hashes] of Object.entries<string[]>(fx.games)) {
    it(`${kind}: ${hashes.length} games with the same rolls, outcomes and ending`, () => {
      expect(trace(kind, 0)).toBe(fx.examples[kind][0]);
      const differ = hashes.map((h, i) => (createHash('sha256').update(trace(kind, i)).digest('hex').slice(0, 16) === h ? -1 : i)).filter((i) => i >= 0);
      expect(differ, `games that differ (seed = index + 1)`).toEqual([]);
    });
  }
});
