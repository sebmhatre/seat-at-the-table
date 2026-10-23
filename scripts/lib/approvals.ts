// Reads docs/approved-wording.yaml and answers "is this text approved?" for the wording and content checks.
// Options (a, b, c of each debate and event) are approved by id with a fingerprint of all their text, so the
// whole option is approved at once and any later change to it shows up as unapproved.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { ROOT } from './content.ts';

export interface Approvals {
  edits: { path: string; old: string; new: string; file?: string; at?: string }[];
  removed: { path: string; reason: string }[];
  added?: { file: string; path: string; text: string }[];
  options?: Record<string, Partial<Record<'a' | 'b' | 'c', string>>>; // N1: { a: fingerprint, ... }
}

export const OPTION_TEXT = ['label', 'price', 'backers', 'case', 'success', 'partial', 'failure', 'result'];

// A short, stable fingerprint of an option's text fields.
export function fingerprint(option: Record<string, unknown>): string {
  const text = OPTION_TEXT.map((k) => `${k}=${typeof option?.[k] === 'string' ? option[k] : ''}`).join('\n');
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(16).padStart(8, '0');
}

export function loadApprovals(): Approvals {
  return parse(readFileSync(join(ROOT, 'docs', 'approved-wording.yaml'), 'utf8'));
}

// Is the option with this id (e.g. "N1.c") approved exactly as it now reads?
export function optionApproved(A: Approvals, key: string, option: Record<string, unknown>): boolean {
  const [id, lab] = key.split('.') as [string, 'a' | 'b' | 'c'];
  return !!option && A.options?.[id]?.[lab] === fingerprint(option);
}

// Is this line of content approved new or edited wording? (file is under content/, path as in textLines)
export function lineApproved(A: Approvals, files: Record<string, any>, file: string, path: string, text: string): boolean {
  if ((A.added ?? []).some((a) => a.file === file && a.path === path && a.text === text)) return true;
  if (A.edits.some((e) => e.file === file && e.at === path && e.new === text)) return true;
  const m = (file.match(/^(debates|events)\/(.+)\.yaml$/) ?? []) as string[];
  const o = path.match(/^options\.([abc])\./);
  if (m[2] && o) return optionApproved(A, `${m[2]}.${o[1]}`, files[file]?.options?.[o[1]]);
  return false;
}
