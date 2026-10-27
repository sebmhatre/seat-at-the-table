# Calibration targets (ending mix, % nearest future; 2,000 seeded runs per player)

Session 3: the approved option c design (`docs/option-c-proposal.yaml`) and parameter Set 2 (`docs/archive/balance-proposal-session3.md`). Session 5: nine no-brainer fixes to option effects (I1, N2O, C2, N3S, C4, N5S, aiincident, energyspike, rejoin; same file). Session 6, Stage B (provisional until the owner chooses a balance set): every option rolls; the 35 options that were certain have a chance of 0.8, with their result as the success, half the gains and the full cost as half a win, and the cost alone as failure (`docs/balance-proposal.md`). Measured on `src/engine/` with the players in `src/engine/play.ts` (engine seed i + 1, player seed 1,000,000 + i). `tests/unit/calibration.test.ts` checks every number here within 3 percentage points.

| Player | Steered | Fortress | Hollow | Crisis | Clearly Steered | Lost seat |
|---|---|---|---|---|---|---|
| random | 5.1 | 29.8 | 8.9 | 56.1 | 0.3 | 49.6 |
| typical (30% bold, 50% modest, 20% option c) | 9.3 | 37.2 | 7.0 | 46.5 | 0.5 | 40.3 |
| always bold | 24.9 | 26.0 | 1.9 | 47.3 | 5.0 | 59.3 |
| always modest | 4.8 | 92.9 | 0.1 | 2.3 | 0.0 | 5.8 |
| reads the odds (bold when Likely or Very likely) | 36.3 | 60.4 | 1.0 | 2.4 | 0.4 | 7.1 |
| thoughtful 50% | 15.7 | 45.6 | 6.4 | 32.4 | 4.2 | 39.4 |
| thoughtful 70% | 22.1 | 49.8 | 6.0 | 22.1 | 8.3 | 35.3 |
| expert | 38.8 | 48.9 | 6.3 | 6.0 | 23.1 | 28.1 |
| Fortress seeker 70% | 0.8 | 67.3 | 0.2 | 31.7 | 0.1 | 36.5 |
| Hollow seeker 70% | 0.9 | 5.5 | 55.5 | 38.2 | 0.0 | 34.9 |

## Before session 3

The prototype's mix (reference/test_engine.js, current options, old parameters), kept for comparison. `tests/unit/parity.test.ts` still checks that the engine, given the old option c effects and old parameters, plays exactly like `reference/engine.js`.

| Player | Steered | Fortress | Hollow | Crisis | Lost seat |
|---|---|---|---|---|---|
| random | 5 | 20 | 10 | 65 | about 22% |
| typical (30% bold, 50% modest, 20% none) | 12 | 36 | 9 | 42 | about 24% |
| always bold | 47 | 36 | 1 | 16 | about 44% |
| always modest | 9 | 90 | 0 | 1 | about 6% |
