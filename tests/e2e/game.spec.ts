// Phone-sized runs of the real game. See playwright.config.ts for how to run.
import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { makeEngine } from '../../src/engine/engine.ts';
import type { Label, Model } from '../../src/engine/types.ts';
import { expect, expectNoFutures, expectNoSideScroll, futures, test, ui } from './fixtures.ts';

const M = Object.fromEntries(['dials', 'cards', 'events', 'params'].map((f) =>
  [f, JSON.parse(readFileSync(join(import.meta.dirname, '..', '..', 'model', `${f}.json`), 'utf8'))])) as unknown as Model;

// The engine's view of the step the player is on, after the choices made so far.
function engineAt(seed: number, choices: Label[]) {
  const e = makeEngine(M, seed); e.startEra(1);
  let i = 0;
  for (let g = 0; g < 400; g++) {
    const c = e.current();
    if (c.t === 'end') return c;
    if (c.t === 'card' || c.t === 'event') {
      if (i === choices.length) return c;
      const r = e.choose(choices[i++]);
      e.advance();
      if (r.lostNow) { e.autoFinish(); return e.current(); }
    } else e.advance();
  }
  throw new Error('engine did not reach the step');
}
const oddsWordFor = (p: number) => (ui.oddsWords as { max: number; label: string }[]).find((o) => p <= o.max)!.label;

const phase = (page: Page) => page.locator('#layout').getAttribute('data-phase');

async function checkScreen(page: Page, where: string) {
  await expectNoSideScroll(page);
  for (const b of await page.locator('button:visible, summary:visible').all()) {
    const box = await b.boundingBox();
    if (box) expect(box.height, `tap target too small on ${where}: ${await b.innerText()}`).toBeGreaterThanOrEqual(48);
  }
}

// Do something, then wait until the screen (or story panel) has changed.
const screenKey = (page: Page) => page.evaluate(() =>
  `${document.querySelector('#stage')?.getAttribute('data-key')}|${document.querySelector('[data-panel]')?.getAttribute('data-panel') ?? ''}`);
async function act(page: Page, action: () => Promise<unknown>) {
  const k = await screenKey(page);
  await action();
  await page.waitForFunction((k0) =>
    `${document.querySelector('#stage')?.getAttribute('data-key')}|${document.querySelector('[data-panel]')?.getAttribute('data-panel') ?? ''}` !== k0, k);
}
const click = (page: Page, sel: string) => act(page, () => page.click(sel));
// The roll moves on by itself unless the first-roll hint is showing.
const passRoll = (page: Page) => act(page, () => page.locator('#roll-next').click({ timeout: 1500 }).catch(() => {}));

// Plays from the current screen to the ending. pick() chooses for each debate or event.
async function playToEnd(page: Page, seed: number, pick: (n: number) => Label, opts: { checkOdds?: boolean; stopAfter?: number } = {}) {
  const choices: Label[] = [];
  for (let guard = 0; guard < 300; guard++) {
    const ph = await phase(page);
    if (ph === 'end') return choices;
    await expectNoFutures(page, `${ph} screen`);
    await checkScreen(page, `${ph} screen`);
    if (ph === 'title') await click(page, '#begin, #continue');
    else if (ph === 'story') await click(page, '#next');
    else if (ph === 'roll') await passRoll(page);
    else if (ph === 'lost') await click(page, '#see');
    else if (ph === 'outcome') await click(page, '#cont');
    else if (ph === 'play') {
      if (await page.locator('.opt').count()) {
        if (opts.stopAfter !== undefined && choices.length >= opts.stopAfter) return choices;
        if (opts.checkOdds) {
          const step = engineAt(seed, choices);
          expect(step.t === 'card' || step.t === 'event').toBe(true);
          if (step.t === 'card' || step.t === 'event') {
            for (const o of step.options.filter((x) => x.lab !== 'c'))
              await expect(page.locator(`.opt[data-lab="${o.lab}"] [data-odds]`)).toHaveText(oddsWordFor(o.p));
          }
        }
        const lab = pick(choices.length);
        await page.click(`.opt[data-lab="${lab}"]`);
        await click(page, '#decide');
        choices.push(lab);
      } else await click(page, '#go, #cont');
    }
  }
  throw new Error('game did not end');
}

test.use({ reducedMotion: 'reduce' });

