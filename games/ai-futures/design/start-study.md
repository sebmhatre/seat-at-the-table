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

---

# Round 2: realistic start worlds (15 December 2026)

Following the owner's answers (4a), the search was repeated within realistic limits. **Result: no set of realistic start worlds meets the requirements yet.** Players can steer to only two endings from realistic starts: unrestrained acceleration (S1) and the expensive race (S5). The cause is the model's governance dynamics, not the starts. The levers that would fix it need the owner's decisions.

## R1. What was searched

**The UK's conditions match the real world in every start** (`design/levers/start-box.json`, each value [CHECK] against evidence):

| A | P | D | GN | X | Alt | Leg | S | W | R | E | H |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 3 | 3.5 | 4 | 3 | 3 | 2 | 2.5 | 3 | 3 | 2.5 | 2.5 | 1 |

For example: dependence on a few providers is 4, because public services and business rely heavily on a few mostly US cloud and model providers. Independent expertise is 3, because the AI Security Institute leads the world in testing. Trust in institutions is 2.5, low to middling. The reasons for every value are in the file.

**Only unknown values vary:**

| Variable | Range | Why it is unknown |
|---|---|---|
| Scientific barriers | 2.75–4.25 | Whether current methods keep scaling is disputed |
| Material constraints | 3.25–4.5 | Energy, chips and grid build-out are hard to forecast |
| Commercial incentives | 3.75–5 | Returns on frontier investment are unproven |
| Other incentives | 3.5–4.5 | How far science and prestige drive the frontier apart from money |
| Financing | 3–4.75 | How long investors stay patient |
| Capability | 2–3.25 | Current systems are hard to measure |
| Technical governability | 2–3 | How far evaluation methods work |

Strategic incentives, political will, institutional capacity, cooperation, regulatory leverage and the asymmetries are observable, and keep today's values.

**Faithful tuning** (`levers/faithful.json`). Each change was checked against the framework's text:
- "Limits bite" weakens incentives twice as hard;
- "Cooperation builds trust" cuts the strategic race twice as hard;
- the correction and disappointment surprises cut incentives harder.

Two earlier changes were reviewed. Halving "The race feeds itself" was dropped as unfaithful: it weakens the framework's structural advantage. Switching on "Cooperation builds trust" at cooperation 1.5 is borderline and kept: today's partial cooperation arguably counts as "credible cooperation". A strict variant without it was also run.

**Ten candidate surprises, strange but plausible** (`content/decisions/EV11`–`EV20`). Each file's `why:` says which futures it could open. They are left out of the game's draw until the owner chooses (`rules.yaml`, `surprises.exclude`):

| | Surprise | What it could open |
|---|---|---|
| EV11 | Efficiency leap: small cheap models match the frontier | Frontier returns fall: towards S7 or S8 |
| EV12 | Chip supply shock: a fab disaster or blockade | Limits bind: S1 to S5, or towards S7 |
| EV13 | A frontier model released openly | Frontier advantages erode; alternatives spread |
| EV14 | Break-up ruling abroad | Power falls, regulators gain leverage: S7 to S8 |
| EV15 | AI-enabled financial attack | Financing dries up, political will jumps: S5 to S6 |
| EV16 | Rivals strike a deal | The strategic race cools sharply: S5 to S6, S1 to S2 |
| EV17 | Mass public backlash | Political will rises, the commercial pull falls |
| EV18 | Whistleblower at a frontier lab | Investors wobble, testing powers demanded |
| EV19 | Energy price shock | Limits bind and frontier spending looks costly: towards S7 |
| EV20 | Evaluation breakthrough | Governability jumps, the information gap narrows: S5 to S6 |

**"Steer"** meant a player aiming at an ending reaches it in at least 25% of games. **Endings** were the six principal futures. Each search played 1,500 candidate starts, 800 for the lever screens, with eight players: the six seekers, a random player and one who reads the odds.

## R2. What it found

**From realistic starts, only S1 and S5 can be steered to,** under faithful tuning, with or without the new surprises, and under the strict variant. The governed endings (S2, S6, S8) never happened in any game. Ungoverned expansion (S7) happened in at most 1% of games.

