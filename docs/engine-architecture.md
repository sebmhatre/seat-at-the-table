# A general policy-game engine: architecture (agreed design, built in ten stages)

## Purpose

One engine for many policy games. Each game is built by co-creation: workshops with policy professionals or the public fill in templates (risk categories, scenarios, decisions, consequences, chances), and an importer turns the filled templates into the game. Participants never edit game files. The owner (or Claude, on request) runs the importer and edits files or the spreadsheet directly.

Games share one shape: players make choices about a policy challenge, the choices move the world towards one of several endings, and the game gives clear feedback on what each choice did and why. A game can be broad, like *2042 - A Seat at the Table*, or narrow, with a few categories, rounds and decisions.

## Decisions made (owner, December 2026)

- **Templates:** one spreadsheet workbook per game (Google Sheets or Excel), one tab per kind of template, with drop-down lists; printable cards with the same fields for work in the room; online forms only later, for large public input.
- **Certain mode:** any game can run without dice. Each choice then turns out as its success outcome.
- **Capital in certain mode:** optional; an option may carry a fixed capital cost, and a game may switch capital off.
- **Proof:** a small second game (a city budget: about 6 categories, 3 endings, 3 rounds, 6 decisions, certain mode, no events, no capital, no drawn pictures), built only from filled templates.
- **2042 keeps playing exactly as today** at every stage, guarded by a parity test of recorded games.

Proposed defaults, to confirm when we reach them:

- **Option ids:** short ids (a, b, c) with a `role:` (bold, steady, alone or none).
- **Category ids:** short ids in files (`trust: +1.4`), with full names shown on screen.

## Three layers

1. **Templates** (filled by participants): plain headings, examples, free text for stories, drop-down lists for categories, effect sizes and chance words.
2. **The importer** (run by the owner): checks every template, reports problems in plain words, shows a dry run of what would change, and writes nothing until approved. It merges many templates from a session, flags clashes, and records where each item came from.
3. **Game files** (the single source the engine plays from): one folder per game.

## The template workbook

| Tab | One row per | Main columns |
|---|---|---|
| Read me | (instructions, examples and the scales) | |
| Categories | risk category (dial) | id, name, what it means, low / mid / high words, starting level, weight |
| Groups | status bar | id, name, short name, categories |
| Endings | ending scenario | id, name, tagline, story (clearly there, leaning, between), target level per category |
| Rounds | era or round | name, years or label, decisions |
| Decisions | decision | id, question, why it matters, news, round, variant condition (optional) |
| Options | option of a decision | decision, option id, role, label, backers, case, price, chance word |
| Outcomes | outcome of an option | decision, option, success / half win / failure, headline, story, legacy, one column per category with an effect word or number |
| Events | event | as Decisions, plus what the shock does and how likely it is |
| Source | contribution | session, date, group, which rows (optional, for credit and review) |

**Scales** turn words into numbers, and each game sets its own in the game file:

- **Effects:** for example *down a lot -1.0, down some -0.5, down a little -0.2, up a little +0.2, up some +0.5, up a lot +1.0*.
- **Chances:** the odds words players see, such as *Long shot 0.25, Unlikely 0.4, Even 0.5, Likely 0.7, Very likely 0.85*.

An exact number is always allowed, for fine-tuning.

**First version:** each tab is downloaded as a CSV file and imported, which needs no new software. **Later:** the workbook is read directly, which needs one library the owner installs.

**Printable cards** are generated from the same columns. Example: a decision card with the question, option boxes, and "if it works / half works / fails" lines with tick boxes for effect sizes.

## The engine: what becomes data

| Fixed in code today | Becomes |
|---|---|
| 16 numbered dials | named categories, any number, with groups (status bars) |
| dials 1, 12 and 14 used as mood, trust and institutions | **roles** in the world file; a rule whose role is missing is off |
| four futures by name | any number of endings, each with target levels and a "clearly there" distance |
| five eras, 17 decisions | any number of rounds and decisions; the words "era", "debate" and "event" set per game |
| options a, b, c with fixed rules | options with a role; two to four options per decision |
| every rule always on | a list of rules in the game file, each switched on and tuned: capital, mood and odds, mood and gains, conditions, trust feedback, the failure penalty, low-trust caps, round feedback and drift, second looks, events |
| dice always | `uncertainty: dice` or `certain` |
| the hand-drawn world scene and topic pictures | optional: status bars alone, picture files, or picture layers chosen by category levels; 2042 keeps its drawn scene |
| checks specific to 2042 | general checks for every game, plus checks a game switches on |
| one wording approval record, compared with the 2042 prototype | a review record per game: each item draft, discussed or agreed, with its source |

