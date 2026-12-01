# How to make a game

This guide makes a new policy game from scratch, as `games/city-budget/` was made. Workshop groups fill in templates; you run a few commands. Nobody in the room edits game files.

Run the commands from the project folder. Every command that changes files shows what it will do first.

## 1. Start the game

```
npm run game:new my-game
```

This makes `games/my-game/` from the starter (`scripts/templates/starter/`). The starter has:

- neutral screen words (buttons, labels, the outcome and ending screens) in `content/ui.yaml`, `content/ending.yaml` and the other content files;
- the rules in `model/rules.yaml`: certain mode (no dice), every rule off, and the effect and chance words;
- no categories, endings, rounds or decisions yet.

Every command below needs `GAME=my-game` in front of it, so it works on your game and not on 2042.

## 2. Make the templates

```
GAME=my-game npm run templates:export -- --blank
```

This writes empty templates to `games/my-game/templates/`: one CSV file per tab, and a `README.md` for the people who fill them in. Load the CSV files as tabs of one spreadsheet (Google Sheets or Excel) and share it.

The tabs, and what a workshop decides in each:

| Tab | One row per | What it decides |
|---|---|---|
| game | field | the title, subtitle, opening story, closing line and share line |
| categories | category | what the game measures (for example "City money"), its words for low, middle and high, where it starts (1 to 5) and how much it counts |
| groups | status bar | which categories show together on screen |
| endings | ending | each ending's name and story, and its level (1 to 5) for every category |
| rounds | round | its label ("Year 1"), its briefing and its decisions in order |
| decisions | decision | the question and why it is hard |
| options | option | two to four answers per decision: label, who backs it, the case for it, the price, its role (bold, steady or alone) and, with dice, its chance |
| outcomes | outcome | what happens: a headline, a short story, how it is remembered, and what it changes in each category |
| events | event | surprises (only when the events rule is on) |
| sources | workshop group | where rows came from |

Once the categories tab is filled in, export again (without `--blank`) to get one column per category in the endings, events and outcomes tabs. Or add the columns by hand: head each with the category's id or name.

A category's `id` is its short name in the game files (for example `money`). Keep ids short and never change them; change the `name` instead, as often as you like. Renaming a category changes nothing else.

Write effects as words: down a lot, down some, down a little, up a little, up some, up a lot. Leave a cell empty for no change. Numbers work too.

Print cards for the room with `GAME=my-game npm run templates:cards games/my-game/templates`.

## 3. Import the templates

Download each tab as CSV into a folder (one folder per group is fine), then:

```
GAME=my-game npm run templates:import <folder> [<folder> ...]
```

This changes nothing. It lists every change, names each problem with its file and row, and checks the whole game as it would be. When the list is right, add `-- --apply` to write the game.

The first import must hold a whole game: categories, groups, endings, rounds, decisions, options and outcomes. After that, a group can send just the rows it changed.

## 4. Check it

```
GAME=my-game npm run check:content
GAME=my-game npm run check:balance
GAME=my-game npm run review:sheet
```

- **check:content** must pass. It checks every file and every line of text (plain words, grade 7 or below for long lines).
- **check:balance** plays many games and warns, in plain words, about an ending no one can reach, or an option that is always (or never) the best choice. These are for discussion, not errors.
- **review:sheet** writes `review/my-game/decisions.html`: every decision with its options, effects, review status and questions to discuss.

## 5. Approve the wording

```
GAME=my-game npm run check:wording
GAME=my-game npm run wording:accept
```

A new game starts with nothing approved. The check lists every line of text. When you are happy with them, accept them; after that, any change shows up until you accept it again.

## 6. Play it

```
GAME=my-game npm run dev
```

Open the address it prints. Add `?facilitator` to the address for the facilitator view: how close each ending is, and what each choice would change.

To build it for the web: `GAME=my-game npm run build`. The game is in `dist/`.

## Going further

These are in the game's files, not the templates. Each is explained in `docs/how-to-edit.md`.

- **Dice:** set `uncertainty: dice` in `model/rules.yaml`, give each option a `chance`, and write `partial` and `failure` outcomes.
- **Rules:** switch rules on in `model/rules.yaml` (capital, mood, drift, events, second looks and more). `games/seat-2042/model/rules.yaml` has every rule with its numbers.
- **Pictures:** add picture slots to `content/images.yaml` and switch on `checks.pictures`. Without them, the game shows its status bars alone.
- **Screen words:** change any button or label in `content/ui.yaml`.
- **What changed:** `GAME=my-game npm run compare -- <commit>` lists every change since a commit, in plain words.

## The example

`games/city-budget/` is a whole game made this way: 6 categories, 3 endings, 3 rounds, 6 decisions, certain mode, no events, no capital and no pictures. Its templates are in `games/city-budget/templates/`. A test (`tests/unit/city.test.ts`) makes it again from the starter and the templates, and checks that every file comes out the same.
