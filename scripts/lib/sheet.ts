// The decisions as a spreadsheet (npm run sheet:export and npm run sheet:import). One row per option and
// outcome; one column per dial. A cell with two numbers ("0.19; -0.06") is a gain and a fixed cost on the same
// dial. Import compares a sheet with the decision files, describes every change in plain English, and can
// write the changes into the files, keeping their comments.
import { isMap, isScalar, parseDocument, type Document } from 'yaml';

export const OUTS = ['success', 'partial', 'failure'] as const;
export const TEXT_COLS = ['headline', 'story', 'legacy'] as const;
export const FIXED = ['decision', 'option', 'outcome', 'chance', 'partial share', 'headline', 'story', 'legacy', 'sets'];

export type Row = Record<string, string>;
type Value = number | string | (number | string)[];

// ---------------------------------------------------------------- CSV
const cell = (v: string) => (/[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
export const toCsvLine = (cells: string[]) => cells.map(cell).join(',');

export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], v = '', q = false;
  const s = text.replace(/^﻿/, '');
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) {
      if (ch === '"' && s[i + 1] === '"') { v += '"'; i++; }
      else if (ch === '"') q = false;
      else v += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') { row.push(v); v = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && s[i + 1] === '\n') i++;
      row.push(v); v = '';
      if (row.some((x) => x !== '')) rows.push(row);
      row = [];
    } else v += ch;
  }
  row.push(v);
  if (row.some((x) => x !== '')) rows.push(row);
  return rows;
}

// ---------------------------------------------------------------- numbers and words
// A cell holds a number or a word from the game's scales ("up a lot", "Likely"); the content check judges the words.
type One = number | string;
export const fmt = (x: One) => (typeof x === 'string' ? x : String(Math.round(x * 1e10) / 1e10));
const fmtValue = (v: Value | undefined) => (v === undefined ? '' : Array.isArray(v) ? v.map(fmt).join('; ') : fmt(v));
const signed = (x: One) => (typeof x === 'number' && x > 0 ? `+${fmt(x)}` : fmt(x));
export const showValue = (v: Value) => (Array.isArray(v) ? v.map(signed).join(' and ') : signed(v));
const one = (x: string): One => { const n = Number(x.replace(/^\+/, '')); return x !== '' && Number.isFinite(n) ? n : x.replace(/\s+/g, ' '); };
function parseValue(s: string): Value | undefined | 'bad' {
  const t = s.trim();
  if (!t) return undefined;
  const parts = t.split(';').map((x) => x.trim()).filter(Boolean).map(one);
  if (!parts.length) return 'bad';
  return parts.length === 1 ? parts[0] : parts;
}
const same1 = (x: One, y: One) => (typeof x === 'number' && typeof y === 'number' ? Math.abs(x - y) < 1e-9 : String(x).toLowerCase() === String(y).toLowerCase());
const sameValue = (a: Value | undefined, b: Value | undefined) => {
  const A = a === undefined ? [] : Array.isArray(a) ? a : [a], B = b === undefined ? [] : Array.isArray(b) ? b : [b];
  return A.length === B.length && A.every((x, i) => same1(x, B[i]));
};

// ---------------------------------------------------------------- export
export function exportCsv(decisions: Record<string, any>, dialNames: string[]): string {
  const lines = [toCsvLine([...FIXED, ...dialNames])];
  for (const [id, d] of Object.entries(decisions)) for (const lab of Object.keys(d.options ?? {})) {
    const o = d.options[lab];
    if (!o) continue;
    for (const out of OUTS) {
      const t = o.outcomes?.[out];
      if (!t) continue;
      lines.push(toCsvLine([
        id, lab, out, o.chance === undefined ? '' : fmt(o.chance), fmt(o.partial_share ?? 0.4), t.headline ?? '', t.story ?? '', t.legacy ?? '', (t.sets ?? []).join('; '),
        ...dialNames.map((n) => fmtValue(t.effects?.[n])),
      ]));
    }
  }
  return lines.join('\n') + '\n';
}

