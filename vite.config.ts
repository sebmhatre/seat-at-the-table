/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';
import { resolve } from 'node:path';

// The game to build (docs/engine-architecture.md): GAME=<folder in games/>, default seat-2042. Code reaches its
// files through the @game alias.
const GAME = process.env.GAME || 'seat-2042';

export default defineConfig({
  resolve: { alias: { '@game': resolve(import.meta.dirname, 'games', GAME) } },
  // Relative base so the built folder runs from any path or static host.
  base: './',
  plugins: [preact()],
  build: {
    // The oldest browsers the game supports (also stated in CLAUDE.md): roughly 2022 and later.
    target: ['chrome107', 'edge107', 'firefox104', 'safari16'],
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        smoke: resolve(import.meta.dirname, 'smoke.html'),
        styleTiles: resolve(import.meta.dirname, 'dev/style-tiles/index.html'),
        scenes: resolve(import.meta.dirname, 'dev/scenes/index.html'),
        art: resolve(import.meta.dirname, 'dev/art/index.html'),
        outcomes: resolve(import.meta.dirname, 'dev/outcomes/index.html'),
        ending: resolve(import.meta.dirname, 'dev/ending/index.html'),
      },
    },
  },
  test: {
    include: ['tests/unit/**/*.test.{ts,tsx}'],
    testTimeout: 60_000,
  },
});
