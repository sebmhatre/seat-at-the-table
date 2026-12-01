// Loads every YAML file in the game's content/ folder (@game: see vite.config.ts) at build time. Vite reloads
// the page when a file is saved.
import { parse } from 'yaml';

const raw = import.meta.glob('@game/content/**/*.yaml', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
// A file's path inside content/, for example decisions/N1.yaml.
const rel = (path: string) => path.slice(path.lastIndexOf('/content/') + 9);

const files: Record<string, any> = {};
for (const [path, text] of Object.entries(raw)) files[rel(path)] = parse(text);

// The raw text of every content file, keyed by path (used for the save version stamp).
export const rawContent: Record<string, string> = Object.fromEntries(
  Object.entries(raw).map(([path, text]) => [rel(path), text]));

const byFolder = (folder: string) =>
  Object.fromEntries(Object.entries(files).filter(([k]) => k.startsWith(folder + '/')).map(([, v]) => [v.id, v]));

export const content = {
  ui: files['ui.yaml'],
  story: files['story.yaml'],
  trends: files['trends.yaml'],
  eras: files['eras.yaml'],
  clusters: files['clusters.yaml'],
  dials: files['dials.yaml'].dials,
  capital: files['capital.yaml'].capital,
  futures: files['futures.yaml'].futures,
  ending: files['ending.yaml'].ending,
  images: files['images.yaml'].slots,
  // Every debate and event: its words and its mechanics (content/decisions/<id>.yaml, docs/how-to-edit.md).
  decisions: byFolder('decisions'),
};

export type Content = typeof content;

// Fill {name}-style placeholders in a line of text.
export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{([a-z]+)\}/gi, (m, k) => (k in values ? String(values[k]) : m));
