// The city-budget game (games/city-budget) in a browser: certain mode, no events, no capital, no world picture.
// Runs in the city-360 project, against a build of that game (playwright.config.ts).
import { expect, test, type Page } from '@playwright/test';

const phase = (page: Page) => page.locator('#layout').getAttribute('data-phase');
const screenKey = (page: Page) => page.evaluate(() =>
  `${document.querySelector('#stage')?.getAttribute('data-key')}|${document.querySelector('[data-panel]')?.getAttribute('data-panel') ?? ''}`);
// Click, then wait until the screen (or story panel) has changed.
async function click(page: Page, sel: string) {
  const k = await screenKey(page);
  await page.click(sel);
  await page.waitForFunction((k0) =>
    `${document.querySelector('#stage')?.getAttribute('data-key')}|${document.querySelector('[data-panel]')?.getAttribute('data-panel') ?? ''}` !== k0, k);
}

test.use({ reducedMotion: 'reduce' });

test('plays from the title to an ending, with no odds, capital, mood or world picture', async ({ page }) => {
  const outside: string[] = [], errors: string[] = [];
  page.on('request', (r) => { if (!r.url().startsWith('http://localhost:4174')) outside.push(r.url()); });
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/#seed=7');
  await expect(page).toHaveTitle('City Budget: Riverton');
  await expect(page.locator('#layout')).toHaveClass(/no-world/);
  let decisions = 0;
  for (let guard = 0; guard < 100; guard++) {
    const ph = await phase(page);
    if (ph === 'end') break;
    if (ph === 'title') await click(page, '#begin, #continue');
    else if (ph === 'story') await click(page, '#next');
    else if (ph === 'outcome') {
      await expect(page.locator('[data-block="why"]')).toHaveCount(0); // certain mode with no rules: nothing to explain
      await click(page, '#cont');
    } else if (ph === 'play') {
      if (await page.locator('.opt').count()) {
        await expect(page.locator('[data-odds]')).toHaveCount(0);
        await expect(page.locator('.hud .chip')).toHaveCount(0);
        await expect(page.locator('.hud .cap')).toHaveCount(0);
        await page.click(`.opt:nth-child(${(decisions % 3) + 1})`);
        await click(page, '#decide');
        decisions++;
      } else await click(page, '#go, #cont');
    } else throw new Error(`unexpected screen ${ph}`);
  }
  expect(decisions).toBe(6);
  await expect(page.locator('#stage')).toContainText(/A city that works|Tight and tired|Shiny but broke/);
  await expect(page.locator('[data-block="heading"]')).toHaveCount(0); // no drift and no mood: no momentum
  expect(errors).toEqual([]);
  expect(outside).toEqual([]);
});
