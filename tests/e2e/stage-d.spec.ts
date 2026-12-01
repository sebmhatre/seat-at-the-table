// The outcome screen and the story ending on a 360-pixel phone screen (session 6, D3), through the developer
// pages that force any outcome or ending. With STAGE_D_SHOTS=1 it also saves screenshots to docs/art-review/.
import { join } from 'node:path';
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { expect, expectNoSideScroll, test } from './fixtures.ts';
import { CONTENT_DIR } from '../../scripts/lib/game.ts';

const ROOT = join(import.meta.dirname, '..', '..');
const content = (f: string) => parse(readFileSync(join(CONTENT_DIR, f), 'utf8'));
const decision = (id: string) => content(`decisions/${id}.yaml`);
const ending = content('ending.yaml').ending, futures = content('futures.yaml').futures;
const shot = async (page: any, name: string) => {
  if (process.env.STAGE_D_SHOTS) await page.locator('#stage').screenshot({ path: join(ROOT, 'docs', 'art-review', `stage-d-${name}.png`) });
};
test.use({ reducedMotion: 'reduce' });

test('the outcome screen shows its story, changes, reasons and what it sets up, for each outcome', async ({ page }) => {
  for (const out of ['success', 'partial', 'failure']) {
    await page.goto(`/dev/outcomes/?id=N1&option=a&outcome=${out}&world=start`);
    const told = decision('N1').options.a.outcomes[out];
    await expect(page.locator(`[data-outcome="${out}"]`)).toBeVisible();
    await expect(page.locator('.out-headline')).toHaveText(told.headline);
    await expect(page.locator('#stage .lede').first()).toHaveText(told.story);
    for (const b of ['changed', 'why', 'sets']) await expect(page.locator(`[data-block="${b}"]`)).toBeVisible();
    await expect(page.locator('[data-block="changed"] .changes li').first()).toBeVisible();
    await expect(page.locator('.spot').first()).toBeAttached(); // the spotlight on a changed cue
    await expectNoSideScroll(page);
    await shot(page, `outcome-${out}`);
  }
  // An event outcome has nothing to set up.
  await page.goto('/dev/outcomes/?id=pandemic&option=c&outcome=failure&world=tense');
  await expect(page.locator('[data-outcome="failure"]')).toBeVisible();
  await expect(page.locator('[data-block="sets"]')).toHaveCount(0);
});

test('the story ending for each of the four futures, and a lost seat', async ({ page }) => {
  for (const f of ['Steered', 'Fortress', 'Hollow', 'Crisis']) {
    await page.goto(`/dev/ending/?future=${f}&kind=clearly`);
    await expect(page.locator('[data-got]')).toHaveAttribute('data-got', `${f} clearly`);
    await expect(page.locator('[data-ending-kind="clearly"]')).toHaveText(ending.story[f].clearly.headline.replace('{name}', futures[f].name));
    for (const b of ['turning', 'heading']) await expect(page.locator(`[data-block="${b}"]`)).toBeVisible();
    await expect(page.locator('.matches .m-row')).toHaveCount(4);
    await expectNoSideScroll(page);
    await shot(page, `ending-${f}`);
  }
  await page.goto('/dev/ending/?future=Crisis&kind=leaning&lost=1');
  await expect(page.locator('[data-block="epilogue"]')).toContainText(ending.story.lost.heading);
  await expectNoSideScroll(page);
  await shot(page, 'ending-lost');
});
