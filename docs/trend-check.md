# Trend check: are the eight trends distinct?

Sources: current trends in `reference/content_misc.py` (TRENDS, same as `content6.json`); original trends in `reference/sim.py` and `reference/gen.py` (T1 to T8 labels on the decision-tree nodes). Debate scheduling from `reference/engine.js` (`ERA_CARDS`). Nothing in the content has been changed.

## 1. Current trends beside the originals

The originals had no trend titles or text of their own. Each was only a label on one decision-tree node (T6 on two).

| Id | Current title | Current text (summary) | Original node(s) | What changed |
|---|---|---|---|---|
| T1 | Frontier AI | A few firms build ever more capable AI; no binding international rules | N2O Frontier AI governance | Now also feeds R4 (AI rules, round two) and I3 (big tech break-up) |
| T2 | Rivalry and nuclear arms | New START has expired, China's arsenal grows, technology blurs old rules | N1 Successor to New START | Now also feeds R3 (arms control, round two) and C1 (wars) |
| T3 | Critical metals | A few countries control key metals; export bans are a tool of power | N2S Critical minerals supply | Unchanged in scope |
| T4 | Climate and adaptation | Emissions rising, harm growing, poor countries face the bills | N3O Fossil transition and adaptation finance | Now also feeds C3 (carbon border tax) and R5 (climate, round two) |
| T5 | Hunger for power | AI data centres use huge amounts of power; hundreds of millions have none | N3S Data-centre power and grid rules | **N3S is now about paying for power for people who have none.** The data-centre half of the text no longer has a debate |
| T6 | AI, work and wealth | AI wealth flows to a few; wealth at the top growing fast | N5O AI gains and work; N5S Income support under fiscal strain | Now feeds I1 (wealth tax), I2 (offshore owners), N5O, C5 (sharing AI). **N5S moved to T8 and became a debate on foreign workers** |
| T7 | Truth online | Fake content cheap and fast; trust in news low; elections targeted from abroad | N4S Information integrity and provenance | Now also feeds I4 (money in politics) |
| T8 | Shocks and resilience | Pandemics, crashes and supply cuts; stockpiles thin; global bodies short of money | N4O Stockpiles and redundancy | **N4O is now UN and global-body reform.** No debate is about stockpiles any more. T8 also feeds C4 (pandemics), C2 (debt relief) and N5S (foreign workers) |

## 2. Pairwise overlap grid

D = distinct, S = slight overlap, **X** = too close.

|    | T1 | T2 | T3 | T4 | T5 | T6 | T7 | T8 |
|----|----|----|----|----|----|----|----|----|
| T1 | –  | D  | D  | D  | S  | S  | S  | D  |
| T2 |    | –  | S  | D  | D  | D  | D  | D  |
| T3 |    |    | –  | D  | D  | D  | D  | **X** |
| T4 |    |    |    | –  | S  | D  | D  | S  |
| T5 |    |    |    |    | –  | D  | D  | D  |
| T6 |    |    |    |    |    | –  | S  | D  |
| T7 |    |    |    |    |    |    | –  | D  |
| T8 |    |    |    |    |    |    |    | –  |

Reasoning for each pair marked S or X:

- **T1 / T6, slight.** Both open on "a few firms". T1 asks who sets the rules for AI; T6 asks who gets the money. I3 (break up big tech) sits in T1 but is mostly about concentrated power, which is T6 ground.
- **T1 / T7, slight.** AI makes fakes cheap, but T7's text never mentions AI and its debates (platform rules, money in politics) are about information, not AI safety.
- **T1 / T5, slight.** T5's text leads with AI data centres, but its only debate (N3S) is about power for the poor, so the AI link is in the text only.
- **T2 / T3, slight.** "Export bans have become a tool of power" is rivalry by other means. The debate (a metals club or a trade war) is still about supply, not weapons or wars.
- **T3 / T8, too close.** Both texts centre on supply cuts: T3 on export bans, T8 on "supply cuts" and "stockpiles thin". The shared stockpile is now in T3's debate (N2S option b), while none of T8's four debates is about supply or stockpiles. A player reading the intro would see two trends about the same thing.
- **T4 / T5, slight.** Both concern energy and who pays poor countries: N3O offers "energy finance", N3S asks who pays for power. T4 is about emissions and damage; T5 is about whether there is enough power. N3O and N3S are also the two mood versions of the same era-3 slot, so a player meets one or the other.
- **T4 / T8, slight.** Adaptation is resilience to climate shocks. T8's text and debates do not mention climate, so the line holds.
- **T6 / T7, slight.** I4 (money in politics) is filed under T7 but is also about wealth buying power. T7's text covers it ("money and influence from abroad").

The four suggested tests:

| Pair | Result |
|---|---|
| Frontier AI / AI, work and wealth | Slight. Rules versus gains; I3 sits on the line |
| Frontier AI / Truth online | Slight. Shared cause, separate questions |
| Critical metals / Shocks and resilience | **Too close** in the text, because T8 still describes the stockpiles debate it lost |
| Climate / Hunger for power | Slight. Separate questions, similar "who pays" framing |