**Screen of rules that could free the dynamics.** Best share of games, from any realistic start, in which a player aiming at each ending reached it:

| Lever (added to faithful tuning and the new surprises) | S1 | S2 | S5 | S6 | S7 | S8 |
|---|---|---|---|---|---|---|
| None | 79% | 0 | 97% | 0 | 1% | 0 |
| Renewal loops twice as strong | 84% | 0 | 96% | 2% | 7% | 0 |
| No stacked penalties on collective options | 80% | 0 | 100% | 0 | 2% | 0 |
| National share 0.4 (was 0.25) | 84% | 0 | 98% | 0 | 2% | 0 |
| Scenario bands 2.75 and 3.25 (were 2.5 and 3.5) | 80% | 0 | 98% | 0 | 7% | 0 |
| All four | 82% | 7% | 100% | 7% | 4% | 2% |
| All four, and renewal restores regulatory leverage | 78% | 11% | 100% | **36%** | 13% | 9% |
| As above, with strategic incentives unknown (4–5) | 78% | 13% | 100% | **31%** | 22% | 16% |

Only directed competition (S6) clears 25%, and only in the last two rows, from a few starts. Those starts reach S1, S5 and S6.

## R3. Why governance cannot win from today

Tracing a game where a player chases directed competition shows three causes:

1. **Regulatory leverage caps world governance.** Governance is 0.6 × the average of its five components + 0.4 × the lowest. Regulatory leverage starts at 2 and falls to about 1.5, as "Rules give way to the race" and "Power builds on power" cut it every stage. In the trace, cooperation reached 4 and governability 3.4, yet governance reached only 2.5. **None of the three governance-renewal loops raises regulatory leverage.** Only four player options and one candidate surprise do.
2. **"Rules give way to the race" runs at full strength all game,** because the race never cools enough. Strategic incentives sit at the top of the scale, and the race formula follows the strongest incentive.
3. **Two renewal loops depend on the UK, not the world.** "Harm prompts action" needs high trust in institutions, and "Good government earns support" needs strong domestic governance, welfare and trust. Both use the UK's own values, which are middling today, so they barely act even though they move world governance.

## R4. Decisions for the owner

1. **Let renewal restore regulatory leverage** ("Harm prompts action" and "Good government earns support"). The framework supports this: renewal strengthens "legitimacy, resources and capabilities", and harm prompts "political and institutional responses". **Recommended.**
2. **Make renewal depend on the world rather than the UK.** "Harm prompts action" and "Good government earns support" are global loops in the framework. Their conditions would use world political will and institutional capacity instead of the UK's trust and domestic governance. This changes specification 3.4. **Recommended.**
3. **How strong renewal may be.** The framework gives directions, not sizes. The structural advantage of growth and entrenchment must survive (T3). Doubling renewal kept it under every lever tried so far, but stronger settings have not yet been checked.
4. **Whether strategic incentives are genuinely unknown** (somewhere between 4 and 5 rather than certainly 5). This is a realism judgement.
5. **What "a decent chance" means.** At 25%, realistic worlds currently reach three endings at most. A lower bar, say 15%, would reach more but give the player less control.
6. **Whether a decade is enough.** The framework treats S5 to S6 to S8 as a major route. Six stages may be too short for it under any faithful tuning, which would point to stronger per-stage dynamics or more stages.

**Recommended next round:** adopt decisions 1 and 2, find the smallest renewal strength that opens S2, S6, S7 and S8 from realistic starts while T3 still holds, then select and name the start worlds. The candidate surprises' individual effects would be measured in the same round. So far, together, they slightly reduce steering to S1 and slightly widen the expansion endings, but on their own they open nothing.

## R5. The owner's answers (15 December 2026)

- **The UK has little influence on the world,** except as the potential to initiate collaboration and to be an example. So the national share stays as it is, and the world's renewal loops depend on world conditions (decision 2 adopted; decision 1, renewal restoring regulatory leverage, is consistent with it).
- **Good governance endings must be reachable from some start worlds despite the advantage of growth and entrenchment,** through additional planned chance events that create tipping points, rather than by generally strengthening renewal (decision 3 answered this way).

Recorded in specification 3.6a and 4.8.

---

# Round 3: tipping points (16 December 2026)

