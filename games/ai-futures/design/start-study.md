# AI Futures: start-point and lever study

**15 December 2026.** Results of the study the owner asked for: find a set of starting points (every starting value together) from which, with surprises, a player can steer the world to at least three meaningfully different endings. The set should (a) cover every ending between its starts, (b) include starts with more than three endings, and (c) include starts with different combinations of endings. The game would then pick from this chosen set, not draw at random. Nothing in the game's files has changed yet: this is for the owner to decide.

All numbers come from the uncalibrated model (build step 2), so they show what is possible, not final balance.

## 1. How it was done

**Starts searched.** 2,000 candidate starts, spread evenly (a Latin hypercube) across the global variables and the six asymmetries, within these ranges. The UK's own conditions stayed at today's values, since they can be observed.

| Variables | Range searched | Today's estimate |
|---|---|---|
| Scientific barriers CS / material constraints CM | 2–4.5 / 2.5–5 | 3.5 / 4 |
| Commercial FC / strategic FS / other FO incentives | 3–5 / 3.5–5 / 2.5–5 | 5 / 5 / 4 |
| Political will GP | 2–4 | 3 |
| Institutional capacity GI, cooperation GK, governability GT, leverage GL | 1.5–3.5 each | 2.5, 2, 2.5, 2 |
| Capability Q / financing Fin | 2–3.5 / 2.5–5 | 2.5 / 4 |
| Asymmetries A1–A6 | 3–4.5 each | 3.5–4 |

Only starts in the expensive race or next to it were kept (1,964 of 2,000), so every start stays close to today's world (T1).

**Who played.** Ten computer players in each scientific environment:
- a **seeker** for each of the eight scenarios, which at every choice takes the option whose expected effects bring the drivers closest to that scenario;
- a random player;
- a player who takes the likeliest option.

Seekers look one choice ahead only, so they show what a player aiming at an ending can do, not the best possible play.

**Definitions.**
- An ending is **steerable** from a start when its own seeker reaches it in at least 10% of its games, with surprises on.
- An ending is **possible** when it is the final scenario in at least 2% of all games.
- Three different scenarios always differ in at least two of the three drivers, so any three steerable endings count as **meaningfully different**.

**Stages.**
1. Every start played briefly: 4 games per player and environment.
2. The 250 most promising played again with 25 games each.
3. The set chosen in the owner's order: most endings first, then cover what is missing, then new combinations.
4. Each pick replayed with fresh seeds and 100 games per player and environment, and dropped if it fell below three endings.

**Rule levers** were tested by repeating the search (1,000 candidates) with each change in place:

| Lever | Change | Kind |
|---|---|---|
| Race formula | F = 0.5·max + 0.5·mean of the incentives (now 0.7·max + 0.3·mean) | Design change |
| Loops | Limits bite cuts commercial and other incentives twice as hard; Cooperation builds trust switches on from cooperation 1.5 (now 2) and cuts strategic incentives twice as hard; the race feeds itself half as strongly | Tuning |
| Surprises | The investment correction also cuts commercial incentives a lot; the scientific disappointment cuts commercial incentives a lot and other incentives some | Tuning |
| Tuning | Loops and surprises together | Tuning |
| Combined | All three | Includes a design change |

## 2. What it found

**Starting points matter most.** Under the current rules, the wider search finds 226 starts that can steer to three or more endings. The narrow uncertain ranges in specification 3.6a found none. Between them, the starts reach all six principal futures. Only the two pause scenarios (S3, S4) stay out of reach, and the framework treats those as mainly transitional.

**Starts that reach more endings have two things in common.** Compared with today's estimate:
- **The race is cooler:** commercial incentives around 3.3 to 3.6 (today 5) and strategic incentives around 3.7 (today 5).
- **World governance is a little stronger:** international cooperation and regulatory leverage each about a point higher (3 rather than 2).

That is a real departure from today. It amounts to a world where investors are already doubting returns and partners already cooperate more than they do now.

**Rule tuning widens the range and fills in the expansion endings.** Number of the 250 best starts from which a player can steer to each ending:

