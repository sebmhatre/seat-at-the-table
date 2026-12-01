// Reads review/approved-wording.yaml (in the game folder) and answers "is this text approved?" for the wording and content checks.
// Options (a, b, c of each debate and event) are approved by id with a fingerprint of all their text, so the
// whole option is approved at once and any later change to it shows up as unapproved.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { REVIEW_DIR } from './game.ts';
import { legacyView } from './decision-text.ts';

export interface Approvals {
  edits: { path: string; old: string; new: string; file?: string; at?: string }[];
  removed: { path: string; reason: string }[];
  added?: { file: string; path: string; text: string }[];
  options?: Record<string, Record<string, string>>; // N1: { a: fingerprint, ... }
  prototype?: boolean; // false: a game with no prototype wording to compare with (every line approved as it reads)
}

export const OPTION_TEXT = ['label', 'price', 'backers', 'case', 'success', 'partial', 'failure', 'result'];

// A short, stable fingerprint of an option's text fields.
// Text added in session 6 (headline, legacy and extra lines, under "+" keys; see scripts/lib/decision-text.ts)
// counts only when present, so options approved before it keep their fingerprints.
export function fingerprint(option: Record<string, unknown>): string {
  const extra = Object.keys(option ?? {}).filter((k) => k.startsWith('+')).sort().map((k) => `${k}=${option[k]}`);
  const text = [...OPTION_TEXT.map((k) => `${k}=${typeof option?.[k] === 'string' ? option[k] : ''}`), ...extra].join('\n');
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(16).padStart(8, '0');
}

export function loadApprovals(): Approvals {
  return parse(readFileSync(join(REVIEW_DIR, 'approved-wording.yaml'), 'utf8'));
}

// Is the option with this id (e.g. "N1.c") approved exactly as it now reads?
export function optionApproved(A: Approvals, key: string, option: Record<string, unknown>): boolean {
  const [id, lab] = key.split('.') as [string, string];
  return !!option && A.options?.[id]?.[lab] === fingerprint(option);
}

// Is this line of content approved new or edited wording? (file is under content/, path as in textLines)
export function lineApproved(A: Approvals, files: Record<string, any>, file: string, path: string, text: string): boolean {
  if ((A.added ?? []).some((a) => a.file === file && a.path === path && a.text === text)) return true;
  if (A.edits.some((e) => e.file === file && e.at === path && e.new === text)) return true;
  const m = (file.match(/^decisions\/(.+)\.yaml$/) ?? []) as string[];
  const o = path.match(/^options\.([a-z][a-z0-9_]*)\./);
  if (m[1] && o) return optionApproved(A, `${m[1]}.${o[1]}`, legacyView(files[file])?.options?.[o[1]]);
  return false;
}
