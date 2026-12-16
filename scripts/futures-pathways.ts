// node scripts/futures-pathways.ts [--games 250] [--out review/ai-futures-pathways.json]
// Narrative pathways for AI Futures (owner's request, 16 December 2026): every game from the common start to an
// ending, recorded stage by stage (each decision and its result, the surprise or tipping point and whether the world
// was ready, where the world stood, the warning, trouble from groups, removal), then analysed for patterns.
// It uses the fewest starting points that reach every ending between them (design/start-worlds.md), the trial tuning
// (design/levers/wall-strategic-strong.json) and every candidate surprise and tipping point. A developer tool.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './lib/game.ts';
import { patched, apply } from './futures-starts.ts';
import { makeGame } from '../src/futures/core.ts';
import { ending } from '../src/futures/ending.ts';
import { PLAYERS, seeker, type Player } from '../src/futures/play.ts';
import { mulberry32 } from '../src/engine/rng.ts';

const arg = (n: string, d: string) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : d; };
const GAMES = Number(arg('games', '250'));
const OUT = arg('out', join(ROOT, 'review', 'ai-futures-pathways.json'));
const LEV = join(ROOT, 'games', 'ai-futures', 'design', 'levers');

export const STARTS: Record<string, { name: string; start: Record<string, number> }> = {
  A: { name: 'Start A: scientific barriers low', start: { CS: 1.75, Q: 3.25, FC: 5, Fin: 4.75, GT: 2 } },
  B: { name: 'Start B: cooperation stronger, AI more capable', start: { GK: 2.75, Q: 3 } },
};
const ENDINGS = ['S1', 'S2', 'S5', 'S6', 'S7', 'S8'];
const ENVS = ['tractable', 'persistent', 'uneven'];

export interface Stage {
  stage: number;
  home: { id: string; opt: string; result: string };
  table: { id: string; opt: string; result: string };
  event: { id: string; tipping: boolean; ready: boolean | null; response: string; result: string | null } | null;
  scenario: string; between: string | null; warning: number; G: number; F: number; C: number;
  trouble: string[]; help: string[]; removed: boolean;
}
export interface Pathway { start: string; env: string; player: string; seed: number; stages: Stage[]; ending: ReturnType<typeof ending>; election: string | null; elections: { stage: number; result: string; mood: number }[]; ratified: string[]; failedRatification: string[]; broken: string[] }

export function playPathway(m: any, startKey: string, env: string, playerName: string, seed: number): Pathway {
  const mm = apply(m, STARTS[startKey].start);
  const player: Player = ENDINGS.includes(playerName) ? seeker(mm, playerName) : PLAYERS[playerName](mulberry32(seed + 7));
  const g = makeGame(mm, seed, { environment: env });
  const stages: Stage[] = [];
  let cur: Partial<Stage> = {};
  for (let guard = 0; guard < 100; guard++) {
    const s = g.current();
    if (s.t === 'end') break;
    const choice = g.st.removed ? g.autoChoice() : player(s, g);
    const placesBefore = g.st.places.length, stage = g.st.stage;
    const r = g.choose(choice);
    if (s.t === 'decision') cur[s.level] = { id: s.id, opt: choice, result: r.result! };
    if (s.t === 'surprise' && !(cur.event?.tipping && mm.decisions[s.id].election)) {   // a tipping point outranks the election that follows it
      const d = mm.decisions[s.id], occ = g.st.occurred.find((o: any) => o.id === s.id && o.stage === stage);
      cur.event = { id: s.id, tipping: d.tipping, ready: d.tipping ? !!occ?.ready : null, response: choice, result: r.result };
    }
    if (g.st.places.length > placesBefore) {
      const p = g.st.places[g.st.places.length - 1];
      const ids = Object.keys(mm.groups);
      stages.push({
        stage, home: cur.home!, table: cur.table!, event: cur.event ?? null,
        scenario: p.scenario, between: p.between, warning: p.warning, G: p.G, F: p.F, C: p.C,
        trouble: ids.filter((id) => g.st.troubleAt[id] === stage), help: ids.filter((id) => g.st.helpAt[id] === stage),
        removed: g.st.removed,
      });
      cur = {};
    }
  }
  return { start: startKey, env, player: playerName, seed, stages, ending: ending(mm, g.st), election: g.st.election, elections: g.st.elections, ratified: g.st.ratified, failedRatification: g.st.failedRatification, broken: g.st.broken };
}

if (import.meta.main) {
  const m = patched(JSON.parse(readFileSync(join(LEV, 'wall-strategic-strong.json'), 'utf8')));
  const out: Pathway[] = [];
  const players = [...ENDINGS, 'random', 'readsOdds'];
  for (const start of Object.keys(STARTS)) for (const env of ENVS) for (const p of players)
    for (let i = 0; i < GAMES; i++) out.push(playPathway(m, start, env, p, 70_000 + i));
  writeFileSync(OUT, JSON.stringify(out));
  console.log(`${out.length} pathways written to ${OUT}`);
}
