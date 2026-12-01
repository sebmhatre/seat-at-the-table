# Proposal: loosening the mood lock-in and keeping AI governance in every game

For the owner's decision. Nothing in the game has changed. Every number comes from `scripts/archive/mood-experiments.ts`, which changes the model in memory and plays 2,000 games per player type (December 2026, after half wins became free).

## The problem

- The world starts tense (calm 2, trust 2; the mood turns cooperative at 2.5). 85% of typical games are still tense at round 2, and in each later round about 90% of tense games stay tense. The mood changes at all in only 21% of typical games.
- After a tense round 2, only 4% of typical games reach Steered Transition.
- The cooperative versions of rounds 2 to 5 hold four headline debates: international law for AI (N2O), ending fossil fuels (N3O), reforming the UN (N4O) and a global tax on AI profits (N5O). Typical players meet them in only 15 to 21% of games.
- Climate is still reached by everyone (the carbon border tax C3 and the climate targets R5 are in every game, and the tense round 3 debate is about energy access). AI governance is not: in 85% of games it first appears in round 4, which says "AI rules never came up before".

## What the experiments show

| | Mood changes (typical) | Steered: typical / expert / always bold | Crisis (typical) | Meets an AI-law debate in round 2 |
|---|---|---|---|---|
| A. Now | 21% | 11% / 44% / 24% | 44% | 15% |
| B. Lower the mood threshold to 2.3 | more cooperative rounds, same endings | 10% / 43% / 27% | 44% | 28% |
| C. Softer tense spiral (round drop 0.3 to 0.15) | 21% | 11% / 44% / 24% | 24% | 15% |
| D. Routes back in tense debates (+0.3 calm, +0.2 trust) | 25% | 12% / 53% / 29% | 41% | 15% |
| H. Stronger routes back (+0.5 calm, +0.3 trust) | 27% | 12% / 58% / 30% | 40% | 15% |
| E. N2O and N3O for everyone (the tense versions dropped) | 20% | 10% / 35% / 30% | 39% | 100% |
| M. Tense round 2 about AI among rivals (draft) | 22% | 11% / 38% / 32% | 38% | 100% |
| **N. H + M (recommended)** | **25%** | **12% / 52% / 35%** | **36%** | **100%** |
| O. H + C + M | 26% | 12% / 52% / 37% | 15% | 100% |

What this means:

1. **Lowering the threshold (B) only relabels the mood.** More rounds are called cooperative, but endings do not change. Not recommended.
2. **Routes back (D, H) reward understanding the game.** Players who aim for a calmer world gain a lot (the expert's Steered rises from 44% to 58%); players who choose without regard to the mood gain little. That is the right shape: the mood becomes something you can steer.
3. **Simply swapping in N2O and N3O (E) backfires.** The tense debates are themselves important routes: the metals deal in N2S lifts calm and resilience. Dropping it lowers the expert's Steered from 44% to 35%.
4. **A tense round 2 about AI (M) keeps AI governance in every game** without losing much. With routes back (N), every game meets an AI-law debate in round 2, and Steered is more reachable for skilled and bold players.
5. **The tense spiral (C) mainly decides how common Compounding Crisis is.** Softening it moves typical games from Crisis (44% to 24%, or 15% with N) to Fortress and Hollow. It does not loosen the lock-in. It changes the game's tone, so it is a separate choice.

Typical players' mood changes little under any lever (21% to 27%), because they do not aim at it. The game could help them see the routes; see "Not tested" below.

## Recommended package (N)

### 1. A route back in each tense debate

Each tense debate's bold option rebuilds calm and trust on success (half on a half win), and its steady option adds a little trust. The amounts tested were +0.5 calm and +0.3 trust. Before adopting, tailor them to what each option plausibly does:

| Debate | Bold option | Suggested route back |
|---|---|---|
| N2S (draft: AI among rivals) | a pact between rival blocs | calm and trust (a deal between rivals) |
| N3S energy access | a development-bank scale-up | mostly trust (shared action), little calm |
| N4S online lies | binding rules for big platforms | trust |
| N5S foreign workers | large-scale work-visa agreements | trust, some calm (cooperation between regions) |

Where an outcome's story does not mention the improvement, one added sentence may be needed (new wording, for your approval).

### 2. AI governance in both moods

Rewrite N2S, the tense round 2 debate, as **"Should rival blocs agree any rules for the most powerful AI?"**, with three options in the same pattern as N2O:

- **Bold:** a narrow safety pact between the rival blocs (shared red lines and an incident hotline);
- **Steady:** each bloc sets its own standards, with a channel for warning each other;
- **Alone:** race to lead, with rules at home only.

Its odds would be those of a tense world, lower than N2O's. The metals story stays in the game through the export-ban surprise. This needs new wording for the question, why it is hard, three options and their outcomes (I would draft them for your approval). R4's second look then always has an earlier AI debate to refer to.

### 3. Optional: a softer tense spiral

Halve the calm and trust lost at the end of each very tense round (0.3 to 0.15). Typical games ending in Compounding Crisis fall from 44% to about 15% with the package. Choose this if Crisis should be a warning rather than the most common ending.

## Not tested (needs players, not simulations)

- **Show which options move the mood.** The HUD shows the mood, but nothing says which answers build calm or trust. A small tag on such options ("builds trust between powers") would let ordinary players use the routes back. New wording and a screen change.
- **Make the mood harder to flip back** (two thresholds, so one roll cannot switch it back and forth). Needs an engine change.

## What adopting it involves

- Effect changes to four tense debates, and new wording for N2S (and any story sentences), for your approval.
- New calibration targets and re-recorded test games, as with the half-win change.
- A check that the tense debates still have fair trade-offs (the balance check and the review page).
