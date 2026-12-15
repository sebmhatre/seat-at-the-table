# AI Futures: plan for the first playable version

**Draft, 15 December 2026.** How to get from the specification (Version 3.7) to a version the owner can play, with numbers tested by simulation and placeholder text. Writing the real stories (phase 2 of the specification, 10.2) comes after this plan.

## 1. The approach

**A separate model core, not a generalised engine.** The current engine (`src/engine/`, about 900 lines) is built around dials, a mood gauge, capital and four target futures, and 2042 must keep playing identically (the parity tests). AI Futures needs roughly ten times the state: three drivers and their components, loops, asymmetries, scenarios, programmes, commitments, standing and six groups. Bending the engine to fit would put 2042 at risk for little gain.

So AI Futures gets its own core in `src/futures/`, pure TypeScript with no screens, sharing what already works:

| Shared with the engine | New for AI Futures |
|---|---|
| The seeded random numbers (`src/engine/rng.ts`) | The world state and the stage cycle (3.3) |
| Saving as seed plus choices, and replay | Loops, asymmetries, scenarios, warnings |
| Loading YAML; word scales (a little, some, a lot) | Feasibility, lock-in, programmes, commitments, standing, world pull |
| The wording check and approval | The six groups and derived Support |
| The balance tool's reporting style | Endings: named ending, UK position, mandate report |

If a third game later wants the loop model, the two cores can be merged then, with two working games to guide it.

**Test the model before building screens.** The specification's phase 0 (a spreadsheet paper test) is replaced by a text version the owner can play in the terminal as soon as the core works (step 3). It tests the same thing, whether the decisions are interesting, with the real rules instead of hand calculation.

## 2. The cut-down first version

**In:** everything that makes the framework visible and the decisions real.

- Drivers, components, consequences and outcomes (3.2); the eleven loops with activation and tilt (3.4); the consequence rules; the three contests as briefing lines.
- Asymmetries and how options change them (3.11); scientific tractability, drawn at the start (3.6).
- Scenario location each stage, "between" two scenarios, and the route (3.7, 3.8).
- Agency and lock-in, with closed options and their reasons (3.9); the warning levels (3.10).
- Six stages, each with a home and a table decision; all 36 options with their catalogue numbers (4.1, 4.7).
- Feasibility with its modifiers (4.4); programmes, simplified (4.6); commitments and breaches (4.7).
- Standing, backing and contradiction; the world pull (2.4).
- The six groups: relationships, weights, derived Support, pleases and angers, help and trouble, losing the post (2.6, except meetings).
- The nine surprises and their responses (4.8).
- Endings: the named ending, the UK's position, the mandate verdicts and the main contributions (5.1, 5.2, 5.4), with placeholder text.
- Phone screens from the mock-up: briefing, lobbying (without the meeting), decision, outcome, recap, map sheet, groups sheet, ending.

**Later** (each can be added without changing the core):

| Deferred | Why it can wait |
|---|---|
| Meetings (2.6.4) | Adds information, not new mechanics; best judged once the groups work |
| Fog (A5 ≥ 4) | A display rule; the numbers underneath are the same |
| Quotations (6.4) | Need verification first; the slot on the screen is easy to add |
| The ledger screen | The core keeps the record from the start; only the screen waits |
| Learning-mode explanations | Need the final wording |
| Laptop layout | Phones first, as in 2042 |
| Briefing variants for three kinds of world; daily-life and history passages | Part of the writing phase |
| Facilitator view, workshop templates for the new fields | Phase 3 |
| Stress-test mode | Decided: later |

## 3. Steps

Each step ends with every check passing and a stop for the owner's review, as in the engine work.

