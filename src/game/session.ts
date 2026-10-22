// A game in progress: the seeded engine plus the list of choices, which is all a save needs.
import { rawContent } from '../content/index.ts';
import { makeEngine, model, replay, type ChoiceResult, type Engine, type Label } from '../engine/index.ts';
import { readStore, removeStore, writeStore } from './storage.ts';

// Version stamp: a hash of every content and model file. A save from another version is discarded.
function hash(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(36);
}
export const VERSION = hash(
  Object.keys(rawContent).sort().map((k) => k + '\n' + rawContent[k]).join('\n') + JSON.stringify(model));

export interface Save { version: string; seed: number; choices: Label[] }

export class Session {
  engine: Engine;
  seed: number;
  choices: Label[] = [];
  last: ChoiceResult | null = null;

  constructor(seed: number, engine?: Engine, choices: Label[] = [], last: ChoiceResult | null = null) {
    this.seed = seed;
    this.engine = engine ?? makeEngine(model, seed);
    if (!engine) this.engine.startEra(1);
    this.choices = choices;
    this.last = last;
  }

  choose(lab: Label): ChoiceResult {
    const res = this.engine.choose(lab);
    this.choices.push(lab);
    this.last = res;
    this.save();
    return res;
  }

  save() { writeStore('save', { version: VERSION, seed: this.seed, choices: this.choices } satisfies Save); }
}

export const newSeed = () => Math.floor(Math.random() * 1e9) + 1;
export const clearSave = () => removeStore('save');

export type SaveStatus = { kind: 'none' } | { kind: 'ok'; save: Save } | { kind: 'stale' };
export function checkSave(): SaveStatus {
  const s = readStore<Save>('save');
  if (!s || typeof s.seed !== 'number' || !Array.isArray(s.choices) || !s.choices.length) return { kind: 'none' };
  if (s.version !== VERSION) return { kind: 'stale' };
  return { kind: 'ok', save: s };
}

// Rebuild a saved game by replaying its choices, then move past the last decision.
export function resume(save: Save): Session | null {
  try {
    const { engine, last } = replay(model, save.seed, save.choices);
    const s = new Session(save.seed, engine, save.choices.slice(), last);
    if (!last?.lostNow) engine.advance();
    return s;
  } catch {
    return null;
  }
}

// #seed=123 in the address starts a game with that seed.
export function seedFromHash(hash: string): number | null {
  const m = hash.match(/seed=(\d+)/);
  return m ? Number(m[1]) : null;
}
