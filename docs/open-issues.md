# Open issues

These were left for the owner to decide. Each lists the options and one recommendation.

**Status after session 3:** the owner approved six trends (T3 merged into T2, T5 into T4) and event-to-trend tags. That resolves issues 1 and 3; issue 2 stays as recommended (I3 under T1); issue 4 was resolved in session 1. See `docs/trend-necessity.md`.

## 1. T5's text does not match its debate (resolved: T5 merged into T4)

T5 "Hunger for power" opens with AI data centres. Its only debate, N3S, asks who should pay to get power to people who have none. The data-centre half of the text has no debate.

| Option | What changes | Effect |
|---|---|---|
| A. Rewrite T5's text to lead with energy access | One line in `content/trends.yaml` | Text matches the debate. Draft: "Hundreds of millions of people still have no reliable power. At the same time, AI data centres want more and more of it." |
| B. Turn N3S back into a data-centre debate | Debate text in `content/debates/N3S.yaml` and its effects in `model/cards.json` | Matches the text, but changes the model, so the calibration would need re-running |
| C. Leave it | Nothing | The mismatch stays |

**Recommended: A.** It is a text change only, so the engine and calibration are untouched.

## 2. I3 (break up big tech) is filed under T1 (kept under T1)

I3 is mostly about concentrated power, which is close to T6 "AI, work and wealth".

| Option | What changes | Effect |
|---|---|---|
| A. Keep I3 under T1 | Nothing | T1 keeps 3 debates; T6 keeps 4 |
| B. Move I3 to T6 | The `debates` list in `content/trends.yaml` (no id changes) | T1 drops to 2 debates, one of which (N2O) appears only in a cooperative era 2; T6 rises to 5 |

**Recommended: A.** Moving it would leave T1 thin and make T6 heavier. The tag shown on the I3 card ("Frontier AI") is still accurate, since the firms in question are AI giants.

## 3. T3 and T5 are often missing from a game (resolved: six trends, events tagged)

T3 "Critical metals" and T5 "Hunger for power" each feed a single debate that appears only in a tense mood (N2S in era 2, N3S in era 3). The game introduces all eight trends, but many games never show a T3 or T5 debate.

Share of 2,000 games where the player sees at least one T3 or T5 item (prototype engine, player choices seeded):

| Player | T3, debates only | T3, with events tagged | T5, debates only | T5, with events tagged |
|---|---|---|---|---|
| random | 86% | 91% | 86% | 91% |
| typical | 83% | 89% | 77% | 85% |
| always bold | 60% | 69% | 39% | 59% |
| always modest | 84% | 89% | 48% | 69% |

| Option | What changes | Effect |
|---|---|---|
| A. Tag events to trends | Add an optional `trend` field to events: `exportban` counts toward T3, `energyspike` toward T5. The content check would then count an event as feeding its trend | No wording or model change. Reach rises 5 to 21 points (table above), but events are drawn at random, so it is still not guaranteed |
| B. Text change | Rewrite T3's and T5's text so they read as risks that grow when rivalry hardens, which is when their debates appear. Example for T3: "...Export bans have become a tool of power, and they bite hardest when rivals stop trusting each other." | The intro stops implying that every trend will come up in every game. Reach is unchanged |
| C. (For later) Make N2S and N3S appear in both moods | Model change in the era schedule | Guarantees reach, but changes 17-decision pacing and the calibration |

**Recommended: A, then measure again.** It needs no wording or model change and raises reach the most for the players who see these trends least. If reach is still too low for always-bold players, add B for T5 in session 6.

## 4. The approved T8 text (resolved: option C wording)

The owner's T8 title was applied as given. The owner first gave this text, which read at grade 11.5:

> "Pandemics, crashes, wars and climate disasters rarely arrive alone. Each one weakens the world's ability to handle the next, and thin stockpiles and short-funded institutions make every shock hit harder."

The owner then chose a plainer version (option C, grade 3.8), which is now in `content/trends.yaml`:

> title: "Shocks that compound"
> text: "Shocks rarely come alone. A war, a crash, a pandemic or a flood each leaves the world weaker for the next. Thin stocks and short-funded global bodies make every hit worse."

Points to decide:

- **Overlap.** "A war" (T2) and "a flood" (T4) are named on purpose, as the shocks that link up. "Thin stocks" brings back a slight overlap with T3, whose debate (N2S) offers a shared stockpile and whose event (`exportban`) releases one. This is a slight overlap, not too close: T8's question (do shocks feed each other?) is not asked by any other trend. Dropping "Thin stocks and" would remove it.
- **Echo of a futures name.** "Shocks that compound" closely echoes the future "Compounding Crisis", whose text also says shocks "feed on each other". The rule bans futures names before the ending; the content check looks for the exact names, so it does not flag this. Consider whether the intro should hint this strongly at one ending.
- **Reading grade.** Resolved. Option C reads at grade 3.8 and the title at 0.9 (text-readability 1.1.1), so `npm run check:content` passes.
