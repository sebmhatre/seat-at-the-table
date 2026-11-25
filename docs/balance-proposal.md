# Balance proposal: nothing is certain (session 6, Stage B)

**Status: the owner chose Set 1. It was applied in Stage C1, and the wording below was approved. "Now" in the tables means before a set was applied.**

The session 3 proposal (parameter Set 2, and the session 5 no-brainer fixes) is in `docs/archive/balance-proposal-session3.md`.

## What changed in the data (B1 and B3)

Every option now rolls for success, half a win or failure. The 35 options that were certain (every option c except C1 and flareup) have a chance and three outcomes:

- **Success** is the old result: the gain and the cost, exactly as before.
- **Half a win** keeps half the gain and the full cost.
- **Failure** keeps only the cost.

This is the rule options a and b already follow, so option c stays a real alternative with a real gain and a real cost. I also tested a literal reading of "the gain becomes the success case, the cost the failure case": success with no cost, half a win at half of each. It makes option c too strong. Option c became the best choice in up to ten debates and events (pandemic, crash, tariffs, energyspike, C5, R5), and Hollow seekers reached Hollow only about half the time. So I recommend the rule above.

The data now in the files uses a chance of 0.8 for these options. Like every option c, the game moves it a little with the mood (±0.05 per point of the mood gauge, between 30% and 95%). The stories for their new "half a win" and "failure" outcomes are empty until Stage C; the content check lists them as warnings.

The content check now fails for any written chance at or above 0.95 or at or below 0.05. Option b's fixed formula is now its editable `chance` in each file (0.85 everywhere). The global modifiers stay named in `model/params.json` under `odds`: the mood and institutions for each option.

The options proposed for B3, with what they gain and cost:

