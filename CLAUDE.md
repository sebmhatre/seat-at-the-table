# 2042 - A Seat at the Table

A single-player, mobile-first web game about steering the world from 2027 to 2042. Use the title "2042 - A Seat at the Table" everywhere.

## Where the game lives (engine work, docs/engine-architecture.md)
The engine is being generalised so that one engine can run many co-created policy games. Each game is a folder in `games/`; 2042 is `games/seat-2042/`: `content/` (words and decisions), `model/` (numbers and rules), `assets/` (picture files) and `review/` (approved wording and the readability baseline). The browser build reaches the chosen game through the `@game` alias (`vite.config.ts`); scripts through `scripts/lib/game.ts`. Pick a game with `GAME=<folder>` (default `seat-2042`). Below, `content/`, `model/` and `review/approved-wording.yaml (in the game folder)` mean that game's folders and `review/approved-wording.yaml`. `tests/unit/parity-engine.test.ts` replays 5,400 recorded games: 2042 must play identically through the engine work.

## Before you write code
- Read `reference/README.md` and every file it lists, plus `reference/PLAN.md`, `docs/trend-check.md` and `docs/open-issues.md`, before writing any code.
- **The owner's own edits to `content/` are always allowed.** Nothing in `npm test` or the build checks wording, so a hand edit can never block anything. After editing by hand, the owner runs `npm run wording:accept`, which records the current wording as approved in the game's `review/approved-wording.yaml`.
- **Claude never changes wording that the owner has not approved.** `npm run check:wording` is a guard for Claude's sessions: run it before and after any session that touches wording. At the start, any "NOT ALLOWED" line is an owner edit not yet accepted: ask, do not undo it. At the end, list every new or changed line for approval. If a check fails on wording, report it; do not reword to make it pass.
- Text never goes in code. Every word a player sees lives in `content/` (YAML). Code reads it from there. Each debate and event keeps its words and its mechanics (chances, explicit outcome effects) together in `content/decisions/<id>.yaml` (session 6, owner's request); the world's dials, the futures and the global rules live in `model/` (JSON).
- Ids never change (trends T1-T8, debates such as N1 and R3, events such as `pandemic`).

## Commands
- `npm run dev -- --host` (development, text edits show within a second) and `npm run preview -- --host` (after `npm run build`)
- `npm test` (Vitest: engine, parity with the prototype, calibration, replay, capital settings, content rules, components)
- `npm run test:e2e` (Playwright on a 360-pixel phone screen; first run `npx playwright install chromium`)
- `npm run test:e2e:all`: the same tests in Chromium, iPhone Safari (WebKit) and Firefox; first run `npx playwright install webkit firefox`. Screenshot, accessibility and art-review specs run in Chromium only; the keyboard spec skips the iPhone. WebKit and Firefox cannot start in Claude's sandbox, so the owner runs this on the Mac.
- `npm run test:e2e:sandbox`: the same tests where local ports are blocked (Claude's sandbox). It serves `dist/` by request interception (`E2E_NO_SERVER=1`) and runs each test in its own Playwright run, because Chromium only starts there in single-process mode. Ask the owner before using Playwright browsers stored outside the project folders (a copy under `$TMPDIR` stopped starting in session 6). In Claude's sandbox run tools with `node` from `node_modules`, since npm and npx try to reach the network. The runner fails if no tests load.
- `npm run check:content`, `npm run check:strings`, `npm run build`, `npm run check:size` (the build must stay under 1.5 MB)
- Review tools (session 6; the owner's guide is `docs/how-to-edit.md`): `npm run review:sheet` writes `review/decisions.html` (every option's chance in a start, tense and cooperative world, its stories, its effects in words, and warnings); `npm run sheet:export` writes `review/decisions.csv` (a row per option and outcome, a column per dial); `npm run sheet:import <file>` shows the changes in plain English, and with `-- --apply` writes them into the decision files (keeping comments) and runs the content check. `review/` is not in git. `/dev/outcomes/` shows any outcome screen in any review world.
- Screenshot tests: `tests/e2e/visual.spec.ts` compares the gallery and scene profiles with stored baselines; update them on purpose with `--update-snapshots`. `ART_REVIEW=1 npx playwright test tests/e2e/art-review.spec.ts` saves review screenshots to `docs/art-review/`.
- `npm run check:wording` (Claude's guard, not part of tests or build) and `npm run wording:accept` (the owner records hand edits as approved)
- `npm run baseline:readability -- --force` regenerates the reading-grade baseline. Run it only when the owner asks (last run: session 3).
- Scripts run with Node 24's built-in TypeScript support (`node scripts/x.ts`), so imports use `.ts` extensions and only erasable syntax (no enums).

## Layout
- `content/`: ui, story, trends, eras, clusters, dials, capital, futures, ending, images (`.yaml`), and `decisions/<id>.yaml`: the 21 debates (`type: debate`) and 16 events (`type: event`), each with its text and mechanics. Picture slots in `content/images.yaml` point to files in `assets/`.
- `model/`: `rules.yaml` (since engine stage 5, with comments: `rounds`, `roles`, `optionRoles`, `chance`, `ending`, and a `rules` block where each of capital, moodGains, conditions, trustFeedback, failPenalty, lowTrustCaps, roundFeedback, drift, secondLooks and events has `on` and its numbers; `flatRules` in `src/engine/decisions.ts` turns it into the engine's flat settings, and a rule that is off becomes its do-nothing setting. By category id: roles, round feedback, drift, conditions, trust feedback, low-trust caps; the schedule and `eventPool`, the events in draw order). Since engine stage 3 the categories' ids, start levels and weights are in `content/dials.yaml`, and each ending's target levels and radius in `content/futures.yaml`; `src/engine/decisions.ts` (`buildWorld`) resolves ids to the engine's numbers (1..count in file order). `roles` names the categories the rules use (mood, institutions, trust, tension); a missing role turns its rules off. Test players aim for the first ending. A game with no events, or fewer rounds, works (rounds are the schedule's entries).
- `src/engine/`: pure TypeScript engine (no DOM), seeded with mulberry32. `src/content/`: loads the YAML. `src/smoke.ts` and `smoke.html`: plays one random game and prints the ending in the console (developer only).
- `src/ui/`: Preact screens (`screens.tsx`), shared parts (`parts.tsx`), the flow (`App.tsx`) and the prototype's world scene (`scene.ts`, a placeholder until session 3). `src/game/`: saving and resuming (`session.ts`), storage (`storage.ts`), display helpers (`format.ts`). `src/styles/`: CSS variables from the prototype, light and dark.
- `scripts/`: content and wording checks, readability baseline, the review tools (`review-sheet.ts`, `sheet-export.ts`, `sheet-import.ts`, `lib/sheet.ts`). `scripts/lib/legacy.ts` converts the old model format to explicit outcomes (used by the prototype parity test); `scripts/lib/decision-text.ts` maps each decision to the old text layout, which the wording check, option fingerprints and the readability baseline use. One-off scripts from sessions 1 and 3 are in `scripts/archive/` (not to be run).
- `src/art/`: the picture system, paper-cut style (session 3). `motifs.tsx` (shapes), `topics.tsx` (21 debate and 16 event pictures), `scenes.tsx` (story panels, era cards, ending scenes), `world.tsx` (the world scene; every dial has a cue, see `docs/world-scene.md`), `Picture.tsx` (draws a slot), `registry.ts` (built-in drawing ids), `art.css` (palette as CSS variables, light and dark; outcome treatments).
- Pictures are slots in `content/images.yaml`: alt text, caption, and either `draw: <id>` or `file: assets/art/<name>` (SVG, PNG or WebP). Changing draw to file swaps a picture with no code. Ending pictures (`ending-*`) are only ever shown on the ending; `check:content` enforces it.
- Developer pages (not for players, exempt from the text rules): `/dev/style-tiles/`, `/dev/scenes/` (profiles and a slider per dial), `/dev/art/` (every picture in each outcome treatment), `/dev/outcomes/` (any decision, option, outcome and world, on the real outcome screen; the review worlds are in `src/engine/worlds.ts`).
- `reference/`: the prototype and its sources. Read only. `content6.json` is the reference for wording.

## Game rules (keep exactly)
- Five eras (2027-29, 2030-32, 2033-35, 2036-38, 2039-41) and 17 decisions (3, 3, 3, 4, 4).
- The first event is held until after the first decision. Later eras open with an event; a second event (25% chance) comes before the third debate.
- Six trends (T1, T2, T4, T6, T7, T8; T3 merged into T2 and T5 into T4 in session 3). Every debate and event names its trend (`trend:` in its decision file).
- Three options per debate and event: a ambitious, b step by step, c a principled alternative. Every option has `backers` and `case`, a `chance` and a `partial_share`, and success, partial and failure outcomes. Nothing is certain (session 6, Stage B): every option rolls, and `check:content` fails for a written chance at or above 0.95 or at or below 0.05. The 35 options c that were certain now have their old result as success, half the gain and the full cost as half a win, and the cost alone as failure; their chance is 0.8 (balance Set 1, chosen by the owner; `docs/balance-proposal.md`).
- Balance (session 3, Set 2, and session 5, `docs/archive/balance-proposal-session3.md`; session 5 adjusted nine options to cut no-brainers; N1, N3O and N4O remain; session 6 Stage C raised option c's gains in N2S, C3 and C5, `docs/no-brainer-fixes.md`). Since session 6 the per-outcome scaling (half wins, boldWin, eventAScale, option c's gain and cost scales, price scaling, the fall-back of a failed bold option, and the trust cost of cuts to fairness or information) is multiplied out into each outcome's explicit effects.

## Rules on the explicit effects (model/rules.yaml; `src/engine/engine.ts`)
These act on the numbers in the decision files, in this order. Everything else an outcome does is written in its effects. Since engine stage 4 the rules for an option come from its `role` (`params.optionRoles`; 2042: a is `bold`, b `steady`, c `alone`), not its letter. A decision has two to four options of any id; a role with no rules plays plain.
- **Chance:** `optionRoles.<role>.odds`: chance + mood x (mood gauge - 2.5) + institutions x (institutions role - 2.5) + bonus (no odds rule: the chance as written) (+ a second look's shift), kept between min and max. A chance of 1 never rolls. Half wins are `partial_share` of the rest (default `partialShare`).
- **Second look** (R3-R5, `second_look` in the decision file; `secondLookBy: outcome`): the earlier choice and its result pick the row (`lookKey`, `lookRow`: a bold option by outcome, a steady one failed or not; a half win of the bold option uses the steady option's row, any failure the alone option's) and the intro line (2042 `context`: a_success, a_partial, a_failure, b, b_failure, c, none). After the earlier debate, the option whose role has `secondLook: gains` has its effects on the dials its success raises multiplied (in every outcome) and its chance moved; the one with `secondLook: costs` has its costs multiplied.
- **Mood:** gains (positive numbers) are multiplied by `moodGain` (0.35 x gauge, kept between 0.5 and 1.4) x `effect_scale`, except for roles with `moodFree` (2042: alone). Costs apply as written.
- **Condition:** an option's `condition` (a dial) multiplies its gains by `conditions[dial].scale` when that dial is below `below`.
- **Trust feedback:** gains to the `trustFeedback` categories (2042: fairness, information) also raise the trust role by 0.3 x the gain, after the mood and condition. (Costs to them already carry their trust cost in the data.)
- **Failure penalty:** when an option whose role has `failPenalty` (2042: bold) fails, the trust role falls by `fail_trust`. It stays a rule, so second looks never scale it.
- **Low trust:** at trust 2 or less, AI rules and shock resistance cannot go above 3.5 (`lowTrust`); also at era end.
- Events: shocks (`shock_effects`, scaled by `shock_scale`, resilience and `luckScale`), likelihood and draw order (`eventPool`) are unchanged.
- Political capital, setting D: start 8; failure -2; partial -1 (any option, option c included); a success of the roles in `winFor` +1 (bold and alone, Set 1); +1 per era; capped at 8. The game is lost at 0, and the rest plays on autopilot with the role marked `autopilot` (2042: steady), with no further capital charges. Loss is checked after every roll, events included.
- `capitalSetting` in `model/rules.yaml` picks the rules (D is the default and the only one the screens use). Setting C (easy: partial costs 0) works in the engine and is tested, and must not appear anywhere on screen.
- `tests/unit/parity-data.test.ts` replays 5,100 games recorded before session 6 on today's engine with Stage A's data, read from git (commit f751019; play changed on purpose after it): same rolls, outcomes, endings and dials. `tests/unit/parity.test.ts` checks that the engine, given the prototype's option effects and odds (converted by `scripts/lib/legacy.ts`) and old parameters, plays the same games as `reference/engine.js`. Both compare values to six decimals. `tests/unit/calibration.test.ts` checks 2,000 seeded runs for each of ten players (random, typical, always bold, always modest, reads the odds, thoughtful 50% and 70%, expert, Fortress and Hollow seekers) against `reference/calibration.md` within 3 points: ending mix, clearly Steered and lost seats.
- The four futures are never named or described before the ending. `content/ui.yaml` keeps `showFuturesGauge: false`; the gauge is built, so turning it on works.

## Saving, seeds and hints
- A save is the seed plus the list of choices (`localStorage` key `seat2042:save`), written after every decision and rebuilt by replay. It carries a version stamp, a hash of every content and model file; a save from another version is cleared, with a message.
- `#seed=123` in the address starts that game (unless a save of the same seed exists; then the title offers Continue). The ending shows the seed.
- The three one-time hints (`hints` in `content/ui.yaml`) are remembered in `seat2042:hints`. All storage is wrapped in try/catch; the game works without it.

## Content check (`npm run check:content`)
Stops with a plain-English message for: a missing or misspelled id or trend; a debate that is not scheduled, or an event not in `eventPool`; a debate or event without options a, b and c; a chance outside 0 to 1; a missing outcome or story; an unknown dial name (with a suggestion); a bad flag or "when" rule; a story over 60 words, a headline over 8 or a legacy line over 20; a trend with no debate; a picture slot with no file or no alt text; a futures name or tagline in any text shown before the ending (anything outside `futures.yaml` and `ending.yaml`). Then it builds the model as the game does.

Every option needs `backers` and `case`, and `success`, `partial` and `failure` outcomes. Headlines, legacy lines and the stories of the outcomes added in Stage B may be empty until Stage C (warnings; the review page lists them).

Reading grade uses the published package **text-readability 1.1.1** (Flesch-Kincaid grade; syllables from the `syllable` package). The baseline is in `review/readability-baseline.md (in the game folder)` and `.json`. Lines under 12 words never fail or warn on grade (Flesch-Kincaid cannot score short lines fairly). For longer lines: unchanged wording above grade 7 is a warning (found by its text, so moving a line is not an edit); wording the owner approved above grade 7 is a warning; any other new or edited line above grade 7 fails, and so does an unapproved edit that reads worse than its baseline.

The wording check compares content with `reference/content6.json` field by field (trends and intro screens by id). Interface labels that are not in `content6.json` must appear in `reference/template.html`, or be listed under `added` in `review/approved-wording.yaml (in the game folder)`. Debate and event options are approved whole, by id, with a fingerprint of their text (`options` in that file), so any later change to an option shows up. The comparison uses each decision in the old file shape (`scripts/lib/decision-text.ts`), so its output did not change when the files merged; headlines, legacy lines and extra lines join an option's fingerprint once they are written. It does not notice an interface label being deleted.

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

Session 6 (owner's brief, four stages, stopping after each): A, one file per decision and review tools (done); B, nothing certain, every option rolls, rebalance (done, Set 1); C, story outcomes in batches (done: all 333 outcomes approved); D, new outcome screen and story ending (built and approved; phone-sized browser tests pass; the owner's phone check remains).

Changes from the prototype: all text in YAML under `content/`; mechanics in `model/`; no "How a game works" screen (three one-time hints instead: first answer, first roll, first capital change); an illustrated story intro of about ten panels with line-by-line text transitions; no futures named or described until the ending, and no mid-game futures gauge. Hosting: local first (dev and preview with `--host`), then a free static host; the build is a static folder with a relative base path.

## Motion and text (session 3)
- Story panels and era briefs reveal text line by line (tap to show it all); trend pictures get worse as their panel opens; the T8 panel shows the other five trends linked and worsening. Speeds and styles are in `content/ui.yaml` under `settings` (reveal, story, world).
- After a decision the world scene moves to its new state with a small camera push; era recaps play a time-lapse. Under reduced motion everything is a plain crossfade or instant.
- Option cards show the topic picture; the outcome keeps it with a treatment: success warm, half a win muted, failure grey; option c adds a fence on every outcome (going it alone).
- Outcome screen (session 6, D1; `src/game/explain.ts`): headline, story, what changed (the biggest dial changes in words, five cluster bars), why it went this way (odds, the roll, the conditions that moved the chance or the gains), what it sets up (only for debates a second look reads), capital. The world scene puts a spotlight on the cues of the two biggest changes (`spotZone` in `world.tsx`; a plain highlight under reduced motion).
- Story ending (session 6, D2): the future's story by kind, the lost-seat epilogue, three turning points (the choices that moved the world most, `moved` in the history), momentum (one more `eraEnd` with no decisions, not a forecast), then the closest futures, missing trends, log, dials and luck. Words in `content/ending.yaml` under `story`. `/dev/ending/` forces any ending (`src/dev/forced.ts`).
- Story continuity (session 6): an outcome can set flags (`sets:`) and carry `extra` lines, each with a `when` rule (mood, a dial band, a flag, or an earlier choice); the outcome screen shows the first that holds, at most one (`src/game/story.ts`). None are written yet.

## Accessibility and browsers (session 5)
- `tests/e2e/a11y.spec.ts` audits every kind of screen with axe-core (WCAG 2.1 A and AA, and best practice) in light and dark; it must stay at zero findings. The light status colours (`--good`, `--warn`, `--bad` in `base.css`) were darkened for contrast on every tint; check contrast before changing any colour token.
- `tests/e2e/keyboard.spec.ts` plays a whole game with Tab, Space and Enter only, with a visible focus ring.
- Focus: on every new screen `App.tsx` moves focus to its heading (in `useLayoutEffect`, before paint, so a key press never races it), unless focus is already somewhere outside the stage. The page has one `h1` (hidden from view on game screens, inside the header landmark) and headings in order.
- Oldest browsers supported: about 2022 on (`build.target` in `vite.config.ts`: Chrome and Edge 107, Firefox 104, Safari 16). `world.tsx` falls back to mixing colours in code where `color-mix()` is missing; `visual.spec.ts` checks that it looks the same.
- Performance: a world redraw takes about 1 ms of work on a laptop and about 3 ms (worst 6 ms) with the CPU slowed six times, well inside a 16 ms frame. That is code and layout only: drawing on screen is not measured and needs a real phone.
- `public/favicon.svg` and `public/apple-touch-icon.png` (a round table with one gold seat free); the theme colour follows light and dark (`index.html`).
