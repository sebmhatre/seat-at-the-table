# Are all eight trends necessary? (session 3, A1)

Analysis only: nothing in the game was changed. Numbers come from `scripts/analysis/a1-trends.ts` (2,000 seeded games per player, current options and effects, engine checked against `src/engine/engine.ts` before each run). Players: random, typical (30% bold, 50% modest, 20% option c), always bold, always modest, thoughtful 70% (picks the best option for reaching Steered 70% of the time, otherwise at random) and expert (always picks the option with the best expected distance to Steered, as in `reference/sim6.py`).

Events are not tagged to trends in the game. For this analysis only, I used this mapping: T1 `aiincident`, `ailawdelay`, `audittools`; T2 `flareup`, `thaw`; T3 `exportban`; T4 `climatedisaster`; T5 `energyspike`, `cleanbreakthrough`; T6 `leak`; T7 `mediapurchase`, `reformwave`; T8 `pandemic`, `crash`, `rejoin`, `tariffs`. A trend counts as met only while the player holds their seat (autopilot choices do not count).

## 1. How often each trend appears

Share of games in which the player meets the trend: through its debates / through its debates or a mapped event.

| Trend | random | typical | bold | modest | thoughtful 70% | expert |
|---|---|---|---|---|---|---|
| T1 Frontier AI | 91 / 96 | 90 / 96 | 65 / 81 | 97 / 99 | 77 / 88 | 75 / 87 |
| T2 Rivalry and nuclear arms | 100 / 100 | 100 / 100 | 100 / 100 | 100 / 100 | 100 / 100 | 100 / 100 |
| T3 Critical metals | 86 / 91 | 83 / 89 | 60 / 69 | 84 / 89 | 70 / 77 | **63 / 72** |
| T4 Climate and adaptation | 97 / 98 | 97 / 97 | 74 / 78 | 99 / 99 | 86 / 89 | 81 / 84 |
| T5 Hunger for power | 86 / 94 | 77 / 90 | **39 / 70** | **48 / 80** | **50 / 78** | **34 / 71** |
| T6 AI, work and wealth | 100 / 100 | 100 / 100 | 100 / 100 | 100 / 100 | 100 / 100 | 100 / 100 |
| T7 Truth online | 93 / 95 | 92 / 95 | 65 / 74 | 97 / 98 | 79 / 85 | 74 / 81 |
| T8 Shocks that compound | 100 / 100 | 100 / 100 | 91 / 96 | 100 / 100 | 98 / 99 | 97 / 99 |

T3 and T5 each rest on a single debate that only appears in a tense mood (N2S in era 2, N3S in era 3). The better the player, the calmer the world, and the less often they meet these two. Bold and expert players also lose their seat more often, which ends their own choices early.

## 2. How much each trend matters

Shift in the ending mix when the trend's debates are always answered with option c (half the sum of the changes in the four ending shares, in points). The change in the Steered share is in brackets.

| Trend | random | typical | bold | modest | thoughtful 70% | expert | Average |
|---|---|---|---|---|---|---|---|
| T1 Frontier AI | 13.8 (-3.1) | 22.0 (-5.9) | 5.0 (-2.8) | 34.9 (-8.6) | 12.5 (-5.1) | 4.5 (-3.2) | 15.5 |
| T2 Rivalry and nuclear arms | 32.2 (-5.4) | 49.7 (-11.7) | 47.7 (-46.8) | 74.7 (-9.2) | 48.5 (-42.0) | 59.8 (-59.0) | **52.1** |
| T3 Critical metals | 11.2 (-0.9) | 17.7 (-3.0) | 6.7 (-3.2) | 25.7 (-5.0) | 12.7 (-11.5) | 15.8 (-15.9) | 15.0 |
| T4 Climate and adaptation | 6.6 (-2.9) | 10.8 (-7.3) | 7.5 (-7.2) | 8.4 (-8.4) | 12.6 (-12.3) | 9.9 (-9.9) | 9.3 |
| T5 Hunger for power | 3.3 (-0.1) | 4.7 (-0.7) | 1.9 (-1.4) | 0.7 (-0.6) | 3.4 (-2.2) | 0.9 (-0.6) | **2.5** |
| T6 AI, work and wealth | 11.9 (-3.5) | 21.2 (-7.9) | 8.6 (-8.1) | 57.5 (-9.1) | 10.5 (-10.5) | 7.1 (-7.2) | 19.5 |
| T7 Truth online | 7.9 (-0.6) | 12.4 (-1.5) | 1.9 (-2.0) | 10.0 (-7.0) | 6.4 (-2.5) | 1.5 (-1.5) | 6.7 |
| T8 Shocks that compound | 14.5 (-3.5) | 24.4 (-7.0) | 12.7 (-11.9) | 39.9 (-8.3) | 17.2 (-13.4) | 14.4 (-14.4) | 20.5 |