| Decision | Option c | Gain (on success; half on half a win) | Cost (on every outcome) |
|---|---|---|---|
| I1 | Cut taxes to bring in investment | Open trade and travel +0.44, Speed AI spreads +0.22 | Who shares the gains -0.22, Trust -0.12, Power not concentrated -0.27 |
| N1 | Build up deterrence | Wars contained +0.44, Shock resistance +0.33 | Calm between big powers -0.43, Trust -0.16 |
| C2 | Lend only with strict reform conditions | Open trade and travel +0.33, Institutions able to act +0.22 | Who shares the gains -0.32, Ageing and migration -0.05, Trust -0.34 |
| I2 | Keep owners' names private | Open trade and travel +0.44 | Trust -0.11, Power not concentrated -0.22 |
| N2O | Let firms move fast under national rules | Open trade and travel +0.44, Speed AI spreads +0.33, Access to energy +0.55 | Rules for AI -0.54, Who shares the gains -0.27, Trust -0.26, Power not concentrated -0.27 |
| N2S | Build our own mines and refineries | Who shares the gains +0.22, Shock resistance +0.66 | Calm between big powers -0.16, Open trade and travel -0.43 |
| C3 | Pay for clean industry at home instead of taxing imports | Cutting emissions +0.55, Who shares the gains +0.22 | Calm between big powers -0.16, Open trade and travel -0.27 |
| N3O | Keep fuel cheap and save energy jobs | Access to energy +0.55, Who shares the gains +0.22 | Cutting emissions -0.32, Coping with climate harm -0.11 |
| N3S | Let private investors build what pays, gas included | Access to energy +0.66 | Cutting emissions -0.32, Who shares the gains -0.11, Trust -0.06, Power not concentrated -0.11 |
| R3 | Rely on strong forces and new defences | Wars contained +0.22, Shock resistance +0.33 | Calm between big powers -0.38, Trust -0.16 |
| C4 | Protect patents to pay for research | Open trade and travel +0.22, Shock resistance +0.22 | Who shares the gains -0.16, Trust -0.25 |
| I3 | Back our own giant firms | Speed AI spreads +0.44, Shock resistance +0.22 | Who shares the gains -0.16, Trust -0.15, Reliable information -0.11, Power not concentrated -0.43 |
| N4O | Move money to bodies closer to home | Trust +0.33, Shock resistance +0.22 | Calm between big powers -0.16, Institutions able to act -0.43 |
| N4S | Let each country set its own media rules | Trust +0.22 | Open trade and travel -0.11, Trust -0.12, Reliable information -0.22 |
| R4 | Ease the rules to keep the lead in AI | Open trade and travel +0.22, Speed AI spreads +0.44 | Rules for AI -0.43, Who shares the gains -0.16, Trust -0.09 |
| C5 | Share AI only with trusted partners | Rules for AI +0.22 | Open trade and travel -0.16, Who shares the gains -0.27, Trust -0.26, Power not concentrated -0.11 |
| I4 | Protect giving to politics as free speech | Power not concentrated +0.22 | Trust -0.22, Institutions able to act -0.11 |
| N5O | Tax AI at home and spend it at home | Who shares the gains +0.33, Trust +0.22 | Open trade and travel -0.16, Power not concentrated -0.11 |
| N5S | Train our own workers and use machines in care | Speed AI spreads +0.33, Who shares the gains +0.22 | Open trade and travel -0.11, Ageing and migration -0.27 |
| R5 | Keep bills low and slow the timetable | Access to energy +0.33, Trust +0.22 | Cutting emissions -0.32, Coping with climate harm -0.11 |
| aiincident | Treat it as a crime, not an AI problem | Speed AI spreads +0.33, Institutions able to act +0.11 | Rules for AI -0.11, Trust -0.05 |
| ailawdelay | Match the delay to stay competitive | Open trade and travel +0.11, Speed AI spreads +0.33 | Rules for AI -0.16, Power not concentrated -0.11 |
| audittools | Keep audits in government hands | Rules for AI +0.33, Institutions able to act +0.11 | Trust -0.05, Power not concentrated -0.11 |
| cleanbreakthrough | Keep the patents to reward the inventors | Access to energy +0.22, Cutting emissions +0.22 | Who shares the gains -0.16, Trust -0.09, Power not concentrated -0.16 |
| climatedisaster | Let insurance pay to rebuild | Open trade and travel +0.11, Coping with climate harm +0.33 | Who shares the gains -0.22, Trust -0.17 |
| crash | Austerity: cut spending to restore confidence | Shock resistance +0.33 | Who shares the gains -0.22, Trust -0.23 |
| energyspike | Drill more at home | Access to energy +0.22, Shock resistance +0.11 | Cutting emissions -0.27, Trust -0.05 |
| exportban | Strike a deal with the producer to keep supplies flowing | Calm between big powers +0.11, Open trade and travel +0.33 | Shock resistance -0.22 |
| leak | Protect privacy and leave it to the courts | Institutions able to act +0.22 | Trust -0.16, Power not concentrated -0.11 |
| mediapurchase | Leave ownership to the market and the courts | Open trade and travel +0.22 | Trust -0.06, Reliable information -0.11, Power not concentrated -0.16 |
| pandemic | Secure supplies for our own people first | Shock resistance +0.33 | Open trade and travel -0.16, Trust -0.11 |
| reformwave | Keep things steady and avoid rushed laws | Institutions able to act +0.22 | Trust -0.11, Power not concentrated -0.05 |
| rejoin | Set terms before it comes back | Institutions able to act +0.33 | Calm between big powers -0.11, Trust -0.05 |
| tariffs | Retaliate with tariffs of your own | Who shares the gains +0.11, Shock resistance +0.22 | Calm between big powers -0.16, Open trade and travel -0.22 |
| thaw | Stay on guard | Shock resistance +0.22 | Calm between big powers -0.11 |

## What it does to seat losses (B2)

A failed option c now costs 2 political capital and half a win costs 1, like any other option. With the chance at 0.8 and nothing else changed, seat losses rise sharply:

| Player | Lost seat before | Lost seat now | Lost on an option c roll | Lost before era 3, before | Lost before era 3, now |
|---|---|---|---|---|---|
| random | 27.1 | 49.6 | 11.2 | 2.6 | 6.0 |
| typical | 28.2 | 40.3 | 5.6 | 2.5 | 4.3 |
| always bold | 59.3 | 59.3 | 0 | 23.5 | 23.5 |
| always modest | 5.8 | 5.8 | 0 | 0.4 | 0.4 |
| thoughtful 70% | 26.5 | 35.3 | 3.6 | 1.7 | 3.0 |
| expert | 25.6 | 28.1 | 0.8 | 0.9 | 1.3 |

