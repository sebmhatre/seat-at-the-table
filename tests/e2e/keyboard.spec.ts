// A whole game with the keyboard only: Tab to move, Space or Enter to press. Every focused control
// must show a visible focus ring, and each new screen must not need more than a few Tabs.
import type { Page } from '@playwright/test';
import { expect, test } from './fixtures.ts';

test.use({ reducedMotion: 'reduce' });

// Press Tab until the focused element matches the selector; returns how many Tabs it took.
async function tabTo(page: Page, sel: string, max = 30) {
  for (let i = 1; i <= max; i++) {
    await page.keyboard.press('Tab');
    const ok = await page.evaluate((s) => !!document.activeElement?.matches(s), sel);
    if (ok) {
      const ring = await page.evaluate(() => getComputedStyle(document.activeElement!).outlineStyle);
      expect(ring, `no visible focus ring on ${sel}`).not.toBe('none');
      return i;
    }
  }
  throw new Error(`could not reach ${sel} with Tab`);
}
const key = (page: Page) => page.evaluate(() => `${document.querySelector('#stage')?.getAttribute('data-key')}|${document.querySelector('[data-panel]')?.getAttribute('data-panel') ?? ''}`);
async function press(page: Page, k: string) {
  const before = await key(page);
  await page.keyboard.press(k);
  await page.waitForFunction((b) => `${document.querySelector('#stage')?.getAttribute('data-key')}|${document.querySelector('[data-panel]')?.getAttribute('data-panel') ?? ''}` !== b, before);
}

test('a whole game can be played with the keyboard alone', async ({ page }) => {
  test.setTimeout(300_000);
  await page.goto('/#seed=123');
  let most = 0;
  for (let i = 0; i < 8; i++) { most = Math.max(most, await tabTo(page, '#next')); await press(page, 'Enter'); }
  for (let g = 0; g < 300; g++) {
    const ph = await page.locator('#layout').getAttribute('data-phase');
    if (ph === 'end') break;
    if (await page.locator('.opt').count()) {
      most = Math.max(most, await tabTo(page, '.opt[data-lab="b"]'));
      await page.keyboard.press('Space');
      await tabTo(page, '#decide');
      await press(page, 'Enter');
    } else if (ph === 'roll') {
      // The roll moves on by itself, except on the first roll, where its hint waits for a key press.
      await page.waitForTimeout(700);
      if (await page.locator('#layout').getAttribute('data-phase') === 'roll') { most = Math.max(most, await tabTo(page, '#roll-next')); await press(page, 'Enter'); }
    } else {
      most = Math.max(most, await tabTo(page, '#go, #cont, #see'));
      await press(page, 'Enter');
    }
  }
  await expect(page.locator('[data-screen="ending"]')).toBeVisible();
  // The ending's details open with the keyboard too.
  await tabTo(page, 'summary');
  await page.keyboard.press('Enter');
  await expect(page.locator('.log')).toBeVisible();
  console.log(`Most Tabs needed on any screen: ${most}`);
  expect(most, 'too many Tabs to reach the main button').toBeLessThanOrEqual(8);
});
