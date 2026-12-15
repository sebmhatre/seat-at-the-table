# Specification for a new policy scenario

This sets out everything a new scenario needs so that it can become a game on this engine, and how to write it so that it imports cleanly. Use it as a checklist while you write.

**How it maps to the tools.** Parts A to I below are what the template spreadsheet holds (`npm run templates:export`, `templates:import`). Parts J and K are set in the game's files, by you or by Claude. The step-by-step process is in `docs/make-a-game.md`.

**The easiest way to deliver it.** Start the game and export empty templates, then fill those in:

```
npm run game:new my-game
GAME=my-game npm run templates:export -- --blank
```

A document that follows this specification, section by section, also works: Claude can turn it into the templates.

---

## The shape at a glance

| Part | What it is | Required | Usual size | Where it goes |
|---|---|---|---|---|
| A. The game's own words | title, opening, closing line | yes | 1 of each | game tab |
| B. The player | who the player is (optional extras: an ordinary life, counterparts) | the opening line; extras optional | 1 to 3 sentences | game tab; extras in files (J) |
| C. Categories | what the game measures | yes | 4 to 10 (2042 has 16) | categories tab |
| D. Status bars | categories grouped for the screen | yes | 2 to 5 | groups tab |
| E. Endings | where the world can end up | yes | 3 or 4 (at least 2) | endings tab |
| F. Rounds | the stages of the game | yes | 3 to 5 | rounds tab |
| G. Decisions | the debates the player decides | yes | 2 to 4 per round | decisions tab |
| H. Options and outcomes | the answers, and what each does | yes | 2 to 4 options each; 1 or 3 outcomes each | options and outcomes tabs |
| I. Surprises | events that happen to the player | optional | 6 to 16 | events tab (plus J) |
| J. Story links | what later screens remember | optional | a few per round | files |
| K. Rules and settings | dice or certain, and which rules are on | yes (defaults exist) | | files |

**How much writing.** With dice, each option needs three outcomes (success, half win, failure); without dice, one. A game of 12 decisions with 3 options each is 36 options and 108 outcomes with dice, or 36 without. 2042 has 17 decisions and 16 surprises (about 300 outcomes); the city example has 6 decisions and 18 outcomes.

---

## A. The game's own words

| Field | What to write | Limits |
|---|---|---|
| title | The game's name | short |
| subtitle | One sentence: what the player does | one sentence |
| about time | How long it takes, and that nothing leaves the device | one sentence |
| opening story | The first screen: where and when, and the situation | 2 or 3 short sentences |
| closing line | The last line before play starts | one short sentence |
| first round heading | The heading of the first briefing (for example "January 2027") | a few words |
| end heading | The heading of the ending (for example "January 2042") | a few words |
| share line | The text people copy at the end; `{name}` stands for the ending | one sentence |

Everything else on the screens (buttons, labels) comes from the starter and can be changed later.

## B. The player

Say in one or two sentences **who the player is** and **why their choice matters but does not settle things alone**. The engine assumes the player argues for an answer and that the dice (or other actors) decide whether it works. For example: "You speak for a mid-sized country at the world's top table. You cannot force a deal, but your vote can tip one." This goes in the opening story.

Optional, and set in the files (part J):