Following R5, five **tipping points** were built, and the two renewal loops were changed. **Result: four realistic start worlds, confirmed on fresh seeds, that each reach three or four endings and together reach five of the six,** if "a decent chance" means 20%. At 25%, realistic worlds reach only two or three endings, and not enough of them to make a set. Ungoverned expansion (S7) is still out of reach in either case.

## T1. What was built (in the files)

**The renewal loops now depend on the world and restore regulatory leverage** (decisions 1 and 2):
- "Harm prompts action" needs harm or a serious warning, plus world political will;
- "Good government earns support" needs world institutional capacity and political will;
- both now raise regulatory leverage.

**Readiness:** 0.3 × the UK's standing + 0.25 × world cooperation + 0.25 × technical governability + 0.2 × commitments in force, on the 1–5 scale. A world counts as ready at 3 or more.

**The five tipping points** (`content/decisions/TP01`–`TP05`). Each can open in a stage when its prerequisites hold, with a 35% chance, in place of that stage's ordinary surprise. Each happens at most once, and at most two in a game. Its effect depends on readiness at that moment, and the player then chooses how the UK responds (lead or follow):

| | Tipping point | Opens when | Ready | Not ready |
|---|---|---|---|---|
| TP01 | A major AI incident with global reach | Capability 3.25+ or a serious warning | Political will and regulatory leverage up a lot, cooperation up, the race cools | A scramble: political will up but the race heats up |
| TP02 | The AI investment bubble bursts | Commercial incentives 4+ and financing high | Incentives collapse and investment is redirected under rules | Incentives collapse; the survivors gain power |
| TP03 | Rival powers open talks on frontier limits | Cooperation 1.75+ and shared concern | The strategic race cools a lot; cooperation up | A brief thaw |
| TP04 | A breakthrough in evaluating AI | Governability or UK expertise 3+ | Governability up a lot, leverage up | Governability up some |
| TP05 | A public turning point | Adoption 3.25+ and welfare 3 or less | A mandate: political will up a lot, the commercial pull falls | Trust falls, the commercial pull falls |

Like the ten candidate surprises, they are left out of the game's draw until the owner chooses (`rules.yaml`, `surprises.exclude`).

**Tests:** 194 pass, including readiness, both directions of tipping, at most one of each and two in a game, and staying out of the draw while left out.

## T2. What it found

Realistic box, faithful tuning, 25% bar, the six principal futures; 1,500 starts each:

| Configuration | S2 | S6 | S7 | S8 | Starts with 3+ endings |
|---|---|---|---|---|---|
| No tipping points | 0 | 0 | 0 | 0 (best 5%) | 0 |
| Tipping points | 1 | **39** | 0 | 0 (best 11%) | 17 |
| Tipping points and the ten candidate surprises | 9 | **98** | 0 (best 4%) | 0 (best 24%) | 81 |
| … with strategic incentives unknown (4–5) | 10 | 114 | 0 (best 9%) | 0 (best 23%) | 82 |
| … with the bubble also cooling the strategic race a lot | 8 | 124 | 0 (best 9%) | 1 | 85 |
| … with both | 11 | 108 | 2 (best 32%) | 2 | 83 |

Each figure is the number of the best 200 starts from which a player can steer to that ending.

**Tipping points are what open the governed endings,** as the owner intended: none without them, dozens with them. **The framework's structural advantage holds:** with no player action, growth and entrenchment beat correction and renewal in every game, under every configuration (T3).

**Confirmation is harsh.** Many starts sit close to the 25% line. Replayed with fresh seeds and four times the games, only 2 of 63 candidates kept three endings at 25%. A player who prepares on purpose, building commitments early and then leading at the tipping point, did no better than the seekers. So the player model is not what limits this.

## T3. Four realistic start worlds (at a 20% bar)

Confirmed on fresh seeds: 100 games per player and environment. Names and descriptions are placeholders. Each world differs from today's estimates only in unknown values, by at most 0.9. The UK is as in R1.

