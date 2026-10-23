# Calibration targets (ending mix, % nearest future; 2,000 seeded runs per player)

Session 3: the approved option c design (`docs/option-c-proposal.yaml`) and parameter Set 2 (`docs/balance-proposal.md`). Measured on `src/engine/` with the players in `src/engine/play.ts` (engine seed i + 1, player seed 1,000,000 + i). `tests/unit/calibration.test.ts` checks every number here within 3 percentage points.

| Player | Steered | Fortress | Hollow | Crisis | Clearly Steered | Lost seat |
|---|---|---|---|---|---|---|
| random | 5.5 | 36.6 | 10.5 | 47.4 | 0.3 | 28.1 |
| typical (30% bold, 50% modest, 20% option c) | 9.6 | 37.1 | 8.9 | 44.3 | 0.4 | 29.2 |
| always bold | 23.2 | 25.6 | 2.5 | 48.7 | 4.0 | 61.8 |
| always modest | 4.0 | 93.4 | 0.1 | 2.5 | 0.0 | 5.8 |
| reads the odds (bold when Likely or Very likely) | 36.1 | 60.3 | 1.0 | 2.6 | 0.3 | 7.0 |
| thoughtful 50% | 16.9 | 52.5 | 6.7 | 24.0 | 3.9 | 27.8 |
| thoughtful 70% | 23.6 | 53.0 | 7.3 | 16.1 | 9.9 | 28.3 |
| expert | 41.8 | 45.8 | 6.6 | 5.9 | 24.9 | 27.1 |
| Fortress seeker 70% | 0.8 | 77.6 | 0.6 | 21.0 | 0.1 | 20.8 |
| Hollow seeker 70% | 1.1 | 5.0 | 66.1 | 27.7 | 0.0 | 6.8 |

## Before session 3

The prototype's mix (reference/test_engine.js, current options, old parameters), kept for comparison. `tests/unit/parity.test.ts` still checks that the engine, given the old option c effects and old parameters, plays exactly like `reference/engine.js`.

| Player | Steered | Fortress | Hollow | Crisis | Lost seat |
|---|---|---|---|---|---|
| random | 5 | 20 | 10 | 65 | about 22% |
| typical (30% bold, 50% modest, 20% none) | 12 | 36 | 9 | 42 | about 24% |
| always bold | 47 | 36 | 1 | 16 | about 44% |
| always modest | 9 | 90 | 0 | 1 | about 6% |