- **An ordinary life** (like Lina in the playtest copy): one person whose life shows the state of the world, one line per round and one at the end, with a good and a bad version.
- **Counterparts**: two or three recurring figures named by role (a rival's envoy, an ally, a voice for those most affected) who react to what the player did.
- **Home reactions**: one line each for a failure, a half win, a success and a new round, if the game uses capital.

## C. Categories

The categories are what the game measures, on a scale of 1 (bad) to 5 (good). Every decision, ending and rule works through them, so they are the most important design choice.

| Field | What to write | Rules |
|---|---|---|
| id | A short name used in the files | lowercase letters, numbers and _, such as `trust`; never changes |
| name | What players see | short, phrased so that higher is better ("Clean air", not "Pollution") |
| meaning | One sentence on what it measures | |
| low, mid, high | The words for a low, middle and high level | a few words each, such as "Out of reach / Hard to find / Within reach" |
| start | Where it stands at the start | 1 to 5; halves allowed (1.5) |
| weight | How much it counts when matching the world to an ending | usually 1; 2 for the most important |

Good categories are **distinct** (no two always move together), **moved by several decisions** (a category no decision moves is decoration), and **told apart by the endings** (if every ending wants the same level, it does not matter). Write the start levels as a judgement about today, and say why.

## D. Status bars

Group the categories into 2 to 5 bars for the screen. Each bar has an id, a name and a short name (one or two words, for small screens). Every category belongs to exactly one bar.

## E. Endings

| Field | What to write | Rules |
|---|---|---|
| id | A short name | letters and numbers, such as `Steered` |
| name | What players see at the end | a few words |
| tagline | One line | |
| description | Two sentences on what this world is like | |
| feel | Three points on daily life there | one line each |
| target per category | The level this ending has for **every** category | 1 to 5 |
| radius | How close counts as "clearly there" | 0.15 to 0.2 (0.15 suits most games) |
| clearly: headline and story | Shown when the world is clearly there | headline up to 8 words; story 2 to 3 sentences |
| leaning: headline and story | Shown when it is closest, but not clearly there | as above |
| between: headline and story | Shown when it sits between two endings; `{name}` and `{other}` stand for them | as above |

Rules for good endings:

- **Distinct:** each pair should differ by 2 or more levels on several categories, or players cannot tell what moved them.
- **Reachable:** a player aiming for an ending must be able to get there. The balance check tests this.
- **Not named before the end:** names and taglines may not appear anywhere else in the game.
- **The first ending listed** is the one the test players aim for (usually the "best" world).

## F. Rounds

| Field | What to write |
|---|---|
| round | 1, 2, 3 … |
| label (years) | What the round is called on screen: "2027-29", "Year 1" |
| intro | A short briefing (2 sentences): the situation and what the debates are about |
| decisions | The decision ids in this round, in order |

**Optional: two moods.** A round can have two versions of a debate, one for a cooperative world and one for a tense one. Write the slot as `N2*` in the round's decisions, and the two decisions as `N2O` (cooperative) and `N2S` (tense). Each round then needs a cooperative and a tense briefing. This needs the mood rule on (part K) and doubles the writing for those slots. The 2042 analysis found that, if used, every mood needs ways back to the other, and the most important topics should appear in both moods.

## G. Decisions

| Field | What to write | Rules |
|---|---|---|
| id | A short name | letters and numbers, such as `R1` or `water`; matches the file name |
| round | Its round number | |
| question | The decision, as a question | one sentence |
| why | Why it is hard: what each side fears | 2 sentences |
| news | Optional: a real, dated fact that anchors it | 1 to 2 sentences, plus a source and an "as of" date |
| trend | Optional: which long-term trend it grows out of | only if the game uses trends |

Good decisions are **real dilemmas**: every answer has a cost, and reasonable people choose differently. Spread them across the categories, and across the endings: each ending should have decisions that pull towards it.

## H. Options and outcomes

### Options (2 to 4 per decision)

| Field | What to write | Rules |
|---|---|---|
| option | A short id | `a`, `b`, `c` |
| role | The kind of answer | `bold` (ambitious, can fail), `steady` (modest, safer), `alone` (going one's own way); other roles need rules in part K |
| label | What the player chooses | a short phrase that says what the player does ("Back a wide deal…") |
| backers | Who supports it | a few words |
| case | Their best argument | one sentence |
| price | What it costs, in plain words | one sentence; the effects should match it |
| chance | How likely it is to work (dice only) | a word: Long shot 25%, Unlikely 40%, Even 50%, Likely 70%, Very likely 85%; or a number above 0.05 and below 0.95 |
| partial share | Of the rest, how much is a half win (dice only) | 0 to 1; default 0.4 |
| cost | Optional cost in capital | a whole number (only if capital is on) |
| condition | Optional: a category whose low level weakens this option's gains | a category id (needs a rule in part K) |

### Outcomes (per option: success; with dice also partial and failure)

| Field | What to write | Rules |
|---|---|---|
| headline | What happened, like a news headline | up to 8 words |
| story | What happened, in scenes: what people see and feel | up to 60 words; usually 3 short sentences: the event, a human detail, the cost or catch |
| legacy | How it is remembered, in the past tense, with the year | up to 20 words, such as "In 2028 the treaty talks broke down." |
| one column per category | What it changes | an effect word or a number; empty means no change |
| sets | Optional: a story flag other screens can remember | lowercase words joined by _, such as `treaty_signed` |

**Effect words:** down a lot (−1.0), down some (−0.5), down a little (−0.2), up a little (+0.2), up some (+0.5), up a lot (+1.0). A number allows anything in between.

Guidance from 2042:

- **Every option needs a real cost.** If the steady answer costs nothing, it becomes the default. Make the effects match the price line.
- **Half wins and failures should have their own story**, with a cause: who held back, what went wrong. Not a weaker copy of success.
- **Scale:** a category can usually move about 2 to 3 levels over a whole game. A big success is "up a lot" on one or two categories; a typical cost is "down a little".
- **Write chances per issue**, not one band per kind of answer, and say why.

## I. Surprises (optional)

Surprises happen to the player between decisions; the player chooses a response.

| Field | What to write | Rules |
|---|---|---|
| id | A short name | |
| kind | What sort of event | `surprise` (a shock), `unilateral` (one actor acts) or `luck` (good fortune) |
| kind label | The word shown for that kind | a few words |
| title | What happens | a short phrase |
| setup | The situation | 1 to 2 sentences |
| shock | What it does before the player responds | one sentence |
| shock effect per category | What it changes at once | effect words |
| resilience | The category that softens the shock | a category id |
| likelihood | How common it is, relative to others | 1 is normal; 2 twice as likely |
| options and outcomes | As for decisions | |

In the files, a surprise can also be made **more likely when a category is low or high** (for example a pandemic when shock resistance is low). Say this in words, and it will be set up in part J.

## J. Story links (optional, set in the files)

These make the game remember. Describe them in words; they are set up in the files.

- **Extra lines:** a line added to an outcome's story when something holds: an earlier choice ("if the player backed the treaty and it failed"), a story flag, the mood, or a category being low or high.
- **Remembered lines in briefings:** groups of lines with a heading ("What changed since 2027", "At the table", the ordinary life), each chosen by the same kinds of rule. The usual pattern: one line for each result of each earlier decision.
- **Remembered lines at the end of a round** and **on a card** before the player chooses (for example "The shared store you helped build is full").
- **Second looks:** how an earlier debate turned out makes a later debate's bold option stronger or weaker and moves its chance, with an introduction line for each earlier result.
- **Conditions and surprise odds** (above).

Rules for alternatives: in briefings, recaps and cards **every line whose rule holds is shown**, so alternatives must exclude each other (one per outcome).

## K. Rules and settings (set in the files)

Decide each of these; the starter's defaults are in brackets.

| Setting | Choices |
|---|---|
| Uncertainty | dice: choices can fail; or certain: every choice works (certain) |
| Capital | on: failures cost support, and running out loses the seat (off) |
| Mood | which categories make up the mood, if any; with it, the two-mood debates and mood effects on chances and gains (none) |
| Conditions | which categories weaken gains when low, and by how much (none) |
| Drift | categories that change by themselves each round, such as climate harm (none) |
| Round feedback | whether a calm or tense world lifts or drags categories each round (off) |
| Surprises | on, with the list of surprises and how often a second one comes (off) |
| Second looks | on or off (off) |
| Option roles | what each role does to chances (for example bold odds that rise with the mood) (plain) |
| Checks | trends, pictures and the opening story checks on or off (off) |
| Pictures | none (status bars only), or picture files per screen (none) |

---

## Writing rules for every line

- **Plain English:** any line of 12 words or more must read at grade 7 or below. Short sentences and common words.
- **Sentence case**; no spaced dashes; no "not this, but that" constructions.
- **Endings stay hidden:** their names and taglines appear only at the end.
- **Word limits:** headline 8, story 60, legacy 20.
- **No real people** in the story, and care with real countries: name them in dated news lines, and keep the outcomes about roles ("the rival power") unless the game is about a named place.
- **Ids** are short, never change, and use lowercase letters, numbers and _ (decisions and endings may use capitals, such as `N1`).

## Before you hand it over: checklist

- [ ] Every category is moved by several decisions, and the endings want different levels of it.
- [ ] Every ending has a level for every category, and differs clearly from the others.
- [ ] Each ending has decisions that pull towards it.
- [ ] Every decision has 2 to 4 options, each with a role, label, backers, case and price.
- [ ] Every option has a cost that matches its price line.
- [ ] Every outcome has a headline, story, legacy line and its effects (success; with dice also half win and failure).
- [ ] Every round lists its decisions, and every decision is in a round.
- [ ] The settings in part K are decided.
- [ ] Every line follows the writing rules.

After import, `check:content`, `check:balance` and the review page show what still needs work; the narrative explorer shows how the decisions link up.

---

## A worked example (one decision, no dice)

**Decision** `flood` · round 3 · *The river floods part of town. What should the council do?* · Why: *Flood walls cost a lot. Doing little means homes flood again.*

| Option | Role | Label | Backers | Case | Price |
|---|---|---|---|---|---|
| a | bold | Build a flood wall | people who live by the river | A wall keeps the water out for years. | Costs a lot of money. |
| b | steady | Help people protect their homes | insurers and home owners | Grants for flood doors and pumps help fast. | Some homes still flood. |
| c | alone | Let the riverside become a park | park groups and planners | A park can take the water and stays green. | Some families must move. |

| Option | Headline | Story | Legacy | City money | Homes | Clean air and parks | Trust |
|---|---|---|---|---|---|---|---|
| a | A flood wall goes up | Builders raise a wall along the river. The next flood stays out of the streets. The cost eats into other plans. | In year 3 the city built a flood wall. | down a lot | up a little | | up some |
| b | Homes get flood doors | Families get grants for flood doors and pumps. The next flood does less harm. A few streets still fill with water. | In year 3 the city helped people protect their homes from floods. | down a little | up a little | | |
| c | The river gets room to spread | Homes near the water are bought, and the land becomes a park. The next flood fills the park, not the streets. Some families miss their old homes. | In year 3 the riverside became a park that takes the floods. | down some | down a little | up a lot | down a little |

(The full example, in the template format, is in `workshops/pilot/group-b/`.)
