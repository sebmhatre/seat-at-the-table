// Loads content/ (YAML) and model/ (JSON) from disk for the check scripts, and lists every line of text.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { parse } from 'yaml';
import { buildModel } from '../../src/engine/decisions.ts';
import type { Model } from '../../src/engine/types.ts';

import { CONTENT, CONTENT_DIR, MODEL_DIR, ROOT } from './game.ts';
export { ROOT };

export type Files = Record<string, any>; // relative path -> parsed file

export function loadContent(dir = CONTENT_DIR): { files: Files; errors: string[] } {
  const files: Files = {};
  const errors: string[] = [];
  const walk = (d: string) => {
    for (const name of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, name.name);
      if (name.isDirectory()) walk(p);
      else if (name.name.endsWith('.yaml')) {
        const rel = relative(dir, p);
        try {
          files[rel] = parse(readFileSync(p, 'utf8'));
        } catch (e) {
          errors.push(`${CONTENT}/${rel} is not valid YAML: ${(e as Error).message.split('\n')[0]}`);
        }
      }
    }
  };
  if (existsSync(dir)) walk(dir);
  return { files, errors };
}

// The decision files (content/decisions/<id>.yaml), keyed by file name.
export const decisionsOf = (files: Files): Record<string, any> =>
  Object.fromEntries(Object.entries(files).filter(([k]) => k.startsWith('decisions/')).map(([k, v]) => [k.slice(10, -5), v]));
export const debatesOf = (files: Files) => Object.fromEntries(Object.entries(decisionsOf(files)).filter(([, d]) => d?.type !== 'event'));
export const eventsOf = (files: Files) => Object.fromEntries(Object.entries(decisionsOf(files)).filter(([, d]) => d?.type === 'event'));

// The engine's model, built from the decision files and model/ as the game builds it. Throws a plain-English
// error if a decision names a dial that does not exist.
export function loadModel(files: Files = loadContent().files, dir = MODEL_DIR): Model {
  return buildModel(decisionsOf(files), files['dials.yaml']?.dials ?? {}, files['futures.yaml']?.futures ?? {}, loadParams(dir));
}
// The game's rules file (model/rules.yaml), as written (categories by id, rules with on: true or false).
export const loadParams = (dir = MODEL_DIR) => parse(readFileSync(join(dir, 'rules.yaml'), 'utf8'));

// Keys whose string values are ids, settings or file names, not text shown to players.
const NOT_TEXT = new Set(['id', 'kind', 'file', 'transition', 'image', 'debates', 'trend', 'draw', 'style', 'settings',
  'type', 'condition', 'second_look', 'resilience_dial', 'likelihood', 'sets', 'when', 'role']);
// In decision files, effects hold numbers or effect words from the scales ("up some"), not text shown to players.
const NOT_TEXT_IN_DECISIONS = new Set(['effects', 'shock_effects']);

export interface TextLine {
  file: string; // e.g. decisions/N1.yaml
  path: string; // e.g. options.a.outcomes.success.story
  text: string;
  key: string; // the last key, e.g. success
}

export function textLines(files: Files): TextLine[] {
  const out: TextLine[] = [];
  const walk = (file: string, v: unknown, path: string[], skip: boolean) => {
    if (typeof v === 'string') {
      if (!skip && v.trim()) out.push({ file, path: path.join('.'), text: v, key: path[path.length - 1] ?? '' });
    } else if (Array.isArray(v)) v.forEach((x, i) => walk(file, x, [...path, String(i)], skip));
    else if (v && typeof v === 'object')
      for (const [k, x] of Object.entries(v)) walk(file, x, [...path, k], skip || NOT_TEXT.has(k) || (file.startsWith('decisions/') && NOT_TEXT_IN_DECISIONS.has(k)));
  };
  for (const [file, data] of Object.entries(files)) walk(file, data, [], false);
  return out;
}

export const where = (l: { file: string; path: string }) => `${CONTENT}/${l.file} at ${l.path}`;

// Closest id for "did you mean" hints.
export function closest(word: string, options: string[]): string | null {
  const d = (a: string, b: string) => {
    const m = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 1; j <= b.length; j++) m[0][j] = j;
    for (let i = 1; i <= a.length; i++)
      for (let j = 1; j <= b.length; j++)
        m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1].toLowerCase() === b[j - 1].toLowerCase() ? 0 : 1));
    return m[a.length][b.length];
  };
  let best: string | null = null, bd = Infinity;
  for (const o of options) { const x = d(word, o); if (x < bd) { bd = x; best = o; } }
  return bd <= Math.max(2, Math.floor(word.length / 3)) ? best : null;
}
