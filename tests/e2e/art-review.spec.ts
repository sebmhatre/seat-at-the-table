// Saves screenshots of developer pages and game screens to docs/art-review/ for review.
// Runs only with ART_REVIEW=1 (and ONLY=<name> to run one group).
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test } from './fixtures.ts';

const OUT = join(import.meta.dirname, '..', '..', 'docs', 'art-review');
test.skip(!process.env.ART_REVIEW, 'set ART_REVIEW=1 to save review screenshots');
const only = (n: string) => !process.env.ONLY || process.env.ONLY === n;
test.use({ deviceScaleFactor: 1 });

for (const [name, width] of [['phone', 360], ['desktop', 1280]] as const) {
  test(`style tiles at ${name} width`, async ({ page }) => {
    test.skip(!only('tiles'));
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/dev/style-tiles/');
    await page.waitForSelector('[data-direction]');
    for (const d of ['paper', 'ink', 'blocks']) await page.locator(`[data-direction="${d}"]`).screenshot({ path: join(OUT, `style-tiles-${d}-${name}.png`) });
  });
  test(`scenes at ${name} width`, async ({ page }) => {
    test.skip(!only('scenes'));
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/dev/scenes/');
    await page.locator('[data-block="profiles"]').screenshot({ path: join(OUT, `scenes-profiles-${name}.png`) });
  });
  test(`gallery at ${name} width`, async ({ page }) => {
    test.skip(!only('gallery'));
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/dev/art/');
    // JPEG keeps these long pages small enough to keep in the repository.
    for (const g of ['Story panels', 'Era cards', 'Debates', 'Events', 'Endings']) {
      await page.locator(`[data-block="${g}"]`).screenshot({ path: join(OUT, `gallery-${g.toLowerCase().replace(' ', '-')}-${name}.jpg`), type: 'jpeg', quality: 72 });
    }
  });
}

test('gallery in dark mode at phone width', async ({ page }) => {
  test.skip(!only('gallery'));
  await page.setViewportSize({ width: 360, height: 900 });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/dev/art/');
  for (const g of ['Story panels', 'Era cards', 'Debates', 'Events', 'Endings']) {
    await page.locator(`[data-block="${g}"]`).screenshot({ path: join(OUT, `gallery-dark-${g.toLowerCase().replace(' ', '-')}-phone.jpg`), type: 'jpeg', quality: 72 });
  }
});

// The game at 360 pixels: story, a debate, an event, an outcome, an era recap and the ending.
test('game screens at 360 pixels', async ({ page }) => {
  test.skip(!only('game'));
  await page.setViewportSize({ width: 360, height: 780 });
  const shot = async (n: string) => { await page.waitForTimeout(2600); await page.screenshot({ path: join(OUT, `game-${n}.png`), fullPage: true }); };
  const key = () => page.evaluate(() => `${document.querySelector('#stage')?.getAttribute('data-key')}|${document.querySelector('[data-panel]')?.getAttribute('data-panel') ?? ''}`);
  const act = async (p: Page, sel: string) => { const k = await key(); await p.click(sel); await p.waitForFunction((k0) => `${document.querySelector('#stage')?.getAttribute('data-key')}|${document.querySelector('[data-panel]')?.getAttribute('data-panel') ?? ''}` !== k0, k); };
  await page.goto('/#seed=123');
  await shot('story-opening');
  for (let i = 0; i < 6; i++) await act(page, '#next');
  await shot('story-T8');
  await act(page, '#next'); await act(page, '#next');
  await shot('era-brief');
  await act(page, '#go');
  await shot('debate');
  await page.click('.opt[data-lab="b"]'); await shot('debate-selected');
  await act(page, '#decide');
  if (await page.locator('#roll-next').count()) await act(page, '#roll-next');
  await shot('outcome');
  for (let g = 0; g < 60; g++) {
    const ph = await page.locator('#layout').getAttribute('data-phase');
    if (ph === 'play' && await page.locator('[data-event]').count()) { await shot('event'); break; }
    if (await page.locator('.opt').count()) { await page.click('.opt[data-lab="b"]'); await act(page, '#decide'); }
    else if (ph === 'roll') { await page.locator('#roll-next').click({ timeout: 1500 }).catch(() => {}); await page.waitForTimeout(400); }
    else await act(page, '#go, #cont');
  }
  for (let g = 0; g < 80; g++) {
    const ph = await page.locator('#layout').getAttribute('data-phase');
    if (ph === 'play' && await page.locator('[data-screen="recap"]').count()) { await shot('era-recap'); break; }
    if (await page.locator('.opt').count()) { await page.click('.opt[data-lab="b"]'); await act(page, '#decide'); }
    else if (ph === 'roll') { await page.locator('#roll-next').click({ timeout: 1500 }).catch(() => {}); await page.waitForTimeout(400); }
    else await act(page, '#go, #cont');
  }
  for (let g = 0; g < 300; g++) {
    const ph = await page.locator('#layout').getAttribute('data-phase');
    if (ph === 'end') break;
    if (await page.locator('.opt').count()) { await page.click('.opt[data-lab="b"]'); await act(page, '#decide'); }
    else if (ph === 'roll') { await page.locator('#roll-next').click({ timeout: 1500 }).catch(() => {}); await page.waitForTimeout(400); }
    else await act(page, '#go, #cont, #see');
  }
  await shot('ending');
});
