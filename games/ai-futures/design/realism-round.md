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
