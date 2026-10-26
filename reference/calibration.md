# Calibration targets (ending mix, % nearest future; 2,000 seeded runs per player)

Session 3: the approved option c design (`docs/option-c-proposal.yaml`) and parameter Set 2 (`docs/balance-proposal.md`). Session 5: nine no-brainer fixes to option effects (I1, N2O, C2, N3S, C4, N5S, aiincident, energyspike, rejoin; `docs/balance-proposal.md`). Measured on `src/engine/` with the players in `src/engine/play.ts` (engine seed i + 1, player seed 1,000,000 + i). `tests/unit/calibration.test.ts` checks every number here within 3 percentage points.

| Player | Steered | Fortress | Hollow | Crisis | Clearly Steered | Lost seat |
|---|---|---|---|---|---|---|
| random | 5.8 | 38.0 | 9.5 | 46.7 | 0.5 | 27.1 |
| typical (30% bold, 50% modest, 20% option c) | 10.4 | 38.6 | 7.9 | 43.0 | 0.6 | 28.2 |
| always bold | 24.9 | 26.0 | 1.9 | 47.3 | 5.0 | 59.3 |
| always modest | 4.8 | 92.9 | 0.1 | 2.3 | 0.0 | 5.8 |
| reads the odds (bold when Likely or Very likely) | 36.3 | 60.4 | 1.0 | 2.4 | 0.4 | 7.1 |
| thoughtful 50% | 15.8 | 53.5 | 6.5 | 24.1 | 3.9 | 26.6 |
| thoughtful 70% | 22.8 | 54.2 | 7.5 | 15.5 | 9.8 | 26.4 |
| expert | 38.4 | 50.5 | 6.3 | 4.8 | 22.8 | 25.6 |
| Fortress seeker 70% | 0.9 | 78.3 | 0.3 | 20.4 | 0.1 | 19.5 |
| Hollow seeker 70% | 0.9 | 5.3 | 64.2 | 29.6 | 0.0 | 7.0 |

## Before session 3

The prototype's mix (reference/test_engine.js, current options, old parameters), kept for comparison. `tests/unit/parity.test.ts` still checks that the engine, given the old option c effects and old parameters, plays exactly like `reference/engine.js`.

| Player | Steered | Fortress | Hollow | Crisis | Lost seat |
|---|---|---|---|---|---|
| random | 5 | 20 | 10 | 65 | about 22% |
| typical (30% bold, 50% modest, 20% none) | 12 | 36 | 9 | 42 | about 24% |
| always bold | 47 | 36 | 1 | 16 | about 44% |
| always modest | 9 | 90 | 0 | 1 | about 6% |
