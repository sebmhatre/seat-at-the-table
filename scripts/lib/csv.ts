// Small helpers for the template tools (scripts/lib/templates.ts): CSV files, numbers as text, and plus signs on gains
// in decision files.
export const OUTS = ['success', 'partial', 'failure'] as const;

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

// ---------------------------------------------------------------- numbers
// A number as text, without floating-point noise (0.1 + 0.2 shows as 0.3). A word stays as it is.
export const fmt = (x: number | string) => (typeof x === 'string' ? x : String(Math.round(x * 1e10) / 1e10));

// ---------------------------------------------------------------- write
// A plus sign on gains in effects and second looks, as the files are written (docs/how-to-edit.md).
export function plusSigns(text: string, dialNames: string[]): string {
  const esc = dialNames.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const re = new RegExp(`^(\\s+(?:${esc.join('|')}): )(\\[)?(.*)$`, 'gm');
  return text
    .replace(re, (_m, a, br, rest) => a + (br ? '[' + rest.split(', ').map((x: string) => (/^\d/.test(x) ? '+' + x : x)).join(', ') : /^\d/.test(rest) ? '+' + rest : rest))
    .replace(/(option_a_chance: )(\d)/g, '$1+$2');
}
