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

// applyPatch lives in the model core so the browser can use it too.
export { applyPatch } from '../../src/futures/model.ts';