// ---------------------------------------------------------------- compare
export interface Change { file: string; path: (string | number)[]; value: unknown; say: string }

// scales: the game's word scales (rules.yaml scales), so a word the game does not know is caught before anything is written.
export function compareSheet(decisions: Record<string, any>, dialNames: string[], text: string, scales?: { effects?: Record<string, number>; chances?: Record<string, number> }): { changes: Change[]; errors: string[]; notes: string[] } {
  const known = (v: Value | undefined, words?: Record<string, number>) => (v === undefined ? [] : Array.isArray(v) ? v : [v]).filter((x) => typeof x === 'string' && !Object.keys(words ?? {}).some((k) => k.toLowerCase() === x.toLowerCase()));
  const changes: Change[] = [], errors: string[] = [], notes: string[] = [];
  const rows = parseCsv(text);
  const head = rows.shift() ?? [];
  const missingCols = [...FIXED, ...dialNames].filter((c) => !head.includes(c));
  if (missingCols.length) return { changes, errors: [`The sheet has no column for: ${missingCols.join(', ')}. Export a fresh sheet with npm run sheet:export.`], notes };
  const extra = head.filter((c) => c && ![...FIXED, ...dialNames].includes(c));
  if (extra.length) notes.push(`Columns not used: ${extra.join(', ')}.`);
  const col = (r: string[], c: string) => r[head.indexOf(c)] ?? '';
  const seen = new Set<string>();
  const optionVals = new Map<string, { chance: string; share: string; line: number }>();
  rows.forEach((r, i) => {
    const line = i + 2, id = col(r, 'decision').trim(), lab = col(r, 'option').trim(), out = col(r, 'outcome').trim();
    const d = decisions[id];
    const where = `Row ${line} (${id} option ${lab}, ${out})`;
    if (!d) return errors.push(`Row ${line}: there is no decision "${id}".`);
    if (!d.options?.[lab]) return errors.push(`Row ${line}: ${id} has no option "${lab}" (its options are ${Object.keys(d.options ?? {}).join(', ')}).`);
    if (!(OUTS as readonly string[]).includes(out)) return errors.push(`Row ${line}: outcome must be success, partial or failure, not "${out}".`);
    const key = `${id}.${lab}.${out}`;
    if (seen.has(key)) return errors.push(`${where} appears twice.`);
    seen.add(key);
    const file = `decisions/${id}.yaml`, o = d.options[lab], at = `${id} option ${lab}`;
    // chance and partial share belong to the option: every row of an option must agree
    const ov = { chance: col(r, 'chance').trim(), share: col(r, 'partial share').trim(), line };
    const prev = optionVals.get(`${id}.${lab}`);
    if (prev && (prev.chance !== ov.chance || prev.share !== ov.share)) errors.push(`${at}: rows ${prev.line} and ${line} give different chances or partial shares. They must match.`);
    if (!prev) {
      optionVals.set(`${id}.${lab}`, ov);
      // The chance can be a number or a chance word; the half-win share a number. Both may be empty in certain mode.
      for (const [c, k, now] of [[ov.chance, 'chance', o.chance], [ov.share, 'partial_share', o.partial_share ?? 0.4]] as const) {
        if (c === '' && now === undefined) continue;
        const v = c === '' ? '' : one(c);
        if (v === '' || (k === 'partial_share' && typeof v !== 'number') || (k === 'chance' && known(v, scales?.chances).length)) errors.push(`${where}: "${k.replace('_', ' ')}" must be a number${k === 'chance' ? ' or a chance word' : ''}, not "${c}".`);
        else if (!same1(v, now)) changes.push({ file, path: ['options', lab, k], value: v, say: `${at}: ${k.replace('_', ' ')} ${fmt(now)} → ${fmt(v)}` });
      }
    }
    const t = o.outcomes?.[out];
    const base = ['options', lab, 'outcomes', out];
    if (!t) changes.push({ file, path: base, value: {}, say: `${at}: adds a ${out} outcome` });
    for (const k of TEXT_COLS) {
      const now = t?.[k] ?? '', next = col(r, k);
      if (now !== next) changes.push({ file, path: [...base, k], value: next, say: `${at}, ${out}: ${k} changes\n      from: ${now || '(empty)'}\n      to:   ${next || '(empty)'}` });
    }
    const sets = col(r, 'sets').split(';').map((x) => x.trim()).filter(Boolean), nowSets: string[] = t?.sets ?? [];
    if (sets.join(';') !== nowSets.join(';')) changes.push({ file, path: [...base, 'sets'], value: sets, say: `${at}, ${out}: flags set ${nowSets.join(', ') || '(none)'} → ${sets.join(', ') || '(none)'}` });
    for (const n of dialNames) {
      const next = parseValue(col(r, n)), now = t?.effects?.[n] as Value | undefined;
      if (next === 'bad' || known(next, scales?.effects).length) { errors.push(`${where}: "${col(r, n)}" in column "${n}" is not a number or an effect word (${Object.keys(scales?.effects ?? {}).join(', ') || 'none'}). Two numbers are written "0.2; -0.06".`); continue; }
      if (sameValue(now, next)) continue;
      const say = next === undefined ? `removes ${n} (was ${showValue(now!)})` : now === undefined ? `adds ${n} ${showValue(next)}` : `${n} ${showValue(now)} → ${showValue(next)}`;
      changes.push({ file, path: [...base, 'effects', n], value: next, say: `${at}, ${out}: ${say}` });
    }
  });
  for (const [id, d] of Object.entries(decisions)) for (const lab of Object.keys(d.options ?? {})) for (const out of OUTS)
    if (d.options?.[lab]?.outcomes?.[out] && !seen.has(`${id}.${lab}.${out}`)) notes.push(`${id} option ${lab}, ${out} is not in the sheet, so it is left as it is.`);
  return { changes, errors, notes };
}