Most of the rise comes from option c failures that drain capital earlier, rather than from the last roll itself. Typical players now lose their seat 40% of the time, above the 15% to 30% target. That is what the balance sets below fix.

## The balance sets (B4)

2,000 seeded games for each of the ten player types (the reads-the-odds player is one of them). All sets keep the rule above. They change two or three numbers, none of which needs new wording:

- **Option b's chance** (in every decision file). Raising it from 0.85 to 0.9 lifts the expert and thoughtful players to their targets.
- **Option c's chance** (the 35 options above).
- **Which successes earn capital back** (`winFor` in `model/params.json`, a new setting). Today only option a does. "You earned 1 political capital back" names no option, so letting option c earn it too needs no new wording.

I could not use the capital amounts themselves (lose 2, lose 1, earn 1, one per era, eight in all): they are written in the wording.

### Now (Stage B data, no set): option b 0.85, former certain options c 0.8, only option a earns capital back

| Player | Steered | Fortress | Hollow | Crisis | Clearly Steered | Lost seat | Lost before era 3 |
|---|---|---|---|---|---|---|---|
| random | 5.1 | 29.8 | 9 | 56.2 | 0.3 | 49.6 | 6 |
| typical | 9.4 | 37.2 | 7 | 46.5 | 0.5 | 40.3 | 4.3 |
| bold | 24.9 | 26 | 1.9 | 47.3 | 5 | 59.3 | 23.5 |
| modest | 4.8 | 92.9 | 0.1 | 2.3 | 0 | 5.8 | 0.4 |
| readsOdds | 36.3 | 60.4 | 1 | 2.4 | 0.4 | 7.1 | 0.4 |
| thoughtful50 | 15.7 | 45.6 | 6.4 | 32.4 | 4.2 | 39.4 | 4.4 |
| thoughtful70 | 22.1 | 49.8 | 6.1 | 22.1 | 8.3 | 35.3 | 3 |
| expert | 38.8 | 48.9 | 6.3 | 6.1 | 23.2 | 28.1 | 1.3 |
| fortressSeeker70 | 0.8 | 67.3 | 0.2 | 31.7 | 0.2 | 36.5 | 3.4 |
| hollowSeeker70 | 0.9 | 5.5 | 55.5 | 38.2 | 0 | 34.9 | 3.6 |

Seat lost, by era, typical player: 0.1 / 4.3 / 7.5 / 14.3 / 14.2 (%). Seat lost on an option c roll: typical 5.6%, random 11.2%.

No-brainers (one option best for a steered world in 80% or more of the world states met): 7 of 37: N1 (0/100/0), N2S (0/93/7), N3O (100/0/0), C3 (2/97/1), N4O (98/2/0), R4 (80/20/0), C5 (80/4/16).

Options chosen less than 15% of the time: expert 41 of 111, thoughtful 70% 26 of 111.

### Set 1: option b 0.9, option c 0.8, a success of option a or c earns 1 capital back

| Player | Steered | Fortress | Hollow | Crisis | Clearly Steered | Lost seat | Lost before era 3 |
|---|---|---|---|---|---|---|---|
| random | 5.4 | 31.3 | 9.2 | 54.2 | 0.4 | 24.3 | 3.2 |
| typical | 10.6 | 38.8 | 6.3 | 44.4 | 0.6 | 21.2 | 2.7 |
| bold | 24.9 | 26.5 | 1.8 | 46.9 | 5 | 59.3 | 23.5 |
| modest | 7.6 | 90.9 | 0 | 1.6 | 0 | 1.4 | 0.1 |
| readsOdds | 42.2 | 55.5 | 0.9 | 1.6 | 0.6 | 2.3 | 0.1 |
| thoughtful50 | 17.3 | 46.3 | 7.1 | 29.4 | 3.9 | 23.1 | 2.7 |
| thoughtful70 | 24.3 | 52.3 | 5.8 | 17.7 | 9.5 | 22.7 | 1.8 |
| expert | 44 | 46 | 6.5 | 3.6 | 26.1 | 21.9 | 0.8 |
| fortressSeeker70 | 0.6 | 63.3 | 0.1 | 36.1 | 0.1 | 21.7 | 1.5 |
| hollowSeeker70 | 1.1 | 4.7 | 58 | 36.4 | 0 | 9.4 | 1.7 |

