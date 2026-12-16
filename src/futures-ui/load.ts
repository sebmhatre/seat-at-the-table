// Reads the AI Futures files in the browser (build plan step 6), as scripts/lib/futures.ts does in Node, and builds
// the model. Vite bundles the YAML at build time and reloads the page when a file is saved. The trial tuning
// (design/levers/wall-strategic-strong.json, with the candidate surprises and tipping points) is on, as in the text
// play; add ?rules=files to the address to play the files alone.
import { parse } from 'yaml';
import { applyPatch, buildModel, type FuturesModel } from '../futures/model.ts';
import trial from '../../games/ai-futures/design/levers/wall-strategic-strong.json';

const raw = import.meta.glob('../../games/ai-futures/{content,model}/**/*.yaml', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const file = (rel: string) => { const k = Object.keys(raw).find((p) => p.endsWith(`/ai-futures/${rel}`)); return k ? parse(raw[k]) : undefined; };

export function loadModel(rules = new URLSearchParams(location.search).get('rules') ?? 'trial'): FuturesModel {
  const decisions: Record<string, any> = {};
  for (const [p, text] of Object.entries(raw).sort(([a], [b]) => a.localeCompare(b)))
    if (p.includes('/content/decisions/')) decisions[p.slice(p.lastIndexOf('/') + 1).replace(/\.yaml$/, '')] = parse(text);
  const m = buildModel({
    world: file('content/world.yaml'), loops: file('content/loops.yaml'), scenarios: file('content/scenarios.yaml'),
    groups: file('content/groups.yaml'), endings: file('content/endings.yaml'), commitments: file('content/commitments.yaml'),
    rules: file('model/rules.yaml'), ui: file('content/ui.yaml'), starts: file('content/starts.yaml'), quotes: file('content/quotes.yaml'), decisions,
  });
  if (rules === 'trial') applyPatch(m, trial as Record<string, unknown>);
  return m;
}

// The picture slots (content/images.yaml): each slot's drawing and its alt text.
export const images: Record<string, { draw: string; alt: string; theme?: string }> = file('content/images.yaml')?.slots ?? {};
// The picture themes' names (content/images.yaml themes), shown on decision screens.
export const themes: Record<string, string> = file('content/images.yaml')?.themes ?? {};
