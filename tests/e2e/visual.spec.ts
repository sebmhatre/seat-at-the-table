// Screenshot tests with stored baselines: the picture gallery and the world scene profiles, at phone and
// desktop width. Update the baselines on purpose with: npx playwright test tests/e2e/visual.spec.ts --update-snapshots
import { expect, test } from './fixtures.ts';

test.use({ deviceScaleFactor: 1, reducedMotion: 'reduce' });

for (const [name, width] of [['phone', 360], ['desktop', 1280]] as const) {
  test(`scene profiles at ${name} width`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/dev/scenes/');
    await expect(page.locator('[data-block="profiles"]')).toHaveScreenshot(`scenes-${name}.png`, { maxDiffPixelRatio: 0.01, animations: 'disabled' });
  });
  test(`picture gallery at ${name} width`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/dev/art/');
    for (const g of ['Story panels', 'Era cards', 'Debates', 'Events', 'Endings']) {
      await expect(page.locator(`[data-block="${g}"]`)).toHaveScreenshot(`gallery-${g.toLowerCase().replace(' ', '-')}-${name}.png`, { maxDiffPixelRatio: 0.01, animations: 'disabled' });
    }
  });
}
