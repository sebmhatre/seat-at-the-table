// Accessibility: an automated audit (axe-core: WCAG 2.1 A and AA, and best practice) of every kind of screen, in light and
// dark. Plays seed 1 with bold choices, which reaches every screen including the lost seat.
import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect, test } from './fixtures.ts';

test.use({ reducedMotion: 'reduce' });

const screenKey = (page: Page) => page.evaluate(() =>
  `${document.querySelector('#stage')?.getAttribute('data-key')}|${document.querySelector('[data-panel]')?.getAttribute('data-panel') ?? ''}`);
async function act(page: Page, sel: string) {
  const k = await screenKey(page);
  await page.click(sel);
  await page.waitForFunction((k0) => `${document.querySelector('#stage')?.getAttribute('data-key')}|${document.querySelector('[data-panel]')?.getAttribute('data-panel') ?? ''}` !== k0, k);
}

async function audit(page: Page, where: string, found: string[]) {
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']).analyze();
  for (const v of r.violations) found.push(`${where}: ${v.id} (${v.impact}) ${v.help} — ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(', ')}`);
}

for (const scheme of ['light', 'dark'] as const) {
  test(`every screen passes an accessibility audit in ${scheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
    const found: string[] = [];
    const seen = new Set<string>();
    await page.goto('/');
    await audit(page, 'title', found);
    await page.goto('/#seed=1'); await page.reload();
    await audit(page, 'story', found);
    await act(page, '#skip');
    for (let g = 0; g < 200; g++) {
      const ph = (await page.locator('#layout').getAttribute('data-phase'))!;
      const kind = ph === 'play' ? (await page.locator('[data-debate]').count() ? 'debate' : await page.locator('[data-event]').count() ? 'event' : await page.locator('[data-screen="recap"]').count() ? 'recap' : 'brief') : ph;
      if (!seen.has(kind)) { seen.add(kind); await audit(page, kind, found); }
      if (ph === 'end') { await page.locator('summary').first().click(); await audit(page, 'ending, log open', found); break; }
      if (await page.locator('.opt').count()) {
        await page.click('.opt[data-lab="a"]');
        if (!seen.has(`${kind}-selected`)) { seen.add(`${kind}-selected`); await audit(page, `${kind}, option selected`, found); }
        await act(page, '#decide');
      } else if (ph === 'roll') await act(page, '#roll-next');
      else await act(page, '#go, #cont, #see');
    }
    console.log(found.length ? found.join('\n') : 'No violations');
    expect([...seen].sort()).toEqual(expect.arrayContaining(['brief', 'debate', 'end', 'event', 'lost', 'outcome', 'roll']));
    expect(found, found.join('\n')).toEqual([]);
  });
}
