# Calibration targets (ending mix, % nearest future; 2,000 seeded runs per player)

Session 3: the approved option c design (`docs/option-c-proposal.yaml`) and parameter Set 2 (`docs/archive/balance-proposal-session3.md`). Session 5: nine no-brainer fixes to option effects (I1, N2O, C2, N3S, C4, N5S, aiincident, energyspike, rejoin; same file). Session 6, Stage B and C1: every option rolls; the 35 options that were certain have a chance of 0.8, with their result as the success, half the gains and the full cost as half a win, and the cost alone as failure; balance Set 1, chosen by the owner (option b's chance 0.9; a success of option a or c earns 1 capital back; `docs/balance-proposal.md`). Then second looks by outcome (`docs/second-look-proposal.md`). Then bigger option c gains in N2S, C3 and C5 (`docs/no-brainer-fixes.md`). Measured on `src/engine/` with the players in `src/engine/play.ts` (engine seed i + 1, player seed 1,000,000 + i). `tests/unit/calibration.test.ts` checks every number here within 3 percentage points.

December 2026 (owner's decision before release): a half win no longer costs capital (setting D, `partial: 0`). Seat losses roughly halve (always bold 61.9% to 43.4%, typical 21.9% to 11.5%); where games end moves by at most 3.4 points.

| Player | Steered | Fortress | Hollow | Crisis | Clearly Steered | Lost seat |
|---|---|---|---|---|---|---|
| random | 5.5 | 33.1 | 9.5 | 51.9 | 0.4 | 12.3 |
| typical (30% bold, 50% modest, 20% option c) | 10.5 | 39.7 | 6.3 | 43.5 | 0.6 | 11.5 |
| always bold | 24.0 | 28.6 | 1.9 | 45.5 | 5.0 | 43.4 |
| always modest | 7.5 | 90.9 | 0.0 | 1.6 | 0.0 | 0.7 |
| reads the odds (bold when Likely or Very likely) | 41.5 | 56.1 | 0.8 | 1.6 | 0.6 | 0.8 |
| thoughtful 50% | 17.0 | 50.5 | 6.6 | 25.9 | 4.1 | 11.7 |
| thoughtful 70% | 23.9 | 55.0 | 6.2 | 14.9 | 9.3 | 11.9 |
| expert | 43.8 | 46.3 | 6.3 | 3.6 | 26.6 | 12.7 |
| Fortress seeker 70% | 0.7 | 70.6 | 0.1 | 28.6 | 0.1 | 10.9 |
| Hollow seeker 70% | 1.1 | 4.3 | 57.0 | 37.6 | 0.0 | 4.5 |

## Before session 3

The prototype's mix (reference/test_engine.js, current options, old parameters), kept for comparison. `tests/unit/parity.test.ts` still checks that the engine, given the old option c effects and old parameters, plays exactly like `reference/engine.js`.

| Player | Steered | Fortress | Hollow | Crisis | Lost seat |
|---|---|---|---|---|---|
| random | 5 | 20 | 10 | 65 | about 22% |
| typical (30% bold, 50% modest, 20% none) | 12 | 36 | 9 | 42 | about 24% |
| always bold | 47 | 36 | 1 | 16 | about 44% |
| always modest | 9 | 90 | 0 | 1 | about 6% |