Seat lost, by era, typical player: 0.1 / 2.7 / 3.6 / 7.4 / 7.5 (%). Seat lost on an option c roll: typical 3.1%, random 5.7%.

No-brainers (one option best for a steered world in 80% or more of the world states met): 6 of 37: N1 (0/100/0), N2S (0/94/6), N3O (100/0/0), C3 (1/98/0), N4O (99/1/0), C5 (82/4/15).

Options chosen less than 15% of the time: expert 42 of 111, thoughtful 70% 26 of 111.

| Item | best a / b / c (share of world states) | expert a / b / c | thoughtful 70% a / b / c |
|---|---|---|---|
| N1 (no-brainer) | 0 / 100 / 0 | 0 / 100 / 0 | 9 / 81 / 10 |
| C1 | 30 / 70 / 0 | 6 / 94 / 0 | 19 / 71 / 11 |
| I1 | 23 / 77 / 0 | 10 / 90 / 0 | 19 / 71 / 9 |
| N2O | 45 / 55 / 0 | 31 / 69 / 0 | 42 / 51 / 7 |
| N2S (no-brainer) | 0 / 94 / 6 | 0 / 100 / 0 | 10 / 78 / 12 |
| C2 | 70 / 30 / 0 | 85 / 15 / 0 | 62 / 28 / 10 |
| I2 | 29 / 71 / 0 | 68 / 32 / 0 | 44 / 46 / 9 |
| N3O (no-brainer) | 100 / 0 / 0 | 100 / 0 / 0 | 80 / 11 / 9 |
| N3S | 22 / 78 / 0 | 71 / 29 / 0 | 42 / 48 / 10 |
| C3 (no-brainer) | 1 / 98 / 0 | 6 / 93 / 1 | 14 / 75 / 11 |
| R3 | 65 / 10 / 25 | 94 / 2 / 4 | 70 / 13 / 17 |
| N4O (no-brainer) | 99 / 1 / 0 | 88 / 11 / 0 | 77 / 16 / 8 |
| N4S | 74 / 26 / 0 | 80 / 20 / 0 | 59 / 32 / 8 |
| C4 | 49 / 49 / 2 | 58 / 25 / 18 | 49 / 35 / 16 |
| R4 | 79 / 21 / 0 | 86 / 14 / 0 | 61 / 28 / 11 |
| I3 | 36 / 63 / 1 | 44 / 56 / 1 | 38 / 52 / 10 |
| N5O | 69 / 14 / 18 | 43 / 3 / 54 | 42 / 16 / 42 |
| N5S | 42 / 58 / 0 | 40 / 60 / 0 | 35 / 55 / 11 |
| C5 (no-brainer) | 82 / 4 / 15 | 30 / 7 / 63 | 48 / 16 / 36 |
| R5 | 38 / 2 / 60 | 48 / 16 / 36 | 38 / 16 / 46 |
| I4 | 49 / 48 / 3 | 29 / 40 / 31 | 34 / 46 / 21 |
| pandemic | 20 / 42 / 38 | 26 / 71 / 3 | 27 / 55 / 18 |
| crash | 16 / 44 / 39 | 22 / 69 / 8 | 22 / 56 / 22 |
| aiincident | 72 / 28 / 0 | 58 / 42 / 0 | 51 / 40 / 10 |
| climatedisaster | 67 / 27 / 5 | 48 / 44 / 8 | 45 / 39 / 16 |
| energyspike | 57 / 43 / 0 | 38 / 60 / 2 | 41 / 50 / 9 |
| flareup | 15 / 41 / 43 | 16 / 81 / 3 | 23 / 56 / 21 |
| leak | 65 / 35 / 1 | 50 / 47 / 4 | 45 / 42 / 13 |
| tariffs | 30 / 36 / 34 | 26 / 69 / 5 | 31 / 50 / 20 |
| exportban | 16 / 72 / 12 | 14 / 76 / 10 | 19 / 61 / 20 |
| ailawdelay | 37 / 63 / 0 | 33 / 67 / 0 | 34 / 58 / 8 |
| mediapurchase | 27 / 73 / 0 | 27 / 73 / 1 | 25 / 64 / 11 |
| rejoin | 61 / 35 / 4 | 46 / 37 / 17 | 49 / 36 / 15 |
| cleanbreakthrough | 71 / 27 / 2 | 53 / 39 / 8 | 45 / 39 / 16 |
| audittools | 61 / 19 / 21 | 67 / 31 / 2 | 54 / 28 / 18 |
| reformwave | 26 / 73 / 1 | 46 / 48 / 6 | 38 / 49 / 13 |
| thaw | 45 / 50 / 5 | 33 / 42 / 25 | 36 / 44 / 19 |

