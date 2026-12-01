// The review tools: the spreadsheet round trip (sheet:export, sheet:import) and the review page (review:sheet).
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { describe, expect, it } from 'vitest';
import { ROOT, decisionsOf, loadContent, loadParams } from '../../scripts/lib/content.ts';
import { CONTENT_DIR } from '../../scripts/lib/game.ts';
import { applyToText, compareSheet, exportCsv, parseCsv, toCsvLine } from '../../scripts/lib/sheet.ts';

const { files } = loadContent();
const decisions = decisionsOf(files);
const dialNames = Object.values<any>(files['dials.yaml'].dials).map((d) => d.name);
const csv = exportCsv(decisions, dialNames);
const rows = parseCsv(csv), head = rows[0];
const edit = (id: string, lab: string, out: string, col: string, value: string) => {
  const r = rows.map((x) => x.slice());
  const i = r.findIndex((x) => x[0] === id && x[1] === lab && x[2] === out);
  r[i][head.indexOf(col)] = value;
  return r.map(toCsvLine).join('\n');
};

describe('the decision sheet', () => {
  it('has one row per option and outcome, and a column per dial', () => {
    let n = 0;
    for (const d of Object.values(decisions)) for (const l of ['a', 'b', 'c']) n += Object.keys(d.options[l].outcomes).length;
    expect(rows.length - 1).toBe(n);
    expect(head.slice(9)).toEqual(dialNames);
  });
  it('gives no changes when exported and imported again', () => {
    expect(compareSheet(decisions, dialNames, csv)).toEqual({ changes: [], errors: [], notes: [] });
  });
  it('describes each change in plain English', () => {
    let s = edit('N1', 'a', 'success', 'Calm between big powers', '1.5');
    s = parseCsv(s).map((r) => (r[0] === 'N1' && r[1] === 'a' ? (r[3] = '0.45', r) : r)).map(toCsvLine).join('\n');
    const { changes, errors } = compareSheet(decisions, dialNames, s);
    expect(errors).toEqual([]);
    expect(changes.map((c) => c.say)).toEqual(['N1 option a: chance 0.4 → 0.45', 'N1 option a, success: Calm between big powers +1.425 → +1.5']);
  });
  it('writes changes into a decision file, keeping its comments and plus signs', () => {
    const s = edit('N1', 'b', 'failure', 'Trust', '-0.1');
    const text = readFileSync(join(CONTENT_DIR, 'decisions', 'N1.yaml'), 'utf8');
    const out = applyToText(text, compareSheet(decisions, dialNames, s).changes, dialNames);
    expect(out.split('\n')[0]).toBe(text.split('\n')[0]); // the header comment
    expect(out).toContain('Calm between big powers: +1.425');
    expect(parse(out).options.b.outcomes.failure.effects).toEqual({ Trust: -0.1 });
    expect(out).toContain('        effects:\n          Trust: -0.1\n'); // written one dial per line
    expect(out.split('\n').length).toBe(text.split('\n').length + 1); // only that line is added
  });
  it('takes effect and chance words from the scales of the game, and writes them into the file', () => {
    let s = edit('N1', 'b', 'failure', 'Trust', 'down a little');
    s = parseCsv(s).map((r) => (r[0] === 'N1' && r[1] === 'b' ? (r[3] = 'Likely', r) : r)).map(toCsvLine).join('\n');
    const { changes, errors } = compareSheet(decisions, dialNames, s, loadParams().scales);
    expect(errors).toEqual([]);
    expect(changes.map((c) => c.say)).toEqual(['N1 option b: chance 0.9 → Likely', 'N1 option b, failure: adds Trust down a little']);
    const out = applyToText(readFileSync(join(CONTENT_DIR, 'decisions', 'N1.yaml'), 'utf8'), changes, dialNames);
    expect(parse(out).options.b.chance).toBe('Likely');
    expect(parse(out).options.b.outcomes.failure.effects).toEqual({ Trust: 'down a little' });
  });
  it('keeps a gain and a cost on the same dial as two numbers', () => {
    const pair = Object.entries(decisions).flatMap(([id, d]) => ['a', 'b', 'c'].flatMap((l) => Object.entries<any>(d.options[l].outcomes)
      .filter(([, t]) => Object.values(t.effects ?? {}).some(Array.isArray)).map(([o]) => [id, l, o])));
    expect(pair.length).toBeGreaterThan(0);
    const [id, l, o] = pair[0];
    const r = rows.find((x) => x[0] === id && x[1] === l && x[2] === o)!;
    expect(r.some((c) => /^-?[\d.]+; -?[\d.]+$/.test(c))).toBe(true);
  });
  it('stops on a number it cannot read, and on an option whose rows disagree', () => {
    const s = edit('N1', 'a', 'success', 'Trust', 'lots');
    expect(compareSheet(decisions, dialNames, s, loadParams().scales).errors.join('\n')).toMatch(/"lots" in column "Trust" is not a number or an effect word \(down a lot, /);
    const t = parseCsv(csv).map((r) => (r[0] === 'N1' && r[1] === 'a' && r[2] === 'partial' ? (r[3] = '0.5', r) : r)).map(toCsvLine).join('\n');
    expect(compareSheet(decisions, dialNames, t).errors.join('\n')).toMatch(/N1 option a: rows \d+ and \d+ give different chances/);
  });
});

describe('the review page', () => {
  it('lists every decision with its chances, stories and warnings', () => {
    const r = spawnSync(process.execPath, [join(ROOT, 'scripts', 'review-sheet.ts')], { encoding: 'utf8' });
    expect(r.status, r.stderr).toBe(0);
    const html = readFileSync(join(ROOT, 'review', 'decisions.html'), 'utf8');
    for (const id of Object.keys(decisions)) expect(html).toContain(`id="${id}"`);
    expect(html).toContain(decisions.N1.options.a.outcomes.success.story);
    expect(html).toMatch(/Option b is the best choice for reaching Steered Transition in 100%/);
    expect(html).toMatch(/start<\/b> \d+% · \w+/);
  });
});
