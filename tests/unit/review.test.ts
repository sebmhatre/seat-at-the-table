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
