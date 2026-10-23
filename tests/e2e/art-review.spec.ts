// Saves screenshots of developer pages to docs/art-review/ for review. Runs only with ART_REVIEW=1.
import { join } from 'node:path';
import { test } from './fixtures.ts';

const OUT = join(import.meta.dirname, '..', '..', 'docs', 'art-review');
test.skip(!process.env.ART_REVIEW, 'set ART_REVIEW=1 to save review screenshots');

for (const [name, width] of [['phone', 360], ['desktop', 1280]] as const) {
  test(`style tiles at ${name} width`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/dev/style-tiles/');
    await page.waitForSelector('[data-direction]');
    for (const d of ['paper', 'ink', 'blocks']) {
      await page.locator(`[data-direction="${d}"]`).screenshot({ path: join(OUT, `style-tiles-${d}-${name}.png`) });
    }
  });
}
