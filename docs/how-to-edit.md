# How to edit a decision

The game's files are in `games/seat-2042/` (its words and decisions in `content/`, its numbers and rules in `model/`, picture files in `assets/`, approvals in `review/`). Every debate and event has one file in `games/seat-2042/content/decisions/`, named after its id: `N1.yaml`, `flareup.yaml` and so on. The file holds everything about it: its words, its chances and what each outcome does to the world. Edit it in any text editor. The game reloads within a second if `npm run dev` is running.

After any edit, run:

```bash
npm run check:content
```

It tells you in plain English if something is wrong, such as a misspelled dial name or a missing story. If you changed any words, record them as approved with `npm run wording:accept`.

## What a decision file looks like

```yaml
id: N1
type: debate            # or event
trend: T2               # which trend it belongs to (content/trends.yaml)
era: 1                  # debates only
ask: Should the nuclear powers agree new limits on their weapons?
why: ...
news: { text: ..., source: ..., asOf: late 2026, thin: false }

options:
  a:
    label: A full three-way treaty with limits and inspections
    price: ...
    backers: ...
    case: ...
    chance: 0.4          # base chance of full success
    partial_share: 0.4   # share of the rest that is half a win
    outcomes:
      success:
        headline: ""     # up to 8 words (to be written)
        story: The treaty is signed. ...
        legacy: ""       # one past-tense line for the ending (to be written)
        effects:
          calm: +1.425   # categories by id (content/dials.yaml)
          wars: +0.475
          trust: +0.285
      partial: ...
      failure: ...
```

Events also have a title, a setup, a shock line, and what the shock does (`shock_effects`, `resilience_dial`, `likelihood`).

## Change a category or an ending

