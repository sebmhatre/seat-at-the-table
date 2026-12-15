# Where we are (session 6, Stage D built; phone check next)

The plan (`reference/PLAN.md`) has six sessions. Four are done, and session 5 is done except for the parts that need you: a playtest on a real phone, the Safari and Firefox test runs on your Mac, and the wording for an error screen. What is left after that is the content review and release.

| Session | Plan | Status |
|---|---|---|
| 1 | Gate and foundation | Done |
| 2 | Playable without art | Done |
| 3 | Look and feel | Done, plus the design work it uncovered (trends, option c, balance) |
| 4 | Illustration set | Done |
| 5 | Polish and hardening | Done, except the parts that need you |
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
- **Balance Set 2** (`docs/archive/balance-proposal-session3.md`):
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

### Session 5: polish and hardening
- **Accessibility:** an automated audit (axe-core, WCAG 2.1 AA and best practice) of every kind of screen, in light and dark, finds nothing. The light green, amber and red were darkened slightly to pass contrast on every tint.
- **Keyboard and screen reader:** a whole game can be played with Tab, Space and Enter. On every new screen, focus moves to its heading, so a screen reader reads the new screen from the top. The page has one main heading and headings in order.
- **Browser support:** the oldest browsers supported are from about 2022 (Safari 16, Chrome and Edge 107, Firefox 104). Where `color-mix()` is missing, the world scene mixes its colours in code; a screenshot test checks it looks the same.
- **Performance:** with the CPU slowed six times, a world redraw takes about 3 ms (worst 6 ms), well inside one 16 ms frame. This times code and layout only; drawing needs a real phone.
- **Polish:** a favicon and home-screen icon (a round table with one gold seat free), and a browser theme colour for light and dark.
- **Fewer no-brainers:** nine option effects were adjusted (no wording changed), cutting debates and events where one option is always best from 12 to 3. Calibration targets were updated (`reference/calibration.md`).
- **Cross-browser tests:** iPhone Safari and Firefox are set up (`npm run test:e2e:all`); they cannot start in my sandbox, so they need a run on your Mac.

### Session 6, Stage A: one file per decision, and review tools
- **One file per decision:** each of the 21 debates and 16 events now keeps its words and its mechanics together in `content/decisions/<id>.yaml`, with dial names instead of numbers. Every option has a chance, a half-win share, and explicit success, partial and failure effects. Each outcome has room for a headline, a story, a legacy line, story flags and extra lines (`docs/how-to-edit.md`).
- **The game plays exactly as before:** 5,100 games recorded before the change replay with the same rolls, outcomes, endings and dials. The wording check output is unchanged.
- **Review tools:** `npm run review:sheet` (a page of every decision, with chances in three worlds and warnings), the spreadsheet tools (since replaced by the workshop templates), and the `/dev/outcomes/` page.

### Session 6, Stage B: nothing is certain
- **Every option rolls:** the 35 options that were certain (all but two options c) now roll. Their old result is the success; half a win keeps half the gain and the full cost; failure keeps the cost. Their stories for half a win and failure come in Stage C.
- **Capital:** a failed or half-won option c now costs capital. On its own that raises typical players' seat losses from 28% to 40%.
- **Balance sets:** three were proposed in `docs/balance-proposal.md`; the owner chose Set 1, applied in C1 with new calibration targets. Seat losses before era 3 remain at about 2.7% for typical and 23.5% for always-bold players.
- **Wording:** the first-answer hint and the low-capital warning were approved.

### Session 6, Stage C: stories
- **C1:** balance Set 1 applied.
- **Pilot (approved by the owner):** 54 outcomes for N1, C1, I1, aiincident, pandemic and energyspike, each with a headline, story and legacy line; two flags and one extra line. Effects are unchanged.

- **Era 2 (approved by the owner):** 36 outcomes for N2O, N2S, C2 and I2; three flags and one extra line. Effects are unchanged.

- **Era 3 (approved by the owner):** 36 outcomes for N3O, N3S, C3 and R3; two flags and three extra lines. Effects are unchanged.

- **Second looks by outcome (approved):** R3, R4 and R5 follow how the earlier debate turned out (`docs/second-look-proposal.md`); calibration re-measured.

- **Era 4 (approved by the owner):** 45 outcomes for N4O, N4S, C4, R4 and I3; three extra lines. Effects are unchanged.

- **Era 5 (approved by the owner):** 45 outcomes for N5O, N5S, C5, R5 and I4; two extra lines (ten in all). Effects are unchanged.

- **Events (approved by the owner):** 117 outcomes for the 13 remaining events. Every outcome now has a headline, story and legacy line. Effects are unchanged.

