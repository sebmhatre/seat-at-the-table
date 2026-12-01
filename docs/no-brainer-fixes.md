# Fixes for N2S, C3 and C5 (approved by the owner and applied)

Since option c started to roll (Stage B), one option has been the best choice for a steered world in nearly every world state in N2S, C3 and C5 (`scripts/analysis/c-fixes.ts`, random games; the share of world states where each option is best, a/b/c).

| Debate | Now | Proposed change | After |
|---|---|---|---|
| N2S (metals) | 0/94/6 | Option c's gains on success and half a win ×1.2 | 0/52/48 |
| C3 (carbon border tax) | 1/99/0 | Option c's gains on success and half a win ×1.6 | 1/64/34 |
| C5 (sharing AI) | 83/4/13 | Option c's gains on success and half a win ×1.4 | 72/3/25 |

Only gains grow. Costs and failures stay as they are, so the approved stories still match. No wording changes.

What the numbers become:

- **N2S c, build our own mines:** success: who shares the gains +0.22 to +0.26, shock resistance +0.66 to +0.79. Half a win: each half of that.
- **C3 c, pay for clean industry:** success: cutting emissions +0.55 to +0.88, who shares the gains +0.22 to +0.35. Half a win: each half of that.
- **C5 c, trusted partners:** success: rules for AI +0.22 to +0.31. Half a win: half of that.

N2S has a sharp edge: at ×1.15 option b is still best in 89% of world states, and at ×1.2 the two options are level.

## Effect on balance (2,000 games per player)

Steered / Fortress / Hollow / Crisis, then clearly Steered and lost seat, in percent.

| Player | Now | With the fixes |
|---|---|---|
| random | 5.1/31.3/9.4/54.3, 0.4, 24.9 | 5.5/33.4/9.2/52.0, 0.4, 24.9 |
| typical | 10.4/38.7/6.4/44.6, 0.6, 21.9 | 10.5/39.6/6.3/43.6, 0.6, 21.9 |
| always bold | 23.7/25.7/1.8/48.9, 5.1, 61.9 | unchanged |
| thoughtful 70% | 23.7/52.7/5.9/17.9, 9.2, 22.7 | 23.8/54.7/5.9/15.7, 9.3, 22.5 |
| expert | 43.4/46.8/6.5/3.4, 25.7, 21.2 | 43.7/46.5/6.5/3.4, 26.7, 21.1 |
| Fortress seeker 70% | 0.6/63.2/0.2/36.2, 0.1, 21.8 | 0.7/69.0/0.1/30.3, 0.1, 21.6 |
| Hollow seeker 70% | 1.0/4.2/56.4/38.5, 0, 9.6 | 1.1/4.5/56.6/37.9, 0, 9.7 |

Every target still holds: Crisis is still the most likely ending for random and typical players. The Fortress seeker moves most (63% to 69% reaching Fortress), more than the 3-point tolerance of the calibration test, so applying the fixes means re-measuring `reference/calibration.md`.

With the fixes, the options that are always best are back to three: N1, N3O and N4O. R4 sits on the line (79 to 80%) in some samples.
