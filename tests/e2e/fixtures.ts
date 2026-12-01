// Shared test setup. With E2E_NO_SERVER=1, pages are served from dist/ by request interception.
import { test as base, expect, type Page } from '@playwright/test';
import { existsSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { parse } from 'yaml';
import { CONTENT_DIR } from '../../scripts/lib/game.ts';

const ROOT = join(import.meta.dirname, '..', '..');
const TYPES: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.json': 'application/json', '.svg': 'image/svg+xml' };

export const test = base.extend<{ outside: string[] }>({
  outside: [async ({ page }, use) => {
    const outside: string[] = [];
    page.on('request', (r) => { if (!r.url().startsWith('http://localhost:4173')) outside.push(r.url()); });
    if (process.env.E2E_NO_SERVER) {
      await page.route('http://localhost:4173/**', (route) => {
        let p = new URL(route.request().url()).pathname;
        if (p.endsWith('/')) p += 'index.html';
        const f = join(ROOT, 'dist', p);
        if (!existsSync(f)) return route.fulfill({ status: 404, body: 'not found' });
        return route.fulfill({ body: readFileSync(f), contentType: TYPES[extname(f)] ?? 'application/octet-stream' });
      });
    }
    await use(outside);
  }, { auto: true }],
});
export { expect };

const yaml = (f: string) => parse(readFileSync(join(CONTENT_DIR, f), 'utf8'));
export const futures = yaml('futures.yaml').futures as Record<string, { name: string; tagline: string }>;
export const ui = yaml('ui.yaml');

// Fails if any futures name or tagline is on the page.
export async function expectNoFutures(page: Page, where: string) {
  const text = await page.locator('body').innerText();
  for (const f of Object.values(futures)) {
    expect(text.includes(f.name), `futures name "${f.name}" shown on ${where}`).toBe(false);
    expect(text.includes(f.tagline), `futures tagline shown on ${where}`).toBe(false);
  }
}

// No sideways scrolling at this width.
export async function expectNoSideScroll(page: Page) {
  const [sw, cw] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
  expect(sw, 'page scrolls sideways').toBeLessThanOrEqual(cw);
}