| | Start world (placeholder name) | How it differs from today | Endings in play (share for a player aiming at each) |
|---|---|---|---|
| W1 | **Capable and well funded:** systems are more capable than they look, and investors are patient | Capability +0.7, financing +0.7 | Expensive race 73%, unrestrained acceleration 37%, directed competition 21% |
| W2 | **Limits loosening:** materials are less scarce and the commercial pull a little weaker | Capability +0.7, material constraints −0.6, commercial incentives −0.6 | Unrestrained acceleration 59%, expensive race 55%, acceleration under governance 26%, directed competition 20% |
| W3 | **The race loses heat:** materials are tight and both commercial and strategic pull are cooler | Commercial incentives −0.8, strategic incentives −0.7, capability +0.7 | Expensive race 88%, directed competition 28%, governed expansion 24% (ungoverned expansion 13%) |
| W4 | **Breakthrough-prone:** low scientific barriers and cheaper materials | Commercial incentives −0.9, capability +0.7, material constraints −0.6, barriers lower | Unrestrained acceleration 65%, expensive race 51%, acceleration under governance 26% |

**Against the owner's requirements:**
- Every start constrains the destination: three or four endings each, never all six.
- Each has a different combination.
- Each is realistic.
- Between them they reach five endings: S1, S2, S5, S6, S8. S7 is the gap.
- W3 comes closest to it, at 13%.
- Four worlds, one short of the five asked for.

The full start values are in `review/ai-futures-r3-set-20.json`.

## T4. Decisions for the owner

1. **"A decent chance": 20% or 25%?** At 20%, the four worlds above. At 25%, two worlds and four endings: realistic worlds sit just under the line.
2. **Are strategic incentives unknown?** These worlds assume somewhere between 4.3 and 4.8, rather than certainly 5. It matters most for W3.
3. **Adopt the faithful tuning** (R1) and the bubble cooling the strategic race (TP02) into the files. They are still trial changes (`design/levers/tipping-bubble-race.json`).
4. **Which tipping points and candidate surprises to keep.** Together they do the work. Each one's individual contribution has not yet been measured, and that would be the next analysis.
5. **Ungoverned expansion (S7).** Accept that it comes only by luck from today's world, or design a tipping point aimed at it. The candidate efficiency leap (EV11), recast as a tipping point, would be the natural one: the frontier race loses its returns, adoption carries on, and governance has nothing to do with it.
6. **Approve, rename or reject the four worlds,** and whether a fifth should be found, ideally one that opens S7 (after decision 5).

## T5. Tighter scientific constraints (the owner's question, 16 December 2026)

None of the four worlds has tighter scientific barriers than today. They were in the search, at 2.75–4.25 around today's 3.5, but lost out in the selection.

**How starts behave by scientific barriers** (stage 1, 1,500 starts). Share of starts from which a player can steer to each ending:

| Scientific barriers | Starts with 3+ endings | S1 | S2 | S5 | S6 | S7 | S8 |
|---|---|---|---|---|---|---|---|
| 2.75–3.25 (looser) | 48% | 54% | 34% | 98% | 59% | 4% | 8% |
| 3.25–3.75 (about today) | 36% | 31% | 21% | 100% | 69% | 7% | 12% |
| 3.75–4.25 (tighter) | 27% | 13% | 7% | 100% | 75% | 11% | 17% |

**Tight science traps the world in the expensive race.** The way out to acceleration closes, as the framework expects. The three other exits (directed competition, and ungoverned and governed expansion) all become more likely, but each stays at about 6–23% even from the best tight-science starts. Confirmed on fresh seeds: the expensive race 81–92%, directed competition 8–23%, ungoverned expansion 10–23%, governed expansion 6–16%. Most of these starts also assume a cooler strategic race (4.0–4.3).

So the selection, which takes the start with the most endings first, preferred looser-science worlds that also keep acceleration in play. **A tight-science world ("scaling hits a wall") is the natural home of the expansion endings, including the missing S7, but its exits are spread too thinly to clear the bar.**

Ways to include one, for the owner:
- a tipping point aimed at expansion (the efficiency leap, decision 5), which would give a tight-science world a stronger exit;
- requiring the set to include at least one world of each broad type (tight science, loose science, cooling race), even with fewer steerable endings;
- accepting two steerable endings for this world, plus several possible ones.

---

# Round 4: story worlds (16 December 2026)

