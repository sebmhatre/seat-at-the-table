# Where we are (after session 4)

The plan (`reference/PLAN.md`) has six sessions. Four are done. The game is playable from title to ending on a phone, with the real content, the balanced engine and a full set of drawn pictures. What is left is polish, hardening, a content review and release.

| Session | Plan | Status |
|---|---|---|
| 1 | Gate and foundation | Done |
| 2 | Playable without art | Done |
| 3 | Look and feel | Done, plus the design work it uncovered (trends, option c, balance) |
| 4 | Illustration set | Done |
| 5 | Polish and hardening | Next |
| 6 | Content review and release | After that |

## What has been achieved

### Session 1: gate and foundation
- **Trend check:** the eight trends were tested for overlap (`docs/trend-check.md`). The one too-close pair was fixed with your T8 wording, "Shocks that compound".
- **Project:** Vite, TypeScript and Preact, with self-hosted fonts, a relative base path and no backend.
- **Content and model:** all text in YAML under `content/` (one file per debate and event); odds and effects in JSON under `model/`.
- **Engine:** a pure TypeScript port that played exactly the same games as the prototype, with a calibration test.
- **Checks:** `check:content` (ids, options, outcome length, reading grade, picture slots, futures names) and `check:wording` (every line compared with the prototype).

### Session 2: playable without art
- **The full game:** title, story, era briefs, debates, events, rolls, outcomes, era recaps, the lost seat and the ending.
- **Saving:** saved games rebuilt by replay, with a version stamp; `#seed=` replays any game.
- **One-time hints:** at the first answer, the first roll and the first capital change.
- **Phone quality:** works at 360 pixels, 48-pixel tap targets, a sticky bottom bar, reduced motion.
- **Checks:** `check:strings` (no text in code); Playwright runs on a phone-sized screen.

### Session 3: decisions, then look and feel
- **Six trends:** critical metals merged into rivalry, and hunger for power into climate (`docs/trend-necessity.md`). Events are tagged to trends, and the ending names trends that never reached your table.
- **A real option c:** all 37 debates and events have a principled third option. Every option has "backers" and a "case" (`docs/option-c-proposal.yaml`).
- **Balance Set 2** (`docs/balance-proposal.md`):
  - It rewards reading the situation: bold odds follow the mood, and failures backfire.
  - It cut the no-brainers from 35 to 12. Calibration covers ten player types (`reference/calibration.md`).
- **Wording workflow:** your hand edits are never blocked; `npm run wording:accept` records them. A 12-word minimum applies to the reading-grade rule, and options are approved whole by fingerprint.
- **Picture system, paper cut:**
  - Every picture is a slot in `content/images.yaml`, either drawn in code or a file you supply.
  - The world scene shows all 16 dials (`docs/world-scene.md`). It animates after each decision and plays a time-lapse on era recaps.
  - The story is illustrated, with a line-by-line text reveal.
  - Developer pages, screenshot baselines and a size check were added.

### Session 4: illustration set
- **Dark mode:** fixed; objects drawn in "ink" had vanished against the dark background, in every picture.
- **Redrawn:** the six weakest pictures (N2S, N3S, C3, N5O, I4, C1).
- **Era cards:** each era now has its own season and light: a snowy dawn, spring, a summer midday, autumn and dusk.
- **Review:** the full gallery was checked at phone and desktop width, in light and dark. Screenshots and notes are in `docs/art-review/`.

### The state of the project
- **Content:** 21 debates and 16 events, each with three options and backers and a case; 6 trends; an 8-panel story.
- **Pictures:** 55 picture slots, all drawn, all with approved alt text.
- **Tests:** 65 unit tests (engine, parity with the prototype, calibration for ten players, replay, content rules, components) and 15 browser tests (full runs, lost seat, resume, the futures never shown early, odds words, backers, storage, copy, screenshots).
- **Checks:** `check:content`, `check:wording`, `check:strings` and `check:size` all pass. The build is 497 KB, against a 1.5 MB limit.
- **History:** 14 commits.

## What is left

### Session 5: polish and hardening
- **Play it on a real phone.** Nobody has played a full game as a person yet; every check so far is automated or by screenshot. This should come first.
- **Run the browser tests on your Mac:** `npx playwright install chromium`, then `npm run test:e2e`. All my runs used a sandbox workaround. The screenshot baselines were made in the sandbox's Chromium and may need regenerating on your machine (`--update-snapshots`).
- **Accessibility audit:** screen-reader labels and reading order, keyboard focus through a whole game, colour contrast in both themes, and the text reveal with a screen reader.
- **Performance on a slow phone:** the world scene redraws every frame during its 1.5-second animation. On older phones it may need simplifying.
- **Browser support:** the pictures use `color-mix()` (Safari 16.2+, Chrome 111+). Older browsers need a fallback, or a stated minimum.
- **Bold play may be too harsh:** always-bold players lose their seat 62% of the time. A one-parameter change if playtesting agrees.
- **Pictures still weakest:** the flare-up ships (small at phone size), the story panels for T6 and T7 (clear but plain), and the ending scenes, which reuse the world scene so Steered and Hollow look alike. Each can be replaced with commissioned art by changing one line.

### Session 6: content review and release
- **Facts:** every "In the news" hook is dated late 2026 and needs checking at release. Two (N4S, N5S) are marked thin evidence.
- **Wording review:**
  - Lines approved "for now": the story's opening and handoff, the hints and the new labels.
  - 65 existing lines read above grade 7 (`docs/readability-baseline.md`).
  - The fresh-eyes list in `docs/option-c-proposal.yaml`: for example "defender" and "invader" in C1, "the best chance", and the "Budget cuts need no decision at all" line in N4O.
  - The old welcome text in `content/ui.yaml` is no longer shown anywhere; keep it or remove it.
- **Credits:** the fonts' open licence (OFL) and any commissioned art.
- **Hosting:** a free static host. The build already runs from any folder.

### Decisions waiting for you
1. **The 12 remaining no-brainers.** `docs/balance-proposal.md` suggests a content fix for each. They change option effects, so they need your approval and a new calibration.
2. **Bold play:** keep the 62% lost-seat rate, or soften it.
3. **Commissioned art:** whether to commission or generate images for the most visible slots (story panels and ending scenes), and in what style.
4. **The welcome text:** keep or remove it.
5. **Hosting:** which static host, and whether the game needs its own address.
