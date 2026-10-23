// ANALYSIS ONLY. Players, a seeded game runner and summaries for the session 3 assessments.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { makeEngine as realEngine } from '../../src/engine/engine.ts';
import { mulberry32, type Rng } from '../../src/engine/rng.ts';
import type { FutureId, Label, Model, Step } from '../../src/engine/types.ts';
import { makeEngine, type Knobs } from './engine-variant.ts';

export const ROOT = join(import.meta.dirname, '..', '..');
export const FUT: FutureId[] = ['Steered', 'Fortress', 'Hollow', 'Crisis'];

export function loadModel(): Model {
  const r = (f: string) => JSON.parse(readFileSync(join(ROOT, 'model', `${f}.json`), 'utf8'));
  return { dials: r('dials'), cards: r('cards'), events: r('events'), params: r('params') } as Model;
}

type Choice = Extract<Step, { t: 'card' | 'event' }>;
type Eng = ReturnType<typeof makeEngine>;
export type Player = (step: Choice, e: Eng, rng: Rng) => Label;

// Expected distance to a target future after taking an option (as sim6.expected_dist).
function expectedDist(e: Eng, M: Model, step: Choice, lab: Label, target: FutureId) {
  const o = step.options.find((x) => x.lab === lab)!;
  const S = M.dials.scenarios[target];
  const outs: [number, number][] = o.p >= 1 ? [[1, 1]] : [[o.p, 1], [(1 - o.p) * 0.4, 0.5], [(1 - o.p) * 0.6, 0]];
  let tot = 0;
  for (const [pr, f] of outs) if (pr > 0) tot += pr * e.dist(e.applyEffects(e.st.D, o.eff, o.cond, lab, f, step.t === 'event'), S);
  return tot;
}
export const bestFor = (e: Eng, M: Model, step: Choice, target: FutureId): Label => {
  let best: Label = 'b', bd = Infinity;
  for (const lab of ['a', 'b', 'c'] as Label[]) { const d = expectedDist(e, M, step, lab, target); if (d < bd - 1e-12) { bd = d; best = lab; } }
  return best;
};
export const optionScores = (e: Eng, M: Model, step: Choice, target: FutureId = 'Steered') =>
  (['a', 'b', 'c'] as Label[]).map((l) => expectedDist(e, M, step, l, target));

const rand: Player = (_s, _e, r) => (['a', 'b', 'c'] as Label[])[Math.floor(r() * 3)];
export function players(M: Model): Record<string, Player> {
  const expertFor = (t: FutureId): Player => (s, e) => bestFor(e, M, s, t);
  const thoughtful = (q: number, t: FutureId = 'Steered'): Player => (s, e, r) => (r() < q ? expertFor(t)(s, e, r) : rand(s, e, r));
  return {
    random: rand,
    typical: (_s, _e, r) => { const u = r(); return u < 0.3 ? 'a' : u < 0.8 ? 'b' : 'c'; },
    bold: () => 'a',
    modest: () => 'b',
    readsOdds: (s) => (s.options.find((o) => o.lab === 'a')!.p > 0.6 ? 'a' : 'b'), // bold when "Likely" or "Very likely"
    thoughtful50: thoughtful(0.5),
    thoughtful70: thoughtful(0.7),
    expert: expertFor('Steered'),
    fortressSeeker70: thoughtful(0.7, 'Fortress'),
    hollowSeeker70: thoughtful(0.7, 'Hollow'),
  };
}

export interface RunOpts {
  knobs?: Knobs;
  // Replace the player's choice: e.g. force option c on one trend's debates.
  override?: (step: Choice, lab: Label) => Label;
  onChoice?: (step: Choice, lab: Label, e: Eng) => void;
}

export interface Summary { nearest: Record<FutureId, number>; clearlySteered: number; clearly: Record<FutureId, number>; lost: number; n: number }

export function run(M: Model, player: Player, n: number, opts: RunOpts = {}): Summary {
  const near = { Steered: 0, Fortress: 0, Hollow: 0, Crisis: 0 }, clearly = { ...near };
  let lost = 0;
  for (let i = 0; i < n; i++) {
    const e = makeEngine(M, i + 1, { knobs: opts.knobs });
    const r = mulberry32(1_000_000 + i);
    e.startEra(1);
    for (let g = 0; g < 400; g++) {
      const c = e.current();
      if (c.t === 'end') break;
      if (c.t === 'card' || c.t === 'event') {
        let lab = player(c, e, r);
        if (opts.override) lab = opts.override(c, lab);
        opts.onChoice?.(c, lab, e);
        const res = e.choose(lab);
        e.advance();
        if (res.lostNow) { e.autoFinish(); break; }
      } else e.advance();
    }
    const en = e.ending();
    near[en.nearest]++;
    if (en.kind === 'clearly') clearly[en.nearest]++;
    if (e.st.lost) lost++;
  }
  const pct = (x: number) => Math.round((1000 * x) / n) / 10;
  return {
    nearest: Object.fromEntries(FUT.map((f) => [f, pct(near[f])])) as Record<FutureId, number>,
    clearly: Object.fromEntries(FUT.map((f) => [f, pct(clearly[f])])) as Record<FutureId, number>,
    clearlySteered: pct(clearly.Steered), lost: pct(lost), n,
  };
}

// The variant must match the real engine when no knobs are set.
export function checkVariant(M: Model) {
  for (let i = 1; i <= 300; i++) {
    const a = realEngine(M, i), b = makeEngine(M, i);
    const r1 = mulberry32(i), r2 = mulberry32(i);
    a.startEra(1); b.startEra(1);
    for (let g = 0; g < 400; g++) {
      const c1 = a.current(), c2 = b.current();
      if (c1.t === 'end' || c2.t === 'end') { if (c1.t !== c2.t) throw new Error('variant differs'); break; }
      if (c1.t === 'card' || c1.t === 'event') {
        const l = (['a', 'b', 'c'] as Label[])[Math.floor(r1() * 3)]; r2();
        const x = a.choose(l), y = b.choose(l);
        if (x.out !== y.out || x.after.join() !== y.after.join()) throw new Error(`variant differs at seed ${i}`);
        a.advance(); b.advance();
        if (x.lostNow) { a.autoFinish(); b.autoFinish(); break; }
      } else { a.advance(); b.advance(); }
    }
    if (a.ending().nearest !== b.ending().nearest || a.st.D.join() !== b.st.D.join()) throw new Error(`variant differs at seed ${i}`);
  }
}

export const table = (rows: [string, Summary][]) =>
  ['| Player | Steered | Fortress | Hollow | Crisis | Clearly Steered | Lost seat |', '|---|---|---|---|---|---|---|',
    ...rows.map(([n, s]) => `| ${n} | ${s.nearest.Steered} | ${s.nearest.Fortress} | ${s.nearest.Hollow} | ${s.nearest.Crisis} | ${s.clearlySteered} | ${s.lost} |`)].join('\n');