The owner asked for starting points that are interesting stories as well as meeting the criteria, with tight scientific constraints as a candidate, and noted that the earlier range for scientific barriers (2.75–4.25) understates how uncertain breakthroughs are. **The range is now 1.5 to 5**: from breakthroughs within a few years to current methods being exhausted (`content/world.yaml`, `design/levers/start-box.json`).

Nine worlds were designed by hand for their story (`design/levers/narrative-worlds.json`). Each sets only today's unknowns; the UK is as in R1. Each was tested with 100 games per player and environment, with the tipping points, the candidate surprises and the trial tuning.

## N1. A gap the story worlds exposed

At first the tight-science worlds could not leave the expensive race. In "The wall", the bubble burst in more than half of all games, yet a player could reach ungoverned or governed expansion in only 5–8%. **Nothing in the model lowered strategic incentives in a world where progress stalls.** "Limits bite" weakened only commercial and scientific incentives. "Cooperation builds trust" never switched on, because slow progress raises no shared alarm.

The framework says limits "weaken incentives", and its incentives include geopolitical motives. Letting **"Limits bite" also weaken strategic incentives** (by 0.35 a stage at full strength; `levers/wall-strategic-strong.json`) gives the framework's S5 → S7 route: frontier returns and incentives weaken while adoption continues. Two other fixes, scientific incentives falling faster and a race formula that weights the strongest incentive less, did almost nothing. **The structural advantage still holds** (T3: growth and entrenchment win in every game with no player action).

## N2. The nine worlds

Share of games in which a player aiming at each ending reaches it, with the change in N1:

| World | Story | S1 | S2 | S5 | S6 | S7 | S8 | Steerable at 25% (20%) |
|---|---|---|---|---|---|---|---|---|
| **The sprint** | Breakthroughs are close and everyone can feel it; each lab fears being second | 65% | 27% | 36% | 14% | 2% | 2% | S1 S2 S5 |
| **The quiet giant** | Systems are more capable than anyone can show; the first sign may be an incident | 24% | 9% | 76% | 28% | 8% | 11% | S5 S6 (S1) |
| **The wall** | The labs know current methods are running out; the markets do not yet | 0 | 0 | 55% | 6% | 57% | 26% | S5 S7 S8 |
| **The power crunch** | Grids, chips and water decide who can build | 0 | 0 | 74% | 5% | 44% | 28% | S5 S7 S8 |
| **Deep pockets, deep doubts** | Barriers look stubborn, but strategic investors keep paying as insurance | 2% | 0 | 86% | 12% | 25% | 24% | S5 S7 (S8) |
| **The cooling race** | The great powers are tired and quietly talking | 6% | 2% | 54% | 13% | 45% | 14% | S5 S7 |
| **The measured world** | The tools to check AI systems exist; will anyone make them binding? | 6% | 2% | 71% | 8% | 46% | 17% | S5 S7 |
| **The hollow boom** | Capability plateaus, but money has never been easier | 6% | 1% | 81% | 14% | 28% | 14% | S5 S7 |
| **Cheap intelligence** | Small, cheap models catch the frontier; adoption outruns the rules | 87% | 39% | 10% | 6% | 0 | 1% | S1 S2 |

**A candidate set of five:**
- The sprint (S1 S2 S5)
- The quiet giant (S5 S6, and S1 at 20%)
- The wall (S5 S7 S8)
- Deep pockets, deep doubts (S5 S7, and S8 at 20%)
- Cheap intelligence (S1 S2)

Between them they cover all six endings at 25%, with different combinations and different stories. The power crunch is an alternative to the wall, with the same endings. The cooling race, the measured world and the hollow boom are good stories but, as tested, only reach two endings each.

## N3. Questions for the owner

1. **Adopt "Limits bite" weakening strategic incentives** (faithful to the framework's "limits weaken incentives"; recommended)?
2. **Which worlds have the best stories** for the game, and which should be tuned to reach a third ending? The measured world (S8 17%) and the cooling race (S8 14%) are close.
3. Directed competition (S6) now relies on the quiet giant alone; the change in N1 weakened it in the tight-science worlds. Is one governed-competition world enough?
4. Names and stories are placeholders, for the writing phase.
