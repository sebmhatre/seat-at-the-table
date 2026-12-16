// node scripts/futures-select.ts <search.json> [--patch file.json] [--size 8] [--confirm 100] [--out file.json]
// Picks the curated set of AI Futures starts from a start search (scripts/futures-starts.ts), as the owner asked
// (15 December 2026): (a) between them the starts cover every ending, (b) some starts reach more than three endings,
// (c) the starts reach different combinations of endings. Every chosen start reaches at least three. Ties go to the
// start closest to today. Each chosen start is then replayed with fresh seeds and more games to confirm its endings.
import { readFileSync, writeFileSync } from 'node:fs';
import { evaluate, patched, SCEN, STEER } from './futures-starts.ts';

const arg = (n: string, d: string) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : d; };
const data = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const SIZE = Number(arg('size', '8')), CONFIRM = Number(arg('confirm', '100'));
const m = patched(process.argv.includes('--patch') ? JSON.parse(readFileSync(arg('patch', ''), 'utf8')) : {});

type C = { start: Record<string, number>; steerable: string[]; possible: string[]; realism: number; place: string; confirm?: any };
// A start world reaches three endings or more, and (with --principal) not all six (T17).
const MAX = process.argv.includes('--principal') ? 5 : 99;
// Endings are worked out again at this run's --steer from the search's games, so one search serves any bar.
for (const c of data.stage2) { const per = c.games / (Object.keys(c.byPlayer).length); c.steerable = SCEN.filter((s) => (c.byPlayer[s]?.[s] ?? 0) / per >= STEER); }
const pool: C[] = data.stage2.filter((c: C) => c.steerable.length >= 3 && c.steerable.length <= MAX);
const chosen: C[] = [], rejected = new Set<C>();
// Endings a start is credited with: its confirmed endings once replayed, its search endings before.
const ends = (c: C) => (c.confirm ? c.confirm.steerable : c.steerable) as string[];
const covered = () => new Set(chosen.flatMap(ends));
const combos = () => new Set(chosen.map((c) => ends(c).join(',')));
const better = (a: C, b: C, key: (c: C) => number) => key(a) > key(b) || (key(a) === key(b) && a.realism < b.realism);
// Picks the best start by key, replays it with fresh seeds, and keeps it only if it still reaches three endings
// and still adds what it was picked for.
const pick = (key: (c: C) => number, ok: (c: C) => boolean): boolean => {
  for (;;) {
    let best: C | null = null;
    for (const c of pool) if (!chosen.includes(c) && !rejected.has(c) && ok(c) && key(c) > 0 && (!best || better(c, best, key))) best = c;
    if (!best) return false;
    best.confirm = evaluate(m, best.start, CONFIRM, 50_000);
    if (best.confirm.steerable.length >= 3 && best.confirm.steerable.length <= MAX && key(best) > 0 && ok(best)) { chosen.push(best); return true; }
    rejected.add(best);
  }
};
// (b) the start with the most endings; (a) then cover the endings not yet reached; (c) then new combinations.
console.log(`${pool.length} starts reach three or more endings in the search. Confirming each pick with ${CONFIRM} games per player and environment…`);
pick((c) => ends(c).length, () => true);
while (chosen.length < SIZE && pick((c) => ends(c).filter((s) => !covered().has(s)).length, () => true));
while (chosen.length < SIZE && pick((c) => ends(c).length, (c) => !combos().has(ends(c).join(','))));
const confirmed = chosen as (C & { confirm: any })[];
console.log(`Chose ${chosen.length}; ${rejected.size} picks dropped on replay.`);
for (const c of confirmed) console.log(`  ${c.confirm.steerable.join(' ')} (possible ${c.confirm.possible.join(' ')})  realism ${c.realism.toFixed(2)}  start ${c.place}`);
const all = new Set(confirmed.flatMap((c) => c.confirm.steerable));
console.log(`Covered after confirmation: ${SCEN.filter((s) => all.has(s)).join(' ')}; missing: ${SCEN.filter((s) => !all.has(s)).join(' ') || 'none'}`);
writeFileSync(arg('out', process.argv[2].replace(/\.json$/, '-set.json')), JSON.stringify(confirmed.map(({ confirm, ...c }) => ({ ...c, confirm: { steerable: confirm.steerable, possible: confirm.possible, all: confirm.all, byPlayer: confirm.byPlayer, games: confirm.games } })), null, 1));