## 3. Debates each trend feeds

Mood-dependent debates: in eras 2 to 5 the first debate is the O version in a cooperative mood and the S version in a tense mood, so each player sees only one of N2O/N2S, N3O/N3S, N4O/N4S, N5O/N5S.

"Seen" is the share of 2,000 games per player type in which the player faced at least one of the trend's debates before the game ended or they lost their seat (`engine.js`, seeds 1 to 2,000).

| Trend | Debates | Count | Seen: random / typical / bold / modest | Verdict |
|---|---|---|---|---|
| T1 Frontier AI | N2O (O only), R4, I3 | 3 | 91 / 90 / 65 / 97% | Fine |
| T2 Rivalry and nuclear arms | N1, C1, R3 | 3 | 100% for all | Fine |
| T3 Critical metals | N2S (S only) | 1 | 87 / 84 / 60 / 84% | **Thin.** Its only debate appears only in a tense era 2 |
| T4 Climate and adaptation | N3O (O only), C3, R5 | 3 | 98 / 97 / 74 / 99% | Fine |
| T5 Hunger for power | N3S (S only) | 1 | 86 / 77 / 39 / 48% | **Thin.** Its only debate appears only in a tense era 3; half of modest players never see it, and the debate does not match the data-centre half of the text |
| T6 AI, work and wealth | I1, I2, N5O (O only), C5 | 4 | 100% for all | Heavy but coherent. I1 and I2 are about wealth, not AI; the "wealth at the very top" line covers them |
| T7 Truth online | N4S (S only), I4 | 2 | 94 / 92 / 65 / 97% | Fine |
| T8 Shocks and resilience | N4O (O only), C4, C2, N5S (S only) | 4 | 100 / 100 / 91 / 100% | **Too many, and loose.** UN reform, pandemics, debt relief and foreign workers share a trend; the text does not mention debt or ageing |

No trend has zero debates, so the content check rule "a trend with no debate" passes. T3 and T5 do have zero debates in any game whose era 2 (T3) or era 3 (T5) is cooperative. Lower numbers for always-bold players are mostly lost seats ending the game early.

## 4. The question each trend answers that no other does

| Trend | Its own question |
|---|---|
| T1 Frontier AI | Who sets the rules for the most powerful AI, and can they be enforced? |
| T2 Rivalry and nuclear arms | Can the big powers avoid war and a new arms race? |
| T3 Critical metals | Who controls the metals every modern economy needs? |
| T4 Climate and adaptation | How fast will the world cut emissions, and who pays for the harm? |
| T5 Hunger for power | Will there be enough electricity for AI and for the people who still have none? |
| T6 AI, work and wealth | Who gets the wealth that AI and markets create? |
| T7 Truth online | Can people still tell what is true, and who is buying influence over their votes? |
| T8 Shocks and safety nets (proposed title) | When a shock hits many countries at once, is there a shared safety net to catch them? (Only once the text below is rewritten. Today its text asks T3's question about supply cuts.) |

## 5. Proposed rewrite (only the pair marked too close)

One rewrite, to T8's title and text. The id (T8) and the debate list stay the same. T3 stays as it is, because its text matches its debate.

| | Title | Text | Reading grade (FK, approx.) |
|---|---|---|---|
| Current | Shocks and resilience | Pandemics, crashes and supply cuts keep arriving. Countries and companies keep stockpiles thin, and international bodies are short of money. | 9.0 |
| **Proposed** | **Shocks and safety nets** | **Pandemics, debt crises and ageing societies hit many countries at once. No country can cope alone. The global bodies built to help are short of money.** | **5.0** |

Why this version meets the criteria:

- **Distinct from T3.** It drops "supply cuts" and "stockpiles", which are now T3's ground. Nothing in it is about who controls goods or metals.
- **Distinct from the rest.** No climate (T4), no rivalry or war (T2), no AI (T1, T5, T6), and it avoids "trust", which T7 leans on.
- **Matches its debates.** Pandemics (C4), debt crises (C2), ageing societies (N5S, foreign workers) and global bodies short of money (N4O). The old text named none of debt, ageing or reform.
- **Has one idea of its own.** "No country can cope alone" is the thread joining all four debates: shared problems that need a shared safety net. That is what "safety nets" in the title points to.
- **Plain words.** Three short sentences, grade about 5, sentence case. The grade is from a rough count here; Part B's content check will confirm it.

After the rewrite, T3 / T8 moves from too close to distinct.

## Not proposed, but worth a decision

These are outside the "too close" rule, so there are no rewrites for them here:

1. **T5's text and debate do not match.** The text leads with AI data centres; the debate is about power for people who have none. Either the text could lead with energy access, or the debate could return to data-centre power.
2. **T3 and T5 each rest on one mood-only debate.** Many games never meet them, though the game opens by introducing them. Adding a second debate or event for each, or making their debate appear in both moods, would fix this. Both are model changes.
3. **I3 (break up big tech)** fits T6 at least as well as T1. Moving it would change only the trend's debate list, not any id.
