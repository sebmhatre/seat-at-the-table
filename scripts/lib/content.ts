// Loads content/ (YAML) and model/ (JSON) from disk for the check scripts, and lists every line of text.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { parse } from 'yaml';

export const ROOT = join(import.meta.dirname, '..', '..');

export type Files = Record<string, any>; // relative path -> parsed file

export function loadContent(dir = join(ROOT, 'content')): { files: Files; errors: string[] } {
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
          errors.push(`content/${rel} is not valid YAML: ${(e as Error).message.split('\n')[0]}`);
        }
      }
    }
  };
  if (existsSync(dir)) walk(dir);
  return { files, errors };
}

export function loadModel(dir = join(ROOT, 'model')) {
  const read = (f: string) => JSON.parse(readFileSync(join(dir, f), 'utf8'));
  return { dials: read('dials.json'), cards: read('cards.json'), events: read('events.json'), params: read('params.json') };
}

export const debatesOf = (files: Files) =>
  Object.fromEntries(Object.entries(files).filter(([k]) => k.startsWith('debates/')).map(([k, v]) => [k.slice(8, -5), v]));
export const eventsOf = (files: Files) =>
  Object.fromEntries(Object.entries(files).filter(([k]) => k.startsWith('events/')).map(([k, v]) => [k.slice(7, -5), v]));

// Keys whose string values are ids, settings or file names, not text shown to players.
const NOT_TEXT = new Set(['id', 'kind', 'file', 'transition', 'image', 'debates', 'trend', 'draw', 'style', 'settings']);

export interface TextLine {
  file: string; // e.g. debates/N1.yaml
  path: string; // e.g. options.a.success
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
      for (const [k, x] of Object.entries(v)) walk(file, x, [...path, k], skip || NOT_TEXT.has(k));
  };
  for (const [file, data] of Object.entries(files)) walk(file, data, [], false);
  return out;
}

export const where = (l: { file: string; path: string }) => `content/${l.file} at ${l.path}`;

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
