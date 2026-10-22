# 2042 - A Seat at the Table

A single-player, mobile-first web game about steering the world from 2027 to 2042. Use the title "2042 - A Seat at the Table" everywhere.

## Before you write code
- Read `reference/README.md` and every file it lists, plus `reference/PLAN.md`, `docs/trend-check.md` and `docs/open-issues.md`, before writing any code.
- Never change wording that the owner has not approved. Approved changes are listed in `docs/approved-wording.yaml`; `npm run check:wording` must show no "NOT ALLOWED" lines. If a check fails on wording, report it; do not reword to make it pass.
- Text never goes in code. Every word a player sees lives in `content/` (YAML). Code reads it from there. Odds, effects and parameters live in `model/` (JSON) and never in `content/`.
- Ids never change (trends T1-T8, debates such as N1 and R3, events such as `pandemic`).

## Commands
- `npm run dev -- --host` (development, text edits show within a second) and `npm run preview -- --host` (after `npm run build`)
- `npm test` (Vitest: engine, parity with the prototype, calibration, content rules)
- `npm run test:e2e` (Playwright, smoke page; first run `npx playwright install chromium`)
- `npm run check:content`, `npm run check:wording`, `npm run build`
- `npm run baseline:readability` was run once, before any approved edit. Do not re-run it without the owner's say.
- Scripts run with Node 24's built-in TypeScript support (`node scripts/x.ts`), so imports use `.ts` extensions and only erasable syntax (no enums).

## Layout
- `content/`: ui, story, trends, eras, clusters, dials, capital, futures, ending, images (`.yaml`), `debates/<id>.yaml` (21), `events/<id>.yaml` (16). Picture slots in `content/images.yaml` point to files in `assets/`.
- `model/`: `dials.json`, `cards.json`, `events.json`, `params.json`.
- `src/engine/`: pure TypeScript engine (no DOM), seeded with mulberry32. `src/content/`: loads the YAML. `src/smoke.ts` and `smoke.html`: plays one random game and prints the ending in the console.
- `scripts/`: content and wording checks, readability baseline, and the one-time conversion from `reference/`.
- `reference/`: the prototype and its sources. Read only. `content6.json` is the reference for wording.

## Game rules (keep exactly)
- Five eras (2027-29, 2030-32, 2033-35, 2036-38, 2039-41) and 17 decisions (3, 3, 3, 4, 4).
- The first event is held until after the first decision. Later eras open with an event; a second event (25% chance) comes before the third debate.
- Political capital, setting D: start 8; failure -2; partial -1; bold success +1; +1 per era; capped at 8. The game is lost at 0, and the rest plays on autopilot with modest choices, with no further capital charges. Loss is checked after every roll, events included.
- `tests/unit/parity.test.ts` checks that the engine plays the same games as `reference/engine.js`. `tests/unit/calibration.test.ts` checks 2,000 seeded runs per player (random, typical, always bold, always modest) against `reference/calibration.md` within 3 points.
- The four futures are never named or described before the ending. `content/ui.yaml` keeps `showFuturesGauge: false`.

## Content check (`npm run check:content`)
Stops with a plain-English message for: a missing or misspelled id; a debate or event without options a, b and c or without outcome text; an outcome line over 36 words; a trend with no debate; a picture slot with no file or no alt text; a futures name or tagline in any text shown before the ending (anything outside `futures.yaml` and `ending.yaml`).

Reading grade uses the published package **text-readability 1.1.1** (Flesch-Kincaid grade; syllables from the `syllable` package). The baseline is in `docs/readability-baseline.md` and `.json`. Existing lines above grade 7 are warnings only. New or edited lines above grade 7 fail, and so does any line whose score is worse than its baseline. Flesch-Kincaid is unreliable on very short lines.

The wording check compares content with `reference/content6.json` field by field. Interface labels that are not in `content6.json` must appear in `reference/template.html`. It does not notice an interface label being deleted.

## Writing rules
- Plain words, reading grade about 5 to 6.
- Sentence case for headings, buttons and labels.
- No spaced em-dash asides.
- No "not X but Y" phrasing.

## The six-session plan (from reference/PLAN.md)
1. Gate and foundation (this session: trend check, content in YAML, model in JSON, checks, engine, tests).
2. Playable without art.
3. Look and feel: style tiles, illustration system, text transitions, upgraded world scene.
4. Illustration set.
5. Polish and hardening.
6. Content review and release.

Changes from the prototype: all text in YAML under `content/`; mechanics in `model/`; no "How a game works" screen (three one-time hints instead: first answer, first roll, first capital change); an illustrated story intro of about ten panels with line-by-line text transitions; no futures named or described until the ending, and no mid-game futures gauge. Hosting: local first (dev and preview with `--host`), then a free static host; the build is a static folder with a relative base path.

## Note for session 3
The story intro (`content/story.yaml`, ten placeholder panels) should end on the T8 panel, "Shocks that compound", showing the other seven trends as linked and worsening together.
