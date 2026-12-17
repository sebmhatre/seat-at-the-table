import { defineConfig, devices } from '@playwright/test';

// Normal use: Playwright builds the game and starts `vite preview`.
// E2E_NO_SERVER=1: no server at all; tests/e2e/fixtures.ts serves dist/ by intercepting requests.
// That is for sandboxes that block local ports, and needs `npm run build` first.
const noServer = !!process.env.E2E_NO_SERVER;
const sandboxArgs = noServer ? { launchOptions: { args: ['--no-sandbox', '--disable-gpu', '--no-zygote', '--single-process'] } } : {};
// Screenshot, accessibility and review tests compare against Chromium images, so they run in Chromium only.
const chromiumOnly = /(visual|a11y|art-review)\.spec\.ts/;
// The city-budget game (games/city-budget) has its own build in dist-city/ on port 4174, and its own test.
const city = /city\.spec\.ts/;
// AI Futures (futures/) also runs on a laptop-sized screen.
const futures = /futures\.spec\.ts/;

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 120_000,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:4173' },
  projects: [
    // A small phone: 360 pixels wide. The default (npm run test:e2e).
    { name: 'phone-360', use: { ...devices['Pixel 7'], viewport: { width: 360, height: 740 }, ...sandboxArgs }, testIgnore: city },
    // The second game, on the same small phone and on a wide screen (one column without a world picture).
    { name: 'city-360', testMatch: city, use: { ...devices['Pixel 7'], viewport: { width: 360, height: 740 }, baseURL: 'http://localhost:4174' } },
    { name: 'city-wide', testMatch: city, use: { viewport: { width: 1280, height: 800 }, baseURL: 'http://localhost:4174' } },
    { name: 'futures-wide', testMatch: futures, use: { viewport: { width: 1280, height: 800 }, ...sandboxArgs } },
    // Cross-browser (npm run test:e2e:all; first run: npx playwright install webkit firefox).
    // Phones have no keyboard, and WebKit does not Tab to buttons by default, so no keyboard test here.
    { name: 'iphone-safari', use: { ...devices['iPhone 13'] }, testIgnore: [chromiumOnly, /keyboard\.spec\.ts/, city] },
    { name: 'firefox', use: { ...devices['Desktop Firefox'], viewport: { width: 400, height: 800 } }, testIgnore: [chromiumOnly, city] },
  ],
  ...(noServer ? {} : { webServer: [
    { command: 'npm run build && npm run preview -- --port 4173 --strictPort', port: 4173, reuseExistingServer: true },
    { command: 'GAME=city-budget node node_modules/vite/bin/vite.js build --outDir dist-city && node node_modules/vite/bin/vite.js preview --outDir dist-city --port 4174 --strictPort', port: 4174, reuseExistingServer: true },
  ] }),
});
