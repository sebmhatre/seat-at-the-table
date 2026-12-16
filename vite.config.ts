/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite';
import preact from '@preact/preset-vite';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parse } from 'yaml';

// The game to build (docs/engine-architecture.md): GAME=<folder in games/>, default seat-2042. Code reaches its
// files through the @game alias.
const GAME = process.env.GAME || 'seat-2042';
// PUBLIC=1 builds only the game itself, for publishing (npm run build:public): no smoke page, no /dev/ pages.
// SITE_URL (for example https://seat2042.netlify.app) makes the link preview's picture address absolute, which
// most sites need; without it the address is relative.
const PUBLIC = !!process.env.PUBLIC, SITE_URL = (process.env.SITE_URL ?? '').replace(/\/$/, '');

// The page's title and link preview (what shows when someone shares the address), from the game's own words in
// content/ui.yaml: its title and subtitle. The picture is public/share.png (scripts/make-share-image.ts).
function preview(): Plugin {
  const ui = parse(readFileSync(resolve(import.meta.dirname, 'games', GAME, 'content', 'ui.yaml'), 'utf8'));
  const esc = (s: string) => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const image = `${SITE_URL ? SITE_URL + '/' : './'}share.png`;
  const tags = [
    `<meta name="description" content="${esc(ui.subtitle)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:title" content="${esc(ui.title)}" />`,
    `<meta property="og:description" content="${esc(ui.subtitle)}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    ...(SITE_URL ? [`<meta property="og:url" content="${SITE_URL}/" />`] : []),
    `<meta name="twitter:card" content="summary_large_image" />`,
  ];
  return {
    name: 'link-preview',
    // Only the game's own page; the developer pages keep their titles.
    transformIndexHtml: { order: 'pre', handler: (html, ctx) => (ctx.filename === resolve(import.meta.dirname, 'index.html')
      ? html.replace(/<title>.*<\/title>/, `<title>${esc(ui.title)}</title>\n    ${tags.join('\n    ')}`)
      : html) },
  };
}

export default defineConfig({
  resolve: { alias: { '@game': resolve(import.meta.dirname, 'games', GAME) } },
  // Relative base so the built folder runs from any path or static host.
  base: './',
  plugins: [preact(), preview()],
  build: {
    // The oldest browsers the game supports (also stated in CLAUDE.md): roughly 2022 and later.
    target: ['chrome107', 'edge107', 'firefox104', 'safari16'],
    rollupOptions: {
      input: PUBLIC ? { main: resolve(import.meta.dirname, 'index.html') } : {
        main: resolve(import.meta.dirname, 'index.html'),
        futures: resolve(import.meta.dirname, 'futures/index.html'),
        smoke: resolve(import.meta.dirname, 'smoke.html'),
        styleTiles: resolve(import.meta.dirname, 'dev/style-tiles/index.html'),
        scenes: resolve(import.meta.dirname, 'dev/scenes/index.html'),
        art: resolve(import.meta.dirname, 'dev/art/index.html'),
        outcomes: resolve(import.meta.dirname, 'dev/outcomes/index.html'),
        ending: resolve(import.meta.dirname, 'dev/ending/index.html'),
        futuresArt: resolve(import.meta.dirname, 'dev/futures-art/index.html'),
      },
    },
  },
  test: {
    include: ['tests/unit/**/*.test.{ts,tsx}'],
    testTimeout: 60_000,
  },
});
