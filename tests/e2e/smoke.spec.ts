import { expect, test } from './fixtures.ts';

test('the smoke page plays one game and prints the ending, with no outside requests', async ({ page, outside }) => {
  const logs: string[] = [];
  page.on('console', (m) => logs.push(m.text()));
  await page.goto('/smoke.html?seed=42');
  await expect(page.locator('#out')).toContainText('"decisions":17');
  expect(logs.some((l) => l.startsWith('[smoke] ending:'))).toBe(true);
  expect(outside).toEqual([]);
});

test('the main page shows the title from content/ui.yaml with self-hosted fonts', async ({ page, outside }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toHaveText('2042 - A Seat at the Table');
  await expect(page).toHaveTitle('2042 - A Seat at the Table');
  expect(outside).toEqual([]);
});