test('a) full scripted run from title to ending, with odds words matching the engine (e)', async ({ page, outside }) => {
  const seed = 123;
  await page.goto(`/#seed=${seed}`);
  await expect(page.locator('[data-panel="p01"]')).toBeVisible();
  // Story: ten panels, ending on T8 then the handoff.
  for (let i = 1; i <= 10; i++) {
    await expect(page.locator(`[data-panel="p${String(i).padStart(2, '0')}"]`)).toBeVisible();
    await expectNoFutures(page, `story panel ${i}`);
    await click(page, '#next');
  }
  const choices = await playToEnd(page, seed, (n) => (['a', 'b', 'b', 'c'] as Label[])[n % 4], { checkOdds: true });
  expect(choices.length).toBeGreaterThanOrEqual(17);
  const end = page.locator('[data-screen="ending"]');
  await expect(end).toBeVisible();
  // The ending names the futures, with the seed shown.
  for (const f of Object.values(futures)) await expect(end).toContainText(f.name);
  await expect(page.locator(`[data-seed="${seed}"]`)).toBeVisible();
  await checkScreen(page, 'ending');
  expect(outside).toEqual([]);
});

test('b) losing the seat leads to the ending on autopilot', async ({ page }) => {
  await page.goto('/#seed=1');
  await click(page, '#skip');
  await playToEnd(page, 1, () => 'a');
  await expect(page.locator('[data-screen="ending"]')).toContainText(ui.labels.seatLostAutopilot);
  await page.locator('summary').first().click();
  await expect(page.locator('.log')).toContainText(ui.labels.onAutopilot.replace(/^, /, ''));
});

test('b2) the lost-seat screen appears before the ending', async ({ page }) => {
  await page.goto('/#seed=1');
  await click(page, '#skip');
  for (let g = 0; g < 100; g++) {
    const ph = await phase(page);
    if (ph === 'lost') break;
    expect(ph).not.toBe('end');
    if (await page.locator('.opt').count()) { await page.click('.opt[data-lab="a"]'); await click(page, '#decide'); }
    else if (ph === 'roll') await passRoll(page);
    else await click(page, '#go, #cont');
  }
  await expect(page.locator('[data-screen="lost"]')).toBeVisible();
  await expectNoFutures(page, 'lost screen');
});

test('c) reload mid-game and continue where you left off', async ({ page }) => {
  const seed = 77;
  await page.goto(`/#seed=${seed}`);
  await click(page, '#skip');
  const before = await playToEnd(page, seed, (n) => (n % 2 ? 'b' : 'c'), { stopAfter: 5 });
  expect(before).toHaveLength(5);
  const card = await page.locator('[data-debate], [data-event]').first();
  const id = (await card.getAttribute('data-debate')) ?? (await card.getAttribute('data-event'));
  await page.goto('/');
  await expect(page.locator('#continue')).toBeVisible();
  await page.click('#continue');
  for (let g = 0; g < 10 && !(await page.locator('.opt').count()); g++) await click(page, '#go, #cont');
  const again = page.locator('[data-debate], [data-event]').first();
  expect((await again.getAttribute('data-debate')) ?? (await again.getAttribute('data-event'))).toBe(id);
});

test('restart asks inline, and keeping the game keeps Continue', async ({ page }) => {
  await page.goto('/#seed=5');
  await click(page, '#skip');
  await playToEnd(page, 5, () => 'b', { stopAfter: 1 });
  await page.click('.opt[data-lab="b"]'); await click(page, '#decide');
  await page.goto('/');
  await page.click('#new');
  await expect(page.locator('#confirm-q')).toHaveText(ui.labels.restartConfirm);
  await page.click('#restart-no');
  await expect(page.locator('#continue')).toBeVisible();
});

test('a save from another version is cleared, with a message', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.setItem('seat2042:save', JSON.stringify({ version: 'old', seed: 9, choices: ['a'] })));
  await page.reload();
  await expect(page.getByText(ui.labels.saveCleared)).toBeVisible();
  await expect(page.locator('#continue')).toHaveCount(0);
});

test('the game works with storage blocked', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });
  });
  await page.goto('/#seed=3');
  await click(page, '#skip');
  await playToEnd(page, 3, () => 'b', { stopAfter: 2 });
  await expect(page.locator('.opt').first()).toBeVisible();
});

test('copy result falls back to selectable text when there is no clipboard', async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(navigator, 'clipboard', { get: () => undefined }); });
  await page.goto('/#seed=11');
  await click(page, '#skip');
  await playToEnd(page, 11, () => 'b');
  await page.click('#copy');
  await expect(page.locator('#share-text')).toBeVisible();
  await expect(page.locator('#share-text')).toHaveValue(new RegExp(ui.title.replace(/[-]/g, '\\-')));
});

