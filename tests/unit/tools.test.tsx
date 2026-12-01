// The general tools and checks (engine stage 9): balance warnings, switchable checks, the comparison report, the
// review page and the facilitator view.
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { render } from 'preact-render-to-string';
import { describe, expect, it } from 'vitest';
import { content } from '../../src/content/index.ts';
import { buildModel, makeEngine, model } from '../../src/engine/index.ts';
import { Facilitator } from '../../src/ui/facilitator.tsx';
import { balance } from '../../scripts/lib/balance.ts';
import { ROOT, loadContent } from '../../scripts/lib/content.ts';
import { GAME_DIR } from '../../scripts/lib/game.ts';
import { validate } from '../../scripts/lib/validate.ts';

const run = (script: string, ...args: string[]) => spawnSync(process.execPath, [join(ROOT, 'scripts', script), ...args], { encoding: 'utf8' });

describe('balance warnings', () => {
  it('reports where 2042 games end, and the seat lost by always picking bold', () => {
    const b = balance(model, 200);
    expect(Object.keys(b.endings)).toEqual(['Steered', 'Fortress', 'Hollow', 'Crisis']);
    expect(b.notes.join('\n')).toMatch(/Steered: \d+% of games with random choices end nearest it; \d+% of games aiming for it\./);
    expect(b.warnings.join('\n')).toMatch(/A player who always picks bold options loses the seat in \d+% of games\./);
  });
  it('names an ending no path leads to, an option that always wins, one that never does, and a decision never met', () => {
    const dials = { '1': { id: 'air', name: 'Clean air', start: 3, weight: 1 }, '2': { id: 'jobs', name: 'Good jobs', start: 3, weight: 1 } };
    // Option a moves towards every ending's side of the start; option b does almost nothing; "moon" is out of reach.
    const futures = { green: { target: { air: 4.5, jobs: 4.5 }, radius: 0.1 }, grey: { target: { air: 5, jobs: 5 }, radius: 0.1 }, moon: { target: { air: 5, jobs: 1 }, radius: 0.1 } };
    const opt = (effects: Record<string, number>) => ({ label: 'x', role: 'steady', outcomes: { success: { story: 'x', effects } } });
    const d = (id: string) => ({ id, type: 'debate', era: 1, options: { a: opt({ air: 0.5, jobs: 0.5 }), b: opt({ air: -0.1 }) } });
    const rules = { uncertainty: 'certain', rounds: { schedule: { 1: ['D1', 'D2'] } }, roles: {}, optionRoles: {},
      rules: { capital: { on: false }, moodGains: { on: false }, conditions: { on: false }, trustFeedback: { on: false }, failPenalty: { on: false }, lowTrustCaps: { on: false }, roundFeedback: { on: false }, drift: { on: false }, secondLooks: { on: false }, events: { on: false } } };
    const M = buildModel({ D1: d('D1'), D2: d('D2'), D3: d('D3') }, dials, futures, rules);
    const w = balance(M, 50).warnings.join('\n');
    expect(w).toMatch(/No path leads to moon/);
    expect(w).toMatch(/D1 option a is the best choice almost every time, whatever ending a player aims for/);
    expect(w).toMatch(/D1 option b is almost never the best choice/);
    expect(w).toMatch(/D3 never came up in 50 games/);
    expect(w).not.toMatch(/seat/);
  });
});

describe('checks a game can switch off', () => {
  const { files } = loadContent();
  const f = structuredClone(files);
  delete f['images.yaml'].slots['debate-N1']; delete f['decisions/N1.yaml'].trend;
  const errors = (checks: Record<string, boolean>) => validate(f, { ...model, params: { ...model.params, checks: { trends: true, pictures: true, story: true, ...checks } } }, null).errors.join('\n');
  it('asks for every picture and trend when on, and not when off', () => {
    expect(errors({})).toMatch(/no picture slot "debate-N1"/);
    expect(errors({})).toMatch(/Decision N1 has no trend/);
    expect(errors({ pictures: false, trends: false })).not.toMatch(/debate-N1|N1 has no trend/);
  });
  it('points a decision that is never scheduled to the rounds tab too', () => {
    const g = structuredClone(files); g['decisions/X1.yaml'] = { ...structuredClone(files['decisions/N1.yaml']), id: 'X1' };
    expect(validate(g, model, null).errors.join('\n')).toMatch(/Debate X1 is never scheduled\. Add it to its round: "schedule" in model\/rules\.yaml, or the decisions column of the rounds tab/);
  });
});

describe('the comparison report', () => {
  it('lists template changes in plain words, and other changes by their place in the file', () => {
    const old = mkdtempSync(join(tmpdir(), 'compare-'));
    cpSync(GAME_DIR, old, { recursive: true });
    const edit = (f: string, a: string, b: string) => writeFileSync(join(old, f), readFileSync(join(old, f), 'utf8').replace(a, b));
    edit('content/decisions/N1.yaml', 'chance: 0.4', 'chance: 0.5');
    edit('model/rules.yaml', 'moodThreshold: 2.5', 'moodThreshold: 2.7');
    const r = run('compare.ts', old);
    expect(r.status).toBe(0);
    expect(r.stdout).toContain('- N1 option a: chance 0.5 → 0.4');
    expect(r.stdout).toContain('- rounds.moodThreshold: 2.7 → 2.5');
    expect(r.stdout).toContain('## Removed: none');
  });
});

describe('the review page', () => {
  it('works from the game, with balance, review status and prompts to discuss', () => {
    expect(run('review-sheet.ts').status).toBe(0);
    const html = readFileSync(join(ROOT, 'review', 'decisions.html'), 'utf8');
    expect(html).toContain('The whole game');
    expect(html).toContain('To discuss');
    expect(html).toMatch(/Best choice for reaching: Steered Transition \d+%/);
    expect(html).toContain('no status');
  });
});

describe('the facilitator view', () => {
  it('shows how close each ending is, and each option with its chance and what it would change now', () => {
    const e = makeEngine(model, 1); e.startEra(1); e.current(); e.advance();
    const step = e.current();
    const html = render(<Facilitator engine={e} step={step} />);
    for (const f of Object.values<any>(content.futures)) expect(html).toContain(f.name);
    expect(html).toContain(content.decisions.N1.options.a.label);
    expect(html).toMatch(/\d+% chance to work \(/);
    expect(html.match(/data-outcome="/g)).toHaveLength(9);
    expect(html).toContain('Calm between big powers +');
  });
});
