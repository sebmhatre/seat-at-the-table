# Testing the workshop process yourself

A walk-through of the whole co-creation process with the city game, done alone before a real workshop. You play every part: participant, both groups, facilitator and note-taker. It takes about an hour. Nothing you do here changes the real game: you work on a test branch and throw it away at the end.

The full workshop plan is `docs/pilot-workshop.md`.

## What is in this folder

| File | What it is |
|---|---|
| `pack.html` | The printable pack: running order, facilitator notes, observation sheet, feedback form, results summary. Open it in a browser and print it. |
| `group-a/` | Group A's work: Year 2's budget decision reworked on paper cards, as the facilitator would type it up. It has **two mistakes**, like real typed-up input. |
| `group-b/` | Group B's work: a new Year 3 decision about a flood, written in the shared spreadsheet. The files keep the names Google Sheets gives downloaded tabs (`Pilot - Options.csv`). |
| `expected/` | What each step should show, so you can tell whether the process worked. |

The printed cards are made by a command (step 1), so they always match the game.

## The steps

Run every command from the project folder.

### 0. Start a test branch (2 minutes)

```
git status
git switch -c pilot-test
```

`git status` should list no changed files. The branch keeps the test away from the real game.

### 1. Print the materials (10 minutes)

```
GAME=city-budget npm run templates:cards games/city-budget/templates
```

**You will see:** `Wrote games/city-budget/templates/cards.html: 6 decision and event cards, and 2 blank cards.`

Open `games/city-budget/templates/cards.html` and `workshops/pilot/pack.html` in a browser and print both (or look at the print preview). Check that:

- each decision card shows the question, the options and what each changes (as words, such as "up some");
- the blank decision card has lines to write on, and the blank outcome card has a box per category and effect word;
- the pack has five pages: running order, observation sheet, feedback form, results summary.

### 2. Play as a participant (10 minutes)

```
GAME=city-budget npm run dev -- --host
```

It prints two addresses. Open the **Network** one on your phone (same Wi-Fi). Play once. Then open the same address with `?facilitator` added on the laptop and play again: under each screen you will see how close each ending is, and what each choice would change.

Keep the server running. Fill in the "Talk" questions on the observation sheet for yourself.

### 3. Be Group A, on paper (10 minutes)

Take a blank decision card and a blank outcome card. Rework option b of Year 2's budget decision ("Trim spending on parks and libraries"). The balance check says it is never the best choice for any ending, which is a good reason to rework it.

Then compare your cards with `group-a/options.csv` and `group-a/outcomes.csv`: our version replaces it with "Sell empty council buildings". This is what a facilitator types up in the break. Notice how long typing up one option takes.

### 4. Be Group B, in the spreadsheet (10 minutes)

Look at the four files in `group-b/`: a new decision ("The river floods part of town. What should the council do?"), its three options, their outcomes, and one row in the rounds tab that adds it to Year 3.

To test the spreadsheet step too, import the files as tabs of a Google Sheet, then download each tab as CSV (File, Download, Comma-separated values) into `group-b/`. The import reads the file names Google Sheets gives.

### 5. First dry run (2 minutes)

```
GAME=city-budget npm run templates:import workshops/pilot/group-a workshops/pilot/group-b
```

**You will see** (as in `expected/1-first-dry-run.txt`): one problem, and nothing changed:

```
✗ workshops/pilot/group-a/outcomes.csv row 2 (budget option b, success): Homes people can afford: "up abit" is not a number or one of the effect words ...
```

**Fix it:** in `group-a/outcomes.csv`, change `up abit` to `up a little`.

### 6. Second dry run (5 minutes)

Run the same command again.

**You will see** (as in `expected/2-second-dry-run.txt`): the full list of 81 changes, file by file, then one problem:

```
✗ games/city-budget/content/decisions/budget.yaml at options.b.case was edited and reads at grade 2.1, worse than its baseline of 0.1.
```