| | S1 | S2 | S3 | S4 | S5 | S6 | S7 | S8 | Starts with 3+ endings | Most from one start |
|---|---|---|---|---|---|---|---|---|---|---|
| Current rules | 234 | 193 | 0 | 1 | 240 | 215 | 5 | 14 | 226 | 6 |
| Tuning (loops and surprises) | 201 | 153 | 20 | 29 | 240 | 205 | 93 | 150 | 241 | 8 |

From the 1,000-candidate lever runs (best 100 starts each), starts that can steer to S7 / S8: race formula 3 / 7, loops 34 / 50, surprises 7 / 24, combined 49 / 72. **The loops matter most, and the formula change matters least,** so the expansion endings can be opened without changing the design.

**The framework's structural advantage survives.** With no player action, growth and entrenchment outweighed correction and renewal in every game, under the current rules and every lever (test T3).

**Realism costs range.** Share of starts at each distance from today that reach three or more endings. Distance is the root mean square of each value's change as a share of its range searched.

| Distance from today | Current rules | Tuning |
|---|---|---|
| Below 0.25 | 0 of 15 | 0 of 15 |
| 0.25–0.30 | 6% | 18% |
| 0.30–0.35 | 10% | 26% |
| 0.35–0.40 | 15% | 35% |
| Above 0.40 | 19% | 49% |

The search spread its starts across all eighteen variables, so it rarely drew starts very close to today: only 15 below 0.25. A narrower search around today would show whether any such start can reach three endings.

## 3. Two candidate sets

Each set was chosen in the owner's order and confirmed with fresh seeds; "possible" endings are in brackets. The description lists the changes from today's estimate of half a point or more, largest first.

### Set A: current rules (covers S1, S2, S5, S6, S7, S8; not S3, S4)

| # | Steerable endings | Start (C / F / G) | How it differs from today | Distance |
|---|---|---|---|---|
| A1 | S1 S2 S5 S6 S8 | 3.35 / 3.55 / 2.97 | Cooler race (FC −1.6, FO −1.3, FS −1.3), fewer material limits (CM −1.5), less financing (Fin −1.5), stronger cooperation and governance (GK +1.1, GT +0.9, GI +0.8, GL +0.8), less information gap (A5 −0.9) | 0.46 |
| A2 | S5 S6 S7 S8 | 4.52 / 3.65 / 2.52 | Cooler race (FC −1.6, FS −1.3, FO −0.8), tighter material limits (CM +0.8), stronger cooperation and leverage (GK +1.0, GL +1.0), more political will (GP +0.7) | 0.38 |
| A3 | S1 S2 S5 S6 | 3.38 / 4.57 / 2.48 | Stronger regulatory leverage (GL +1.4), weaker incentive asymmetry (A4 −0.8), fewer other incentives (FO −0.7) | 0.26 |
| A4 | S1 S5 S6 | 3.64 / 4.84 / 2.72 | More cooperation (GK +0.9), less financing (Fin −0.9), more capable AI already (Q +0.8), lower scientific barriers (CS −0.7) | 0.27 |
| A5 | S1 S2 S5 | 3.29 / 4.45 / 2.68 | Less commercial pull (FC −1.4), fewer material limits (CM −0.9), stronger leverage (GL +0.8) | 0.31 |
| A6 | S2 S5 S6 | 4.16 / 4.29 / 2.90 | Much stronger cooperation and leverage (GK +1.3, GL +1.3), higher barriers (CS +0.9), slower change (A1 −0.9) | 0.35 |
| A7 | S5 S6 S8 | 4.17 / 3.98 / 2.45 | Cooler race (FC −1.5, FO −1.0, FS −0.8), stronger leverage (GL +1.2), less financing (Fin −1.1) | 0.37 |
| A8 | S5 S7 S8 | 4.81 / 3.56 / 2.52 | Much cooler race (FC −1.7, FS −1.3, FO −1.0), less financing (Fin −1.3), tighter limits (CM +1.0, CS +0.9), stronger cooperation (GK +1.3, GL +1.2) | 0.50 |

### Set B: with tuning (covers all eight)