Caution: this measures the weight of the current option c, which is mostly "do nothing". Once option c becomes a real choice (A2), these weights will change; the ranking is a better guide than the exact numbers. T3's weight comes almost entirely from its option c (export bans and a trade war), which damages trade and calm, so its weight overlaps with T2's.

## 3. Overlap (from docs/trend-check.md)

- T2 / T3 slight: "export bans have become a tool of power" is rivalry by other means; N2S only appears in a tense world.
- T4 / T5 slight: both are about energy and who pays poor countries; N3O and N3S are the two mood versions of the same era 3 slot.
- T1 / T5 slight: T5's text leads with AI data centres, but its debate is about power for the poor (open issue 1).
- T3 / T8: was too close; the new T8 text ("Thin stocks...") still overlaps slightly through stockpiles.

## 4. Recommendation per trend

| Trend | Recommendation | Why |
|---|---|---|
| T1 Frontier AI | **Keep** | Meets 75-97% of players, moderate weight, its own question (rules for AI) |
| T2 Rivalry and nuclear arms | **Keep, absorbing T3** | Heaviest trend; metals as a weapon fits rivalry, and N2S only appears when rivalry has hardened |
| T3 Critical metals | **Merge into T2** | Often missing (63% for experts), overlaps T2 and T8, and its weight is mostly the trade war in its option c |
| T4 Climate and adaptation | **Keep, absorbing T5** | With N3S added, T4 owns the whole era 3 slot in both moods |
| T5 Hunger for power | **Merge into T4** | Lowest weight by far (2.5), missing for most good players, and its text and debate disagree |
| T6 AI, work and wealth | **Keep** | Always present, second-highest weight |
| T7 Truth online | **Keep** | Low weight today (6.7) but met by 74-97% of players and asks a question no other trend asks; recheck after A2 |
| T8 Shocks that compound | **Keep** | Always present, high weight, and the link between the others (the story ends on it) |

This supports your tentative view: six trends. I tested T3 into T8 as an alternative home; I recommend T2 instead, because N2S only appears in a tense world and its options (a club, a wide deal, a trade war) are choices about rivals.

With six trends (T3 into T2, T5 into T4, events moved with them):

| | random | typical | bold | modest | thoughtful 70% | expert |
|---|---|---|---|---|---|---|
| T4 met (debates / with events) | 98 / 99 | 97 / 98 | 78 / 86 | 100 / 100 | 89 / 94 | 85 / 91 |
| Games where at least one trend never reaches the table: 8 trends | 18% | 23% | 65% | 28% | 50% | 59% |
| ... 7 trends (T5 into T4) | 16% | 18% | 59% | 13% | 42% | 49% |
| ... 6 trends | 7% | 7% | 33% | 2% | 20% | 24% |

T2 stays at 100%. The remaining gaps are mostly T1 and T7, missed by players who lose their seat before era 4.

## 5. The options, and what each changes

| | A. Keep eight, tag events | B. Seven: merge T5 into T4 | C. Six: merge T3 into T2, T5 into T4 (recommended) |
|---|---|---|---|
| Story panels | 10 (opening, 8 trends, handoff) | 9 | 8 (opening, 6 trends, handoff) |
| Trend pictures | 8 | 7 | 6 (two fewer to draw) |
| Debate-to-trend mapping | Unchanged; `exportban` to T3, `energyspike` and `cleanbreakthrough` to T5 | N3S to T4 | N2S to T2, N3S to T4; events follow |
| Wording to approve | None | T4 text widened to cover power for all | T2 and T4 texts widened (drafts in Part B) |
| Ids | Unchanged | T5 retired | T3 and T5 retired (no other id changes) |
| Calibration | Unchanged | Unchanged | Unchanged (tags do not affect mechanics) |
| Players meeting every trend (expert) | 41% | 51% | 76% |

Option A also needs open issue 3's event tagging, which is still yours to decide.

## 6. "Trends that never reached your table" on the ending

A short line after the decision log that names the trends the player never met, turning a gap into a reason to play again. For example, with one missing trend: "One trend never reached your table: Truth online. Another game may bring it." With none missing, the line is not shown.

- It needs a trend tag on events (the mapping above), so that an export ban counts for metals and so on. That is tagging, which is yours to approve.
- With eight trends it would show in 50-65% of games for good players, mostly naming T3 and T5: the trends that matter least. With six trends it shows in 20-33% of games for good players, and names trends that matter (T1, T7).
- Recommendation: add it with the six-trend design. The wording is new and would come to you for approval in Part B.