Read the change list as a facilitator would show it. Check that:

- the new flood decision is listed in full, and Year 3 now has three decisions;
- option b of the budget decision has its new words and effects;
- "removes Clean air and parks" appears: the group left that box empty, and an empty box means "no change";
- the sources and statuses (W2 Group A "discussed", W3 Group B "draft") go to `review/sources.yaml`.

**Fix it:** in `group-a/options.csv`, shorten the case to `Empty buildings cost money. Selling them brings in cash now.` (Lines under 12 words are not graded.)

### 7. Third dry run (2 minutes)

Run the same command again.

**You will see** (as in `expected/3-third-dry-run.txt`): the same list, ending with `The game passes the content check with these changes.`

### 8. Apply (2 minutes)

```
GAME=city-budget npm run templates:import workshops/pilot/group-a workshops/pilot/group-b -- --apply
```

**You will see** (as in `expected/4-apply.txt`): `Wrote 4 file(s) in games/city-budget/.`

Then `GAME=city-budget npm run check:content` passes (`expected/5-content-check.txt`).

### 9. Wording (3 minutes)

```
GAME=city-budget npm run check:wording
```

**You will see** (as in `expected/6-wording-check.txt`): `394 difference(s): 364 allowed, 30 not allowed.` The 30 are the groups' new lines. In a real workshop, you review them before accepting. For this test, you can skip this step.

### 10. Balance (3 minutes)

```
GAME=city-budget npm run check:balance
```

**You will see** (as in `expected/7-balance.txt`) four warnings, and they are real discussion points:

- **Most games now end nearest "Shiny but broke"** (70% of random games, up from about half). Every flood option costs money, which is a likely reason.
- **The reworked budget option b is still never the best choice,** whatever ending a player aims for. The group's rework did not fix the balance finding it set out to fix.
- **"Widen the main road" is still never the best choice** (as before).
- **"Keep clinics open longer" is now rarely the best choice:** a knock-on effect of the new decision.

A real workshop would take these back to the groups.

### 11. Review page and comparison report (5 minutes)

```
GAME=city-budget npm run review:sheet
GAME=city-budget npm run compare -- main --balance
```

- The review page is `review/city-budget/decisions.html`. Each item shows its status ("draft", "discussed") and its source group.
- The comparison report (as in `expected/8-compare.md`) lists what the workshop changed in plain words, and how the balance moved: "A city that works" fell from 42% to 27% of random games, and "Shiny but broke" rose from 49% to 69%.

### 12. Play the changed game (5 minutes)

Reload the game on your phone. Year 3 now has three decisions, ending with the flood. The decision count reads "of 7".

### 13. Fill in the pack and roll back (5 minutes)

Fill in the observation sheet and the results summary for your own test. Then throw the test away:

```
git add -A
git commit -m "Pilot process test (to throw away)"
git switch main
git branch -D pilot-test
```

`git status` on `main` should be clean again, and the city game is as it was. The fixes you made to `group-a/` are thrown away too, so the next test starts with the same two mistakes.

## What this test already found

Running these steps found four things worth deciding before a real workshop:

1. **An edited line is blocked if it reads even slightly harder than before** (grade 2.1 against 0.1 in step 6), although both are very easy. The rule protects 2042's wording. For workshops, a simpler rule may be better: block edited lines only above grade 7, as for new lines. This is your decision.
2. **An empty effect box removes that effect.** That is the agreed rule, but a group may have left the box empty by accident. The dry run shows it ("removes Clean air and parks"), so the facilitator should read those lines aloud.
3. **The change list is long** (81 lines for two small pieces of work). About a third are review-record lines (sources and statuses). A short summary mode ("Group B: 1 new decision with 3 options; Group A: option b of budget reworked") would be easier to show in the room.
4. **A single new decision can shift the balance a lot.** Running the balance check before applying, not after, would let groups see the effect while they can still change it.