- **Categories** (the dials) are in `games/seat-2042/content/dials.yaml`: each has an `id` (used in files), the `name` and words players see, a `start` level (1 to 5) and a `weight` (how much it counts when matching the world to an ending). Decision files name a category by its id (`calm`, `trust`), never its name, so a category can be renamed by changing its `name` alone. The content check says which id to use if a file names a category any other way. The templates use names for their column headings; the import writes ids.
- **Endings** are in `games/seat-2042/content/futures.yaml`: each has a `target` level for every category and a `radius` (how close, from 0 to 1, counts as "clearly there"). Test players aim for the first ending in the file.
- **Which categories the rules use** is set under `roles` in `games/seat-2042/model/rules.yaml`: `mood` (averaged into the mood gauge), `institutions`, `trust`, and `tension` (for the review page's tense and cooperative worlds). Remove a role and the rules that use it do nothing.

## Words instead of numbers

Anywhere an effect or a chance goes, you can write a word in place of a number. The words and their numbers are set under `scales` in `model/rules.yaml`. For 2042:

- **Effects:** down a lot (-1.0), down some (-0.5), down a little (-0.2), up a little (+0.2), up some (+0.5), up a lot (+1.0).
- **Chances:** Long shot (0.25), Unlikely (0.4), Even (0.5), Likely (0.7), Very likely (0.85).

For example, `trust: up a lot` or `chance: Likely`. Case and extra spaces do not matter. Change the numbers in `scales` and every word changes with them. Numbers still work everywhere, for fine-tuning.

A chance word is the chance in a neutral world. The game still moves it with the world, so a "Likely" option can show as "Very likely" in a calm world. The templates take words too. `npm run templates:import` names any word that is not in the scales before it writes anything, and the content check does the same for the files.

## Dice or certain

At the top of `model/rules.yaml`, `uncertainty: dice` (2042) means every option rolls for success, half a win or failure. `uncertainty: certain` means no dice: every choice turns out as its `success` outcome, so an option needs only that outcome and no `chance`. The screens then leave out the odds words, the roll, the outcome word and the luck line.

In either mode an option can carry a fixed capital `cost` (for example `cost: 2`), charged when it is chosen. If any option has a cost, `content/ui.yaml` needs a label `costsCapital`, such as "Costs {n} capital".

## Switch a rule on or off

`games/seat-2042/model/rules.yaml` holds how the game plays. Each part starts with a comment saying what it does:

- `rounds`: the schedule of debates in each round, how many decisions the player makes, and the mood threshold.
- `roles`: which categories the rules use (mood, institutions, trust, tension).
- `optionRoles`: the rules each option role carries (see below).
- `chance` and `ending`: the half-win share, and how the ending is judged.
- `rules`: one block per rule, each with `on: true` or `on: false` and its numbers. The rules are **capital**, **moodGains**, **conditions**, **trustFeedback**, **failPenalty**, **lowTrustCaps**, **roundFeedback**, **drift**, **secondLooks** and **events**.

Switching a rule off makes it do nothing:

- **capital off:** no capital is shown or charged, and the seat is never lost;
- **events off:** no events happen, and event files are not used;
- **secondLooks off:** R3, R4 and R5 play as ordinary debates.

The check (`npm run check:content`) names any rule it does not know.

## Options and their roles

Each option has an id (2042 uses `a`, `b` and `c`) and a `role`. The role carries the rules, set under `optionRoles` in `model/rules.yaml`:

- **bold:** its chance moves with the mood and institutions; a failure also costs trust; a second look boosts it; its success earns capital back.
- **steady:** the autopilot takes it after a lost seat.
- **alone:** its gains ignore the mood; a second look changes its costs; its success earns capital back.

A decision can have two to four options. A role with no rules plays plain: its chance stays as written, and nothing extra happens.

## Change a story

Find the option (`a`, `b` or `c`), then the outcome (`success`, `partial` or `failure`), and change `story:`. A story is 2 or 3 sentences, at most 60 words. Long lines must read at grade 7 or below. Then run `npm run check:content` and `npm run wording:accept`.

`headline` (up to 8 words) and `legacy` (up to 20 words, past tense, for the ending) are being written in Stage C, batch by batch.

## Change a chance

Change `chance:`, a number between 0.05 and 0.95. For example, 0.4 means a 40% chance of full success in a neutral world. The game then moves it with the world, using the rules for the option's `role` in `games/seat-2042/model/rules.yaml` under `optionRoles`:

- **bold** (option a in 2042): better when the mood is calm and when institutions are strong. It always stays between 8% and 90%.
- **steady** and **alone** (options b and c): a little better in a calm mood. Steady stays between 60% and 95%; alone between 30% and 95%.

Nothing is certain: every option rolls, and the check fails for a chance at or above 0.95 or at or below 0.05.

`partial_share` splits the rest. With a chance of 0.4 and a share of 0.4, there is a 40% chance of success, 24% of half a win (0.4 × 0.6) and 36% of failure.

## Change what an outcome does

Under `effects:`, each line is a category's id and a change. The ids are in `games/seat-2042/content/dials.yaml` (for example `calm` is "Calm between big powers"). A plus sign raises the dial and a minus sign lowers it. Dials run from 1 to 5, so +1 is a big change and +0.1 a small one.

The numbers are what the outcome does before a few rules that the game applies everywhere (in `games/seat-2042/model/rules.yaml`):

- **Gains (plus numbers) grow or shrink with the world's mood,** from ×0.5 in a very tense world to ×1.4 in a very calm one. The gains of an option with the role `alone` do not depend on the mood, because a country can make that choice alone.
- **Costs (minus numbers) apply as written.**
- **A condition** (`condition: institutions`, on a few options) shrinks the gains when that dial is low.
- **Gains to "Who shares the gains" or "Reliable information" also raise trust a little.**
- **A failed bold option also costs trust** (0.8, `fail_trust`).
- **Second looks** (R3, R4 and R5): an earlier choice makes the bold option's effects bigger or smaller and moves its chance; it also changes the alone option's costs. The numbers are under `second_look:`. A half win of the bold option counts as the steady one, and a failure counts as the alone one. The intro lines are under `context:`, one for each result.

A dial can have two numbers, for example `trust: [+0.19, -0.06]`: a gain (which grows with the mood) and a fixed cost. Most dials have one.

## Story flags and extra lines

An outcome can set flags that later stories can refer to:

```yaml
      success:
        sets: [treaty_signed]
```

An outcome can also have extra lines. The first one whose rule holds is shown after the story; at most one is shown.

```yaml
        extra:
          - when: { earlier: N1, option: a, outcome: success }
            text: The treaty signed in 2028 makes this easier.
          - when: { flag: treaty_signed }
            text: ...
          - when: { mood: tense }            # or cooperative
            text: ...
          - when: { dial: Trust, below: 2 }  # or above
            text: ...
```

An extra line with no `when` always shows. In an `earlier` rule, `option` and `outcome` can be lists, such as `outcome: [success, partial]`.

### Remembered lines in briefings, recaps and cards

The same rules can choose lines in three more places. Here **every** line whose rule holds is shown, so lines meant as alternatives need rules that exclude each other (for example one per outcome of an earlier debate).

- **A round's briefing** (`content/eras.yaml`, under the round): `brief:` is a list of groups, each with an optional `heading` and its `lines`. For example, "What changed since 2027" with one line per outcome of each round 1 debate.
- **The end of a round** (`content/eras.yaml`): `recap:` lines replace the usual recap sentence when one holds.
- **A decision's or surprise's card** (`content/decisions/<id>.yaml`): `cardLines:` show under the question or the shock, before the player chooses.

```yaml
  - n: 2
    brief:
      - heading: What changed since 2027
        lines:
          - { when: { earlier: N1, option: a, outcome: failure }, text: The nuclear talks you pushed for broke down. }
    recap:
      - { when: { dial: energy, below: 2.5 }, text: Lina's clinic runs on a generator two nights a week. }
```

`games/seat-2042-voices/` (a test copy of 2042, not published) uses all three for round 2.

## Review everything at once

```bash
npm run review:sheet
```

This writes `review/decisions.html`. Open it in a browser. For each decision it shows each option's chance in a start, tense and cooperative world, the three stories, what each outcome does in plain words, and warnings: an option that is the best choice in nearly every world, a chance under 10% or over 90%, and missing lines.

To see one outcome exactly as a player does, run `npm run dev -- --host` and open `/dev/outcomes/`. Pick a decision, an option, an outcome and a world. The world scene moves from before the choice to after it, beside the real outcome screen.

## Edit in a spreadsheet

Use the workshop templates (below): `npm run templates:export` writes the whole game as spreadsheet tabs, and `npm run templates:import` reads them back. They replace the older `sheet:export` and `sheet:import`, which were removed.

## Balance, comparing versions and the facilitator view

- `npm run check:balance` plays 1,000 games with random choices, and games that always aim for each ending. It lists warnings in plain words: an ending no path leads to or that is hard to reach, an option that is the best choice almost every time (or almost never) whatever ending a player aims for, a decision that never comes up, and how often the seat is lost. Warnings stop nothing; they are for discussion. The limits are at the top of `scripts/lib/balance.ts`.
- `npm run review:sheet` shows the same findings at the top of the review page, with how far the review has got (from `review/sources.yaml`), and a "To discuss" list on each decision. Edit the questions in `scripts/templates/prompts.yaml`.
- `npm run compare -- <commit, branch or tag>` (or a copy of the game folder) lists what changed since then: item changes in plain words, items removed, and every other change by its place in the file (for example `rounds.moodThreshold: 2.7 → 2.5`). Add `-- --balance` to see how the balance moved, and `-- --out <file>` to save the report. For "what did Tuesday's workshop change?", commit before the import and compare with that commit afterwards.
- The facilitator view: add `?facilitator` to the game's address (for example `http://localhost:5173/?facilitator`). Under each screen it shows how close the world is to each ending and, on a decision, each option's chance and what each outcome would change now. It names the endings, so use it with a group, not for players on their own. Its words are under `facilitator` in `content/ui.yaml`.
- Checks only some games need are in `checks` in `model/rules.yaml`: `trends`, `pictures` and `story`. Switch one to `false` and `npm run check:content` skips it.

## Workshop templates

The templates are the whole game as a workbook, for co-creation: workshop groups fill in tabs, and you import them. Nobody in the room edits game files.

1. Run `npm run templates:export`. It writes `games/<game>/templates/`: one CSV file per tab (categories, groups, endings, rounds, decisions, events, options, outcomes, sources) and a `README.md` with the instructions, the categories and the game's effect and chance words. Add `-- --blank` for headings only, or `-- --out <folder>` to write somewhere else.
2. Load the CSV files as tabs of one spreadsheet (Google Sheets or Excel) and share it, or print cards (step 6). A group needs only the tabs it fills in. A new decision is one row in **decisions**, its rows in **options** and its rows in **outcomes**.
3. Download each tab as CSV. A file named like `Workshop 3 - Outcomes.csv` (as Google Sheets names it) is fine. Keep one folder per group if you like.
4. Run `npm run templates:import <folder> [<folder> ...]`. It changes nothing. It lists every change, file by file, and names any problem with its file and row. It then checks the game as it would be, as `npm run check:content` does, and lists those problems too.
5. If the list is right, add `-- --apply`. It writes the game files, keeping their comments, and records where each item came from and its review status in `review/sources.yaml`. If you changed any words, run `npm run wording:accept`.
6. `npm run templates:cards [<folder>]` writes `cards.html`: one card per decision and event, then blank cards for the room (a decision card, and an outcome card with a box per category and effect word). Open it in a browser and print it. The card words are in `scripts/templates/cards.yaml`.

How the import reads a tab:

- **Only the columns in the file change.** A file with only `decision`, `option` and `chance` changes chances and nothing else.
- **An empty cell means "none".** An empty category cell in outcomes removes that effect. An empty text cell removes that text. To leave something alone, leave its column out.
- **Rows that are not in the templates stay as they are.** Remove an item in its file.
- **Two groups, one row.** If two files have the same row (the same decision and option, say), the import merges them when they agree, and joins their sources. If they disagree, it names both files and rows, and writes nothing until you keep one.
- **Category columns** can be headed by the category's name or id.
- **`source` and `status`** (draft, discussed or agreed) are optional on every tab. They go to `review/sources.yaml`, not the game. Name the sources in the sources tab.

Not in the templates (edit these in the files): second looks and their context lines, extra lines, event likelihood terms, the news "thin" flag, pictures, the rules and the screen words.

## The outcome screen and the ending

The outcome screen shows, in order: the headline, the story (and any extra line), "What changed", "Why it went this way", "What it sets up" (only after N1, N2O and C3, which R3, R4 and R5 look back on), and the capital line. Its fixed words are in `games/seat-2042/content/ui.yaml` under `outcome:`; the words in curly brackets, such as `{dial}`, are filled in by the game.

The ending tells a story built from the game. Its words are in `games/seat-2042/content/ending.yaml` under `story:`:

- a headline and a paragraph for each future, in three versions: `clearly` there, `leaning` towards it, or `between` two futures (`{other}` is the second one);
- `turningHeading`: the three decisions that moved the world most, each shown with its outcome's legacy line;
- `momentum`: what three more years of drift would do with no new decisions (labelled as momentum, not a forecast);
- `lost`: the epilogue for a player who lost their seat.

To see any ending, run `npm run dev -- --host` and open `/dev/ending/`; pick a future, a kind and whether the seat was lost.