### Set 2: option b 0.9, option c 0.9, only option a earns capital back

| Player | Steered | Fortress | Hollow | Crisis | Clearly Steered | Lost seat | Lost before era 3 |
|---|---|---|---|---|---|---|---|
| random | 5.7 | 33.7 | 9.3 | 51.4 | 0.5 | 36.1 | 3.9 |
| typical | 10.8 | 39.6 | 6.5 | 43.2 | 0.6 | 28.5 | 2.9 |
| bold | 24.9 | 26.5 | 1.8 | 46.9 | 5 | 59.3 | 23.5 |
| modest | 7.6 | 90.9 | 0 | 1.6 | 0 | 1.4 | 0.1 |
| readsOdds | 42.2 | 55.5 | 0.9 | 1.6 | 0.6 | 2.3 | 0.1 |
| thoughtful50 | 17.8 | 48.1 | 7 | 27.2 | 4.2 | 27.9 | 2.7 |
| thoughtful70 | 24.8 | 53.4 | 5.7 | 16.3 | 9.6 | 25.5 | 2 |
| expert | 44.2 | 45.7 | 6.5 | 3.7 | 26.4 | 22.2 | 0.8 |
| fortressSeeker70 | 0.7 | 69.3 | 0.1 | 30 | 0.1 | 29.6 | 2 |
| hollowSeeker70 | 1.1 | 4.9 | 61 | 33.2 | 0 | 18.4 | 1.6 |

Seat lost, by era, typical player: 0.1 / 2.8 / 4.8 / 9.5 / 11.4 (%). Seat lost on an option c roll: typical 2.6%, random 6.9%.

No-brainers (one option best for a steered world in 80% or more of the world states met): 6 of 37: N1 (0/100/0), N2S (0/91/9), N3O (100/0/0), C3 (1/97/1), N4O (99/1/0), C5 (81/4/15).

Options chosen less than 15% of the time: expert 42 of 111, thoughtful 70% 26 of 111.

### Set 3: option b 0.9, option c 0.7, a success of option a or c earns 1 capital back

| Player | Steered | Fortress | Hollow | Crisis | Clearly Steered | Lost seat | Lost before era 3 |
|---|---|---|---|---|---|---|---|
| random | 5.2 | 28.6 | 8.9 | 57.3 | 0.4 | 32.4 | 4.8 |
| typical | 10.3 | 37.9 | 6 | 45.9 | 0.5 | 25.9 | 3.4 |
| bold | 24.9 | 26.5 | 1.8 | 46.9 | 5 | 59.3 | 23.5 |
| modest | 7.6 | 90.9 | 0 | 1.6 | 0 | 1.4 | 0.1 |
| readsOdds | 42.2 | 55.5 | 0.9 | 1.6 | 0.6 | 2.3 | 0.1 |
| thoughtful50 | 17 | 44.7 | 6.7 | 31.7 | 3.8 | 28.6 | 3.2 |
| thoughtful70 | 24.3 | 51 | 5.8 | 18.9 | 9.4 | 26.5 | 2 |
| expert | 44.1 | 45.9 | 6.3 | 3.8 | 25.9 | 22.4 | 0.8 |
| fortressSeeker70 | 0.8 | 69.7 | 0.3 | 29.3 | 0.2 | 23.6 | 2.4 |
| hollowSeeker70 | 1 | 4.6 | 55.6 | 38.9 | 0 | 19.3 | 3 |

