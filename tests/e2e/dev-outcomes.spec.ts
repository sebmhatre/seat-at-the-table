// The /dev/outcomes page shows the real outcome screen for any decision, option, outcome and world.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { expect, test } from './fixtures.ts';
import { CONTENT_DIR } from '../../scripts/lib/game.ts';

const decision = (id: string) => parse(readFileSync(join(CONTENT_DIR, 'decisions', `${id}.yaml`), 'utf8'));

test('the outcomes page shows any outcome as a player sees it', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [id, lab, out, world] of [['N1', 'a', 'failure', 'tense'], ['flareup', 'c', 'partial', 'cooperative'], ['R3', 'b', 'success', 'Steered']]) {
    await page.goto(`/dev/outcomes/?id=${id}&option=${lab}&outcome=${out}&world=${world}`);
    await expect(page.locator(`[data-outcome="${out}"]`)).toBeVisible();
    await expect(page.locator('#stage .lede').first()).toHaveText(decision(id).options[lab].outcomes[out].story);
    await expect(page.locator('[data-slot="world-scene"]')).toBeVisible();
  }
  // Changing the selection changes the screen.
  await page.selectOption('[data-sel="decision"]', 'N1');
  await page.selectOption('[data-sel="option"]', 'c');
  await page.selectOption('[data-sel="outcome"]', 'success');
  await expect(page.locator('[data-outcome="success"]')).toBeVisible();
  await expect(page.locator('#stage .lede').first()).toHaveText(decision('N1').options.c.outcomes.success.story);
});
