// The review page (npm run review:sheet).
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT, decisionsOf, loadContent } from '../../scripts/lib/content.ts';

const decisions = decisionsOf(loadContent().files);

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

describe('the narrative explorer', () => {
  it('links decisions by second looks, story flags and earlier choices, read from the game files', () => {
    const r = spawnSync(process.execPath, [join(ROOT, 'scripts', 'explore-narrative.ts')], { encoding: 'utf8' });
    expect(r.status, r.stderr).toBe(0);
    const html = readFileSync(join(ROOT, 'review', 'narrative.page.html'), 'utf8');
    const data = JSON.parse(html.slice(html.indexOf('const DATA = ') + 13, html.indexOf(';\nconst $')));
    expect(data.items.length).toBe(Object.keys(decisions).length);
    const has = (kind: string, from: string, to: string) => data.links.some((l: any) => l.kind === kind && l.from === from && l.to === to);
    expect([has('secondLook', 'N1', 'R3'), has('flag', 'N1', 'C1'), has('earlier', 'I1', 'I2')]).toEqual([true, true, true]);
    expect(data.items.find((x: any) => x.id === 'N1').options[0].outcomes.success.effects.calm).toBeCloseTo(1.425);
    expect(html).toContain('<title>2042 Narrative Map</title>');
    // The flows: simulated games per player type, each path ending at an ending; and the engine for the tracer.
    expect(data.sim.map((s: any) => s.id)).toEqual(['typical', 'random', 'bold', 'modest', 'expert']);
    const typical = data.sim[0], total = Object.values<number>(typical.paths).reduce((a, n) => a + n, 0);
    expect(total).toBe(typical.n);
    expect(Object.keys(typical.paths).every((k) => k.split('|').length === data.rounds.length + 1)).toBe(true);
    expect(html).toMatch(/var Engine=/);
  });
});
