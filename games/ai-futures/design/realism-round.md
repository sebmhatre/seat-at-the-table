# AI Futures: realism round

**16 December 2026.** Four changes for greater realism, built in the owner's order and tested as one round. The requirements were that they should not collapse the endings, should not add much complexity, and should make for interesting decisions. The owner accepted more shocks than a real decade would bring.

## What was built

1. **Who moved the world, and visible consequences.**
   - The recap splits each driver's movement between the world's own dynamics, events and the UK, with the UK's share of all movement (`src/futures/explain.ts`). It is display only.
   - Unready shocks now hit welfare and finances: the bubble bursting unready (jobs and pensions), an unready global incident, an unready public turning point, the investment correction and the chip supply shock.
2. **A general election at the end of stage 2**, in place of that stage's surprise (specification 2.7).
   - It is decided by public mood, built from the public-facing groups, welfare and trust.
   - The outcomes are re-elected (with a choice of how to use the mandate), a new government (with a choice to defend or lapse the UK's commitments), or the post lost.
3. **Domestic pledges.** The national strategy is a pledge. Options that fit it are easier; a U-turn costs standing and the pledge's supporters.
4. **Slower diplomacy with crisis speed-up.** A new agreement lands half its effect at signing and the rest at ratification next stage. A ready tipping point ratifies everything at once.

**For the player:** one new word ("awaiting ratification"), one extended rule (pledges) and one event (the election). Tests: 200 pass, including new ones for each change.

## A problem found and fixed during the round

The first version decided the election by Support, which counts the lobbying groups. Players aiming at governed expansion lost the election almost every time (293 of 300 in "The wall"): governance-first options anger the leading firms, who weigh heavily in Support. The new government then let their commitments lapse, and governed expansion fell from 26% to 1% in that world.

Deciding the election by public mood, which is voters and not lobbies, fixed this and is more realistic. Defending commitments now costs goodwill instead of Capacity, so it is always possible.

## Results

**Endings** (start worlds, share of games in which a player aiming at an ending reaches it, before → after):

| World | S1 | S2 | S5 | S6 | S7 | S8 | Steerable at 25% |
|---|---|---|---|---|---|---|---|
| The sprint | 65 → 70 | 27 → 32 | 36 → 33 | 14 → 18 | 2 → 0 | 2 → 1 | S1 S2 S5 (unchanged) |
| The wall | 0 | 0 | 55 → 67 | 6 → 6 | 57 → 47 | 26 → 23 | S5 S7 (S8 at 20%) |
| The power crunch | 0 | 0 | 74 → 78 | 5 → 5 | 44 → 33 | 28 → 24 | S5 S7 (S8 at 20%) |
| Thin cooperation | 5 → 7 | 0 | 81 → 87 | 4 → 7 | 26 → 13 | 6 → 6 | S5 only (was S5 S7) |
| Deeper trust, worried | 7 → 7 | 8 → 8 | 51 → 62 | 28 → 41 | 31 → 28 | 34 → 31 | S5 S6 S7 S8 (unchanged) |
| The quiet giant | 24 → 24 | 9 → 13 | 76 → 89 | 28 → 50 | 8 → 2 | 11 → 7 | S5 S6 (S1 at 20%) |

- **All six endings are still covered between the worlds at 25%.**
- **Directed competition is much stronger** (quiet giant 50%, deeper trust 41%).
- **The expansion endings are a little weaker.** The wall and the power crunch now reach governed expansion at 23–24%, just under the bar, and ungoverned expansion is about ten points lower everywhere.
- **Thin cooperation is bleaker,** with one steerable ending.

**The structural advantage holds** (T3): with no player action, growth and entrenchment beat correction and renewal in every game.

**Pathways** (12,000 again, the same two starts):

| What was hoped for | Before | After | Verdict |
|---|---|---|---|
| Home decisions matter more | Start A: home decisions shift the ending by 7–17 points | Start A: 7–14, with institutional renewal 14, market structure 13 and safeguards 11 higher than before | A little better |
| Elections matter | none | A new government in 74% of games, re-elected in 26%. Players aiming at the governed endings are re-elected far more often (governed expansion 69%, acceleration under governance pressure 54%) than those drifting into acceleration or the expensive race (12–13%) | Works: public policy wins votes |
| A U-turn has a cost | none | A pledge is broken in 44% of games | Works; the computer players are not coherent, so real players would break fewer |
| Diplomacy is slower | instant | 98% of agreements are ratified | Delays effects, but rarely fails |
| Losing the post is a real risk | 0.1–0.4% | about 0.1% | **Not achieved**: the election's lower threshold is never reached |
| Governance can be lost again | almost never | almost never (directed competition back to the race: 3 games) | **Not achieved**: the election is in stage 2, before any governed ending has arrived |
| Earlier movement | late turns 70–91% of governed and expansion endings | 61–92% | Unchanged |
| Welfare verdicts vary | Poor almost everywhere | Poor almost everywhere | Unchanged (calibration, step 5) |

## What it suggests next

1. **Done (16 December 2026, untested beyond the unit tests):** a second election at the end of stage 5 (2034–35). It was suggested on the five-year cycle. Governed futures arrive late, so only a late election can undo them. This is the realistic route to rise-and-fall stories, and it reuses the election as built.
2. **Election thresholds:** lower the bar for re-election and raise the bar for keeping the post, so that new governments are less common and losing the post is a real risk (roughly one game in ten). This is calibration.
3. **Ratification:** make failure more likely when a new government arrives or cooperation falls. For now it is rarely seen.
4. **Thin cooperation** may need a second assumption to keep two steerable endings (`start-worlds.md`, question 2).
5. **Welfare calibration** belongs to step 5.

## Batch test (16 December 2026)

The second election, the learning layer and the playtest round, tested together with the same scripts as above. Outputs are in `review/batch/`.

| World | S1 | S2 | S5 | S6 | S7 | S8 | Steerable at 25% |
|---|---|---|---|---|---|---|---|
| The sprint | 70 → 77 | 32 → 29 | 33 → 25 | 18 → 12 | 0 | 1 | S1 S2 S5 (unchanged) |
| The wall | 0 | 0 | 67 → 62 | 6 → 5 | 47 | 23 → 16 | S5 S7 |
| The power crunch | 0 | 0 | 78 → 80 | 5 | 33 → 36 | 24 → 15 | S5 S7 |
| Thin cooperation | 7 → 8 | 0 → 1 | 87 → 88 | 7 | 13 → 10 | 6 → 3 | S5 |
| Deeper trust, worried | 7 → 6 | 8 → 9 | 62 → 71 | 41 → 45 | 28 → 17 | 31 → 26 | S5 S6 S8 (lost S7) |
| The quiet giant | 24 | 13 → 12 | 89 → 90 | 50 → 42 | 2 | 7 → 8 | S5 S6 |

- **All six endings are still covered at 25%**, but governed expansion (S8) now depends on deeper trust alone.
- **Cause:** the second election takes stage 5's surprise slot, so no tipping point can open in stage 5 (3,081 of them in 12,000 pathways before, none now). Governed expansion needs a ready tipping point late, and fell from 7.5% to 4.9% of all pathways.
- **The election does not undo governance.** Of worlds governed at stage 5, 96% keep a governed ending whether the government is re-elected or replaced. Rise-and-fall stories still do not happen.
- **Elections:** a new government in 64% at stage 5 (74% at stage 2). Governed endings are re-elected far more often (S8 83%, S6 68%, S2 69%) than the race and acceleration (22%). The post is never lost.
- **T3 holds:** growth and entrenchment beat correction and renewal in every passive game.
- **The shipped start worlds** (`content/starts.yaml`, UK at today's values) match the study worlds, with S8 lower: wall 8%, power crunch 7%, deeper trust 29%.
- **Debrief what-if:** another choice at the player's most decisive decision changes the ending in 17 of 100 games. Usually it shows that one decision alone would not have changed the outcome. Each debrief replay costs about 13 ms.

### Fix: tipping points in election stages (16 December 2026)

A tipping point may now open in a stage with an election. The crisis comes first, and the vote follows its response; the ordinary surprise is still replaced by the election. Results (first batch → after the fix):

| World | S1 | S2 | S5 | S6 | S7 | S8 | Steerable at 25% |
|---|---|---|---|---|---|---|---|
| The sprint | 77 → 78 | 29 → 25 | 25 → 26 | 12 → 15 | 0 | 1 | S1 S2 S5 |
| The wall | 0 | 0 | 62 → 51 | 5 → 7 | 47 → 57 | **16 → 21** | S5 S7 (S8 at 20%) |
| The power crunch | 0 | 0 | 80 → 74 | 5 → 6 | 36 → 45 | **15 → 20** | S5 S7 (S8 at 20%) |
| Thin cooperation | 8 → 6 | 1 → 0 | 88 → 87 | 7 → 4 | 10 → 23 | 3 → 2 | S5 (S7 at 20%) |
| Deeper trust, worried | 6 | 9 → 8 | 71 → 61 | 45 → 40 | 17 → 31 | 26 → 29 | S5 S6 S7 S8 (S7 back) |
| The quiet giant | 24 → 26 | 12 → 11 | 90 → 84 | 42 → 30 | 2 → 8 | 8 → 9 | S1 S5 S6 (S1 back) |

- Governed expansion is back to about where it was before the second election (wall 23, power crunch 24, deeper trust 31), and the governance-pressure endings are stronger.
- The shipped start worlds: S8 wall 8 → 19, power crunch 7 → 15, deeper trust 29 → 36. The sprint now reaches the expensive race at 20%, just under the bar.
- Debrief what-if: changes the ending in 11 of 100 games (was 17).
- Not re-run: the 12,000 pathways and T3 (no change to the loops).

## Batch test: one pool of Resources and backing (16 December 2026)

After Budget and Capacity were merged into Resources (start 10, about 6 a stage, cap 12), with backing a choice (+10 points per extra Resource, up to 2) and programmes kept or ended in the briefing. Outputs in `review/batch/` (`*-res`).

**The study worlds** (players aiming at each ending; before the merge → after):

| World | S1 | S2 | S5 | S6 | S7 | S8 | Steerable at 25% |
|---|---|---|---|---|---|---|---|
| The sprint | 78 → 79 | 25 → 32 | 26 → 29 | 15 → 17 | 0 | 1 | S1 S2 S5 |
| The wall | 0 | 0 | 51 → 53 | 7 → 8 | 57 → 59 | 21 → 25 | S5 S7 S8 (S8 back at 25%) |
| The power crunch | 0 | 0 | 74 → 83 | 6 → 8 | 45 → 48 | 20 → 21 | S5 S7 |
| Thin cooperation | 6 | 0 | 87 | 4 → 7 | 23 → 26 | 2 → 4 | S5 S7 (S7 now at 25%) |
| Deeper trust, worried | 6 | 8 → 6 | 61 → 66 | 40 → 41 | 31 | 29 → 32 | S5 S6 S7 S8 |
| The quiet giant | 26 → 27 | 11 → 13 | 84 → 83 | 30 → 40 | 8 → 7 | 9 → 10 | S1 S5 S6 |

**The shipped start worlds, with players who back their choices** (plain → backing):

| World | S1 | S5 | S6 | S7 | S8 |
|---|---|---|---|---|---|
| The sprint | 87 → 70 | 21 → 18 | 13 → 16 | 0 | 2 |
| The wall | 0 | 60 → 67 | 8 → 12 | 56 → 54 | **23 → 39** |
| The power crunch | 0 | 84 → 85 | 12 → 17 | 42 → 35 | **15 → 31** |
| Thin cooperation | 4 → 3 | 91 | 3 → 9 | 18 → 22 | 5 → 10 |
| Deeper trust | 4 → 6 | 64 → 59 | 34 → 32 | 32 | 36 → 44 |

- **The merge on its own changes little.** The endings are within a few points of before, and the wall reaches governed expansion at 25% again.
- **Backing matters most for the governed endings.** Players who put spare Resources behind their choices reach governed expansion about twice as often in the wall and the power crunch. Skilful use of Resources is rewarded, which was the aim.
- **Cost still bites about as often as before:** an option is closed by cost in 15–19% of decisions for seekers and random players, and 2% for one who reads the odds. Players hold about 6 Resources at a home decision.
- **Backing is used a lot:** 45–80% of decisions are backed. It may be too cheap to be a hard choice; a calibration question (price 2 per +10, or a cap of 1).
- **Pathways** (12,000): governed expansion rises from 4.9% to 8.0% of all pathways, partly from the earlier election-stage fix. The computer players do not back choices there.
- **T3 holds;** the elections behave as before (a new government in about two thirds; the post is never lost; a new government almost never undoes a governed world).

## Batch test: the new D01 and D08 (17 December 2026)

After the D01 redraft (`design/d01-redraft.md`: work with the big firms, set the terms, build British capability, each with its own pledge) and the new D08 (open models from China). Outputs in `review/batch/` (`*-d01*`, `d01*.txt`).

**The study worlds** (players aiming at each ending; last batch → now):

| World | S1 | S2 | S5 | S6 | S7 | S8 | Steerable at 25% |
|---|---|---|---|---|---|---|---|
| The sprint | 79 → 73 | 32 → 38 | 29 → 27 | 17 → 21 | 0 | 1 → 2 | S1 S2 S5 |
| The wall | 0 | 0 | 53 → 51 | 8 → 9 | 59 → 56 | 25 → **35** | S5 S7 S8 |
| The power crunch | 0 | 0 | 83 → 76 | 8 | 48 | 21 → **31** | S5 S7 S8 (S8 now at 25%) |
| Thin cooperation | 6 → 2 | 0 | 87 → 85 | 7 → 9 | 26 → 24 | 4 → 2 | S5 (S7 just under, at 24%) |
| Deeper trust, worried | 6 → 5 | 6 → 4 | 66 → 63 | 41 → 42 | 31 | 32 → 34 | S5 S6 S7 S8 |
| The quiet giant | 27 → **17** | 13 → 9 | 83 → 82 | 40 → 46 | 7 → 8 | 10 → 11 | S5 S6 (**lost S1**) |

**The shipped start worlds, players who back their choices** (last batch → now): governed expansion (S8) rises again, wall 39 → 48, power crunch 31 → 41, deeper trust 44 → 46; the sprint's S2 32 → 46. Cost closes an option as often as before (random 19%, S8 seeker 12%); backing is used a little more (random 56%, odds-reader 89%).

**D01's three strategies** (all five shipped worlds pooled):

| D01 | Seekers reach their aim: S1 / S5 / S7 / S8 | UK at the end (random players): resilience, alternatives, dependence, finances, welfare | Standing | Rule-maker |
|---|---|---|---|---|
| A Work with the big firms | 14 / 62 / 37 / 28 | 2.48, 2.32, 4.73, **1.71**, 3.05 | 3.08 | 1% |
| B Set the terms | 12 / 65 / 39 / **36** | 2.56, 2.39, 4.65, 1.52, 3.08 | **3.35** | 4% |
| C Build British capability | 11 / 56 / 34 / 27 | **2.73, 2.77, 4.57**, 1.41, 2.86 | 3.26 | **6%** |

- **Each strategy has its own signature.** A gives the most adoption and the best finances. B gives the most governance, safety, trust and standing. C gives the most resilience, alternatives and expertise, the least dependence and the most rule-maker positions, at the cost of finances and welfare.
- **D01 alone barely changes where the world ends** (random players: within 3 points for every ending). That is as intended: it is one decision of twelve.
- **C is the weakest for reaching an ending** and the computer seekers never choose it. They judge options only by the three world forces, and C works on the UK's own measures. Players who value resilience or the UK's position have a reason to choose it; players aiming at an ending do not. A design question for the owner.
- **Pledges:** a random player breaks the pledge in 36–44% of games. A fitting option comes up in 90% (partnership), 83% (oversight) and 63% (capability) of games: the capability pledge has the fewest matches.
- **The quiet giant lost S1 at 25%** (27 → 17%): with D01-A no longer the frontier option, fewer games race all the way.
- **Pathways** (12,000): endings move by 2 points or less (S1 29.4 → 27.3, S5 29.6 → 31.0, S7 8.8 → 10.0, S8 8.0 → 7.8). **T3 holds** (100%).
- **Elections:** a new government in 61% at stage 2 and 56% at stage 5 (was about two-thirds); governed worlds still survive a change of government (96%); **the post is still never lost.**

### D01-C given a world effect (17 December 2026)

At the owner's choice, D01-C now raises regulatory leverage (GL +a little, through the national share), and room to differ starts at Alt 3 instead of 3.5. Outputs in `review/batch/` (`*-c.txt`, `pathways-c.json`).

- **Room to differ now fires.** Alternative providers reach 3 in 40% of games after D01-C (10% after A, 15% after B); at the old bar of 3.5 it fired in 2–3% of games overall.
- **C now competes as a route to an ending, but B is still the best route to governed expansion.** With D01 forced, seekers reach S8 in 36% of games after B, 28% after C (was 27%) and 28% after A; S5 after C rises from 56% to 59%.
- **A side effect in the computer players:** seekers aiming at S2, S6 and S8 now choose C every time (before: B every time). They look one choice ahead, and C's leverage moves the world's ability to steer more, on expected odds, than B's governability. Over a whole game this is a worse choice for them (S8 36% after B, 28% after C), so their results fall: governed expansion in the shipped worlds with backing, wall 48 → 42%, power crunch 41 → 26%; cost now closes an option for the S8 seeker in 27% of decisions (was 12%), since C costs 4. **This is a limit of the seeker, not of the game.** The forced comparison above is the fair measure; real players weighing the decade should still prefer B for S8.
- **Study worlds** (last run → now): the wall S8 35 → 30%, thin cooperation S7 24 → 26% (back at 25%), deeper trust S6 42 → 38%, the quiet giant S6 46 → 49%. Steerable endings at 25% unchanged except thin cooperation regaining S7.
- **The UK's measures and positions** after D01-C are as before (resilience 2.73, alternatives 2.77, rule-maker 5%).
- **Pathways** (12,000): within half a point of the last run. **T3 holds.** Elections: a new government in 66% and 64%; the post is still never lost.
- **Decision:** the owner kept both changes (17 December 2026). The seeker is left as it is; read seeker results for D01 with its preference for C in mind.

## Elections rebuilt (17 December 2026)

At the owner's request: public mood is now half the UK's five measures and half the six groups (weights in specification 2.7), and each election has its own bars, so the first is very hard to lose and the second hard but easier. The old mood never fell below 2.17, under the losing bar of 2.1, so the post was never lost. The new mood is just as bunched (the middle half of games within about 0.15), so the bars were set from its measured spread. Outputs in `review/batch/` (`mood-new.txt`, `elect-new2.txt`, `*-elect*`).

**The shipped start worlds** (2,000 games per player, backing their choices):

| Player | First election: re-elected / new government / lost | Second election | Post lost in the game |
|---|---|---|---|
| Random | 41 / 59 / 0.5% | 37 / 60 / 3.4% | 3.9% |
| Reads the odds | 80 / 20 / 0% | 69 / 31 / 0.3% | 0.3% |
| Always option A | 39 / 60 / 1.1% | 19 / 77 / 3.6% | 4.8% |
| Aiming at S1 / S5 / S7 | about 67 / 33 / 0.3–0.5% | 36–50 / 48–61 / 1.5–2.7% | 1.9–3.0% |
| Aiming at S8 | **4** / 95 / 0.3% | 15 / 82 / 2.9% | 3.3% |

- **The targets are met:** the first election is lost in about 1 game in 200 with random play, the second in about 1 in 30, and a careful player almost never loses.
- **Governance-first play is rarely re-elected** (4% at the first election for the S8 seeker): its choices anger the firms and the Treasury, who now count in the vote, and it spends on safeguards rather than welfare. It still almost never loses the post.
- **In the narrative pathways** (12,000 games from the study starts, with every candidate surprise switched on, a harsher set than the shipped game) the post is lost in 16% of games, 13% at the second election. A stress test, not what players meet; worth watching if more shocks are switched on.
- **Endings barely move** (pathways within half a point; study and shipped worlds within a few points, with the same endings steerable). A governed world still keeps its governed ending after the second election in 94–96% of games, whoever wins.

## The middle-power route (17 December 2026)

At the owner's request, four options were recast around interoperability, open source, joint buying and middle powers: D05-C "Open and interoperable market", D06-B "A middle-power coalition for open AI", D09-B "Buy open, buy together" and D12-B "Limits backed by market access" (D09-B in place now backs D12-B). The tension between open source and slowing the frontier is kept light: D05-C's text says open models cut both ways, and its world effects are small and opposite: a brake (FC −a little, because many open models are distilled from frontier ones, so the leaders cannot keep the full reward of racing; and less dependence, D −some and Alt +some, leaves governments freer to rein the leaders in) against a spread (GT −a little: capability that cannot be recalled is harder to govern). Outputs in `review/batch/` (`route.txt`, `*-route*`).

**Random players, all five shipped worlds, 1,500 games each** (endings; world values at the end):

| Forced choices | S5 | S6 | S7 | S8 | Pull of the race (F) | World's ability to steer (G) | Alternatives | Dependence |
|---|---|---|---|---|---|---|---|---|
| None | 50% | 5% | 25% | 4% | 3.49 | 2.41 | 2.45 | 4.69 |
| D05-C open market | 47% | 6% | 26% | 4% | 3.47 | 2.42 | 2.64 | 4.56 |
| D05-B competition | 47% | 7% | 26% | 4% | 3.47 | 2.42 | 2.46 | 4.70 |
| D05-A champions | 51% | 5% | 25% | 3% | 3.53 | 2.37 | 2.30 | 4.77 |
| **The middle-power route** (D05-C, D06-B, D09-B, D12-B) | **44%** | **8%** | **26%** | **6%** | **3.39** | **2.50** | **2.62** | **4.43** |
| The alliance route (D05-A, D06-A, D09-A, D12-A) | 53% | 5% | 22% | 4% | 3.56 | 2.38 | 2.09 | 4.92 |

- **The open-source tension is balanced, as intended.** D05-C and D05-B leave the race and the world's steering almost identical (F 3.47 both; GT 3.33 against 3.36): neither the brake nor the spread of capability dominates. What D05-C adds is the UK's own alternatives (2.64 against 2.46) and less dependence.
- **The route is a real strategy without being a sure thing.** Following it cools the race and raises the world's ability to steer more than any single choice, and moves games from the expensive race towards the governed endings (S5 −9 points against the alliance route, S6 +3, S7 +4, S8 +2), with far more alternatives and less dependence.
- **Nothing else moves much:** the study and shipped worlds keep the same steerable endings (the quiet giant S6 up to 54%); pathways within about 1.5 points; elections as before (random play loses the post in 3.8% of games).

## Public finances and the vote (17 December 2026)

Financial health started at 2.5 and ended around 1.5 in almost every game: nothing let it recover, the race loop (L2) drained it by about 0.5 a game and tipping points by about 0.3. Low finances also cut Resources, welfare and the vote. At the owner's choice:

- **A recovery rule:** each stage finances move 20% of the way towards 2.5 + 0.5 × (A − 3), so they recover when AI is widely used (`rules.yaml` `consequences.finances`).
- **A smaller race drain:** L2 now costs E −0.05 a stage, not −0.15, since most of the race's money is private.
- **The vote, rebalanced first** (owner's request): voters over lobbies (firms and the Treasury 0.10 each, workers 0.35, safety groups 0.20; welfare 0.35, safety 0.25, finances 0.15), so governance-first play is re-elected as often as other play. The bars were then reset to the new spread (first election: re-elected at 2.88, lost below 2.57; second: 2.86 and 2.57).

**Finances at the end** (shipped worlds, players backing their choices): random 2.57, reads the odds 2.80, aiming at S1 2.62, S5 2.61, S7 2.52, S8 2.19 (was about 1.2–1.6 for all). Governance-first play ends lowest, as it spends on oversight and angers the firms, but no longer collapses.

**Elections** (1,500 games per player; re-elected / new government / lost at the first, then the second election):

| Player | First | Second |
|---|---|---|
| Random | 37 / 63 / 0.5% | 41 / 56 / 3.0% |
| Reads the odds | 16 / 84 / 0.1% | 27 / 73 / 0.3% |
| Aiming at S8 | 37 / 63 / 0.1% | 44 / 55 / 1.5% |
| Aiming at S1, S5, S7 | 56–65 / 35–44 / 0.3% | 40–56 / 44–59 / 0.6–0.9% |

- **Endings barely move:** the study and shipped worlds keep the same steerable endings; pathways within about 1.2 points. **T3 holds.** In the stress-test pathways the post is now lost in 7% of games (was 16%).
- **Resources loosen:** cost closes an option less often (random 19% → 13%), and a player who reads the odds holds about 9 Resources at a home decision and backs 97% of choices. Backing is now clearly too cheap: the open calibration question (price 2 per +10, or a cap of 1) matters more.

## Backing priced at 2 Resources for 15 points (17 December 2026)

Once finances recovered, backing was too cheap: a player who reads the odds held about 9 Resources at a home decision and backed 97% of choices. Five settings were tried in the shipped worlds (`review/batch/res-boost-*.txt`); `boost.price` is new (Resources per step of backing).

| Setting | Odds-reader backs | Random backs | Governed expansion with backing: wall / power crunch |
|---|---|---|---|
| 1 for 10, up to 2 (before) | 97% | 62% | 44% / 32% |
| 1 for 10, up to 1 | 99% | 71% | 37% / 28% |
| 2 for 10, up to 2 | 64% | 41% | 32% / 23% (lost at 25%) |
| 2 for 10, up to 1 | 78% | 44% | 32% / 22% |
| **2 for 15, up to 2 (chosen)** | **65%** | **41%** | **32% / 25%** |
| 2 for 20, up to 1 | 79% | 45% | 34% / 28% |

- **Chosen: 2 Resources for 15 points, up to two steps.** Backing becomes a real choice (about two in three for a careful player), the toggle still offers a range (+0, +2, +4), cost closes options about as often as before (random 11%), and governed expansion stays within reach at 25% in both the wall and the power crunch.
- A cap of 1 alone changes nothing: the price, not the number of steps, was the problem.
- The browser test now starts from a fixed random sequence, so a run is repeatable (one run had lost the post early and played too few screens to pass).

### D01-B made Even (17 December 2026)

At the owner's request, D01-B "Set the terms" is now Even (40% works) rather than Unlikely: its level is moderate-high, and the world penalty for acting alone still applies. It causes no problems: with D01 forced, seekers reach governed expansion 32% of the time after B (31% before), the endings of random play move by a point at most, B's UK signature strengthens slightly (our ability to steer 4.36, standing 3.38), and the election results are unchanged. The seekers still prefer C for the governed endings (the one-step-ahead limit noted above). Separately, the backing price change had made the second election slightly easier to lose (random play 4.3%), so its bar moved from 2.57 to 2.55 (random 3.4%, careful play 0.6%).

## The new G20 presidency and procurement options (17 December 2026)

D02 was recast around three priorities (the Manchester Compact, an AI productivity agenda, the right to switch) and D09 around three ways to keep a hand on suppliers (one platform, the right to leave, backing British suppliers). Outputs in `review/batch/` (`*-g20*`, `force-d02*`, `trace`).

**Governed expansion fell in two shipped worlds** for players aiming at it (with backing): the wall 32% → 16%, the power crunch 25% → 12%. Two causes:

1. **D09:** none of the new options moved the world, so the seekers fell back on "One platform" every time. Giving "the right to leave" a small leverage effect (GL +a little: suppliers that can be replaced give better terms) fixed this; they now take it 78% of the time.
2. **D02 (the larger cause):** the old D02 had an easy option that also created the testing-network commitment, the start of the safety chain (D03-A easier, then D04-A backed, then the safety-standards commitment backing D12-B). Now only the Compact creates it, and it is Unlikely. The seekers also prefer "The right to switch", whose leverage moves the world's ability to steer more on expected odds.

Tried, with little effect: expertise from the Compact (X +a little), the Compact without the approval tag or without political will, open standards backing D04-B, and the Compact backed at expertise 3 rather than 3.5. Kept, as each is sensible on its own: the leverage on D09-B, expertise from the Compact, open standards backing D04-B, and the lower expertise bar.

**Where it stands** (with these kept): governed expansion with backing, the wall 22%, the power crunch 17%; with the Compact chosen at D02, 30% and 20%. The study worlds still reach S8 at 25% in the wall and the power crunch, the endings of the 12,000 pathways move by about a point, T3 holds, and the elections are as before. **An open design choice for the owner:** accept that governance now depends on landing the Compact, or give the safety chain a second, easier start.

### A second way into the safety chain (17 December 2026)

At the owner's choice, the open-standards commitment (from D02-C "The right to switch") now also makes D03-A "Enforceable safeguards" easier: a UK that has agreed common standards abroad finds it easier to pass enforceable rules at home. Governed expansion with backing in the shipped worlds: the wall 22% → 34%, the power crunch 17% → 32%, thin cooperation 6% → 14%, deeper trust 45% → 57% (all above where they were before the new D02). The study worlds keep the same steerable endings, with S8 at 38% in the wall and 36% in the power crunch.

## Windows for radical action (17 December 2026)

Built as mocked up (`design/radical-action.md`, specification 2.8): a window opens after a shock while the world's political will is 3.25 or more, for two stages; radical options appear at D04, D10 and D12, and radical responses at TP03 and EV10. Outputs in `review/batch/` (`radical.txt`, `*-radical*`).

| Start world | Window opens: random / governance play | Radical options work, half work, fail: random | Same, governance play |
|---|---|---|---|
| The sprint | 79% / 82% | 23 / 43 / 34% | 50 / 37 / 13% |
| Deeper trust | 40% / 51% | 29 / 40 / 31% | 66 / 27 / 7% |
| The wall | 26% / 30% | 20 / 43 / 37% | 62 / 26 / 13% |
| The power crunch | 19% / 26% | 14 / 64 / 21% | 58 / 33 / 9% |
| Thin cooperation | 13% / 23% | 15 / 38 / 46% | 58 / 21 / 21% |

- **The groundwork matters, as intended:** radical options work about three times as often for players who have built cooperation, testing and standing as for random play, and fail far less.
- **Governed expansion gains** in games where a window opens and governance play takes it; the shipped worlds keep the same steerable endings (the quiet giant reaches S8 at 20% for the first time), pathways move by about a point (S8 8.6% → 9.9%), T3 holds, and the elections are as before.
- **The pause futures (S3, S4) are still rare:** S4 appears in about 2% of governance games in the sprint and 0.2% of pathways. Radical options cut the race's strategic and commercial pull, but the pull of the race takes its largest part (scientific and other incentives stay high), so it rarely falls far enough. An open question for the owner: whether a working halt or authority should also cut the scientific pull further, or hold the race down for the rest of the game, so that the pause futures become a real if rare outcome.

### Working halts cut the scientific pull too (17 December 2026)

At the owner's choice: a working verified halt (D04-D, TP03-C), verified pause (EV10-C) or international authority (D12-D) now cuts all three incentives to race, the scientific one included (tighter restrictions, less funding for frontier research), and cuts harder. The pull of the race follows its strongest incentive, so cutting only two barely moved it. Managed development (S4) in the sprint, for governance play: 2% → 6%; other worlds unchanged (where progress is technically hard, a world that stops racing lands in the slowed-frontier futures, S7 and S8). A lasting hold (an ongoing programme after a working halt) was also tried: it added about one more point for a running cost and another programme in the briefing, so it was left out (`review/batch/radical-stronger.txt`, `radical-hold.txt`).
