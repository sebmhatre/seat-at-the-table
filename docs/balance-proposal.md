# Balance proposal (session 3, A3)

Analysis only: nothing in the game was changed. Built on the option c design in `docs/option-c-proposal.yaml` (A2), because making option c a real choice moves the ending mix.

## How this was measured

- 2,000 seeded games per player. Code: `scripts/analysis/` (`sim.ts` players and runner, `engine-variant.ts` a copy of the engine with balance knobs, `a3-balance.ts` the reports, `a3-search.ts` and `a3-climb.ts` the parameter search). The variant is checked against `src/engine/engine.ts` before every run: with no knobs it plays exactly the same games.
- Players: random; typical (30% a, 50% b, 20% c); always bold; always modest; **reads the odds** (bold when its odds word is Likely or Very likely, that is above 60%, otherwise modest); **thoughtful 50% and 70%** (the expert's choice that share of the time, otherwise random); **expert** (always the option with the best expected distance to Steered, as in `reference/sim6.py`); and two goal seekers (thoughtful 70% aiming at Fortress or at Hollow).
- **No-brainer:** a debate or event where one option has the best expected distance to Steered in 80% or more of the world states where it appears (states taken from 2,000 random games).
- **Choice spread:** the share of a, b and c each player picks in each item. Two caveats: the expert is greedy and deterministic, so it always picks one option per state, and the reads-the-odds player can never pick c by definition. The no-brainer count is the better measure of whether a choice is real.

## What is wrong today

| | Today |
|---|---|
| Expert ends nearest Steered | 60% (46% clearly inside it). Target about 45% (25-30% clearly) |
| Thoughtful 70% | 42% (21% clearly). Target about 25% (10%) |
| Always bold | 47%. Target 30% or less |
| No-brainers | **35 of 37**, almost all option a |

Two causes. Bold options mostly have no price and lose little when they fail (some trust), so a 30% chance is still worth taking. And option c is almost always the worst choice, so the real decision is only a against b.

## The knobs

All are in the analysis engine only. Plain meaning, then whether it is a new mechanic.

| Knob | What it does | Today | New mechanic? |
|---|---|---|---|
| `boldWin` | Scales the gains of a bold option that succeeds (or half-succeeds) | 1 | yes (a multiplier) |
| `failTrust` | Trust lost when a bold option fails (`params.fail_trust`) | 0.4 | no |
| `failBack` | When a bold option fails, the dials it aimed to raise fall back by this share ("talks collapse and trust drops") | 0 | **yes** |
| `oddsMood` | How much the world's mood moves a bold option's odds | 0.10 | no (a constant in the engine) |
| `fbUp` / `fbDn` | Era-end feedback in a calm / tense world (`params.fb_up`, `fb_dn`) | 0.4 / 0.2 | no |
| `coopDecay` | Calm and trust lost each era (how long cooperation lasts) | 0 | yes |
| `luckScale` | How much helpful events push | 1 | yes (a multiplier) |
| `eventAScale` | Gains of option a on events | 1 | yes (a multiplier) |
| `cGain` / `cCost` | Scale option c's gains and costs (can be folded into the effects) | 1 / 1 | no |
| `cFlat` | Option c's gains do not depend on the world's mood: a country acting alone does not need partners | off | **yes** |

No odds were lowered across the board. `oddsMood` raises bold odds in a calm world as much as it lowers them in a tense one.

## Three candidate sets

All three use the option c proposal. Tables are nearest future (%), clearly inside Steered (%), and lost seat (%).

### Today (current options and parameters)

| Player | Steered | Fortress | Hollow | Crisis | Clearly Steered | Lost seat |
|---|---|---|---|---|---|---|
| random | 5.4 | 20.5 | 9.8 | 64.4 | 0.4 | 23.6 |
| typical | 11.7 | 36.2 | 9.9 | 42.3 | 0.6 | 23.9 |
| bold | 47.2 | 35.6 | 0.9 | 16.5 | 4.7 | 44.8 |
| modest | 9.2 | 89.9 | 0.1 | 0.9 | 0 | 5.6 |
| readsOdds | 46.8 | 52.3 | 0.1 | 0.9 | 0.4 | 6.5 |
| thoughtful50 | 29.1 | 39.8 | 4.5 | 26.7 | 8.6 | 37.5 |
| thoughtful70 | 42.3 | 37.9 | 2.9 | 17 | 21.4 | 36.8 |
| expert | 59.8 | 32.7 | 0.8 | 6.8 | 46.1 | 33.4 |
| fortressSeeker70 | 0.5 | 64.5 | 0.4 | 34.7 | 0.1 | 38.7 |
| hollowSeeker70 | 0.1 | 1 | 67.1 | 31.9 | 0 | 6.4 |

No-brainers: 35 of 37.

### Option c proposal only, current parameters

| Player | Steered | Fortress | Hollow | Crisis | Clearly Steered | Lost seat |
|---|---|---|---|---|---|---|
| random | 10.2 | 40.2 | 10.3 | 39.4 | 0.7 | 23.4 |
| typical | 17.1 | 49.9 | 8 | 25.2 | 0.6 | 23.2 |
| bold | 47.2 | 35.6 | 0.9 | 16.5 | 4.7 | 44.8 |
| modest | 9.2 | 89.9 | 0.1 | 0.9 | 0 | 5.6 |
| readsOdds | 46.8 | 52.3 | 0.1 | 0.9 | 0.4 | 6.5 |
| thoughtful50 | 36.3 | 44.2 | 3.5 | 16.1 | 12.2 | 35.4 |
| thoughtful70 | 47.3 | 39 | 2.3 | 11.6 | 25.4 | 35.2 |
| expert | 59.9 | 32.6 | 0.8 | 6.8 | 48 | 33.4 |
| fortressSeeker70 | 3.4 | 78 | 0.4 | 18.3 | 0.4 | 32 |
| hollowSeeker70 | 2.1 | 5.6 | 77.2 | 15.2 | 0 | 6.2 |

No-brainers: 34 of 37.

### Set 1, gentle

Smallest change: option c gains independent of mood, a little backfire on failure, softer helpful events, era-end feedback evened out. `cFlat`, `fbUp 0.3`, `fbDn 0.3`, `luckScale 0.6`, `failTrust 0.7`, `failBack 0.15`, `eventAScale 0.85`.

**With the option c proposal:**

| Player | Steered | Fortress | Hollow | Crisis | Clearly Steered | Lost seat |
|---|---|---|---|---|---|---|
| random | 5.2 | 35.1 | 9.5 | 50.3 | 0.4 | 26.8 |
| typical | 9.5 | 38.8 | 8.2 | 43.6 | 0.5 | 27.9 |
| bold | 29 | 28.5 | 2 | 40.6 | 3.9 | 56 |
| modest | 1.6 | 95.8 | 0.1 | 2.6 | 0 | 5.9 |
| readsOdds | 35.7 | 61 | 0.8 | 2.6 | 0.1 | 7.2 |
| thoughtful50 | 19.1 | 45.7 | 5.3 | 30 | 5.5 | 33 |
| thoughtful70 | 25.5 | 47.3 | 4.6 | 22.7 | 11.7 | 35.3 |
| expert | 38.4 | 41.8 | 3.1 | 16.9 | 25.3 | 37.1 |
| fortressSeeker70 | 1 | 72.6 | 0.5 | 26 | 0.1 | 24.6 |
| hollowSeeker70 | 0.8 | 4.2 | 64.8 | 30.3 | 0 | 6.2 |

No-brainers: 17 of 37 (N1, I1, N2O, N2S, C2, N3O, C3, N4O, N4S, C4, R4, N5S, C5, aiincident, leak, rejoin, cleanbreakthrough).

**Same parameters with the current options** (for comparison):

| Player | Steered | Fortress | Hollow | Crisis | Clearly Steered | Lost seat |
|---|---|---|---|---|---|---|
| random | 2.5 | 11.3 | 7.9 | 78.4 | 0.2 | 26 |
| typical | 6.3 | 22.3 | 8.6 | 62.9 | 0.3 | 28.6 |
| bold | 29 | 28.5 | 2 | 40.6 | 3.9 | 56 |
| modest | 1.6 | 95.8 | 0.1 | 2.6 | 0 | 5.9 |
| readsOdds | 35.7 | 61 | 0.8 | 2.6 | 0.1 | 7.2 |
| thoughtful50 | 12 | 31 | 5.9 | 51.1 | 3 | 40.9 |
| thoughtful70 | 20.9 | 37.3 | 5.2 | 36.7 | 8.8 | 40.3 |
| expert | 38.3 | 40.5 | 3.3 | 18 | 23.3 | 38.5 |
| fortressSeeker70 | 0.1 | 36.2 | 0.3 | 63.5 | 0 | 38.7 |
| hollowSeeker70 | 0 | 0.5 | 47.6 | 51.9 | 0 | 7.5 |

### Set 2, read the room (recommended)

Rewards reading the world: bold odds follow the mood a little more, failures backfire, cooperation still pays at era end but less, helpful events push less. `boldWin 0.95`, `failTrust 0.8`, `failBack 0.2`, `oddsMood 0.11`, `fbUp 0.35`, `fbDn 0.3`, `luckScale 0.7`, `eventAScale 0.85`, `cGain 1.1`, `cCost 0.9`, `cFlat`.

**With the option c proposal:**

| Player | Steered | Fortress | Hollow | Crisis | Clearly Steered | Lost seat |
|---|---|---|---|---|---|---|
| random | 5.5 | 36.7 | 10.5 | 47.4 | 0.4 | 28.1 |
| typical | 9.6 | 37.2 | 9 | 44.3 | 0.4 | 29.2 |
| bold | 23.2 | 25.6 | 2.5 | 48.7 | 4 | 61.8 |
| modest | 4.1 | 93.4 | 0.1 | 2.5 | 0 | 5.8 |
| readsOdds | 36.1 | 60.3 | 1 | 2.6 | 0.4 | 7 |
| thoughtful50 | 16.9 | 52.5 | 6.7 | 24 | 3.9 | 27.8 |
| thoughtful70 | 23.6 | 53 | 7.4 | 16.1 | 10 | 28.3 |
| expert | 41.8 | 45.8 | 6.6 | 5.9 | 24.9 | 27.2 |
| fortressSeeker70 | 0.8 | 77.6 | 0.6 | 21 | 0.1 | 20.8 |
| hollowSeeker70 | 1.2 | 5.1 | 66.1 | 27.7 | 0 | 6.8 |

No-brainers: 12 of 37 (N1, I1, N2O, C2, N3O, N3S, N4O, C4, N5S, aiincident, energyspike, rejoin).

**Same parameters with the current options** (for comparison):

| Player | Steered | Fortress | Hollow | Crisis | Clearly Steered | Lost seat |
|---|---|---|---|---|---|---|
| random | 2.6 | 10.5 | 7.8 | 79.3 | 0.2 | 27.1 |
| typical | 6.4 | 20.9 | 8.9 | 63.9 | 0.3 | 29.7 |
| bold | 23.2 | 25.6 | 2.5 | 48.7 | 4 | 61.8 |
| modest | 4.1 | 93.4 | 0.1 | 2.5 | 0 | 5.8 |
| readsOdds | 36.1 | 60.3 | 1 | 2.6 | 0.4 | 7 |
| thoughtful50 | 10.7 | 31.9 | 6.6 | 50.9 | 2.1 | 36.9 |
| thoughtful70 | 19.6 | 40.4 | 7 | 33.1 | 7 | 35.2 |
| expert | 41.4 | 46 | 5.7 | 7 | 21.6 | 29.7 |
| fortressSeeker70 | 0.1 | 33.2 | 0.4 | 66.4 | 0.1 | 33.4 |
| hollowSeeker70 | 0 | 0.8 | 43.9 | 55.4 | 0 | 7.3 |

### Set 3, hard on boldness

Punishes boldness hardest: smaller bold gains, bigger backfire, odds that swing more with mood. `boldWin 0.85`, `failPrice 1.2`, `failTrust 0.8`, `failBack 0.35`, `oddsMood 0.16`, `fbUp 0.4`, `fbDn 0.3`, `luckScale 0.7`, `eventAScale 0.85`, `cGain 1.1`, `cCost 0.9`, `cFlat`.

**With the option c proposal:**

| Player | Steered | Fortress | Hollow | Crisis | Clearly Steered | Lost seat |
|---|---|---|---|---|---|---|
| random | 3.4 | 25 | 9.4 | 62.3 | 0.4 | 37.7 |
| typical | 7.2 | 29.1 | 8.9 | 54.8 | 0.4 | 36.7 |
| bold | 13.3 | 14.6 | 3 | 69.2 | 3.2 | 76.5 |
| modest | 5.9 | 91.6 | 0.1 | 2.5 | 0 | 5.8 |
| readsOdds | 35.4 | 60.1 | 1.9 | 2.7 | 0.3 | 6.8 |
| thoughtful50 | 12.3 | 47.4 | 9.4 | 31 | 2.2 | 19.9 |
| thoughtful70 | 19.9 | 52.4 | 9.4 | 18.4 | 6.4 | 16.7 |
| expert | 36.7 | 49.4 | 10.1 | 3.9 | 19.1 | 16.3 |
| fortressSeeker70 | 0.5 | 74.2 | 0.7 | 24.6 | 0 | 14.3 |
| hollowSeeker70 | 0.8 | 3.3 | 61.5 | 34.5 | 0 | 10.1 |

No-brainers: 22 of 37 (N1, C1, I1, I2, N3O, N3S, N4O, N4S, R4, I3, N5S, R5, I4, aiincident, energyspike, leak, exportban, ailawdelay, mediapurchase, audittools, reformwave, thaw).

**Same parameters with the current options** (for comparison):

| Player | Steered | Fortress | Hollow | Crisis | Clearly Steered | Lost seat |
|---|---|---|---|---|---|---|
| random | 1.4 | 7.7 | 6.6 | 84.3 | 0.1 | 36 |
| typical | 4.5 | 16.3 | 8.4 | 70.9 | 0.3 | 38.1 |
| bold | 13.3 | 14.6 | 3 | 69.2 | 3.2 | 76.5 |
| modest | 5.9 | 91.6 | 0.1 | 2.5 | 0 | 5.8 |
| readsOdds | 35.4 | 60.1 | 1.9 | 2.7 | 0.3 | 6.8 |
| thoughtful50 | 8.4 | 24.7 | 8.5 | 58.5 | 1.4 | 28.8 |
| thoughtful70 | 16.9 | 34.1 | 9.6 | 39.5 | 4.3 | 25.2 |
| expert | 37.4 | 48.6 | 8.8 | 5.3 | 16.2 | 19.8 |
| fortressSeeker70 | 0 | 23.4 | 0.6 | 76 | 0 | 22.9 |
| hollowSeeker70 | 0 | 0.3 | 37 | 62.8 | 0 | 8.9 |

## Choice spread and no-brainers for Set 2 (with the option c proposal)

| Item | best a / b / c (share of states) | expert a / b / c | reads-the-odds a / b / c |
|---|---|---|---|
| N1 (no-brainer) | 0 / 100 / 0 | **0** / 100 / **0** | **0** / 100 / **0** |
| C1 | 35 / 65 / 0 | **9** / 91 / **0** | **0** / 100 / **0** |
| I1 (no-brainer) | 1 / 99 / 0 | **1** / 99 / **0** | **0** / 100 / **0** |
| N2O (no-brainer) | 100 / 0 / 0 | 100 / **0** / **0** | **0** / 100 / **0** |
| N2S | 0 / 40 / 60 | **0** / 97 / **3** | **0** / 100 / **0** |
| C2 (no-brainer) | 81 / 18 / 0 | 96 / **4** / **0** | **1** / 99 / **0** |
| I2 | 35 / 65 / 0 | 74 / 26 / **0** | **0** / 100 / **0** |
| N3O (no-brainer) | 100 / 0 / 0 | 100 / **0** / **0** | **1** / 99 / **0** |
| N3S (no-brainer) | 9 / 86 / 4 | 26 / 74 / **0** | **0** / 100 / **0** |
| C3 | 1 / 71 / 27 | **7** / 92 / **1** | **1** / 99 / **0** |
| R3 | 64 / 4 / 31 | 93 / **2** / **5** | 70 / 30 / **0** |
| N4O (no-brainer) | 99 / 1 / 0 | 88 / **12** / **1** | 33 / 67 / **0** |
| N4S | 78 / 22 / 0 | 83 / 17 / **0** | **0** / 100 / **0** |
| C4 (no-brainer) | 95 / 4 / 1 | 71 / **13** / 15 | 39 / 61 / **0** |
| R4 | 79 / 21 / 0 | 87 / **13** / **0** | 29 / 71 / **0** |
| I3 | 41 / 59 / 0 | 49 / 50 / **1** | 24 / 76 / **0** |
| N5O | 62 / 14 / 24 | 42 / **5** / 53 | 54 / 46 / **0** |
| N5S (no-brainer) | 94 / 6 / 0 | 79 / 21 / **0** | **0** / 100 / **0** |
| C5 | 78 / 3 / 19 | 27 / **7** / 66 | 45 / 55 / **0** |
| R5 | 26 / 2 / 72 | 41 / **14** / 45 | 82 / 18 / **0** |
| I4 | 56 / 42 / 2 | 33 / 35 / 32 | 39 / 61 / **0** |
| pandemic | 9 / 35 / 56 | 25 / 63 / **11** | **13** / 87 / **0** |
| crash | 8 / 44 / 47 | 22 / 66 / **13** | **14** / 86 / **0** |
| aiincident (no-brainer) | 85 / 15 / 0 | 91 / **9** / **0** | 16 / 84 / **0** |
| climatedisaster | 65 / 28 / 7 | 52 / 39 / **9** | 22 / 78 / **0** |
| energyspike (no-brainer) | 10 / 0 / 90 | 25 / **2** / 73 | 16 / 84 / **0** |
| flareup | 18 / 37 / 46 | 19 / 76 / **5** | **4** / 96 / **0** |
| leak | 69 / 31 / 1 | 52 / 44 / **3** | 21 / 79 / **0** |
| tariffs | 23 / 34 / 43 | 27 / 67 / **6** | **14** / 86 / **0** |
| exportban | 25 / 61 / 14 | **12** / 65 / 23 | **10** / 90 / **0** |
| ailawdelay | 46 / 54 / 0 | 37 / 63 / **0** | 20 / 80 / **0** |
| mediapurchase | 34 / 66 / 0 | 32 / 68 / **1** | 15 / 85 / **0** |
| rejoin (no-brainer) | 81 / 16 / 3 | 74 / **9** / 18 | 24 / 76 / **0** |
| cleanbreakthrough | 64 / 27 / 8 | 49 / 43 / **8** | 20 / 80 / **0** |
| audittools | 30 / 1 / 69 | 65 / **2** / 33 | 20 / 80 / **0** |
| reformwave | 27 / 72 / 1 | 49 / 46 / **5** | 21 / 79 / **0** |
| thaw | 53 / 42 / 5 | 42 / 34 / 24 | 23 / 77 / **0** |

Bold numbers are options chosen less than 15% of the time. The reads-the-odds player never picks c by design. The "best" column is the fairer test of whether a choice is real: in 25 of 37 items, which option is best depends on the state of the world.

## Set 2 against the targets

| Target | Set 2 | Met? |
|---|---|---|
| Random: about 5% nearest Steered, about 0% clearly | 5.5%, 0.4% | yes |
| Typical: about 8% nearest, about 0% clearly | 9.6%, 0.4% | close (1.6 points high) |
| Always bold: 30% or less nearest | 23.2% | yes |
| Thoughtful 70%: about 25% nearest, about 10% clearly | 23.6%, 10.0% | yes |
| Expert: about 45% nearest, 25-30% clearly | 41.8%, 24.9% | close (3 points low, at the bottom of the band) |
| Crisis the most likely ending for random and typical | random 47% Crisis vs 37% Fortress; typical 44% vs 37% | yes |
| Fortress seeker reaches Fortress most of the time | 77.6% | yes |
| Hollow seeker reaches Hollow most of the time | 66.1% | yes |
| Typical lost seat between 15% and 30% | 29.2% | yes, near the top |
| No-brainers | 12 of 37 (from 35) | much better, not solved |

## Recommendation: Set 2

It meets or nearly meets every target, and cuts the no-brainers the most: from 35 today to 12 (Set 1 leaves 17, Set 3 leaves 22). It works by making boldness depend on the world (odds follow the mood, failures backfire) rather than by making everything harder. Set 3 overshoots: bold play collapses (13% Steered, 77% seats lost) and typical players lose their seat 37% of the time, outside the 15-30% band. Set 1 is the safe fallback if you want fewer new mechanics: thoughtful and expert players land on target, but 17 no-brainers remain and Crisis leads Fortress by only 5 points for typical players.

Set 2 changes `params.fail_trust` (0.4 to 0.8), `fb_up` (0.4 to 0.35) and `fb_dn` (0.2 to 0.3), turns two engine constants into parameters (the mood weight on bold odds, 0.10 to 0.11; and a new bold-gain scale, 0.95), and adds three small mechanics: option c's gains ignore mood, failed bold options backfire (20% of their gains), and helpful events and event option a push 70% and 85% as hard. The calibration test and the parity test against `reference/engine.js` would both need new targets, since the engine would no longer match the prototype.

## Costs to know about

- **Always-bold players lose their seat 62% of the time** under Set 2 (45% today). There is no target for this, but it is the price of making boldness risky. A player who goes bold every time is punished hard.
- **The expert lands slightly low** (42% nearest Steered, 25% clearly). If you want it nearer 45%, the next lever is `boldWin` 1.0 (I tested nearby values; it costs a few points on thoughtful 70%).
- **Modest play still lands in Fortress Blocs 93% of the time.** That is the design (steady small steps in a rivalrous world), but it means modest-only players see one ending.

## The 12 remaining no-brainers, and a content fix for each

These need per-debate changes to options a or b (prices or effects), which I have not proposed in A2. They are suggestions for Part B, if you want them:

| Item | Best option, share of states | Why | Suggested fix |
|---|---|---|---|
| N1 | b, 100% | With backfire, the treaty is too risky at its 40% base odds, and hotlines have no price | Give b a small price (arsenals keep growing: calm -0.2 later), or raise a's base to 0.45 |
| I1 | b, 99% | The wealth tax rarely passes (30% base) and backfires | Give b a price (rich move money: trade -0.1) |
| N2O | a, 100% | The AI treaty's gains (rules +2.5) dwarf everything | Cut a's rules gain to +2.0, or add a price to a (AI spreads slower already; add trade -0.3) |
| C2 | a, 81% | Debt relief helps many dials at 50% odds | Add a price to a (lenders' costs: trade -0.3) |
| N3O | a, 100% | Phase-out plus tripled aid lifts six dials | Add a real price to a (oil states' income: calm -0.3) |
| N3S | b, 86% | The donor club is cheap and safe | Give b a price (patchy: emissions +0 rather than +0.3) |
| N4O | a, 99% | Deep reform lifts institutions, trust and shock resistance | Add a price to a (funders pay: trade -0.2) |
| C4 | a, 95% | Sharing samples and profits lifts four dials | Add a price to a (research slows: speed AI -0.2) |
| N5S | a, 94% | Work visas lift ageing balance and fairness, no price | Add a price to a (backlash: trust -0.3), as its own price text already says |
| aiincident | a, 85% | Emergency audits have no price | Add a price (AI spreads slower: speed AI -0.2) |
| energyspike | c, 90% | Drilling at home lifts energy access, a double-weighted dial | Lower c's energy gain to +0.2 |
| rejoin | a, 81% | Reform with the returning power has no price | Add a price (slow talks: institutions gain smaller) |

### Session 5: what was applied

Tested on the live engine, most of the fixes above no longer worked: with all of them, 7 no-brainers remained and the expert's Steered rate fell from 42% to 30%. A search for the smallest change that works (`scripts/analysis/nb-fixes.ts`) gave the set below, approved and applied in session 5. None of it changes any wording; prices and outcome text still read true.

| Item | Change | Best a / b / c, before -> after |
|---|---|---|
| I1 | a's odds 0.30 -> 0.45 (still "Unlikely") | 1/99/0 -> 26/74/0 |
| N2O | a's gains x0.9, b's gains x1.2 | 100/0/0 -> 72/28/0 |
| C2 | b's gains x1.2 | 81/18/0 -> 72/28/0 |
| N3S | b's emissions gain +0.3 -> 0 | 9/86/4 -> 26/40/34 |
| C4 | a's gains x0.8, b's gains x1.3 | 95/4/1 -> 47/44/8 |
| N5S | a's gains x0.8, b's gains x1.2 | 94/6/0 -> 59/41/0 |
| aiincident | b's gains x1.2 | 85/15/0 -> 74/26/0 |
| energyspike | c's energy gain +0.3 -> +0.2 | 10/0/90 -> 18/26/56 |
| rejoin | a's gains x0.8 | 81/16/3 -> 62/35/3 |

No-brainers: 3 of 37 (from 12). Calibration moved little (expert 41.8 -> 38.4% nearest Steered, thoughtful 70% 23.6 -> 22.8%, always bold lost seats 61.8 -> 59.3%); `reference/calibration.md` has the new targets.

Still open, left for later by the owner:
- **N1** is always the first decision, so every game meets it in the same world and one option is always best. A change only flips which one (a's odds 0.50 makes a best every time). The fix is to make a and b close, or accept it as a fixed opening.
- **N3O and N4O:** option a lifts so many dials that even tripling b's gains does not help. Both need option a redesigned (split its effects or give it a real cost), which probably means new price wording.

## What changes in the game if this is approved (Part B)

- `model/cards.json` and `model/events.json`: new option c effects; `rolls` for C1 and `flareup`.
- `model/params.json`: Set 2 values, plus the new parameters.
- `src/engine/engine.ts`: the three new mechanics, and option c rolling where a model says so.
- `reference/calibration.md` and the calibration test: the Set 2 table, and the new players.
- The parity test against `reference/engine.js` would be retired or kept for the old model only.