| Step | What | Done when | Owner's review |
|---|---|---|---|
| **1 Data** (done) | Model files in `games/ai-futures/model/` (variables and starts, aggregation, loops, asymmetries, scenarios and reference levels, groups, rules); the twelve decisions and nine surprises in `content/decisions/` with their mechanics and placeholder text; checks in `check:content` for this kind of game | The catalogue in the specification and the files agree, checked by a script; `check:content` passes | Spot-check a few decisions against the specification |
| **2 Model core** (done) | `src/futures/`: state, the stage cycle, every rule in the specification; replay from seed and choices; a record of every change and its cause (the future ledger) | Unit tests for every rule, each with a worked example calculated by hand | None needed (technical) |
| **3 Text play** (built) | `npm run play:futures`: play a game in the terminal, with numbers shown | The owner can play a whole game in about 15 minutes | **Play two or three games.** Are the choices interesting? Is cause and effect followable? This replaces the paper test |
| **4 Simulation** | Computer players (below); 2,000 games each, in each scientific environment; tests T1 to T16 as automatic tests; a report page in `review/` (scenario mix by stage, routes, endings, UK positions, removals, group trouble, how often each option is picked) | The report runs; the tests run (passing comes in step 5) | Read the first report: which tests fail and why |
| **5 Calibration** | Adjust the numbers marked [CALIBRATE] until the tests pass; every change recorded in a calibration log | T1 to T16 pass | **Approve the calibrated numbers** and anything that changed the design |
| **6 Screens** | The phone screens from the mock-up, reading the core; placeholder text from the content files | A full game playable on a phone, end to end | **Playtest on your phone** |

Then the specification's phase 2: briefings, the 108 outcome stories, endings, wording approval and playtests.

### Computer players (for step 4)

| Player | Plays |
|---|---|
| Random | Any open option |
| Growth first | Options that raise adoption and frontier capability; pleases firms and the Treasury |
| Governance first | Safeguards, expertise and renewal at home; binding options at the table |
| Coalition builder | Prepares at home, then takes the collective option whenever it is backed |
| Firm pleaser | Whatever pleases the leading firms (for the capture test, T15) |
| Go it alone | National options at the table; resilience at home |
| Reads the odds | The likeliest option, breaking ties by the fewest angered groups |
| Balanced | Keeps every group above Uneasy where it can (for test T16) |

## 4. Gaps in the specification to settle in step 1

Building will need these answered. Claude proposes a default for each in step 1, recorded in the specification, for the owner to confirm at the step 1 review.

1. **Chance words:** the cut-offs from the "works" figure to Very likely, Likely, Even, Unlikely and Long shot (4.4).
2. **Surprise conditions:** each surprise's "more likely when" as thresholds (for example "F high" as F ≥ 3.5) and which count as "strong" (4.8).
3. **"Between" scenarios:** the distance used to find the nearest scenario when a driver is intermediate (3.7).
4. **Autopilot after removal:** "the lowest-cost option" now needs a rule that counts Budget, Capacity and angered groups (2.5).
5. **Your contribution:** how the ending picks the decisions "with the largest recorded effects" (5.1). Proposal: the sum of each decision's direct effects on the drivers and outcomes, as recorded; no counterfactual replay in the first version.
6. **Test thresholds:** most tests are written in words ("reachable", "rarely", "more often"). Each needs a number, for example "reachable" as at least 2% of games for some player in some environment.
7. **Order within a stage:** the specification says when standing is recalculated and when the world pull applies; the exact order of upkeep, help and trouble, drift and removal at the recap needs one written sequence.

## 5. Risks

| Risk | What would show it | Response |
|---|---|---|
| Too much to follow: loops, asymmetries, standing and six groups at once | Step 3 play: the owner cannot say why things happened | Simplify before calibrating: hide or merge systems, not explain them more |
| Calibration cannot satisfy all sixteen tests at once | Step 5 stalls with tests pulling against each other | Bring the conflict to the owner; it is a design question (which framework claim matters more), not a tuning one |
| The world pull makes the player feel powerless | Step 3 and test T12: national outcomes vary little between strategies | Lower the pull or widen the room to differ (2.4.5) |
| One group dominates every choice | Step 4 report: the leading firms decide most games | Cap weights or rebalance pleases and angers |
| Numbers chosen to pass tests stop matching the framework | Faithfulness rules F1 to F9 | Every calibration change is checked against section 1.2 and listed for the owner |

## 6. What the owner decides now

1. The approach: a separate model core (recommended), or generalising the engine.
2. The cut-down first version: the "later" list above.
3. Whether to start with step 1.
