# 2042 - A Seat at the Table

A single-player, mobile-first web game about steering the world from 2027 to 2042. Use the title "2042 - A Seat at the Table" everywhere.

## Before you write code
- Read `reference/README.md` and every file it lists, plus `reference/PLAN.md`, `docs/trend-check.md` and `docs/open-issues.md`, before writing any code.
- **The owner's own edits to `content/` are always allowed.** Nothing in `npm test` or the build checks wording, so a hand edit can never block anything. After editing by hand, the owner runs `npm run wording:accept`, which records the current wording as approved in `docs/approved-wording.yaml`.
- **Claude never changes wording that the owner has not approved.** `npm run check:wording` is a guard for Claude's sessions: run it before and after any session that touches wording. At the start, any "NOT ALLOWED" line is an owner edit not yet accepted: ask, do not undo it. At the end, list every new or changed line for approval. If a check fails on wording, report it; do not reword to make it pass.
- Text never goes in code. Every word a player sees lives in `content/` (YAML). Code reads it from there. Odds, effects and parameters live in `model/` (JSON) and never in `content/`.
- Ids never change (trends T1-T8, debates such as N1 and R3, events such as `pandemic`).

## Commands
- `npm run dev -- --host` (development, text edits show within a second) and `npm run preview -- --host` (after `npm run build`)
- `npm test` (Vitest: engine, parity with the prototype, calibration, replay, capital settings, content rules, components)
- `npm run test:e2e` (Playwright on a 360-pixel phone screen; first run `npx playwright install chromium`)
- `npm run test:e2e:all`: the same tests in Chromium, iPhone Safari (WebKit) and Firefox; first run `npx playwright install webkit firefox`. Screenshot, accessibility and art-review specs run in Chromium only; the keyboard spec skips the iPhone. WebKit and Firefox cannot start in Claude's sandbox, so the owner runs this on the Mac.
- `npm run test:e2e:sandbox`: the same tests where local ports are blocked (Claude's sandbox). It serves `dist/` by request interception (`E2E_NO_SERVER=1`) and runs each test in its own Playwright run, because Chromium only starts there in single-process mode. Set `PLAYWRIGHT_BROWSERS_PATH` to a writable folder first.
- `npm run check:content`, `npm run check:strings`, `npm run build`, `npm run check:size` (the build must stay under 1.5 MB)
- Screenshot tests: `tests/e2e/visual.spec.ts` compares the gallery and scene profiles with stored baselines; update them on purpose with `--update-snapshots`. `ART_REVIEW=1 npx playwright test tests/e2e/art-review.spec.ts` saves review screenshots to `docs/art-review/`.
- `npm run check:wording` (Claude's guard, not part of tests or build) and `npm run wording:accept` (the owner records hand edits as approved)
- `npm run baseline:readability -- --force` regenerates the reading-grade baseline. Run it only when the owner asks (last run: session 3).
- Scripts run with Node 24's built-in TypeScript support (`node scripts/x.ts`), so imports use `.ts` extensions and only erasable syntax (no enums).

## Layout
- `content/`: ui, story, trends, eras, clusters, dials, capital, futures, ending, images (`.yaml`), `debates/<id>.yaml` (21), `events/<id>.yaml` (16). Picture slots in `content/images.yaml` point to files in `assets/`.
- `model/`: `dials.json`, `cards.json`, `events.json`, `params.json`.
- `src/engine/`: pure TypeScript engine (no DOM), seeded with mulberry32. `src/content/`: loads the YAML. `src/smoke.ts` and `smoke.html`: plays one random game and prints the ending in the console (developer only).
- `src/ui/`: Preact screens (`screens.tsx`), shared parts (`parts.tsx`), the flow (`App.tsx`) and the prototype's world scene (`scene.ts`, a placeholder until session 3). `src/game/`: saving and resuming (`session.ts`), storage (`storage.ts`), display helpers (`format.ts`). `src/styles/`: CSS variables from the prototype, light and dark.
- `scripts/`: content and wording checks, readability baseline, and the one-time conversion from `reference/`.
- `src/art/`: the picture system, paper-cut style (session 3). `motifs.tsx` (shapes), `topics.tsx` (21 debate and 16 event pictures), `scenes.tsx` (story panels, era cards, ending scenes), `world.tsx` (the world scene; every dial has a cue, see `docs/world-scene.md`), `Picture.tsx` (draws a slot), `registry.ts` (built-in drawing ids), `art.css` (palette as CSS variables, light and dark; outcome treatments).
- Pictures are slots in `content/images.yaml`: alt text, caption, and either `draw: <id>` or `file: assets/art/<name>` (SVG, PNG or WebP). Changing draw to file swaps a picture with no code. Ending pictures (`ending-*`) are only ever shown on the ending; `check:content` enforces it.
- Developer pages (not for players, exempt from the text rules): `/dev/style-tiles/`, `/dev/scenes/` (profiles and a slider per dial), `/dev/art/` (every picture in each outcome treatment).
- `reference/`: the prototype and its sources. Read only. `content6.json` is the reference for wording.

## Game rules (keep exactly)
- Five eras (2027-29, 2030-32, 2033-35, 2036-38, 2039-41) and 17 decisions (3, 3, 3, 4, 4).
- The first event is held until after the first decision. Later eras open with an event; a second event (25% chance) comes before the third debate.
- Six trends (T1, T2, T4, T6, T7, T8; T3 merged into T2 and T5 into T4 in session 3). Every event is tagged to a trend (`trend:` in `content/events/*.yaml`).
- Three options per debate and event: a ambitious, b step by step, c a principled alternative. Every option has `backers` and `case`. Option c is certain unless the model gives it a `rollBase` (C1 and `flareup` roll).
- Balance parameters (session 3, Set 2, `docs/balance-proposal.md`) live in `model/params.json`: `oddsMood`, `boldWin`, `failBack` (a failed bold option backfires), `luckScale`, `eventAScale`, `optionC` (option c gains ignore mood and are scaled), plus `fail_trust`, `fb_up`, `fb_dn`. Session 5 adjusted the effects or odds of nine options to cut no-brainers (`docs/balance-proposal.md`); N1, N3O and N4O remain.
- Political capital, setting D: start 8; failure -2; partial -1; bold success +1; +1 per era; capped at 8. The game is lost at 0, and the rest plays on autopilot with modest choices, with no further capital charges. Loss is checked after every roll, events included.
- `capitalSetting` in `model/params.json` picks the rules (D is the default and the only one the screens use). Setting C (easy: partial costs 0) works in the engine and is tested, and must not appear anywhere on screen.
- `tests/unit/parity.test.ts` checks that the engine, given the prototype's option effects and odds and old parameters, plays the same games as `reference/engine.js`. `tests/unit/calibration.test.ts` checks 2,000 seeded runs for each of ten players (random, typical, always bold, always modest, reads the odds, thoughtful 50% and 70%, expert, Fortress and Hollow seekers) against `reference/calibration.md` within 3 points: ending mix, clearly Steered and lost seats.
- The four futures are never named or described before the ending. `content/ui.yaml` keeps `showFuturesGauge: false`; the gauge is built, so turning it on works.

## Saving, seeds and hints
- A save is the seed plus the list of choices (`localStorage` key `seat2042:save`), written after every decision and rebuilt by replay. It carries a version stamp, a hash of every content and model file; a save from another version is cleared, with a message.
- `#seed=123` in the address starts that game (unless a save of the same seed exists; then the title offers Continue). The ending shows the seed.
- The three one-time hints (`hints` in `content/ui.yaml`) are remembered in `seat2042:hints`. All storage is wrapped in try/catch; the game works without it.

## Content check (`npm run check:content`)
Stops with a plain-English message for: a missing or misspelled id; a debate or event without options a, b and c or without outcome text; an outcome line over 36 words; a trend with no debate; a picture slot with no file or no alt text; a futures name or tagline in any text shown before the ending (anything outside `futures.yaml` and `ending.yaml`).

Every option needs `backers` and `case`. A certain option c needs `result`; a rolling one needs `success`, `partial` and `failure`. Every event needs a valid `trend`.

Reading grade uses the published package **text-readability 1.1.1** (Flesch-Kincaid grade; syllables from the `syllable` package). The baseline is in `docs/readability-baseline.md` and `.json`. Lines under 12 words never fail or warn on grade (Flesch-Kincaid cannot score short lines fairly). For longer lines: unchanged wording above grade 7 is a warning (found by its text, so moving a line is not an edit); wording the owner approved above grade 7 is a warning; any other new or edited line above grade 7 fails, and so does an unapproved edit that reads worse than its baseline.

The wording check compares content with `reference/content6.json` field by field (trends and intro screens by id). Interface labels that are not in `content6.json` must appear in `reference/template.html`, or be listed under `added` in `docs/approved-wording.yaml`. Debate and event options are approved whole, by id, with a fingerprint of their text (`options` in that file), so any later change to an option shows up. It does not notice an interface label being deleted.

The string check (`npm run check:strings`) fails if visible English is written into `src/`: JSX text, or words in `aria-label`, `title`, `placeholder` or `alt` attributes. Tests, console messages, comments and `src/smoke.ts` are exempt.

The story (`content/story.yaml`) is an opening panel, the eight trends, then a handoff. Trend panels use `trend: T1` and take their words from `content/trends.yaml`. The check requires every trend to appear, and T8 to be the last trend panel, just before the handoff.

## Writing rules
- Plain words, reading grade about 5 to 6.
- Sentence case for headings, buttons and labels.
- No spaced em-dash asides.
- No "not X but Y" phrasing.

## The six-session plan (from reference/PLAN.md)
1. Gate and foundation (done: trend check, content in YAML, model in JSON, checks, engine, tests).
2. Playable without art (done: full game loop, saving, seeds, hints, phone layout, string check).
   Session 3 (done): six trends, a real option c, backers and case, balance Set 2, the wording workflow, and the picture system (paper cut).
3. Look and feel: style tiles, illustration system, text transitions, upgraded world scene.
4. Illustration set (done: dark-mode fix, six pictures redrawn, seasonal era cards). See `docs/progress.md` for where things stand.
5. Polish and hardening (done except the phone playtest, the Safari and Firefox runs, and an error screen, which needs wording).
6. Content review and release.

Changes from the prototype: all text in YAML under `content/`; mechanics in `model/`; no "How a game works" screen (three one-time hints instead: first answer, first roll, first capital change); an illustrated story intro of about ten panels with line-by-line text transitions; no futures named or described until the ending, and no mid-game futures gauge. Hosting: local first (dev and preview with `--host`), then a free static host; the build is a static folder with a relative base path.

## Motion and text (session 3)
- Story panels and era briefs reveal text line by line (tap to show it all); trend pictures get worse as their panel opens; the T8 panel shows the other five trends linked and worsening. Speeds and styles are in `content/ui.yaml` under `settings` (reveal, story, world).
- After a decision the world scene moves to its new state with a small camera push; era recaps play a time-lapse. Under reduced motion everything is a plain crossfade or instant.
- Option cards show the topic picture; the outcome keeps it with a treatment: success warm, half a win muted, failure grey; a certain option c adds a fence (going it alone).

## Accessibility and browsers (session 5)
- `tests/e2e/a11y.spec.ts` audits every kind of screen with axe-core (WCAG 2.1 A and AA, and best practice) in light and dark; it must stay at zero findings. The light status colours (`--good`, `--warn`, `--bad` in `base.css`) were darkened for contrast on every tint; check contrast before changing any colour token.
- `tests/e2e/keyboard.spec.ts` plays a whole game with Tab, Space and Enter only, with a visible focus ring.
- Focus: on every new screen `App.tsx` moves focus to its heading (in `useLayoutEffect`, before paint, so a key press never races it), unless focus is already somewhere outside the stage. The page has one `h1` (hidden from view on game screens, inside the header landmark) and headings in order.
- Oldest browsers supported: about 2022 on (`build.target` in `vite.config.ts`: Chrome and Edge 107, Firefox 104, Safari 16). `world.tsx` falls back to mixing colours in code where `color-mix()` is missing; `visual.spec.ts` checks that it looks the same.
- Performance: a world redraw takes about 1 ms of work on a laptop and about 3 ms (worst 6 ms) with the CPU slowed six times, well inside a 16 ms frame.
- `public/favicon.svg` and `public/apple-touch-icon.png` (a round table with one gold seat free); the theme colour follows light and dark (`index.html`).