Seat lost, by era, typical player: 0.1 / 3.3 / 5 / 8.4 / 9.2 (%). Seat lost on an option c roll: typical 4.9%, random 9.3%.

No-brainers (one option best for a steered world in 80% or more of the world states met): 7 of 37: N1 (0/100/0), N2S (0/100/0), N3O (100/0/0), C3 (1/98/0), N4O (99/1/0), R4 (80/20/0), C5 (83/4/14).

Options chosen less than 15% of the time: expert 41 of 111, thoughtful 70% 29 of 111.


## The sets against the targets

| Target | Now (no set) | Set 1 | Set 2 | Set 3 |
|---|---|---|---|---|
| Crisis the most likely ending for random and typical players | yes | yes | yes | yes |
| Always bold: 30% or less nearest Steered | 24.9 | 24.9 | 24.9 | 24.9 |
| Thoughtful 70%: about 25% nearest, about 10% clearly | 22.1, 8.3 | 24.3, 9.5 | 24.8, 9.6 | 24.3, 9.4 |
| Expert: about 45% nearest, 25 to 30% clearly | 38.8, 23.2 | 44.0, 26.1 | 44.2, 26.4 | 44.1, 25.9 |
| Fortress seeker reaches Fortress most of the time | 67.3 | 63.3 | 69.3 | 69.7 |
| Hollow seeker reaches Hollow most of the time | 55.5 | 58.0 | 61.0 | 55.6 |
| Typical seat loss between 15% and 30% | 40.3 (no) | 21.2 | 28.5 | 25.9 |
| Almost no seat loss before era 3 (typical) | 4.3 | 2.7 | 2.9 | 3.4 |
| No-brainers | 7 | 6 | 6 | 7 |

Seat losses before era 3 all happen in era 2 (era 1: 0.1%). No set brings them below about 2.5% without changing the capital amounts, and those are in the wording.

## Recommendation: Set 1

- **Option b's chance 0.9, option c's chance 0.8, and a success of option a or option c earns 1 capital back.**
- It meets the numeric targets. "Almost no seat loss before era 3" and "most of the time" have no number in the brief, so they are judgements: typical players lose 2.7% by then, but always-bold players 23.5%. It has the lowest seat losses: 21% for typical players and 2.7% before era 3.
- Rewarding a successful option c fits the design: a country going its own way and making it work gains standing, just as a bold deal does.
- Set 2 is the simpler choice (no new capital rule), but it puts typical seat losses near the top of the band (28.5%).
- Set 3 makes option c riskier and more often the cause of a lost seat.

## Costs to know about

- **Always-bold players** still lose their seat 59% of the time. No set touches option a.
- **No-brainers rise from 3 to 6:** N1, N3O and N4O as before, plus N2S, C3 and C5.
  - In N2S and C3, option c was the best choice in about a quarter of world states while it was certain. Once it can fail and keep its cost, option b wins. Raising option c's chance alone does not help (tested up to 0.94).
  - C5 is borderline (option a in 82% of world states).
  - These need content fixes to their effects, best done with the Stage C outcomes, when each failure gets its own story and consequences.
- **The "Clearly Steered" share for random and typical players** stays near 0.5%, as before.

## New wording to approve (B1)

- The hint at the first answer ended "Some answers are certain." Proposed: "Bold deals can fail. The word beside each answer shows how likely it is to work. No answer is certain." Only the last sentence changes; it reads at grade 2.4, the same as before. (`content/ui.yaml`, hints.firstAnswer)
- The low-capital warning said "A failed bold choice could cost you your seat". Now any choice can fail. Proposed: "Your political capital is running low. A failed choice could cost you your seat." (`content/capital.yaml`, low; grade 3.7, was 3.9)
- The labels "Certain" (`noRoll`) and "Decision made" (`heldBack`) are removed from `content/ui.yaml`: no option is certain, so nothing shows them. Option c's picture keeps its fence (a country going its own way) on every outcome, with the usual success, half-win or failure treatment.

## What applying a set changes (Stage C1)

- Option b's and option c's `chance` in the decision files.
- `winFor` in `model/params.json` (Set 1 and Set 3).
- The calibration targets in `reference/calibration.md`, which were provisional until then (done).
