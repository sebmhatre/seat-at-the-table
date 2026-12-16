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
