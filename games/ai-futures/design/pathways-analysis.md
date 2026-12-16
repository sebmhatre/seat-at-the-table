# AI Futures: narrative pathways

**16 December 2026.** The owner asked for a large set of narrative pathways from the common start to the endings, using the fewest starting points that reach every ending between them, analysed for patterns. The full report is the page **AI Futures Pathways** (https://claude.ai/artifact/KgcKST2dSdsmq8mj6fhuZu). This is its summary.

## How it was made

- **Two starting points** reach all six endings between them:
  - Start A: scientific barriers low (the sprint);
  - Start B: cooperation stronger and AI a little more capable (deeper trust, worried).
- **12,000 pathways**: 2 starts × 3 scientific environments × 8 players × 250 games. The players are a seeker for each ending, a random player and one who takes the likeliest option.
- **Model:** uncalibrated, with the trial tuning (`levers/wall-strategic-strong.json`), every candidate surprise and the five tipping points.
- **Each pathway records**, stage by stage:
  - each decision and its result;
  - the surprise or tipping point, and whether the world was ready;
  - where the world stood and the warning level;
  - trouble from groups, and removal.
- **Tools:**
  - `scripts/futures-pathways.ts` makes the pathways;
  - `scripts/futures-pathways-analyse.ts` finds the patterns;
  - `scripts/futures-pathways-export.ts` writes the report's data.

## Patterns

1. **Each start opens a different half of the map.**
   - A player aiming at an ending reaches it from Start A: unrestrained acceleration 64%, acceleration under governance pressure 33%, the expensive race 31%.
   - From Start B: the expensive race 52%, governed expansion 39%, ungoverned expansion 34%, directed competition 30%.
2. **Most journeys turn once.**
   - Unrestrained acceleration, directed competition and ungoverned expansion are reached in a single move out of the expensive race in 97–100% of their pathways.
   - Only two endings have journeys in two acts:
     - acceleration under governance pressure: S5 → S1 → S2 in 60%;
     - governed expansion: S5 → S6 → S8 in 48%, S5 → S7 → S8 in 24%, directly in 28%.
   - There are only 38 distinct routes in 12,000 pathways.
3. **The return routes never happen.** The framework's routes where governance is undermined (S6 → S5, S8 → S7, S2 → S1) and where breakthroughs revive competition (S7 → S1, S8 → S2) occur in almost no pathway. Once the world reaches a governed future, it stays.
4. **The turn comes late.** Pathways reach their ending only in stage 5 or 6 in:
   - 70% of directed competition;
   - 84% of ungoverned expansion;
   - 87% of acceleration under governance pressure;
   - 91% of governed expansion.

   The world rarely moves before stage 4. Of all pathways, 27% never leave the expensive race.
5. **Each ending has a signature event, and readiness decides.**
   - **Directed competition:** a global incident with the world ready is the commonest event in the stage of arrival (30%).
   - **Ungoverned expansion:** the bubble bursting opens in 91% of these pathways, with the world almost never ready (3%).
   - **Governed expansion:** the same bubble opens in 75%, with the world ready in nearly half; an evaluation breakthrough with the world ready also leads there.
   - **Readiness overall:** the world is ready at 52–64% of the tipping points on the way to governed endings, against 3–7% on the way to the others.
6. **The table decides; home barely moves the world.** With random choices, the international decisions on standards (D04), alliances (D06) and provider accountability (D10) shift the ending most, in both starts. Most home decisions shift it by fewer than 10–15 points.
7. **Governance must be earned; drift rewards failure.** Players aiming at governed expansion reach it in 39% of games when many of their decisions work, against 12% when few do. For the expensive race and unrestrained acceleration it is the reverse: failure helps.
8. **Pressures are flat.**
   - The leading firms make trouble in nearly every game, about two times a game on the governed paths.
   - Other groups rarely matter.
   - Almost no one loses the post (0–0.4%).
9. **Calibration problems show in the stories.**
   - The placeholder emergency appears in 90% of pathways to unrestrained acceleration and 76% of those to acceleration under governance pressure.
   - Welfare reads as poor in almost every ending.
   - The named ending "inherited empire" fires for most ungoverned expansion, because every route passes through the expensive race at the start.

## What it suggests for the narrative

- The tipping points give every game a climax the player can prepare for: keep them central.
- The opening stages need visible movement or strain, so the first half is not static.
- Allow earlier arrivals and let erosion act after arrival, so that rise-and-fall stories (the framework's return routes) can happen.
- Show how home decisions build standing and readiness, or they will feel weightless.
- Give the groups more varied pressure, and make losing the post a real risk.
- Calibrate the emergency, welfare, and the "inherited empire" rule, which every route currently satisfies.
