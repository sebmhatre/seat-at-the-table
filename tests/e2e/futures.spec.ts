// AI Futures in a browser (owner's request, 17 December 2026, before outside testing): a whole game from the start
// page to the ending, on a small phone (phone-360) and a laptop (futures-wide), taking the first open choice each
// time. Every screen must fit without sideways scrolling, the page must raise no errors and fetch nothing from
// outside, and the ending must offer the feedback card with a game code.
import { expect, expectNoSideScroll, test } from './fixtures';

test.use({ reducedMotion: 'reduce' });

test('plays AI Futures from the start page to the ending', async ({ page, outside }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  // A fixed random sequence, so the game (its seed and start world) is the same every run.
  await page.addInitScript(() => { let s = 20261217; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
  await page.goto('/futures/');
  await expect(page).toHaveTitle(/AI Futures/);
  let clicks = 0;
  for (let guard = 0; guard < 400; guard++) {
    if (await page.locator('.fx-feedback').count()) break;
    await expectNoSideScroll(page);
    // The main button on each screen: begin, continue, choose the first open option, next. Never the ghost buttons
    // (close a sheet, stop paying for a programme).
    const go = page.locator('button.fx-btn:not(.ghost):not([disabled])').first();
    await go.scrollIntoViewIfNeeded();
    await go.click();
    clicks++;
  }
  await expect(page.locator('.fx-feedback')).toBeVisible();
  await expect(page.locator('.fx-feedback .fx-code')).toHaveText(/^[a-z-]+\/\d+\/[A-Za-z0-9+.:_,]+$/);
  await expectNoSideScroll(page);
  await expect(page.getByRole('button', { name: 'Play again' })).toBeVisible();
  // A whole game takes many screens, unless the post was lost and the world played on without the player.
  if (!(await page.getByText(/You lost the post/).count())) expect(clicks, 'a whole game takes many screens').toBeGreaterThan(20);
  expect(errors, 'page errors').toEqual([]);
  expect(outside, 'requests to other sites').toEqual([]);
});

test('opens an option\'s details from the arrow, and keeps the page within the screen', async ({ page }) => {
  await page.goto('/futures/');
  for (let guard = 0; guard < 10 && !(await page.locator('.fx-option').count()); guard++) await page.locator('button.fx-btn:not(.ghost)').first().click();
  const first = page.locator('.fx-option details').first();
  await first.locator('summary').click();
  await expect(first).toHaveAttribute('open', '');
  await expectNoSideScroll(page);
});
