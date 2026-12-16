// Reads an AI Futures game's files (content/*.yaml, content/decisions/*.yaml, model/rules.yaml) for the scripts and
// tests. The browser will read the same files through Vite when the screens are built (build plan step 6).
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import type { FutureFiles } from '../../src/futures/model.ts';

// True when a game folder uses the AI Futures model core (model/rules.yaml says kind: futures).
export function isFuturesGame(gameDir: string): boolean {
  const p = join(gameDir, 'model', 'rules.yaml');
  return existsSync(p) && /^kind:\s*futures\s*$/m.test(readFileSync(p, 'utf8'));
}

export function loadFutureFiles(gameDir: string): FutureFiles {
  const read = (...p: string[]) => { const f = join(gameDir, ...p); return existsSync(f) ? parse(readFileSync(f, 'utf8')) : undefined; };
  const decisions: Record<string, any> = {};
  const dir = join(gameDir, 'content', 'decisions');
  if (existsSync(dir)) for (const f of readdirSync(dir).filter((x) => x.endsWith('.yaml')).sort())
    decisions[f.replace(/\.yaml$/, '')] = parse(readFileSync(join(dir, f), 'utf8'));
  return {
    world: read('content', 'world.yaml'), loops: read('content', 'loops.yaml'), scenarios: read('content', 'scenarios.yaml'),
    groups: read('content', 'groups.yaml'), endings: read('content', 'endings.yaml'), commitments: read('content', 'commitments.yaml'),
    rules: read('model', 'rules.yaml'), ui: read('content', 'ui.yaml'), starts: read('content', 'starts.yaml'), quotes: read('content', 'quotes.yaml'), decisions,
  };
}

// Applies a patch of dotted paths to a built model ({"rules.surprises.drawChance": 1, ...}), as the studies do, and
// returns it. Used to play the game with trial tuning that is not yet in the files.
export function applyPatch<T>(model: T, patch: Record<string, unknown>): T {
  for (const [path, value] of Object.entries(patch)) {
    const keys = path.split('.'); let o: any = model;
    for (const k of keys.slice(0, -1)) o = o[k];
    o[keys[keys.length - 1]] = value;
  }
  return model;
}