- **No-brainer fixes (applied):** `docs/no-brainer-fixes.md`: bigger option c gains in N2S, C3 and C5 bring the always-best options back to three.

### Session 6, Stage D: new outcome screen and story ending (built; wording approved)
- **Outcome screen:** headline, story, what changed (in words, with the five cluster bars), why it went this way, what it sets up, capital. A spotlight marks the changed cues in the world scene.
- **Story ending:** the future's story in three versions, turning points with legacy lines, momentum, the closest futures; an epilogue for a lost seat.
- **Done:** wording approved; phone-sized browser tests pass on the owner's Mac; screenshots in `docs/art-review/stage-d-*.png`. **Not yet done:** the phone check. **Firefox:** all 15 Firefox tests failed on the owner's Mac (cause not yet known; probably the browser is not installed). Left for later by the owner.

### Engine work (docs/engine-architecture.md)
- **Stages 1 and 2 done:** 5,400 games recorded as a guard; 2042 moved into `games/seat-2042/`, chosen with `GAME`. 2042 plays identically.
- **Stage 3 done:** categories and endings are named in the files, with roles for the rules; any number of categories and endings; events optional. 2042 plays identically.
- **Stage 4 done:** options carry roles (bold, steady, alone) and the rules follow the role; two to four options of any id; any number of rounds on screen. 2042 plays identically.
- **Stage 5 done:** the rules file is `model/rules.yaml`, with a comment on each part and ten rules that switch on or off; capital, events and second looks can be switched off entirely. 2042 plays identically.
- **Stage 6 done:** certain mode (no dice: every choice turns out as its success) and fixed capital costs per option. 2042 still rolls dice and plays identically.
- **Stage 7 done:** word scales: effects and chances can be written as words ("up a lot", "Likely") that the game turns into numbers set in `rules.yaml`. 2042 keeps its numbers and plays identically.
- **Stage 8 done:** workshop templates: the game as nine spreadsheet tabs; an import that merges groups, names clashes, lists every change and checks the game before writing; sources and review status; printable cards. 2042 exported and imported again gives no changes.
- **Stage 9 done:** balance warnings (`check:balance`), a review page for any game with review status and prompts to discuss, a comparison report (`compare`), a facilitator view (`?facilitator`, its 8 lines of wording await approval), and checks a game can switch off. 2042 plays identically.
- **Stage 10 done:** `games/city-budget/`, a second game made only from the starter and filled templates (6 categories, 3 endings, 3 rounds, 6 decisions, certain mode, no events, capital or pictures), played start to finish in the browser; `npm run game:new`; `docs/make-a-game.md`. The owner approved its 415 lines of wording. 2042 plays identically.
- **Browser tests after stage 10** (owner's Mac, phone-360): 22 passed, 8 skipped, the same as after stage 5. 2042's screens are unchanged by the engine work.
- **Quick fixes after the review:** one-column layout on wide screens for a game with no world picture; capital pips follow the game's starting capital; a browser test that plays the city game through, on a phone and a wide screen (`city-360`, `city-wide`, part of `npm run test:e2e`); the old `sheet:export` and `sheet:import` removed.
- **Browser tests after the quick fixes** (owner's Mac): 24 passed, 8 skipped, including both city-budget tests (phone and wide screen).
- **Safe category renames:** both games' decision files now name categories by id (`trust`, not `Trust`), checked to mean exactly the same; the content check requires ids, and the templates write them. Renaming a category is now one change to its name. 2042 plays identically.
- **Pilot workshop planned:** `docs/pilot-workshop.md` (2 hours, 6 to 8 people, the city game; paper cards and the spreadsheet side by side; observation sheet, feedback form and success measures). Checking its commands found and fixed a bug: exporting a game with a sources tab blanked the source ids.
- **Solo process test ready:** `workshops/pilot/` has sample work from two groups (with two typical mistakes), the printable pack (running order, observation sheet, feedback form, results summary), a step-by-step guide on a throwaway branch, and the output expected at each step. Running it found four things to decide: the edited-line grade rule blocks easy edits; empty effect boxes remove effects silently in the room; the change list is long; balance is checked only after applying.
- **Release decisions (owner, December 2026):**
  - **Bold play softened:** a half win no longer costs capital (setting D, `partial: 0`). Seat losses roughly halve (always bold 62% to 43%, typical 22% to 12%); where games end moves by at most 3.4 points. The recorded games and calibration targets were re-recorded; the prototype comparison keeps the prototype's own capital setting.
  - **The easy picks ship as they are** (N1, N3O, N4O, borderline R4): each option leads toward a different ending. Revisit after players' feedback.
  - **Unused text removed:** the welcome text and the old ending lines (clearly, between, leaning), with the template fields for the welcome. Removals recorded in the approved wording.
  - **Error screen added:** "Something went wrong", "The game hit a problem. Your saved game is still on this device.", with "Try again" and "Start a new game". Approved and recorded for both games.

### The state of the project
- **Ready to publish:** `npm run build:public` builds the game alone (no developer or smoke pages) with its title, a link preview and a share picture (a round table, one gold seat free). Netlify and GitHub Pages setups are ready; the guide is `docs/publish.md`. Still needed: a GitHub repository and a host account (the owner), and a check on real phones.
- **Narrative explorer:** `npm run explore:narrative` makes a decision map (209 links between 2042's decisions and surprises, in six kinds), an influence matrix (every option's effect on every category, and what each category feeds later), flows of simulated games from round to round to an ending, with choices against endings, and a game tracer running the real engine. Published as a private page for the owner.
- **Playtest copy with a player identity:** `games/seat-2042-voices/` builds round 2 of the mock-up (`docs/mockup-round2.md`): the middle-power envoy, home reactions, Lina and two counterparts, using new remembered lines in briefings, recaps and cards. Not published; its wording awaits the owner's judgement.
- **AI Futures game, design stage:** `games/ai-futures/` holds the AI Futures Framework (`design/framework.md`, the source), the earlier design (`design/archive/game-design-v2.md`) and the specification (`design/specification.md`, Version 3.0 draft): the framework's loop contests as the engine's core, asymmetries that policy reduces, agency through lock-in, the framework's purpose as the mandate, four-part endings, faithfulness tests and a build plan. Nothing is built yet.
- **Content:** 21 debates and 16 events, each with three options and backers and a case; 6 trends; an 8-panel story.
- **Pictures:** 55 picture slots, all drawn, all with approved alt text.
- **Tests:** 65 unit tests (engine, parity with the prototype, calibration for ten players, replay, content rules, components) and 19 browser tests (full runs, lost seat, resume, the futures never shown early, odds words, backers, storage, copy, screenshots, accessibility in light and dark, a keyboard-only game, older browsers).
- **Checks:** `check:content`, `check:wording`, `check:strings` and `check:size` all pass. The build is 503 KB, against a 1.5 MB limit.
- **History:** 16 commits.

## What is left

### Still to do from session 5 (needs you)
- **Play it on a real phone.** Nobody has played a full game as a person yet; every check so far is automated or by screenshot.
- **Run the browser tests on your Mac:** `npx playwright install webkit firefox`, then `npm run test:e2e:all` (Chromium, iPhone Safari and Firefox). The screenshot baselines were made in the sandbox's Chromium and may need regenerating on your machine (`--update-snapshots`).
- **An error screen:** if something goes wrong, the game shows a blank page today. A friendly screen ("Something went wrong" and a button to start again) needs two or three new lines of wording, for your approval.
- **Bold play may be too harsh:** always-bold players lose their seat 59% of the time. A one-parameter change if playtesting agrees.
- **Pictures still weakest:** the flare-up ships (small at phone size), the story panels for T6 and T7 (clear but plain), and the ending scenes, which reuse the world scene so Steered and Hollow look alike. Each can be replaced with commissioned art by changing one line.

### Session 6: content review and release
- **Facts:** every "In the news" hook is dated late 2026 and needs checking at release. Two (N4S, N5S) are marked thin evidence.
- **Wording review:**
  - Lines approved "for now": the story's opening and handoff, the hints and the new labels.
  - 65 existing lines read above grade 7 (`review/readability-baseline.md (in the game folder)`).
  - The fresh-eyes list in `docs/option-c-proposal.yaml`: for example "defender" and "invader" in C1, "the best chance", and the "Budget cuts need no decision at all" line in N4O.
  - The old welcome text in `content/ui.yaml` is no longer shown anywhere; keep it or remove it.
- **Credits:** the fonts' open licence (OFL) and any commissioned art.
- **Hosting:** a free static host. The build already runs from any folder.

### Decisions waiting for you
1. **The 3 remaining no-brainers (N1, N3O, N4O):** decided December 2026: ship as they are, revisit after feedback.
2. **Bold play:** decided December 2026: a half win costs nothing (43% lost seats for always-bold play).
3. **Commissioned art:** whether to commission or generate images for the most visible slots (story panels and ending scenes), and in what style.
4. **The welcome text:** decided December 2026: removed.
5. **Hosting:** ready for Netlify (recommended) or GitHub Pages (`docs/publish.md`); the owner chooses and makes the accounts.
6. **Error screen wording:** decided December 2026: approved and built.
