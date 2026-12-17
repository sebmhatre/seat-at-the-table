// node scripts/futures-code.ts <code>
// Replays a tester's game from the code on their ending screen (src/futures-ui/code.ts), with the trial tuning as in
// the browser, and prints each choice and its result, the surprises, the elections and the ending. A developer tool.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './lib/game.ts';
import { applyPatch, loadFutureFiles } from './lib/futures.ts';
import { buildModel } from '../src/futures/model.ts';
import { makeGame } from '../src/futures/core.ts';
import { ending } from '../src/futures/ending.ts';
import { readCode } from '../src/futures-ui/code.ts';

const code = process.argv[2];
if (!code) throw new Error('Give a game code, e.g. node scripts/futures-code.ts wall/123/A.B+1.C');
const D = join(ROOT, 'games', 'ai-futures');
const m = buildModel(loadFutureFiles(D));
applyPatch(m, JSON.parse(readFileSync(join(D, 'design', 'levers', 'wall-strategic-strong.json'), 'utf8')));
const c = readCode(code);
const g = makeGame(m, c.seed, { world: c.world });
for (const x of c.choices) g.choose(x);
const st = g.st;
console.log(`World: ${m.starts.worlds[c.world]?.name ?? c.world} · seed ${c.seed} · ${c.choices.length} choices`);
for (const p of st.played) console.log(`  stage ${p.stage}  ${m.decisions[p.decision].title}: ${m.options[p.option].label} → ${p.result}${p.extra ? ` (backed +${p.extra})` : ''}`);
for (const o of st.occurred) console.log(`  stage ${o.stage}  ${m.decisions[o.id].title}${'ready' in o ? (o.ready ? ' (ready)' : ' (not ready)') : ''}`);
for (const e of st.elections) console.log(`  election after stage ${e.stage}: ${e.result} (mood ${e.mood.toFixed(2)})`);
if (g.current().t !== 'end') console.log(`  The game stopped at stage ${st.stage}, before the end.`);
else { const e = ending(m, st, []); console.log(`Ending: ${m.endings.named.find((x: any) => x.id === e.named)?.title ?? e.scenario} · position ${e.position}${e.removed ? ` · lost the post after stage ${e.removedAt}` : ''}`); }
