# Pilot workshop plan: co-creating with the city game

A small, low-stakes test of the co-creation process before using it on a real policy topic. To try the whole process alone first, with sample group work and the output to expect at each step, follow `workshops/pilot/README.md`; the printable pack is `workshops/pilot/pack.html`. It uses the city-budget game (`games/city-budget/`), because its topic is familiar and nothing rides on it.

## What the pilot should answer

1. **Can people fill in the templates and cards** without help from someone who knows the game files?
2. **Does real input import cleanly,** and can the facilitator fix the problems the import names in a few minutes?
3. **Do people agree on effect sizes** ("up some" or "up a lot"), or is that where groups get stuck?
4. **Does the game give a clear sense of consequence:** can players say why they ended up where they did?
5. **Is the facilitator view useful** for discussion, or a distraction?

## Who and what

- **People:** 6 to 8 participants in two groups of 3 or 4. Ideally a mix: 2 or 3 people with policy experience and 4 or 5 members of the public. Nobody needs to know the game.
- **Team:** one facilitator (runs the session and the laptop) and one note-taker (fills in the observation sheet below).
- **Time:** 2 hours, including a 15-minute break.
- **Room:** a table per group, a screen or projector, and Wi-Fi that phones and the laptop share.
- **Data:** no personal data. The sources tab records the group as "Group A" or "Group B", not names.

## The session (2 hours)

| Time | What happens | Materials |
|---|---|---|
| 0:00 to 0:10 | Welcome. Say what the pilot tests: the process, not the people. Everyone may stop at any time. | |
| 0:10 to 0:25 | **Play.** Everyone plays the city game once on their phone (about 5 minutes). The facilitator plays a second run on the screen with the facilitator view on. | Game address on the screen |
| 0:25 to 0:40 | **Talk.** Which choice mattered most? Did any result surprise you? Did anything feel wrong or missing? | |
| 0:40 to 1:20 | **Make.** Group A **reworks** Year 2's budget decision: keep the question, rewrite or replace the options, and choose effects with the tick grid. Group B **writes a new decision** for Year 3 (for example "The river floods a part of town. What should the council do?") with three options and their outcomes. Group A works on **paper cards**; Group B works in the **shared spreadsheet**. This tests both. | Printed decision and outcome cards; the spreadsheet with the decisions, options and outcomes tabs |
| 1:20 to 1:35 | **Break.** The facilitator types Group A's cards into the spreadsheet, downloads both groups' tabs, and runs the import as a dry run. | Laptop |
| 1:35 to 1:50 | **Import live.** Show the dry-run list on the screen. Fix any problems with the groups. Apply it, then run the balance check: is any new option always (or never) the best choice? | Laptop and screen |
| 1:50 to 2:00 | **Play again** with the groups' changes. Each group plays its own decision. Short feedback form, then thanks. | Phones; feedback form |

**If time runs short,** skip the second play, and run the import after the session instead.

## Before the day (checklist)

1. **Save the starting point** so the comparison report works afterwards: commit everything (`git status` should be clean), and note the commit.
2. **Make the materials.**
   - Cards (one card per decision, plus blank decision and outcome cards):
     ```
     GAME=city-budget npm run templates:cards games/city-budget/templates
     ```
     Open `games/city-budget/templates/cards.html` in a browser and print it. Print about 6 extra blank decision cards and 12 extra blank outcome cards.
   - The spreadsheet: load `games/city-budget/templates/decisions.csv`, `options.csv` and `outcomes.csv` as tabs of one shared Google Sheet. Add a row to the sources tab for each group: `W2, Pilot workshop, <date>, Group A` and `W3, Pilot workshop, <date>, Group B`.
   - Print the observation sheet and the feedback form (below).
3. **Test the room setup.** On the laptop:
   ```
   GAME=city-budget npm run dev -- --host
   ```
   It prints a network address (for example `http://192.168.1.20:5173`). Check that a phone on the same Wi-Fi can open it. Put that address, and the same address with `?facilitator` added, on the screen.
4. **Practise the import once** with a made-up change, so the dry-run output is familiar:
   ```
   GAME=city-budget npm run templates:import <folder>
   ```
5. **Decide the rule for disagreements** in advance: when a group cannot agree on an effect size, write both and mark the row `discussed`, not `agreed`.

## Facilitator notes

- **Effect words:** down a lot, down some, down a little, up a little, up some, up a lot. If a group wants something between two words, a number is fine (for example 0.3).
- **What each option needs:** a short label, who backs it, the case for it, its price, and one outcome (the city game has no dice, so only "if it works").
- **Category names, not ids,** are fine on cards and in the spreadsheet. The import turns them into ids.
- **An empty effect cell means "no change".** Remind Group B before they start.
- **Don't fix wording in the room.** Capture it as the group wrote it. Plain-language edits come later, with the wording check.

## What to watch for (observation sheet)

Note the time and a short quote for each.

| Question | What to note |
|---|---|
| Starting | How long until each group writes its first option? What did they ask first? |
| Effect sizes | Where did they argue? Did they use the words, or want numbers? |
| Confusion | Any column, card box or word they misread (role, price, backers, partial share)? |
| Paper vs spreadsheet | Which group finished more? Which made fewer mistakes? |
| The import | How many problems did the dry run name? What kinds? How long did the fixes take? |
| The game | Could players say why they ended where they did? Did anyone use the facilitator view to explain a result? |
| Energy | When did attention drop? When did discussion take off? |

## Feedback form (five questions)

1. How easy was it to turn your ideas into the cards or spreadsheet? (1 very hard to 5 very easy)
2. Did the effects your group chose feel about right when you played? (yes / partly / no)
3. After playing, could you explain why your city ended up where it did? (yes / partly / no)
4. What was the most confusing part?
5. What one change would make this better?

## Success measures

- Each group produces at least one decision that imports, with **3 or fewer problems** that the facilitator fixes in **under 5 minutes**.
- At least **two thirds** of people answer "yes" or "partly" to questions 2 and 3.
- Average ease (question 1) of **3 or more**.
- The note-taker records at least **5 specific confusions or improvements**. Finding problems is the point of the pilot.

## After the session

1. Commit the imported changes, then run the comparison report from the commit noted beforehand:
   ```
   GAME=city-budget npm run compare -- <commit> --balance --out review/pilot-changes.md
   ```
2. Run `GAME=city-budget npm run review:sheet` to see the review status of every item (new rows will be `draft` or `discussed`).
3. Write up the observation sheet and the feedback answers. Sort each finding into: **templates** (columns, words, layout), **cards**, **import** (messages, rules), **game** (feedback, screens) and **process** (timing, roles).
4. Decide the next round of improvements from those findings. Likely candidates from the earlier review: deleting through the templates, approving wording only for `agreed` rows, and a simpler outcome card.
5. Decide whether the groups' changes stay in the city game or are rolled back. They are a test, so rolling back is fine: `git revert` the import commit.

## Risks

| Risk | What to do |
|---|---|
| Phones cannot reach the laptop (Wi-Fi blocks devices) | Bring a phone hotspot, or play on the laptop in pairs. |
| The dry-run output is too technical to show | The facilitator reads it aloud in plain words; show only the change list. |
| A group spends all its time on one option | Time-box: 10 minutes per option, then move on. |
| The new decision does not fit the city's categories | Allow "up a little" on the nearest category, and note the gap as a finding. Adding a category is a bigger change, for later. |
| The import fails on the day | Show the problem list, note it as a finding, and import after the session. |