// ---------------------------------------------------------------- write
// A plus sign on gains in effects and second looks, as the files are written (docs/how-to-edit.md).
export function plusSigns(text: string, dialNames: string[]): string {
  const esc = dialNames.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const re = new RegExp(`^(\\s+(?:${esc.join('|')}): )(\\[)?(.*)$`, 'gm');
  return text
    .replace(re, (_m, a, br, rest) => a + (br ? '[' + rest.split(', ').map((x: string) => (/^\d/.test(x) ? '+' + x : x)).join(', ') : /^\d/.test(rest) ? '+' + rest : rest))
    .replace(/(option_a_chance: )(\d)/g, '$1+$2');
}

// Applies changes to one decision file's text, keeping its comments and layout.
export function applyToText(text: string, changes: Change[], dialNames: string[]): string {
  const doc: Document = parseDocument(text);
  for (const c of changes) {
    if (c.value === undefined) { doc.deleteIn(c.path); continue; }
    // A new outcome starts empty; the changes that follow fill it in.
    if (c.path.length === 4) { doc.setIn(c.path, doc.createNode({ headline: '', story: '', legacy: '', effects: {} })); continue; }
    const node = doc.createNode(c.value);
    if (Array.isArray(c.value)) (node as any).flow = true;
    // An empty effects map is written {}; once it has an entry it is written one dial per line.
    const parent = doc.getIn(c.path.slice(0, -1), true);
    if (isMap(parent) && parent.flow) parent.flow = false;
    doc.setIn(c.path, node);
  }
  // Empty effects stay as {} rather than disappearing.
  for (const lab of Object.keys((doc.toJS() as any)?.options ?? {})) for (const out of OUTS) {
    const e = doc.getIn(['options', lab, 'outcomes', out, 'effects'], true);
    if (isScalar(e) && e.value === null) doc.setIn(['options', lab, 'outcomes', out, 'effects'], doc.createNode({}));
  }
  return plusSigns(doc.toString({ lineWidth: 0 }), dialNames);
}