| # | Steerable endings | Start (C / F / G) | How it differs from today | Distance |
|---|---|---|---|---|
| B1 | **all eight** | 3.51 / 3.93 / 2.83 | Fewer material limits (CM −1.3), cooler race (FC −1.3, FS −1.0, FO −0.6), more cooperation and capacity (GK +1.0, GI +0.9), more capable AI (Q +0.7), less financing (Fin −0.7) | 0.37 |
| B2 | S1 S2 S3 S4 S5 S6 S8 | 3.46 / 4.04 / 2.47 | Less commercial pull (FC −1.6), stronger cooperation and leverage (GK +1.3, GL +1.1), lower barriers (CS −1.1), slower change (A1 −0.8) | 0.40 |
| B3 | S1 S2 S5 S6 S7 S8 | 3.51 / 4.51 / 2.94 | Less strategic rivalry (FS −1.5), much more cooperation and governability (GK +1.4, GT +1.0, GL +0.9), lower barriers (CS −0.9) | 0.41 |
| B4 | S1 S3 S5 S7 S8 | 3.52 / 3.70 / 2.50 | Cooler race (FS −1.4, FO −1.2, FC −1.2), more cooperation (GK +1.3), fewer material limits (CM −1.3), slower change (A1 −1.0) | 0.44 |
| B5 | S1 S2 S4 S5 S6 S7 S8 | 3.52 / 3.80 / 2.26 | Much less commercial pull (FC −1.8), stronger leverage (GL +1.5), less financing (Fin −1.3), more capable AI (Q +1.0), harder to undo (A3 +1.0) | 0.50 |
| B6 | S1 S2 S5 S6 S8 | 3.47 / 4.56 / 2.51 | Fewer material limits (CM −1.2), stronger leverage (GL +1.0), more capable AI (Q +0.8) | 0.34 |
| B7 | S1 S2 S4 S5 S6 | 3.49 / 4.56 / 2.66 | Much stronger leverage and cooperation (GL +1.5, GK +1.4), less financing (Fin −1.2), fewer material limits (CM −1.1) | 0.39 |
| B8 | S1 S2 S4 S5 S6 S8 | 3.34 / 4.11 / 2.83 | Much less commercial pull (FC −1.9, FO −1.5), stronger cooperation and leverage (GK +1.0, GL +1.0), more capable AI (Q +0.9) | 0.40 |

Both sets meet (a) to (c): every start steers to at least three endings, some steer to far more (B1 to all eight), and no two starts in a set share the same combination. Set B is broader and covers every ending. Set A needs no rule change but cannot reach the pause scenarios and reaches the expansion endings from only three starts.

## 4. Decisions for the owner

1. **Which rules:** current rules (Set A), or the tuning package (Set B). The tuning changes no design rule: two loop strengths, one loop's switch-on point and two surprises. The race-formula change is not needed.
2. **How far from today a start may be.** The strong starts sit at distance 0.26 to 0.50. Most assume a cooler race and somewhat stronger cooperation than today's estimate. Is that within "close to the real world", or should a narrower search look for starts nearer today, at the cost of fewer endings?
3. **How the game picks a start:** at random from the set, chosen by the player (for example as a short description of the world, such as "investors are losing patience"), or chosen by a facilitator in workshops.
4. **Whether the player knows which start they are in,** or only learns it at the ending, as with tractability.
5. **Whether the curated set replaces** the random uncertain ranges of specification 3.6a, or the game draws a little uncertainty around the chosen start as well.

## 4a. The owner's answers (15 December 2026)

Realism matters; the start should constrain the destination; the pause scenarios are transitions, not endings; five named start worlds (ten if no compromise); random or chosen; the player knows their start; "steer" means a decent chance from the player's decisions; tuning must stay faithful to the framework; the UK's conditions match the real world and only unknowns vary; selected strange but plausible events can open possibilities. Recorded in specification 3.6a. Neither set above meets all of this: both sit too far from today, and Set B's starts are too open. A new search follows.

## 5. Next steps once decided

- Optionally, a narrower search around today's values (decision 2).
- Write the chosen set into `content/starts.yaml`, with a plain-language description of each start. The model picks from it.
- Restate T5, T17 and T18 for the set, as automatic tests.
- Apply the tuning package if chosen.
- Use the set as the test bed for step 4 (simulation) and step 5 (calibration).

The study's tools are `scripts/futures-starts.ts` (the search) and `scripts/futures-select.ts` (choosing and confirming a set). The lever patches are in `design/levers/` (use with `--patch`); raw results are in the git-ignored `review/` folder.