**The core every game keeps:** categories, decisions with effects, endings matched by distance, the outcome screen (what changed, why, what it sets up) and the story ending (turning points, where it is heading). The outcome screen mentions only the rules a game uses; in certain mode it explains consequences without a roll.

## Tools for review and workshops

- **The review page** works for any game, with prompts for discussion. Example: "Does each option have a fair success and failure story?"
- **Balance warnings in plain words.** Examples: "Option 2 is the best choice almost every time", "No path leads to the Fair City ending".
- **A facilitator view while playing:** each choice's effects, the chances and how close each ending is, so a group can see why things happened.
- **A comparison report** between two versions of a game ("what did Tuesday's workshop change?").
- **The guide:** `docs/make-a-game.md`, covering the templates, the import and every file.

## Stages (each ends with every check passing, 2042 unchanged, and a stop for the owner's review)

1. **Record and guard** (done): 5,400 games of 2042 in `tests/fixtures/parity-engine.json`.
2. **Game folder** (done): 2042 is in `games/seat-2042/`; the game is chosen with `GAME` (the `@game` alias for the build, `scripts/lib/game.ts` for scripts).
3. **Named categories and endings** (done): ids, start levels and weights in `content/dials.yaml`; targets and radii in `content/futures.yaml`; `roles` and the rule lists by id in `model/rules.yaml`; any number of categories and endings; games without events or with fewer rounds play. (The file names stay as they were; the separate world and endings files of the design can come with the importer.)
4. **Rounds and option roles** (done): every option has a `role`; the rules that hung on letters are `optionRoles` in `model/rules.yaml`; two to four options of any id; any number of rounds (the schedule's entries), with pips and the last recap following it. The words for era, debate and event were already in `content/ui.yaml`.
5. **Rules as a list** (done): `model/rules.yaml`, with comments, has rounds, roles, option roles, chance and ending settings, and a `rules` block of ten rules, each with `on` and its numbers. Off means it does nothing: capital off means no capital and no lost seat; events off means no events; second looks off means plain debates. The round-feedback thresholds moved from the code into the file.
6. **Certain mode** (done): `uncertainty: certain` in `model/rules.yaml`; every option turns out as its success; only success outcomes are needed; the odds, roll, outcome word and luck line are left out. Any option can carry a fixed capital `cost`. The certain-mode screens are proved on a real game with the stage 10 example.
7. **Scales** (done): `scales` in `model/rules.yaml` (effect words and chance words); decision files and the spreadsheet accept a word wherever a number goes; words become numbers when the game loads, and unknown words are named by the check and by the import's dry run.
8. **The template workbook and importer** (done): `templates:export` writes nine CSV tabs and a read me; `templates:import` reads one or many groups' tabs, merges them and names clashes, lists every change, checks the changed game as `check:content` does, and writes only with `--apply` (keeping comments); sources and review status go to `review/sources.yaml`; `templates:cards` prints decision cards and blank cards. Second looks, extra lines, likelihood terms and pictures stay in the files. The code is `scripts/lib/templates.ts`, one pair of maps per tab.
9. **General tools and checks** (done): `checks` in `model/rules.yaml` switches off the checks only 2042 needs (trends, pictures, story); `check:balance` (`scripts/lib/balance.ts`) gives balance warnings in plain words; the review page works for any game, with balance, review status and sources, and prompts to discuss (`scripts/templates/prompts.yaml`); `compare` reports what changed since a commit or folder; `?facilitator` shows endings' closeness, chances and effects while playing. The per-game review record is `review/sources.yaml` (stage 8), with wording approvals in `review/approved-wording.yaml`.
10. **The proof** (done): `games/city-budget/`, made by `npm run game:new` from the starter (`scripts/templates/starter/`) and its filled templates (`games/city-budget/templates/`, with a new **game** tab for the title, welcome and opening story); `tests/unit/city.test.ts` rebuilds it from those and compares every file. The screens now cope with no pictures, no news line, no mood and nothing to explain. A game with no prototype (`prototype: false` in its approved wording) has every line approved as it reads. The guide is `docs/make-a-game.md`.

Stages 2 to 5 carry the most risk to 2042, and the parity test covers them. Stages 7 to 10 are where co-creation becomes practical.
