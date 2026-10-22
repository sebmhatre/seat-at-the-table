// Smoke test: plays one random game and prints the ending to the console. No styling.
import { content } from './content/index.ts';
import { model, mulberry32, playGame, PLAYERS } from './engine/index.ts';

const seed = Number(new URLSearchParams(location.search).get('seed')) || Math.floor(Math.random() * 1e9);
const result = playGame(model, seed, PLAYERS.random(mulberry32(seed ^ 0x5eed)));
const e = result.ending;
const name = content.futures[e.nearest].name;

console.log(`[smoke] seed ${seed}`);
console.table(result.hist.map((h) => ({ era: h.era, kind: h.kind, id: h.id, choice: h.lab, outcome: h.lab === 'c' ? '-' : h.out, autopilot: h.auto })));
console.log(`[smoke] decisions ${result.decisions}, capital ${result.cap}, seat lost ${result.lost}`);
console.log(`[smoke] ending: ${name} (${e.nearest}, ${e.kind})`);
document.getElementById('out')!.textContent = JSON.stringify({ seed, nearest: e.nearest, name, kind: e.kind, decisions: result.decisions, lost: result.lost });
