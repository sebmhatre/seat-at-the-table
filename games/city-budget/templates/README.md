# Templates for city-budget

These files are the game as a workbook. Each CSV file is one tab. Open them as tabs of one spreadsheet (Google Sheets or Excel), fill them in, then download each tab as CSV and run the import (below).

You do not need every tab. A group that writes one new decision fills in one row in **decisions**, its rows in **options** and its rows in **outcomes**, and nothing else.

## The tabs

- **game**: field, text, source, status
- **categories**: id, name, meaning, low, mid, high, start, weight, source, status
- **groups**: id, name, short name, categories, source, status
- **endings**: id, name, tagline, description, feel, radius, clearly: headline, clearly: story, leaning: headline, leaning: story, between: headline, between: story, (one column per category), source, status
- **rounds**: round, years, intro, cooperative intro, tense intro, decisions, source, status
- **decisions**: id, round, trend, question, why, news, news source, news as of, source, status
- **events**: id, trend, kind, kind label, title, setup, shock, resilience, likelihood, (one column per category), source, status
- **options**: decision, option, role, label, backers, case, price, chance, partial share, cost, condition, source, status
- **outcomes**: decision, option, outcome, headline, story, legacy, sets, (one column per category), source, status
- **sources**: source, session, date, group, notes

- **game**: the game's own words, one row per field: title, subtitle, welcome heading, welcome text (one paragraph per line), about time, opening story, closing line, first round heading, end heading and share line (`{name}` stands for the ending).
- **categories**: the risk categories. `start` is the level at the start (1 to 5). `weight` is how much the category counts when the game decides which ending the world is closest to.
- **groups**: the status bars. `categories` lists category ids, split by `;`.
- **endings**: the endings. `feel` has one line per point (start a new line in the cell). `radius` is how close (0 to 1) counts as clearly there. One column per category gives the ending's level for it (1 to 5).
- **rounds**: the rounds. `decisions` lists decision ids in order, split by `;`.
- **decisions**: one row per decision. `round` is its round number.
- **events**: one row per surprise event. One column per category gives what the shock does.
- **options**: one row per option of a decision or event (two to four each). `option` is a short id (a, b, c). `chance` is how likely it is to work. `cost` is an optional cost in capital.
- **outcomes**: one row per outcome of an option: `success` (it works), `partial` (it half works) and `failure` (it fails). One column per category gives what the outcome changes. Leave a cell empty for no change.
- **sources**: one row per workshop group or session. Other tabs can name a source in their `source` column.

Every tab except sources has two more columns:

- `source`: where the row came from (ids from the sources tab, split by `;`).
- `status`: how far its review has got: `draft`, `discussed` or `agreed`.

## Words you can use

Effects (in the category columns), as a word or a number:

- down a lot: -1
- down some: -0.5
- down a little: -0.2
- up a little: +0.2
- up some: +0.5
- up a lot: +1

Chances (in the `chance` column), as a word or a number from 0 to 1:

- Long shot: +0.25
- Unlikely: +0.4
- Even: +0.5
- Likely: +0.7
- Very likely: +0.85

Categories (by id or name):

- money: City money
- homes: Homes people can afford
- transport: Getting around
- green: Clean air and parks
- services: Schools and clinics
- trust: Trust in the council

Option roles: bold, steady, alone. Certain mode (every choice turns out as its success): yes.

## Import

```
npm run templates:import <this folder>
```

This changes nothing. It lists every change, names any problem with its file and row, and checks the game as it would be. Several folders can be imported together (one per group); rows that two groups filled in differently are named, and nothing is written until one is kept. When the list is right, add `-- --apply` to write the game files.

## Cards for the room

```
npm run templates:cards <this folder>
```

This writes `cards.html`: one card per decision, and blank cards to fill in by hand. Open it in a browser and print it.
