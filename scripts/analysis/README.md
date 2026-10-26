# Session 3, Part A analysis (archive)

These scripts produced `docs/trend-necessity.md`, `docs/option-c-proposal.yaml` and `docs/balance-proposal.md`.
They were written against the engine and model as they stood at commit `4cc773c`, before Part B applied the
approved option c design and parameter Set 2. `engine-variant.ts` is a copy of that engine with balance knobs.

To rerun them as they were: `git worktree add ../seat-analysis 4cc773c`, then `node scripts/analysis/a3-balance.ts`
in that folder. They are excluded from type-checking here. The live engine now has Set 2 built in
(`model/params.json`), and the players they used live on in `src/engine/play.ts`.

`nb-fixes.ts` (session 5) is different: it runs on the live engine and model, and tested the no-brainer fixes applied in session 5.
