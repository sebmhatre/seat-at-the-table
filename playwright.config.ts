import { defineConfig, devices } from '@playwright/test';

// Normal use: Playwright builds the game and starts `vite preview`.
// E2E_NO_SERVER=1: no server at all; tests/e2e/fixtures.ts serves dist/ by intercepting requests.
// That is for sandboxes that block local ports, and needs `npm run build` first.
const noServer = !!process.env.E2E_NO_SERVER;

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 120_000,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4173',
    ...(noServer ? { launchOptions: { args: ['--no-sandbox', '--disable-gpu', '--no-zygote', '--single-process'] } } : {}),
  },
  projects: [
    // A small phone: 360 pixels wide.
    { name: 'phone-360', use: { ...devices['Pixel 7'], viewport: { width: 360, height: 740 } } },
  ],
  ...(noServer ? {} : { webServer: { command: 'npm run build && npm run preview -- --port 4173 --strictPort', port: 4173, reuseExistingServer: true } }),
});
