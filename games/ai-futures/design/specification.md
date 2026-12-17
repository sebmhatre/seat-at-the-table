# AI Futures: game specification

**Version 3.8, draft (December 2026).** The owner settled the design decisions on 15 December 2026 (section 11), including the on-screen layout (6.1), how home and the table interact (2.4), the home-and-table campaign (4.1, 4.7), quotations (6.4) and the groups lobbying the player (2.6), with each option's groups in the catalogue (4.7). Nothing is built yet.

- **The source:** `framework.md`, the AI Futures Framework. This specification must stay faithful to it. Where it adds to or departs from the framework, it says so.
- **The previous design:** `archive/game-design-v2.md`. Much of it is adopted here; section 12 lists what changed and why.
- **Markers:** **[DECIDE]** is a choice for the owner. **[CALIBRATE]** is a number to be set by simulation. **[CHECK]** is a fact to verify. Every number in this document is a design assumption, not a measurement of the real world.

---

## 1. Purpose and principles

### 1.1 Purpose

The game lets a player experience how AI futures emerge from competing forces, why some become hard to escape, and how policy can influence the path. Its purpose is the framework's own:

> **Protect humanity's future, promote public welfare and preserve society's ability to choose where it goes next.**

These three aims are the player's mandate (section 2.2) and the three measures of the ending (section 5).

### 1.2 Faithfulness rules

These follow directly from the framework. A design change that breaks one of them needs the owner's explicit agreement.

| # | Rule | Framework source |
|---|---|---|
| F1 | The location in the landscape is read from the **three drivers** only. Capability already achieved is tracked separately from constraints. | §1 |
| F2 | The world moves because **feedback loops compete** to change the drivers, in **three contests**: acceleration versus limits (constraints), competition versus diminishing returns (incentives), entrenchment versus renewal (governance). | §2, §5, §6 |
| F3 | The **asymmetries tilt the loops**, by default in favour of growth and entrenchment, and **policy can reduce them**. | §3 |
| F4 | **Eight scenarios** from the drivers' high and low states; **six principal futures** (S1, S2, S5, S6, S7, S8); S3 and S4 are mainly transitional. Each scenario's **dominant loops** are a test the simulation must pass. | §4 |
| F5 | **Routes are not equally easy both ways.** Their difficulty comes from loops, asymmetries and accumulated conditions. | §5 |
| F6 | **The path matters.** Accumulated consequences (capability, power, dependency, wealth, harm, institutions) reshape the terrain, so the same scenario reached by different routes is a different future. | §6, §7 |
| F7 | **Societal agency** is the central concept: lock-in closes routes, renewal reopens them. The player experiences it as which options stay open. | §7 |
| F8 | **Existential catastrophe is an irreversible precipice.** S1 and S2 carry it, and risk persists where powerful capabilities exist. The game shows it as a warning and never invents a probability. | §4, §7 |
| F9 | **Plausibility is a judgement, not a probability.** It may shape narrative, never how often the game produces a scenario. | §4 |

### 1.3 What the game is not

It is exploratory, not predictive. Its numbers are design assumptions chosen so that the framework's mechanisms play out visibly; they are not estimates of the real world in December 2026.

### 1.4 Design principles

- **Every movement has a reason the player can see:** a loop, an asymmetry, a decision or an event.
- **Hide the machinery, show its effects.** Most variables are internal; the player sees the map, a few outcomes and plain-language briefings.
- **Simulate before writing.** The mechanics are built and tested with placeholder text before the outcome stories are written.
- **Plain language for players.** Lines of 12 words or more at grade 7 or below.

---

## 2. The player

### 2.1 Role

A **senior AI policy official in the UK government** (decided: the real UK, not a fictional country). They advise ministers, coordinate national AI strategy, negotiate with other actors and oversee selected programmes.

Using the real UK means:

- **Named institutions and real powers.** Options name the bodies that would act (for example the relevant department, the AI Security Institute, the Competition and Markets Authority, Ofcom, the Treasury, Parliament). Every statutory power and process an option relies on must be verified before release. [CHECK each]
- **What the player may and may not do** follows those real powers (2.3): an option needing legislation needs ministers and Parliament; enforcement belongs to regulators.
- **The starting situation** reflects UK policy as of the game's start date, and the game needs a dated note and periodic updates as policy changes.
- **The world beyond the UK** stays in the framework's global terms (rival powers, leading firms, partners) unless a named actor is verified and necessary.

### 2.2 Mandate

Given at the start, in the minister's words, and measured at the end:

| Aim | What it means in the game | Measured by |
|---|---|---|
| Protect humanity's future | Keep powerful capabilities within reach of adequate safeguards | The warning level, safety and accumulated harm (non-compensatory: nothing else makes up for a critical failure) |
| Promote public welfare | People's lives improve, and gains are shared | Welfare, with resilience and financial health |
| Preserve society's ability to choose | Keep routes open: limit lock-in and build the capacity to change direction | Societal agency, and how many routes and options remain open |

### 2.3 Authority and leverage

| Action | Authority | Game rule |
|---|---|---|
| Commission research, develop proposals, coordinate programmes | Direct | Ordinary options |
| Introduce legislation, enforce law, commit large spending | Needs ministers, regulators or approval | Pleases some groups and angers others (2.6); feasibility depends on Support and institutions |
| Negotiate international agreements | Influence, not control | **Collective options:** their success depends on international cooperation and the collective-action asymmetry |
| Change foreign firms' decisions; determine science | Indirect or none | Not options; these move through loops and events |

**Leverage rule.** The player's options act fully on national conditions. They reach the global drivers' components only as a **national share** unless the option is **collective** and succeeds, in which case it acts in full. The share is one quarter at ordinary standing and rises or falls with the UK's standing (2.4.3). [CALIBRATE the share.] This keeps the global landscape central (the framework is about global futures) while giving the player real, limited influence.

### 2.4 The two levels: home and the table

Decided by the owner on 15 December 2026:

- **The game is about the international level.** The world's future (the framework's drivers and scenarios) is the main subject, and the international decisions are the main events.
- **The UK's domestic choices set its international position.** What the UK has done at home decides how credible it is abroad, which proposals it can make and how far its voice carries.
- **The ending reports both:** where the world ended up, and where the UK ended up within it. The UK's result is **largely determined by the world's**.

The framework describes global futures and has no national level, so everything in this section is an **addition to the framework**. It respects F1: the world's location is still read from the three drivers only, and the UK reaches them only through the national share and collective options.

#### 2.4.1 Each stage: home, then the table

Each stage's two decisions come as a pair:

1. **At home:** a national decision about regulation, institutions, capability or contracts. Its briefing presents it as preparing the UK's position: "The summit is in the spring. What the UK does now decides what it can ask for there."
2. **At the table:** an international decision about agreements, coalitions, standards or shared capacity. The stage's briefing, story and recap give it most of their attention.

The home decision always comes first, so the player sees its effect on standing (2.4.2) before going to the table. The campaign is in 4.1.

#### 2.4.2 Standing: how home sets the position

**Standing** (1 to 5, visible as a word) measures how far other countries take the UK seriously. It is recalculated after each home decision and each recap:

Standing = 0.35·GN + 0.25·X + 0.2·Alt + 0.2·(6 − D) + record, kept between 1 and 5. [CALIBRATE]

- **GN and X** make the UK credible: it regulates what it asks others to regulate, and it has the expertise to test and verify.
- **Alt and low D** give it leverage: a country that depends on one provider cannot easily push that provider's home government.
- **The record** is +0.25 for each commitment kept (up to +0.5) and −0.5 for each commitment breached (2.4.4), and it fades by 0.25 a stage towards 0.

| Word | Standing |
|---|---|
| Leading | 4 or more |
| Credible | 3 to 4 |
| Weak | 2 to 3 |
| Marginal | below 2 |

The player sees the word with its strongest and weakest parts: "Credible: your safety institute is respected, but reliance on one provider weakens your hand."

#### 2.4.3 What standing does at the table

| Effect | Rule [CALIBRATE] |
|---|---|
| **Reach** | The national share is 0.25 + 0.05·(Standing − 3): from 0.15 (Marginal) to 0.35 (Leading). It applies to every "(n)" effect, at home or at the table. |
| **Feasibility** | International options get +10 at Standing 3.5 or more, and −10 at 2 or less. |
| **Backing** | Each international option names what backs it at home: a stock level or a home option in place (for example "Backed by: enforceable safeguards at home, or X ≥ 3.5"). |

Backing has three states:

- **Backed:** +10 feasibility. The option card says what backs it.
- **Unbacked:** available but −10 feasibility. If it fails, Standing falls by 0.25 ("a hollow proposal").
- **Contradicted:** a home choice openly contradicts it, and it is **closed**, shown greyed with its reason in the same way as lock-in (3.9). For example: "Closed: the UK cannot ask others to accept binding tests it has not adopted at home." It reopens when a later home decision removes the contradiction.

#### 2.4.4 How the table binds home

A collective option that works or half works creates a **commitment**. A commitment is a programme with no upkeep (4.6), and it lasts until the end of the game or a breach.

- **Matching home options** (those that implement it) get +10 feasibility and cost 1 less Capacity, because the fear of acting alone has gone.
- **Contradictory home options** stay open, but choosing one is a **breach**: Standing −0.5 (in the record), GK −a little, and the commitment ends. The option card warns of it beforehand.

**Slower diplomacy, sped up by crises** (realism round, 16 December 2026). A new international agreement lands half its effect when signed and the rest at ratification, at the start of the next stage. Ratification fails if the commitment has since been broken or lapsed, or if world cooperation has fallen by more than 0.25 since signing. A tipping point met by a ready world ratifies every pending agreement at once. The player sees a signed agreement as "awaiting ratification" (`model/rules.yaml`, `diplomacy`).

**Domestic pledges** (realism round). The national strategy (D01) is a pledge: partnership, oversight or capability (redrafted 17 December 2026, `design/d01-redraft.md`). Later options that fit it get the matching bonus. Options that contradict it are a U-turn: standing falls by 0.25 and the groups the pledge pleased are let down. Pledges do not count towards standing or readiness, which are about international credibility (`content/commitments.yaml`).

#### 2.4.5 How the world sets home

The UK's conditions mostly follow the world's. Five channels carry this:

| From the world | To the UK | Rule [CALIBRATE] |
|---|---|---|
| **The scenario** | Adoption, power, dependency | **World pull:** before the loops run, A, P and D each move 20% of the way towards the current scenario's reference level (below). Between two scenarios, the average of the two. |
| Incentives (F) | Adoption, dependency, power | Through L3, L6 and L7 (3.4), which a strong race keeps running |
| Capability (Q) | Safety and harm | Capability developed anywhere raises the UK's hazard (consequence rules, 3.4) |
| Governance (G, GK) | Feasibility at home | Home options that impose safeguards or confront power get +10 when GK ≥ 3.5, and −10 when G ≤ 2.5 (the fear of competitive disadvantage). Commitments add to this (2.4.4). |
| Events | Everything named | Global events (EV01 to EV05, EV08) hit the UK as they hit everyone |

**Room to differ.** Domestic resilience buys the room to be different from the world. When Alt ≥ 3, the world pull is 10% instead of 20% (the bar was 3.5 until 17 December 2026, when it was lowered after the D01 batch test: it was reached in only 2–3% of games). This is the main way home choices protect the UK from a bad world.

**Scenario reference levels** (A, P and D are used for the world pull; safety, welfare and resilience are used only for the ending's comparison, 5.4). [CALIBRATE all]

| Scenario | Adoption | Power | Dependency | Safety | Welfare | Resilience |
|---|---|---|---|---|---|---|
| S1 Unrestrained acceleration | 4.5 | 4.5 | 4 | 1.5 | 2.5 | 2 |
| S2 Acceleration under governance pressure | 4 | 3.5 | 3.5 | 2.5 | 3 | 2.5 |
| S3 Dormant potential | 2.5 | 3 | 3 | 3 | 2.5 | 3 |
| S4 Managed development | 3 | 2.5 | 2.5 | 4 | 3.5 | 3.5 |
| S5 The expensive race | 3 | 3.5 | 3.5 | 2.5 | 2.5 | 2.5 |
| S6 Directed competition | 3 | 3 | 3 | 3.5 | 3 | 3 |
| S7 Ungoverned expansion | 4 | 4.5 | 4.5 | 2.5 | 2.5 | 2 |
| S8 Governed expansion | 4 | 2.5 | 2.5 | 3.5 | 4 | 3.5 |

#### 2.4.6 The loop between the levels

Put together, the two levels form a loop the player can learn to use: **home choices → standing → reach and backing at the table → the world's drivers → the scenario → world pull on the UK → home conditions → standing**. A player who neglects home goes to the table weak and is carried by the world. A player who builds at home but never goes to the table is a well-run country in a world it did not shape.

#### 2.4.7 Two results

The ending (section 5) reports **where the world ended** (the scenario, its route and its named ending) and **where the UK ended** (a national position, 5.4, and how the UK's outcomes compare with the world's).

### 2.5 Losing the post

The player loses the post when they lose the groups they depend on (2.6.6): Support stays below 1.5 for two recaps running, or two heavyweight groups are hostile at once. The world continues to the end of stage 6 without them (the engine's autopilot takes the lowest-cost option), and the ending separates their contribution from what came after.

### 2.6 The groups lobbying you

Decided by the owner on 15 December 2026: political capital is **not a single resource**. The player deals with groups that lobby them on each decision. Ignored, a group makes trouble; listened to, it helps. **Support is now the sum of these relationships**, not a pool to spend.

The groups are the actor groups of Version 2.0 (3.4) given a relationship with the player. They do not take decisions of their own; they react to the player's choices and to the state of the world.

#### 2.6.1 The six groups

| Group | Who, in the UK setting | What they want | Their weight rises when | Faces of |
|---|---|---|---|---|
| **Leading AI firms** | Frontier developers and the largest cloud providers, at home and abroad | Light rules, public contracts, compute and energy, access to talent | Power is concentrated (P) and the power asymmetry is high (A6) | L2, L6, L7 |
| **Challengers** | UK start-ups, open-source developers, smaller and alternative providers | Competition, interoperability, public compute | Alternatives are strong (Alt) | The counterforce to L6 and L7 |
| **The Treasury** | HM Treasury and the growth departments | Growth, value for money, limited financial exposure | Finances are weak (E low) | L2, L8 |
| **Safety and rights groups** | Safety researchers, civil-society and rights organisations, parts of the press | Safeguards, transparency, accountability | Harm is high (H) or the warning is serious or worse | L9 |
| **Workers and public services** | Unions, NHS and local-government managers, professional bodies | Jobs, adjustment support, services that work | Adoption is high (A), and after an economic disruption or service failure | L3, L9, L11 |
| **Allies and security** | Partner governments and the security and intelligence community | Alignment, commitments kept, capability against rivals | At table decisions; when cooperation (GK) or the strategic race (FS) is high | L4, L10 |

Groups are named in general terms. A story that names a real organisation follows the verification rule (2.1). [DECIDE: the six groups and their names]

#### 2.6.2 Relationship and weight

Each group has two numbers. [CALIBRATE all]

- **Relationship** (1 to 5, starting at 3): how the group feels about the player, shown as a word: **Ally** (4 or more), **Friendly** (3.5 to 4), **Neutral** (2.5 to 3.5), **Uneasy** (1.5 to 2.5), **Hostile** (below 1.5).
- **Weight** (0.5 to 2): how much the group matters now. It is 1, plus 0.25 for each point by which its driver in the table above is above 3 (or below, for the Treasury's E), kept between 0.5 and 2. Allies and security count 1.5 times at table decisions.

**Support** = the weighted mean of the six relationships, from 1 to 5. It keeps its place in the header and in the rules that use it (feasibility, 4.4; the lock-in exception, 3.9). Tapping it opens the groups sheet (6.1).

#### 2.6.3 How choices move relationships

Each option says **who it pleases and who it angers**. This replaces Version 3.1's Support costs.

- **Angered groups** lose a little, some or a lot at once, when the option is chosen. This is the price of crossing them, paid even if the option fails.
- **Pleased groups** gain a little if the option works or half works.
- **Failure:** the groups a failed option pleases lose a little, or some where the catalogue says so ("You backed a failure").
- **Drift:** at each recap, every relationship moves 0.1 towards 3, as memories fade. When legitimacy is high (Leg ≥ 3.5), safety and rights groups and workers gain 0.1 more.

#### 2.6.4 Lobbying in the briefing

Each briefing shows **who is lobbying you**: the two or three groups with the most at stake in this stage's decisions, ranked by weight, each with a one-line ask ("The Treasury: no new spending until the correction is over").

The player may **meet one group** per stage, for 1 Capacity. The meeting raises that relationship by a little and reveals something only that group knows:

| Group | What a meeting reveals for this stage |
|---|---|
| Leading AI firms | The true level of capability (Q), even under fog |
| Challengers | How strong the alternatives really are (Alt) |
| The Treasury | Financial exposure (E and the hidden Fin) |
| Safety and rights groups | Safety and accumulated harm, even under fog |
| Workers and public services | Welfare and adoption as people experience them |
| Allies and security | The exact chance of each collective option at this stage's table decision |

Meeting is optional. Its cost is time, the same Capacity that implementing options needs.

#### 2.6.5 Help and trouble

At each recap, an **Ally** gives help and a **Hostile** group makes trouble, each at most once every two stages. [CALIBRATE]

| Group | If an ally | If hostile |
|---|---|---|
| Leading AI firms | **Early access:** X +a little and D +a little (they share their models, and you rely on them more) | **Lobbying offensive:** options that confront power are 10 points less feasible next stage; E −a little (investment threatened) |
| Challengers | **Home-grown alternatives:** Alt +a little | **Exodus:** Alt −a little (start-ups sell out or leave) |
| The Treasury | **Room to spend:** next stage's Budget +1 | **Spending squeeze:** next stage's Budget −2 |
| Safety and rights groups | **Trusted scrutiny:** Leg +a little, and no fog next stage | **Public campaign:** Leg −a little, and a legal challenge pauses one programme for a stage |
| Workers and public services | **Willing adopters:** W +a little; programmes that support adjustment cost 1 less Budget | **Resistance in services:** options that raise adoption are 10 points less feasible next stage; W −a little |
| Allies and security | **Good word:** Standing +0.25; collective options +10 next stage | **Cold shoulder:** Standing −0.5; collective options −10 next stage |

The recap names the group and why: "The Treasury has run out of patience: three costly programmes and no growth."

#### 2.6.6 Losing the post

- At a recap where Support is below 1.5, the minister warns: "I need you to rebuild some bridges."
- The player is removed if Support is still below 1.5 at the next recap, or if two groups with weight 1.5 or more are hostile at the same recap.

#### 2.6.7 Capture: the groups and the framework

The groups make the framework's entrenchment felt at the minister's desk.

- The leading firms' weight grows with concentrated power (P, A6). Pleasing them is cheap early, and several of their favoured options raise P. That raises their weight, so crossing them later costs more Support. This is regulatory capture, and it is L6 and A6 seen from the inside.
- Listening to challengers builds alternatives (Alt), which raises their weight: a counter-coalition the player can grow.
- Safety and rights groups gain weight only once harm or warnings rise. Ignoring them early is cheap, which is why L9 tends to act late.

No strategy keeps every group friendly (test T16). The player chooses whose trouble to accept.

### 2.7 General elections (realism round, 16 December 2026)

General elections are held at the end of stage 2 (2028–29) and stage 5 (2034–35), on the five-year cycle, each in place of that stage's surprise. The second gives a late-arriving governed future a realistic way to be undone, by a new government letting commitments lapse.

**Public mood decides** (owner's choice, 17 December 2026; it replaced a mood built from three groups, welfare and trust, under which the post was never lost). Half is the UK's five measures, half how the six groups feel, each a weighted mean on the 1–5 scale:

| Measures (half) | Weight | Groups (half) | Weight |
|---|---|---|---|
| Public welfare | 0.35 | Workers and public services | 0.35 |
| Safety | 0.25 | Safety and rights groups | 0.20 |
| Financial health | 0.15 | Challengers | 0.15 |
| Resilience | 0.15 | Allies and security | 0.10 |
| Society's ability to choose | 0.10 | Leading AI firms | 0.10 |
| | | The Treasury | 0.10 |

Voters count for more than lobbies (owner's request, 17 December 2026): with the firms and the Treasury at 0.15 each and financial health at 0.25, a governance-first player was re-elected in 4% of first elections against about 65% for other aims, with no good reason. With these weights it is re-elected about as often as random play (about 4 in 10).

**It should be hard to lose an election, but not impossible, and the first should be harder to lose than the second** (owner's choice). Mood is tightly bunched (the middle half of games lie within about 0.15), so the bars are set from its measured spread:

| Election | Re-elected (EL01) | A new government (EL02) | Replaced by the new government | Losing, measured |
|---|---|---|---|---|
| First (end of stage 2) | 2.88 or more | 2.57 to 2.88 | below 2.57 | about 1 game in 200 with random play; almost none played with care |
| Second (end of stage 5) | 2.86 or more | 2.55 to 2.86 | below 2.55 | about 1 game in 33 with random play; 1 in 100 or fewer played with care |

Re-elected: every group warms a little, and the player chooses to spend the mandate on bold reform or to govern cautiously. A new government: the groups start afresh and the most recent programme ends; the player chooses to defend the UK's commitments (costing goodwill with the Treasury and the firms) or to let them lapse for a fresh start (a cost to standing, and cooperation falls for each lapsed commitment). Replaced by the new government: the player is the government's adviser, not a politician, so this is told as the incoming ministers blaming the old AI policy and bringing in their own adviser (owner's choice, 17 December 2026); the world plays on without the player (2.5).

### 2.8 Windows for radical action (owner's request, 17 December 2026)

For most of the decade the boldest controls on frontier AI are politically unthinkable. A **window** opens at the end of a stage when the world's political will (GP) is 3.25 or more and, in that stage or the one before, a shock has hit (a major AI incident, TP01; talks on frontier limits, TP03; a public turning point, TP05; the emergency, EV10) or harm (H) has reached 2.5. It stays open for the next two stages, and can open again. While it is open, a fourth, **radical** option appears at D04 (a verified halt above a threshold), D10 (control frontier AI like dual-use goods) and D12 (an international AI authority with inspectors), and TP03 and EV10 offer radical responses (also open when GP is 3.25 or more at the time). A working halt or authority cuts all three of the race's incentives, the scientific one included (tighter restrictions on research, less funding for frontier work), because the pull of the race follows its strongest incentive (owner's choice, 17 December 2026). The briefing announces it ("The mood has shifted"), the option cards mark it, and the recap and the debrief tell when it opened and closed. Radical options cut the race's incentives far more than any other choice, and are the main route to the pause futures (S3, S4), but they are hard, depend on readiness and backing, and carry real costs. Measured with random play, a window opens in about 79% of games in the sprint, 41% in deeper trust, 24% in the wall, 18% in the power crunch and 12% in thin cooperation (`design/radical-action.md`; `rules.yaml` `radical`).

---

## 3. The world model

### 3.1 Overview

Each stage, the state of the world activates feedback loops. The loops compete to move the three drivers and the accumulated consequences, tilted by the asymmetries. Player decisions and events change the state directly, reduce or raise asymmetries, and open or close options. The drivers place the world in one of eight scenarios; the history of places and consequences shapes the ending.

### 3.2 State variables

All world variables use one scale, **1 to 5**. Resources use units. Arrows show which direction is good for the mandate (↑ higher is better, ↓ lower is better, ○ neither).

**Drivers and their components** (global; aggregation formulas from Version 2.0, configurable)

| Driver | Components (start) | Aggregation | Start |
|---|---|---|---|
| C. Scientific and material constraints ○ | CS scientific barriers 3.5; CM material constraints 4 | C = 0.7·max(CS, CM) + 0.3·min(CS, CM) | 3.85 |
| F. Frontier advancement incentives ○ | FC commercial 5; FS strategic 5; FO scientific and other 4 | F = 0.7·max + 0.3·mean | 4.9 |
| G. Governance potential (global) ↑ | GP political will 3; GI institutional capacity 2.5; GK international cooperation 2; GT technical governability 2.5; GL regulatory leverage 2 | G = 0.6·mean + 0.4·min | 2.24 |

**Accumulated consequences**

| Variable | Scope | Start | Direction |
|---|---|---|---|
| Q accumulated frontier capability | global | 2.5 | ○ (raises both benefits and hazard) |
| H accumulated harm (never falls) | national, with global events | 1 | ↓ |
| Fin financing availability (hidden) | global | 4 | ○ |
| A AI adoption | national | 3 | ○ |
| P concentration of power | national | 3 | ↓ |
| D technological dependency | national | 3 | ↓ |
| GN domestic governance potential | national | 3 | ↑ |
| X independent public expertise (hidden) | national | 2 | ↑ |
| Alt alternative-provider capacity (hidden) | national | 2 | ↑ |
| Leg institutional legitimacy (hidden) | national | 3 | ↑ |

**Outcomes** (national, visible)

| Variable | Start | Direction | How it moves |
|---|---|---|---|
| S safety and security | 3 | ↑ | towards how well safeguards match capability (3.4) |
| W public welfare | 3 | ↑ | towards what adoption achieves, given adjustment, harm and finances (3.4) |
| R resilience | 3 | ↑ | towards alternatives, low dependency and expertise (3.4) |
| E financial and resource health | 3 | ↑ | by loops, decisions and events, and towards what adoption achieves for the economy (3.4) |
| V societal agency (derived) | from the others | ↑ | calculated each stage (3.9) |

**Asymmetries** (1 to 5; higher tilts the terrain more towards growth and entrenchment)

| Asymmetry | Start | Why [CALIBRATE] |
|---|---|---|
| A1 Speed | 4 | Change outpaces oversight today |
| A2 Collective action | 4 | Cooperation is partial (GK 2) |
| A3 Reversibility | 3.5 | Commitments are building, not yet locked in |
| A4 Incentives | 4 | Strong commercial and strategic incentives (F 4.9) |
| A5 Information | 4 | Evaluation methods have important limits (GT 2.5) |
| A6 Power | 3.5 | Concentration is significant (P 3) |

**The player** (resolves Version 2.0's two scales)

| Resource | Start | Each new stage |
|---|---|---|
| Support, 1 to 5: derived, the weighted mean of six group relationships (2.6) | 3 | Not refilled: relationships drift towards 3 (2.6.3) |
| Budget, units | 8 | +4, × E/3, rounded |
| Capacity, units | 5 | restores to 4 + (GN − 3), rounded, at least 2 |

**One pool (owner's decision, 16 December 2026).** Budget and Capacity are merged into one resource, Resources, because the second pool added complexity without useful choices. An option's price is its Budget and Capacity costs below added together. Resources start at 10; each new stage adds 6 + (E − 3) + (GN − 3), rounded, and what is not spent carries over up to 12. A player may back an option with up to two steps of 2 extra Resources, each step raising its chance of working by 15 points (`model/rules.yaml` `resources.merged` and `boost`; 1 Resource for 10 points until 17 December 2026, when a careful player backed 97% of choices) [CALIBRATE]. The catalogue keeps the two costs, so the split can return.

Costs in Budget and Capacity are low 1, medium 2, high 3 units. Paying a cost takes effect at once. Support is not spent: options please and anger groups (2.6.3). Each option's groups are in the catalogue (4.7).

**International cooperation** is one variable, GK, a component of G (Version 2.0's separate K is merged into it).

### 3.3 The stage cycle

1. **Briefing** (observe): the three contests, the strongest loops, what changed because of earlier choices.
2. **Two decisions, home then the table** (2.4.1): pay the cost, roll the outcome (4.4), apply effects; standing is recalculated after the home decision. The world pull (2.4.5) applies at the start of step 4.
3. **A possible surprise** (one draw per stage; 4.8).
4. **The loops run** (3.4): each loop's strength is computed, tilted and applied.
5. **Consequences update:** outcomes move towards their targets; harm accumulates; drivers, agency and warnings are recalculated.
6. **Recap:** the map (where the world moved), programme upkeep and review, routes opened or closed, a ledger entry for each significant change.

### 3.4 The feedback loops (the core update)

**Activation.** Each loop has conditions on the state. A condition "X high" scores s = (X − 2.5)/2 and "X low" scores s = (3.5 − X)/2, each kept between 0 and 1. A loop's activation is a = ½·min(s) + ½·mean(s), so all conditions must hold for a strong loop. [CALIBRATE]

**Tilt.** Growth and entrenchment loops are multiplied by 1 + 0.1·(Aj − 3); correction and renewal loops by 1 − 0.1·(Aj − 3), where Aj is the level of the asymmetry that tilts that loop. At the start (asymmetries around 4), growth and entrenchment run about 10% stronger and correction and renewal about 10% weaker. [CALIBRATE]

**Strength.** After tilt: below 0.1 none, below 0.35 weak, below 0.65 moderate, otherwise strong. This is what the briefing reports.

**Effects.** Each loop moves its variables by (coefficient × strength) each stage. [CALIBRATE all coefficients]

| Loop | Family | Active when | Moves (coefficient) | Contest | Tilted by |
|---|---|---|---|---|---|
| L1 Technological acceleration | Growth | F high; Fin high | Q +0.4·T; CS −0.2·T; FC +0.1 (T = scientific tractability, 3.6) | Acceleration vs limits | A1 |
| L2 Financial and expectational reinforcement | Growth | FC high; Fin high | FC +0.2; Fin +0.2; E −0.05 (exposure builds; −0.15 until 17 December 2026, as most of the race's money is private) | Competition vs returns | A4 |
| L3 Technological adoption | Growth | Q high; A high | A +0.3; FC +0.1; D +0.1 × (Alt low score) | (national terrain) | A1 |
| L4 Competitive escalation | Entrenchment | FS high; GK low | FS +0.2; GK −0.15 | Competition vs returns; entrenchment vs renewal | A2 |
| L5 Governance erosion | Entrenchment | F high; GL low | GP −0.15; GL −0.1; GN −0.1 | Entrenchment vs renewal | A4 |
| L6 Power accumulation | Entrenchment | A high; P high; Alt low | P +0.25; GL −0.1; Leg −0.05 | Entrenchment vs renewal | A6 |
| L7 Dependency accumulation | Entrenchment | A high; Alt low | D +0.25; Alt −0.1; X −0.05 | Entrenchment vs renewal (operational) | A3 |
| L8 Limits, bottlenecks and diminishing returns | Correction | C high, or FC high while Q rose little last stage | Economic face: FC −0.25; FO −0.1; Fin −0.15. Technological face: CS +0.1·(1.2 − T); CM −0.1 (responses address limits) | Acceleration vs limits; competition vs returns | A4 |
| L9 Harm-induced governance response | Correction | H high, or the warning level is serious or worse; Leg high | GP +0.25; GT +0.15; GN +0.15; S +0.1 | Entrenchment vs renewal | A5 |
| L10 Cooperative governance | Renewal | GK above 2 (scored (GK − 2)/2); H or Q high (shared concern) | GK +0.25; FS −0.15 | Competition vs returns; entrenchment vs renewal | A2 |
| L11 Institutional legitimacy and capability | Renewal | GN high; W high; Leg high | GI +0.2; GN +0.15; Leg +0.15; X +0.1 | Entrenchment vs renewal | A1 |

The **operational distinctions** of Version 2.0 hold: L1 is real progress and L2 is money and expectations; L4 is rivalry and L5 is institutional erosion; L6 is control and L7 is reliance; L8 is technological and economic correction and L9 is political; L10 is cooperation between actors and L11 is renewal of institutions.

**Consequence rules** (after the loops, each stage) [CALIBRATE]

- **Safeguards** = mean(GT, X, GN). Safety moves 30% of the way towards 3 + (Safeguards − Q), kept between 1 and 5.
- **Harm** rises by 0.2 × max(0, Q − Safeguards) × A/5, plus event harm. It never falls.
- **Welfare** moves 30% of the way towards 3 + (A − 3)·(adjustment − 2.5)/2 − 0.3·(H − 1) − 0.5·max(0, 2.5 − E), where adjustment = mean(GN, Leg). Adoption helps welfare only where adjustment is good.
- **Resilience** moves 30% of the way towards mean(Alt, 6 − D, X).
- **Public finances** move 20% of the way towards 2.5 + 0.5 × (A − 3): they recover when AI is widely used, as productivity and tax receipts grow (owner's choice, 17 December 2026). Before this rule nothing let them recover, and they ended around 1.5 in almost every game, which also cut Resources, welfare and the vote.

**Actors as narrative.** The autonomous actor groups of Version 2.0 (leading firms, alternative providers, investors, foreign governments, domestic institutions, citizens) appear in briefings as the faces of the loops, and as the six groups lobbying the player (2.6): "A leading developer raised investment despite poor returns; it fears a rival breakthrough" explains a strong L4. They have no decision equations in the first version (Version 2.0's M09 to M12 are deferred).

### 3.5 The three contests (how the drivers move)

| Contest | Driver | Pushing it one way | Pushing it back | Briefing question |
|---|---|---|---|---|
| Acceleration versus limits | Constraints C | L1 lowers CS | L8's technological face raises CS | Can progress beat its limits? |
| Competition versus diminishing returns | Incentives F | L2, L4 raise FC and FS | L8 lowers FC and FO; L10 lowers FS | Will the race outlast its returns? |
| Entrenchment versus renewal | Governance G | L4, L5, L6 lower GK, GP, GL | L9, L10, L11 raise GP, GT, GK, GI | Can society keep the power to steer? |

Each briefing reports each contest as one line ("Limits are holding", "The race is weakening", "Renewal is gaining ground") with the net direction of its driver.

### 3.6 The scientific environment

At the start, each game draws a **hidden level of scientific tractability** T (decided): **tractable** (T = 1.2), **persistent constraints** (T = 0.6) or **uneven** (T alternates 1.2 and 0.6 every two stages). This makes S1 conditional on tractability, as the framework states. The player sees only evidence (how much capability rose).

**Tractability can change** (decided): a frontier breakthrough (EV01) raises T by 0.3, up to 1.5, for the rest of the game, so a persistent-constraints world can open up. [CALIBRATE the size]

### 3.6a Start worlds

Decided by the owner on 15 December 2026 (after the start study, `start-study.md`). This replaces the earlier draft of this section, in which each game drew random starting values.

- **A chosen set of named start worlds,** five or more (ten would be welcome if it costs nothing else). A game starts in one of them, either at random or chosen by the player or a facilitator.
- **Realism matters.** Every start world is close to the real world today. The UK's own conditions match the real UK in every start. Only values that are genuinely unknown today differ between start worlds (for example scientific barriers, investors' patience, how well evaluation works).
- **The start constrains the destination.** Each start world can be steered to a few endings, not all of them, and different start worlds bring different combinations of endings into play.
- **Endings are the six principal futures** (S1, S2, S5, S6, S7, S8). Dormant potential (S3) and managed development (S4) are transitions the world can pass through, not endings to aim for (F4).
- **"Steer" means the player's decisions give a decent chance** of ending there: a player aiming at that ending reaches it in a fair share of games, not by rare luck. [CALIBRATE: proposed 25% for a player aiming at it, in the build plan's start search]
- **Each start world reaches at least three endings; between them they reach all six** (tests T5 and T17).
- **Selected surprises can open possibilities** (4.8): plausible, interesting and influential events that change which futures a start world can reach.
- **The player knows which start world they are in,** for now. Its description is part of the opening briefing.
- **Tuning stays faithful to the framework** (1.2): any change to loops or surprises made to open endings must match the framework's description of them.
- **The UK's influence on the world is small** (decided 15 December 2026): it works mainly through initiating collaboration (collective options) and being an example (standing). The national share is not raised to open endings, and the world's renewal loops depend on world conditions, not the UK's.
- **Good governance endings are reachable from some start worlds despite the structural advantage of growth and entrenchment** (decided 15 December 2026), through **planned tipping-point events**: chance events, designed into the game, that can tip the world when it is prepared for them (4.8).

The start worlds themselves (their values and descriptions) come from a search within realistic ranges, recorded in `start-study.md`, and will live in `content/starts.yaml`. Until then the model can still draw values within the ranges in `content/world.yaml` (`uncertain:`), used only for testing.

### 3.7 Scenario location

Each driver is **low** at 2.5 or below, **high** at 3.5 or above, and **intermediate** between. The scenario is set by the high and low states:

| Scenario | C | F | G | Core description (framework) | Dominant loops (framework) | Plausibility (framework, narrative only) |
|---|---|---|---|---|---|---|
| S1 Unrestrained acceleration | Low | High | Low | Rapid capability advancement and intense competition overwhelm weak governance. | L1, L2, L4–L6 | Very high (conditional on tractability) |
| S2 Acceleration under governance pressure | Low | High | High | Rapid advancement coexists with strong governance efforts that may or may not be sufficient. | L1, L4, L9–L11 | Moderate |
| S3 Dormant potential | Low | Low | Low | Further advancement is feasible, but incentives and governance remain weak. | Weak growth and renewal | Very low |
| S4 Managed development | Low | Low | High | Further advancement is feasible, but incentives are weak and governance strong. | L9–L11 | Low |
| S5 The expensive race | High | High | Low | Competition and investment persist despite substantial scientific and material constraints. | L2, L4, L5, L8 | Very high |
| S6 Directed competition | High | High | High | Strong governance attempts to manage persistent constraints and technological competition. | L4, L8–L11 | Moderate |
| S7 Ungoverned expansion | High | Low | Low | Frontier advancement slows, but adoption, power and dependency continue growing. | L3, L6–L8 | High |
| S8 Governed expansion | High | Low | High | Frontier advancement slows while effective governance shapes continued innovation and adoption. | L3, L8–L11 | Moderate |

A driver in the intermediate band places the world **between** two scenarios: the nearest by distance, with a blended briefing. The start (C 3.85, F 4.9, G 2.24) is S5, as the framework expects. The location is recorded every stage; this history is the route.

### 3.8 Routes and their asymmetry

The framework says routes are not equally accessible both ways. In this model that comes from accumulated conditions, not from a separate rule: power, dependency and capability built up on the way out keep the entrenchment loops (L6, L7) running and raise the cost of confronting them (3.9), so the way back needs more governance effort. The simulation tests check this (section 9, T7). The framework's **particularly important trajectories** are the route narratives used in briefings and endings: S5 → S1, S1 → S5, S5 → S7, S5 → S6 → S8, S5 → S7 → S8, S2 → S1, S6 → S5, S8 → S7, S7 → S1 and S8 → S2.

### 3.9 Societal agency and lock-in

**Agency** is calculated each stage, with the same complementarity as governance potential (a single weak element holds it down):

V = 0.6·mean(6 − P, 6 − D, GN, Alt, 6 − H) + 0.4·min(6 − P, 6 − D, GN, Alt, 6 − H). [CALIBRATE]

**Lock-in closes options.** The player experiences agency as which options remain open.

| Lock-in | Measure | At 4 or more | At 4.5 or more |
|---|---|---|---|
| Political (losing the power to choose) | P | Options that confront concentrated power (D05-B, D10-A, D11-B) are 20 points less feasible | Those options are closed, unless Support is 4 or more, or the coalition commitment exists (D06-B) |
| Operational (losing the practical ability) | D | Options that need switching (D07-B, D09-B) cost 1 more Budget | Those options are closed |

**Renewal reopens them.** When GN and Leg are both 3.5 or more, both thresholds rise by 0.5. A closed option is shown greyed out with its reason, and the recap reports routes closed and reopened. [CALIBRATE thresholds]

### 3.10 The precipice

A warning level is set each stage from capability, safeguards and deployment [CALIBRATE]:

| Warning | When | Effect |
|---|---|---|
| Limited concern | Q < 3, or Q − Safeguards < 0 | none |
| Serious concern | Q ≥ 3 and Q − Safeguards ≥ 0.5 | Shown on the map; activates L9 (anticipated harm) |
| Critical concern | Q ≥ 4 and Q − Safeguards ≥ 1, or the world is in S1 with S < 2.5 | As above; the ending's first measure is critical |
| Emergency | Critical for two stages running | An emergency response is offered as a surprise |

In S1 and S2 the warning rises one level, since the framework places existential risk there. Warnings persist when the world leaves S1 or S2 if capability stays high. **There is no catastrophe probability.** A catastrophic ending exists only in an explicitly hypothetical **stress-test mode**, whose assumptions are shown to the player (decided: warnings only in the first version; the stress-test mode comes later).

### 3.11 How each asymmetry tilts the terrain and how policy reduces it

| Asymmetry | Tilts | Also shows itself as | Reduced by (examples) |
|---|---|---|---|
| A1 Speed | L1, L3 up; L11 down | At 4 or more, new programmes take one stage to become operational | D01-B set the terms |
| A2 Collective action | L4 up; L10 down | Collective options are 10 points less feasible at 4 or more | D04-A, D06-B, D12-B (agreements) |
| A3 Reversibility | L7 up | Ending a programme or leaving a commitment costs its upkeep again | D05-C, D06-C, D09-B, D10-A, D11-B |
| A4 Incentives | L2, L5 up; L8 down | | D03-A, D07-C, EV09 response B |
| A5 Information | L9 down | At 4 or more, capability, safety and harm are shown as ranges (fog) | D01-B, D02-A, D02-C, D04-B, D09-C |
| A6 Power | L6 up | Options confronting power are less feasible (3.9) | D05-B, D06-B, D07-B, D08-A, D10-A, D11-B, D11-C |

Some options raise an asymmetry (for example strategic champions, D05-A, raise A6; a joint ban on Chinese models, D08-C, raises A2). Asymmetries change by the amounts in the option catalogue, kept between 1 and 5.

---

## 4. Stages and decisions

### 4.1 The campaign

Six stages over about ten years. Each stage has a decision at home and then one at the table (2.4.1), a possible surprise, and programme upkeep.

| Stage | Years | Theme | At home | At the table |
|---|---|---|---|---|
| 1 | 2027 | Choosing the UK's stance | D01 The UK's AI strategy | D02 The G20 presidency |
| 2 | 2028–29 | Frontier safeguards | D03 Frontier safeguards | D04 International safety standards |
| 3 | 2030–31 | Competition and alliances | D05 Market structure | D06 Alliances and coalitions |
| 4 | 2032–33 | Compute and investment | D07 Compute and investment | D08 Open models from China |
| 5 | 2034–35 | Dependency and resilience | D09 Procurement and resilience | D10 Cross-border resilience and provider accountability |
| 6 | 2036 | Renewal and settlement | D11 Institutional renewal | D12 Strategic settlement |

Decided on 15 December 2026; this replaces Version 3.1's campaign. Every table decision has at least one collective option and one national alternative, so the player can always decline to commit. Version 3.1's finance and adjustment decisions are no longer scheduled: their choices become responses to surprises (EV02 and the new EV09). The catalogue (4.7) gives each option's old number.

### 4.2 Adaptive context

The topics are fixed; their framing follows the world. Each decision's briefing has a variant for three kinds of world, and a tone for strong or weak governance:

| World | Locations | Example (stage 2) |
|---|---|---|
| Accelerating | C low: S1, S2, S3, S4 | New capabilities challenge existing safeguards. |
| Expensive race | C high, F high: S5, S6 | Infrastructure commitments rise despite limited progress. |
| Expansion | C high, F low: S7, S8 | Existing technologies generate practical opportunities. |

Version 2.0's table of stage variants (stages 2 to 6) is adopted as the source for these lines. Strong governance (G ≥ 3.5) changes the tone and the feasibility of options, not the hazards.

### 4.3 What every option has

| Field | Meaning |
|---|---|
| Label, backers, case, price | As in the current engine; the price must match the effects |
| Cost | Budget (B) and Capacity (C) in units |
| Pleases and angers | The groups it pleases (a little, if it works or half works) and angers (a little, some or a lot, at once) (2.6.3) |
| Feasibility | A base level and modifiers (4.4) |
| Collective | Whether it is an international option (full effect on global components when it succeeds; depends on GK and A2) |
| Availability | When lock-in closes it (3.9) |
| Effects | What changes if it works, half works or fails. Half works gives half the works effects unless stated. Effects use the scale a little 0.25, some 0.5, a lot 1.0 |
| Asymmetries | Which it reduces or raises |
| Programme | Whether it creates an ongoing programme (4.6) |

### 4.4 Feasibility

| Level | Works | Half works | Fails |
|---|---|---|---|
| High | 60% | 30% | 10% |
| Moderate–high | 50% | 35% | 15% |
| Moderate | 40% | 40% | 20% |
| Low–moderate | 30% | 40% | 30% |
| Low | 20% | 40% | 40% |

Each modifier of +10 points moves 10 points from "fails" to "works" (from "half works" once "fails" reaches 5%); each −10 does the opposite (until "works" reaches 10%). The player sees a chance word (Very likely, Likely, Even, Unlikely, Long shot) from the "works" figure; the learning mode also shows the numbers. [CALIBRATE]

Common modifiers: +10 when X ≥ 3.5 for technical options; +10 when Support ≥ 4 for options needing approval; −10 for each hostile group with weight 1.5 or more that the option angers; −10 for each lock-in at 4 or more that an option confronts; ±10 for GK at 3.5 or more, or 2 or less, on collective options; −10 for collective options when A2 ≥ 4. International options also take the standing and backing modifiers (2.4.3); home options take the world-governance and commitment modifiers (2.4.4, 2.4.5).

### 4.5 Implementation outcome and substantive effect

Works, half works and fails describe **implementation**. Whether the policy helps depends on the world, through the loops and consequence rules: a successful provider partnership raises adoption and dependency, and whether that becomes welfare or lock-in depends on alternatives and adjustment. This is how a policy that "works" can still prove poorly suited.

### 4.6 Programmes (simplified for the first version)

Options marked as programmes create an institution, contract or commitment.

- **Under development:** for one stage when A1 ≥ 4, otherwise operational at once.
- **Operational:** applies its ongoing effect each stage (listed in the catalogue).
- **Upkeep:** 1 Budget per stage. Unpaid, it erodes: its ongoing effect stops and its stock falls by 0.1 per stage.
- **Review:** at each recap the player may keep or end each programme. Ending one costs its upkeep once more when A3 ≥ 3.5 (exit costs). Since 16 December 2026 (owner's decision) this happens in the stage briefing, not on a screen of its own: each programme shows what it adds each stage and its upkeep, and ending it disappoints the groups its option pleased (relationship −0.25).

(Decided: programmes are in the first version, in this simplified form.)

### 4.7 The option catalogue (provisional effects)

**Groups** (2.6) are shortened in the catalogue: **Firms** (leading AI firms), **Challengers**, **Treasury**, **Safety** (safety and rights groups), **Workers** (workers and public services) and **Allies** (allies and security). **Pleases** gain a little if the option works or half works. **Angers** lose the amount shown as soon as the option is chosen. If an option fails, the groups it pleases lose a little; "supporters −some" in the Fails column marks a heavier loss. Every option angers at least one group.

Effects are written as + or − with a little (0.25), some (0.5) or a lot (1.0). "(n)" marks a global component reached only as the national share (2.4.3) unless collective. All values [CALIBRATE]. The backers, cases and prices are Version 2.0's where an option comes from it; those of new options are written in phase 2 with the outcome stories.

Decisions are numbered in campaign order: each stage's home decision is odd and its table decision even. Where an option comes from Version 3.1, its old number is given in brackets.

**Columns.** In home decisions, **At the table** says which international options the choice backs or contradicts (2.4.3). In table decisions, **Backing** says what backs the option at home, and what contradicts it and closes it. "In place" means the option worked or half worked.

**Commitments** (2.4.4). A collective option that works or half works creates the commitment named in its row.

| Commitment | Created by | Matching options (+10, 1 less Capacity) | Breaches (Standing −0.5, GK −a little, commitment ends) |
|---|---|---|---|
| Testing network | D02-A | D03-A | D03-C |
| Safety standards | D04-A, D04-D | D11-B | EV01 response A, EV05 response A |
| Alliance | D06-A | D07-A, D08-C | D08-A |
| Coalition | D06-B | D07-B, D09-B, D11-B | D07-A |
| Open standards | D02-C | D03-A, D05-C, D06-B, D09-B | D09-A |
| Accountability compact | D10-A, D10-D | D11-B | EV07 response A |
| Partnership pledge | D01-A | D03-C, D05-A, D07-A, D09-A, D12-A | D03-A, D05-B |
| Oversight pledge | D01-B | D03-A, D05-B, D07-C, D09-B, D11-B | D03-C, D05-A |
| Capability pledge | D01-C | D05-C, D07-B, D09-C | D07-A, D09-A |
| Settlement | D12-B, D12-D | (the game ends) | none |

A breach is never closed in advance: the option card warns "This breaks the UK's commitment to …" and the player may go ahead.

#### Stage 1 (2027): choosing the UK's stance

**D01 The UK's AI strategy** (home; redrafted 17 December 2026 from the analysis of the UK AI debate, `design/d01-redraft.md`: three rival answers to how the UK gets AI's benefits while keeping a hand on it, each paying a different cost)

| Option | Cost | Feasibility | Works | Fails | Pleases | Angers | Also | At the table |
|---|---|---|---|---|---|---|---|---|
| A Work with the big firms (old D01-A and D01-C) | B1 C1 | Moderate–high | A +some; W +a little; E +a little; D +a little | D +a little; E −a little; supporters −some | Firms; Treasury; Allies | Safety (some) | No programme. Commitment: partnership pledge | Backs D06-A |
| B Set the terms (old D01-B, recast around the Commons committee's AI Safety and Security Bill) | B1 C2 | Moderate–high | GN +some; S +a little; Leg +a little; GT (n) +a little | A −a little; supporters −some | Safety; Workers | Firms (a lot) | Reduces A1 by 0.5 and A5 by 0.5. Programme: AI oversight in law (ongoing: GN +0.1). Commitment: oversight pledge | Backs D02-A and D04-B |
| C Build British capability (new) | B3 C1 | Moderate | Alt +some; X +a little; D −a little; E −a little; GL (n) +a little | E −some | Challengers | Treasury (some); Firms (a little) | GL is bargaining power: a country that can walk away sets terms that carry weight. Programme: British AI capability (ongoing: Alt +0.1). Commitment: capability pledge | Backs D02-C |

**D02 The G20 presidency** (table; recast 17 December 2026 at the owner's review, `design/d02-d09-redraft.md`: what a presidency really agrees, signals and mandates, with three priorities that each move the needle: safety, growth, and sovereignty and openness. Money, the hardest ask at any G20, appears through backing)

| Option | Cost | Feasibility | Works | Fails | Pleases | Angers | Also | Backing |
|---|---|---|---|---|---|---|---|---|
| A The Manchester Compact (safety) | C3 | Low–moderate | GT +some; GK +a little; GP +a little; X +a little | GK −a little | Safety; Allies | Firms (some) | Collective. Reduces A5 by 0.5. Commitment: testing network | Backed by D01-B in place, or X ≥ 3 |
| B An AI productivity agenda (growth) | B1 C1 | High | A +some; E +a little; FC (n) +a little | none | Firms; Treasury; Allies | Safety (some) | National: the UK champions it and asks no one to commit | none needed |
| C The right to switch (sovereignty and openness) | C2 | Moderate | GL +some; GK +a little; Alt +a little; D −a little | GK −a little | Challengers; Allies | Firms (some) | Collective. Reduces A6 by 0.5. Commitment: open standards | Backed by D01-C in place, or Alt ≥ 2.5 |

#### Stage 2 (2028–29): frontier safeguards

**D03 Frontier safeguards** (home; old D04-A and B, and a new C)

| Option | Cost | Feasibility | Works | Fails | Pleases | Angers | Also | At the table |
|---|---|---|---|---|---|---|---|---|
| A Enforceable safeguards (old D04-A) | C3 | Moderate (+10 if X ≥ 3.5; −10 if P ≥ 4) | GN +some; S +some; GT (n) +a little | supporters −some | Safety | Firms (a lot) | Reduces A4 by 0.5 | Backs D04-A and D04-D |
| B Voluntary commitments (old D04-B) | C2 | High | S +a little | none | Firms | Safety (a little) |  | Contradicts D04-A |
| C Light-touch, pro-innovation regime (new) | B1 | High | A +some; FC (n) +a little; S −a little | Leg −a little | Firms; Challengers; Treasury | Safety (some) | Raises A4 by 0.25 | Contradicts D04-A |

**D04 International safety standards** (table; new, grown from old D04-C)

| Option | Cost | Feasibility | Works | Fails | Pleases | Angers | Also | Backing |
|---|---|---|---|---|---|---|---|---|
| A Binding reciprocal standards | C2 | Low–moderate | GP +some; GK +some; GT +a little; FS −a little | GK −a little; supporters −some | Allies; Safety | Firms (some); Challengers (a little) | Collective. Reduces A2 by 1. Commitment: safety standards | Backed by D03-A in place. **Closed** after D03-B or D03-C: "The UK cannot ask others to accept binding rules it has not adopted at home." |
| B Common evaluation methods | C2 | Moderate | GT +some; GK +a little | none | Safety; Allies | Firms (a little) | Collective. Reduces A5 by 0.5 | Backed by the testing network or open standards commitment, or D01-B in place |
| C Stay outside and keep flexibility | none | High | FC (n) +a little; A +a little | none | Firms; Treasury | Allies (some); Safety (a little) | National. Raises A2 by 0.5 | none needed |
| D A verified halt above a threshold (radical: shown only while a window for radical action is open, 17 December 2026) | C3 | Low | FS −a lot; FC −some; FO −some; GT +some; GK +some | GK −some; FS +a little | Safety; Workers | Firms (a lot); Allies (some) | Collective. Reduces A2 by 1 and A4 by 0.5. Commitment: safety standards | Backed by the testing network or open standards commitment, or D03-A in place |

#### Stage 3 (2030–31): competition and alliances

**D05 Market structure** (home; old D06)

| Option | Cost | Feasibility | Works | Fails | Pleases | Angers | Also | At the table |
|---|---|---|---|---|---|---|---|---|
| A Strategic champions (old D06-A) | B3 | Moderate–high | A +some; P +some; FS (n) +a little | E −a little; P +a little | Firms; Allies | Challengers (some) | Raises A6 by 0.5 | Backs D06-A; contradicts D06-B |
| B Competition enforcement (old D06-B) | C3 | Moderate | P −some; Alt +a little; GL (n) +a little | supporters −some | Challengers | Firms (a lot) | Reduces A6 by 1. Political lock-in applies | Backs D06-B |
| C Open and interoperable market (old D06-C, recast around openness 17 December 2026) | C2 B2 | Moderate | D −some; Alt +some; FC (n) −a little; GT (n) −a little | none | Challengers | Firms (some) | Reduces A3 by 0.5. Open models cut both ways for the race: a brake, because open models shrink the profits that pay for racing and distillation means the leaders cannot keep its full reward (FC) and less dependence leaves governments freer to rein them in (D, Alt); and a spread of capability that cannot be recalled and is harder to govern (GT). Small and opposite | Backs D06-B |

**D06 Alliances and coalitions** (table; old D05)

| Option | Cost | Feasibility | Works | Fails | Pleases | Angers | Also | Backing |
|---|---|---|---|---|---|---|---|---|
| A Strategic alliance with a leading power (old D05-A) | none | Moderate–high | GK +a little; A +a little; D +a little; FS +a little | none | Allies; Firms | Safety (some) | Collective. Commitment: alliance | Backed by D01-A or D05-A in place, or A ≥ 3.5 |
| B A middle-power coalition for open AI (old D05-B, recast 17 December 2026) | C3 | Low–moderate | GK +some; GL +some; Alt +a little | GK −a little; supporters −some | Safety; Challengers | Allies (some); Firms (a little) | Collective. Reduces A2 by 1 and A6 by 0.5. Commitment: coalition | Backed by D05-B or D05-C in place, the open standards commitment, or GN ≥ 3.5. **Closed** after D05-A: "The UK cannot argue against concentration while building its own champions." |
| C Go it alone: national capability (old D05-C) | B3 | Moderate | Alt +some; D −some | E −a little | Challengers | Allies (some); Treasury (a little) | National. Reduces A3 by 0.5. Programme: national capability (ongoing: Alt +0.1) | none needed |

#### Stage 4 (2032–33): compute and investment

**D07 Compute and investment** (home; old D03-A and B, and old D07-B)

| Option | Cost | Feasibility | Works | Fails | Pleases | Angers | Also | At the table |
|---|---|---|---|---|---|---|---|---|
| A Major provider partnership (old D03-A) | B2 | High | A +some; D +some; P +a little; CM (n) −a little | E −a little | Firms; Treasury | Challengers (some); Workers (a little) | Raises A3 by 0.5. Programme: provider contract (ongoing: D +0.1) | Backs D08-C |
| B Public and competitive compute (old D03-B) | B3 C3 | Moderate | Alt +some; D −a little; P −a little | E −a little | Challengers; Safety | Treasury (some); Firms (a little) | Reduces A6 by 0.5. Operational lock-in applies. Programme: public compute (ongoing: Alt +0.1) | none |
| C Conditional public finance (old D07-B) | C2 | Moderate–high | E +some; Fin (n) −a little | none | Treasury | Firms (a little) | Reduces A4 by 0.5. Sets "conditional finance" (protects against EV04) | none |

**D08 Open models from China** (table; new, 16 December 2026, at the owner's request, replacing "Chips, compute and access": whether countries should use Chinese open-weight models. It sets society's ability to choose, through alternatives and dependence, against safety and the alliance)

| Option | Cost | Feasibility | Works | Fails | Pleases | Angers | Also | Backing |
|---|---|---|---|---|---|---|---|---|
| A Test them, then use them on UK soil | B2 C1 | Moderate | Alt +some; D −a little; P −a little; A +a little | S −a little; GK −a little | Challengers; Treasury | Allies (a lot); Firms (some) | National. Reduces A6 by 0.5 | none needed |
| B Keep them out of government, allow them elsewhere | C2 | Moderate–high | R +a little; S +a little; Alt +a little | none | Safety | Challengers (a little) | National | none needed |
| C Ban them alongside allies | B1 | High | GK +a little; S +a little; D +a little; Alt −a little | none | Allies; Firms | Challengers (some); Treasury (a little) | Collective. Raises A2 by 0.5 (blocs divide the world) | Backed by the alliance commitment or D07-A in place |

The old D08 (an allied chip bloc, pooled public-interest compute, national access only) is retired: joining a bloc is D06-A, chip scarcity comes through EV03 and EV12, and national access alone was not a real choice. Its compute pact goes with it.

#### Stage 5 (2034–35): dependency and resilience

**D09 Procurement and resilience** (home; recast 17 December 2026 at the owner's review: three ways to keep a hand on suppliers, matching D01's strategies)

| Option | Cost | Feasibility | Works | Fails | Pleases | Angers | Also | At the table |
|---|---|---|---|---|---|---|---|---|
| A One platform (old D09-A, renamed) | B2 | High | A +some; W +a little; D +some | D +some; R −some | Firms; Treasury | Challengers (some) | Raises A3 by 0.5. Programme: platform contract (ongoing: D +0.1) | Contradicts D10-A |
| B Buy with the right to leave (portability: open standards, data that moves, a tested switching plan in every contract) | C3 B2 | Moderate | D −some; Alt +a little; R +some; GL (n) +a little | W −a little | Challengers | Firms (some); Treasury (a little) | Reduces A3 by 0.5. Operational lock-in applies. Programme: fallbacks (ongoing: R +0.1). GL: suppliers that can be replaced give better terms | Backs D10-A and D10-D |
| C Back British suppliers (the government as first customer; new, replacing Retained public capability) | B3 | Moderate | Alt +some; D −a little; E +a little | W −a little; E −a little | Challengers; Workers | Firms (some); Allies (a little) | Programme: British suppliers (ongoing: Alt +0.1) | none |

**D10 Cross-border resilience and provider accountability** (table; new, grown from old D10)

| Option | Cost | Feasibility | Works | Fails | Pleases | Angers | Also | Backing |
|---|---|---|---|---|---|---|---|---|
| A Provider accountability compact (shared audit, exit and continuity rules) | C2 | Low–moderate | GL +some; GK +a little; D −a little; R +a little | GK −a little | Allies; Safety | Firms (a lot) | Collective. Reduces A3 by 0.5 and A6 by 0.5. Political lock-in applies. Commitment: accountability compact | Backed by D09-B in place. **Closed** after D09-A works: "The UK cannot demand exit rights it has just signed away." |
| B Shared contingency arrangements (old D10-C) | C2 | Moderate | R +some; GK +a little | GK −a little | Allies | Treasury (a little) | Collective | Backed by Alt ≥ 3 |
| C Rely on provider assurances (old D10-A) | B1 | High | R +a little | (hidden: sets "weak assurances", which doubles the harm of a service disruption) | Firms; Treasury | Safety (a little); Allies (a little) | National. Half works: no change | none needed |
| D Control frontier AI like dual-use goods (radical: shown only while a window is open) | C3 | Low–moderate | FS −some; FC −a little; GL +a lot; GT +a little | E −a little; GK −a little | Safety; Allies | Firms (a lot); Treasury (some) | Collective. Reduces A6 by 0.5. Commitment: accountability compact | Backed by D09-B in place, or the alliance or open standards commitment |

#### Stage 6 (2036): renewal and settlement

**D11 Institutional renewal** (home; unchanged)

| Option | Cost | Feasibility | Works | Fails | Pleases | Angers | Also | At the table |
|---|---|---|---|---|---|---|---|---|
| A Incremental reform | none | Moderate–high | GN +a little; Leg +a little | none | Firms | Safety (a little); Workers (a little) |  | none |
| B Structural reform | C3 | Moderate (+10 if X ≥ 3.5; +10 if Support ≥ 4; −10 if P ≥ 4; −10 if D ≥ 4; the coalition commitment adds +10, 4.7) | P −some; D −a little; GN +some; GL (n) +some | supporters −some | Challengers; Safety | Firms (a lot) | Reduces A6 by 1 and A3 by 0.5. Political lock-in applies | Backs D12-B and D12-D |
| C Coalition-led renewal | C2 | Low–moderate (+10 if Leg ≥ 3.5) | Leg +some; GN +some | Leg −a little | Workers; Safety | Treasury (some); Firms (a little) | Reduces A6 by 0.5 | Backs D12-B |

**D12 Strategic settlement** (table; unchanged apart from backing)

| Option | Cost | Feasibility | Works | Fails | Pleases | Angers | Also | Backing |
|---|---|---|---|---|---|---|---|---|
| A Renew leadership strategy | B3 | Moderate | FS (n) +a little; Q (n) +a little; A +a little | E −some | Firms; Allies | Safety (some) | National | none needed |
| B Limits backed by market access (old D12-B, recast 17 December 2026) | none | Low–moderate | GK +some; FS −some; GP +a little; GL +a little | GK −a little | Safety; Challengers | Allies (some); Firms (a little) | Collective. Reduces A2 by 1. Commitment: settlement | Backed by D11-B or D11-C in place, or the safety standards, coalition or open standards commitment |
| C Public-value settlement | B2 | Moderate | W +a little; Alt +a little; Leg +a little | none | Workers | Firms (some) | National | none needed |
| D An international AI authority with inspectors (radical: shown only while a window is open) | none | Low | FS −a lot; FC −a lot; FO −a lot; GT +a lot; GK +some; GP +a little | GK −some | Safety; Challengers | Firms (a lot); Allies (some) | Collective. Reduces A2 by 1 and A4 by 1. Commitment: settlement | Backed by the safety standards, coalition or open standards commitment, or D11-B in place |

**What happened to Version 3.1's other options.** Old D07-A (maintain frontier commitments) and D07-C (redirect investment) are the responses to EV02. Old D08 (economic adjustment) becomes the new surprise EV09 (4.8). Old D08-C (participatory deployment) is dropped; its effect on legitimacy is covered by D11-C.

**Balance across the campaign.** Each table decision has one or two collective options and one national option, so the player can always decline to commit. Each home decision backs at least one table option, and four of the six can also close or breach one.

### 4.8 Surprises

**What surprises are for** (decided by the owner on 15 December 2026). Alongside the uncertain start (3.6a), chance events change which futures are possible. They are:

- **Partly random and partly driven by the world:** whether one happens is a draw, but which one, and how likely, depends on the state (its prerequisites, strong conditions, protection and the scientific environment).
- **Able to shift where the world can go,** not only to nudge a number: a breakthrough can open the road to unrestrained acceleration, an investment correction can tip the expensive race towards expansion, an incident can open a window for governance.
- **A source of new choices or direct change:** each brings a choice of response, changes the world at once, or both; some change what later decisions offer (a breakthrough raising tractability, weak assurances doubling a disruption's harm).

**Tipping points** (decided 15 December 2026): planned chance events that open a window in which the world can tip towards governance or away from the race, if it is prepared. They are how good governance endings become reachable despite the advantage of growth and entrenchment (3.6a). The set can also grow with **selected events that are strange but plausible, interesting and influential** (decided), chosen for how they open futures a start world could not otherwise reach (3.6a). Test T18 checks that they do this.

One draw per stage (after the decisions) with probability 0.6 [CALIBRATE], among the events whose weight is above 0. Weights use Version 2.0's multipliers: prerequisite absent 0; plausible 1; one strong condition 2; several 4; preventive measure in place × 0.5; occurred within the last two stages × 0.25.

| Event | Changes at once | More likely when | Protection | Response A | Response B |
|---|---|---|---|---|---|
| EV01 Frontier breakthrough | CS −some; Q +some; tractability T +0.3 (3.6) | F high, Fin high; tractable environment (× 2) | GT and safeguards | Mobilise research and investment (FS (n) +a little, A +a little) | Coordinate evaluation and safeguards (S +a little, GT (n) +a little) |
| EV02 Scientific disappointment | FC −some; Fin −a little | C high; persistent environment (× 2) | E high | Maintain frontier commitments (B3; Q (n) +a little, FS (n) +a little; next stage's Budget −1) | Redirect investment to applications (angers Firms a little; A +a little, W +a little, FC (n) −a little) |
| EV03 Resource bottleneck | CM +some | A or Q rising fast | Alt high | Secure priority access (B2; D +a little) | Efficiency and sharing (GK +a little) |
| EV04 Investment correction | Fin −a lot; E −some | E ≤ 2.5 and FC high | "Conditional finance" from D07-C (× 0.5, and halves E loss) | Strategic rescue (B3; E +a little, P +a little) | Managed restructuring (W protected; FC −a little) |
| EV05 Competitor acceleration | FS +some | GK low; FS high | GK ≥ 3.5 | Competitive mobilisation (FS (n) +a little; GK −a little) | Seek reciprocal assurances (collective; GK +a little) |
| EV06 Safety or misuse incident | H +some; S −a little | Warning serious or worse; S low | X high, S high | Independent investigation and reform (GN +a little, Leg +a little) | Rapid targeted remediation (S +a little) |
| EV07 Critical service disruption | W −a little; R −a little; H +a little | D high, R low | Alt and R high; doubled harm with "weak assurances" | Restore through existing providers (D +a little) | Activate alternatives (works only if Alt ≥ 3 or the D09-B fallbacks are operational; R +some) |
| EV08 Cooperation opportunity | GK +a little | GK ≥ 2.5; H or warning raised | Leg high | Substantial reciprocal commitments (collective; GK +some, FS −a little) | Participate selectively (GK +a little) |
| EV09 Economic disruption (from Version 3.1's D08) | W −some; Leg −a little | A ≥ 3.5 and mean(GN, Leg) ≤ 2.5 | An adjustment programme in place (× 0.5) | Market-led adaptation (B1; pleases Treasury, angers Workers some; W +a little; half works: no change; fails: W −some, Leg −a little) | Adjustment and distribution programme (B3 C3; pleases Workers, angers Treasury a little; W +some, Leg +some; reduces A4 by 0.5; programme: adjustment support, ongoing W +0.1) |

Response A of EV01 and EV05 breaches the safety standards commitment, and response A of EV07 breaches the accountability compact (4.7); the response card says so.

A breakthrough does not raise commercial returns by itself, and a correction does not raise scientific barriers: each event changes only what it names, and the loops do the rest.

### 4.9 How the story remembers

Version 2.0's table of persistent consequences (J.1) is adopted: earlier decisions change stocks and programmes, which change later feasibility, costs and loop strengths. Narrative memory uses the engine's existing remembered lines: briefings name what changed because of earlier choices, and later decisions refer to programmes and agreements that exist. The **historical ledger** (Version 2.0, J.3) records each significant change with its cause, its loops and asymmetries, and the decision or event behind it; the player can open it at each recap.

---

## 5. Endings

### 5.1 Five parts

1. **Where the world ended:** the scenario from the drivers, or "between" two when a driver is intermediate, with its named ending (5.2).
2. **Where the UK ended:** the UK's position (5.4) and its outcomes beside the world's reference levels for the final scenario ("Safety: the UK Strained, the world Critical"). The title combines the two: "Platform society · the UK as a client state".
3. **The route:** the history of locations, told through the framework's particularly important trajectories ("The race ran into its limits, frontier ambition faded, and adoption carried on under weak rules: S5 → S7"). The same scenario reached by a different route gets a different passage, as the framework requires.
4. **The mandate report:** the three aims, each with a plain verdict for the UK and for the world.
   - *Humanity's future:* the warning level, safety and harm. If the warning is critical, this is said first, whatever else happened.
   - *Public welfare:* welfare, with resilience and financial health.
   - *Society's ability to choose:* agency, and how many routes and options remained open or were reopened.
5. **Your contribution:** the two or three decisions with the largest recorded effects in the ledger, separated into what moved the world and what protected the UK; what was luck (outcomes against their chances) and what was judgement; whether the player kept the post.

### 5.2 Named endings

A title is chosen by the first matching rule, in this order. [CALIBRATE thresholds]

| # | Title | When |
|---|---|---|
| 1 | Irreversible outcome | Stress-test mode only, when its catastrophe condition is met |
| 2 | Unrestrained future | S1 |
| 3 | Governance gap | S2 and S < 3 |
| 4 | Governed frontier | S2 and S, W and V all ≥ 3.5 |
| 5 | Reckoning | S5 or S7, an investment correction occurred, and E < 2 |
| 6 | Costly pursuit | S5 and E < 2.5 |
| 7 | Managed rivalry | S6 |
| 8 | Inherited empire | S7, the route passed through S1 or S5, and P ≥ 4 |
| 9 | Platform society | S7, P ≥ 4 and D ≥ 4 |
| 10 | Unequal transformation | S7, A ≥ 4 and W < 2.5 |
| 11 | Recovered future | S8, and G was low in stage 4 or later |
| 12 | Governed but fragile | S8 and R < 2.5 |
| 13 | Shared progress | S8 and W, R and V all ≥ 3.5 |
| 14 | Pause without a plan | S3 |
| 15 | Deliberate pause | S4 |
| | (otherwise) | The scenario's own name |

Taglines are Version 2.0's.

### 5.3 Life and history passages

The ending adds Version 2.0's **daily life** passages (E.4), chosen by the national conditions (adoption with welfare, dependency, power, resilience, agency, capability with safety), and its **historical** passages (E.5), chosen by the route and the ledger (an early or late reform, a financial crisis and recovery, a major incident and reform, removal from office). Version 2.0's representative outcome profiles (E.3) are reference material for writing, not targets.

### 5.4 The UK's position

Chosen by the first matching rule, in this order. "Better than the world" means at least 0.5 above the final scenario's reference level (2.4.5). [CALIBRATE thresholds; names to be confirmed]

| # | Position | When |
|---|---|---|
| 1 | Rule-maker | Standing ≥ 4 at the end, and at least two collective options worked |
| 2 | Bridge-builder | The coalition commitment exists (D06-B) and Standing ≥ 3.5 |
| 3 | Shelter | Safety, welfare and resilience are all better than the world's |
| 4 | Client state | D ≥ 4 and Standing < 2.5 |
| 5 | Bystander | Standing < 2 |
| 6 | Rule-taker | G ≥ 3.5 (the world was governed, by others) |
| 7 | Carried along | Otherwise |

The position is about the UK's part in the world; the mandate report (part 4) is about how the UK fared. A Shelter in S1 and a Rule-maker in S8 are both possible, and so is a Rule-maker whose people fared no better than the world's.

---

## 6. What the player sees

### 6.1 On screen

Decided: the layout below, as mocked up on 15 December 2026 (the "AI Futures Screens" canvas). The first audience is policy professionals (decided), so briefings may use the framework's terms alongside plain names.

| Always visible | Shown in briefings and recaps | Hidden (facilitator and analysis views only) |
|---|---|---|
| Stage, year and progress; a location chip (the scenario's name and its direction); the warning level | The full map (on phones; see below), the three contests, the two or three strongest loops, actor stories, what changed because of earlier choices | Driver components, stocks, asymmetry levels, coefficients |
| Safety, welfare, ability to choose, resilience | Programmes and their upkeep, with keep or end; routes made harder or still open; the ledger | Loop activations and scores |
| Support, Budget, Capacity | Options closed by lock-in, with the reason and what would reopen them | Feasibility numbers (except in learning mode) |

**The map depends on screen width.**

- **Phones:** the map is not always on screen. A compact header is: stage and progress, the location chip, the warning, the three resources and a slim strip of the four outcomes. The full map appears in the stage briefing (where the world is and which way the loops push), in the recap (this stage's move, routes made harder) and as a sheet whenever the player taps the location chip. The sheet has a legend and names the framework's scenarios and drivers.
- **Laptops and wider:** the map stays in a side column, with the resources and the four outcomes (each with a word such as "Strained"). The briefing, decision, outcome or recap fills the main column.

**Who moved the world** (realism round). The recap splits each driver's movement this stage between the world's own dynamics, events and the UK, and says the UK's part of all the movement, up and down. It is worked out from the record of every change and its cause (`src/futures/explain.ts`), so the narration never has to guess what caused what.

**The groups** (2.6). The Support chip in the header opens a groups sheet: each group's relationship word, its weight, and what last moved it. The briefing shows who is lobbying and offers a meeting. Option cards show who each option pleases and angers as small group marks ("+ Treasury", "− Firms ●●"); on phones these replace the backers line, which stays on wider screens. The recap reports relationship changes and any help or trouble.

**Standing** (2.4.2) appears as its word on table decisions (with what backs or weakens it), in the recap, and in the laptop's side column. On phones it is not in the header: home decisions show how each option would change it.

**The screens.** Each stage moves through a briefing, then each decision (options with likelihood, backers, price, cost and upkeep; closed options greyed with their reason), then its outcome (the result level, a short story, what changed, and why it went that way, naming any asymmetry that acted), and then the recap.

**Fog.** When A5 ≥ 4, capability, safety and harm appear as ranges in the standard mode.

### 6.2 The map (first version)

A simple map rather than Version 2.0's full terrain: constraints across, incentives up, governance as the shade of the region, the eight scenarios as named regions, the current position and its last move, a projected arrow (the direction the loops are pushing), closed routes as barriers, and the warning as a hazard edge near S1 and S2. Basins, route widths and terrain generation are later work.

### 6.3 Modes

| Mode | First version | What it adds |
|---|---|---|
| Learning | yes | Chances as numbers; each loop and asymmetry explained when it acts |
| Standard | yes | Chance words, fog, actor stories |
| Stress test | later (decided) | Catastrophe enabled, assumptions shown |
| Analytical sandbox | later | Scientific environment, loop coefficients and tilts adjustable |

### 6.4 Quotations

Real voices bring the world in at the moments that matter: a short, attributed quotation from research, an international body, a law, a government or a commentator. The register, with each quotation's moments and the checks still needed, is `quotes.md` (owner's list of 15 December 2026, 52 quotations).

**Where they appear**

| Moment | When |
|---|---|
| Decisions, at home and at the table | Every decision screen, under the question |
| Surprises | The surprise screen, with its two responses |
| Briefings | Only when something changed: a contest turned, a loop became strong, the world arrived in a new scenario, the warning rose, fog set in, or an option was closed by lock-in |
| Opening and ending | The mandate; the named ending; the closing note that the game explores and does not predict |

Not on outcome or recap screens, which are about the result of the player's own choice.

**How one is chosen**

1. Take the quotations tagged to the moment that have not been shown in this game.
2. Prefer one that matches the current state (for a safeguards decision while the warning is serious, the security-institute quotation before a general one).
3. Then the highest rating; then at random among equals.
4. At most one quotation per screen; none repeated in a game. If none is left, the screen shows none.

**Rules**

- **A decision's quotation frames the dilemma; it never argues for one option.** A quotation that favours one option is used elsewhere (a surprise or a briefing), not on that decision's screen.
- **Verbatim.** No change except a marked ellipsis that keeps the meaning. Quotations are exempt from the plain-language rule (1.4); the attribution line is not.
- **Short on phones.** Decision screens take quotations of 25 words or fewer. On phones it is shown in full, in at most four lines.
- **The type is always shown** beside the source: Research, International body, Law or standard, Government aim, Viewpoint or Scenario. Government aims add "a stated aim, not evidence it will happen"; Scenario adds "hypothetical, not a forecast".
- **Source sheet.** Tapping a quotation opens its full source, date and link. In the learning mode it also shows a plain line on why it fits, from the owner's framework note, with the framework term (for example "Power builds on power (L6)").
- **Verified before release.** A quotation is marked verified only after it has been compared word for word with its source (section 8). A public build refuses any unverified quotation.
- The facilitator view lists the quotations each player saw.

### 6.5 The learning layer (16 December 2026)

The game's first aim is that players think about AI, the future and the present by making decisions; its second, that they learn the framework's drivers, loops, asymmetries, scenarios and trajectories. These features serve both. All are built in the model and shown in the terminal version; the screens follow in step 6.

| Feature | What the player sees | Where it comes from |
|---|---|---|
| **A start world** | The common opening, then the world's one assumption (3.6a) | `content/starts.yaml` |
| **Effect on the loops** | After each choice: which loops it strengthened or weakened, by name | Loop strengths before and after the choice (`ChoiceResult.loops`) |
| **Who moved the world** | Each recap: the world's own dynamics, events and the UK, with the UK's part | The record of changes (`src/futures/explain.ts`) |
| **Where it is heading** | "If nothing changes, it is heading towards…" | The drivers moved on by their last change |
| **Readiness** | A gauge with its parts, in briefings and at the table | `readinessParts` |
| **Asymmetries named when they act** | How much each strengthens or weakens the strongest loops; an option narrowing or widening one; a programme taking a stage to start (A1); the cost of ending one (A3) | The tilt and the option files |
| **Fog** | While the information gap is wide (A5 4 or more), capability, safety and harm appear as ranges, narrower when the UK's expertise is strong | `model/rules.yaml` `fog` |
| **The present** | A "Today" line on each decision (each claim [CHECK]) and a quotation (unverified) | Decision files; `content/quotes.yaml` |
| **Debrief** | The decisive moment; what a different choice at the decision that mattered most would have done; the futures within reach of this world; the same choices in the other worlds; two questions to think about | `src/futures/debrief.ts`, by replaying the game |

---

## 7. Player language

Every player-facing name is plain (decided). Because the first audience is policy professionals, the framework's own terms are shown beside them in briefings and in the facilitator view, for example "The race feeds itself (L4 Competitive escalation)".

| Internal | Player sees | Direction |
|---|---|---|
| C constraints | Limits on AI progress | neither |
| F frontier incentives | The pull of the AI race | neither |
| G governance potential | The world's ability to steer AI | higher is better |
| Q capability | How powerful AI has become | neither (hazard) |
| A adoption | How widely AI is used | neither |
| P power | Concentration of power | lower is better |
| D dependency | Dependence on a few providers | lower is better |
| GN domestic governance | Our ability to steer AI | higher is better |
| S, W, R, E | Safety, Public welfare, Resilience, Financial health | higher is better |
| V agency | Society's ability to choose | higher is better |
| H harm | Harm done so far | lower is better |

| Loop | Briefing name | Asymmetry | Briefing name |
|---|---|---|---|
| L1 | Progress speeds progress | A1 | Change outpaces oversight |
| L2 | Money follows expectations | A2 | No one can solve it alone |
| L3 | Use spreads use | A3 | Easier to start than to undo |
| L4 | The race feeds itself | A4 | Gains for some, risks for others |
| L5 | Rules give way to the race | A5 | Developers know more than regulators |
| L6 | Power builds on power | A6 | The powerful shape the rules |
| L7 | Reliance deepens | | |
| L8 | Limits bite | | |
| L9 | Harm prompts action | | |
| L10 | Cooperation builds trust | | |
| L11 | Good government earns support | | |

All player text follows the writing rules: grade 7 or below for lines of 12 words or more, sentence case, word limits (headlines 8, stories 60, legacy lines 20), endings unnamed before the end.

---

## 8. Evidence register

Sources support the qualitative setting, not the numbers. Each must be verified, with a link, before the game cites it. The citation fragments in the earlier drafts ("+1" suffixes) are removed.

| Ref | Source | Date | Supports | Status |
|---|---|---|---|---|
| REF01 | UK AI Opportunities Action Plan | 13 January 2025 | National strategies, growth, adoption and public investment | [CHECK] link |
| REF02 | International AI Safety Report 2026 | February 2026 | Capabilities, uncertainty, misuse, loss of control, safeguards | [CHECK] |
| REF03 | IEA, Energy and AI | 2025 | Electricity and infrastructure constraints | [CHECK] |
| REF04 | IEA, data centre electricity use and bottlenecks | 2026 | Resource demand and bottlenecks | [CHECK] |
| REF05 | OECD, Competition in AI infrastructure | November 2025 | Compute access and infrastructure markets | [CHECK] |
| REF06 | OECD, Artificial Intelligence Markets | 2026 | Market structure and concentration | [CHECK] |
| REF07 | IMF, The AI Ecosystem: Structure, Financing, and Financial Stability Considerations | October 2026 | Financing interconnections | [CHECK] |
| REF08 | IMF, Global Financial Stability Report | October 2026 | Financial exposure, possible correction | [CHECK] |
| REF09 | IMF, Gen-AI: Artificial Intelligence and the Future of Work | 14 January 2024 | Labour-market exposure | [CHECK] |
| REF10 | Bank of England, AI Consortium Report 2026 (members' analysis, not Bank or FCA policy) | December 2026 | Common dependencies, operational resilience | [CHECK] |
| REF11 | Bank of England, AI in UK Financial Services | 2026 | Adoption and third-party dependencies | [CHECK] |

Version 2.0's decision–evidence mapping is adopted. News lines in the game must come from verified sources. The same rule applies to the quotations (6.4): each is checked word for word against its source, as listed in `quotes.md`.

---

## 9. Faithfulness and balance tests

Run by simulation (thousands of games per player strategy and scientific environment) before any outcome stories are written, and after every change. [CALIBRATE until they pass]

| Test | Passes when |
|---|---|
| T1 Start | The central start is S5 (C 3.85, F 4.9, G 2.24); every start world (3.6a) is S5 or between S5 and a neighbouring scenario, and the UK's conditions are the same in all of them. |
| T2 Dominant loops | In stages spent in each scenario, its framework dominant loops are among the strongest (for example S5: L2, L4, L5, L8). |
| T3 Structural advantage | With no player action, growth and entrenchment together are stronger than correction and renewal. |
| T4 Policy reduces asymmetries | Strategies that reduce A2, A5 and A6 strengthen governance more than the same strategies with the asymmetries held fixed. |
| T5 Reachable futures | Each of the six principal futures can be steered to (3.6a) from at least one start world; S3 and S4 occur as transitions but are not endings. |
| T6 Tractability | S1 arises mainly in the tractable environment. |
| T7 Route asymmetry | Reaching S8 by S5 → S7 → S8 needs more governance effort than by S5 → S6 → S8. |
| T8 Path dependence | Games ending in the same scenario by different routes differ in agency, power and dependency. |
| T9 Plausibility unused | No frequency depends on plausibility (a code check); frequencies are reported beside plausibility for discussion only. |
| T10 Real choices | No option is the best choice almost always; lock-in closes options in some games and renewal reopens them in some. |
| T11 Precipice | Warnings arise only when capability outruns safeguards; no probability of catastrophe exists in the standard game. |
| T12 Leverage | National outcomes vary widely with the player's strategy; global drivers vary moderately; collective options move governance more than national ones. |
| T13 The world dominates | In most games, the UK's final adoption, power and dependency are within 1 of the final scenario's reference levels; strategies that build Alt keep the UK further from a bad world's levels than strategies that do not. |
| T14 Home sets the position | Strategies that build GN, X and Alt before going to the table make collective options work more often, and move the drivers more, than the same table choices without that preparation. |
| T15 Capture | In games where the player pleased the leading firms through stages 1 to 3, crossing them in stages 5 and 6 costs more Support than in games where they did not. |
| T16 No safe group | No strategy keeps all six groups Friendly or better; each group is hostile at some point in some games; strategies that ignore one group entirely are removed from the post more often. |
| T17 Every start stays open, but not wide open | Every start world can be steered to at least three of the six principal futures, and not to all six; no two start worlds bring the same combination into play. |
| T18 Surprises change where the world can go | Games with surprises reach more final scenarios from the same starts than games without them, and at least one surprise, in some states, makes a scenario reachable that is otherwise not. |

---

## 10. Building it

### 10.1 What the engine has, and what it needs

| Need | Status in our engine |
|---|---|
| Variables on a 1–5 scale, start levels, words | Ready (categories) |
| Six stages of two decisions, three outcomes per option | Ready |
| Surprises with likelihood that rises with conditions | Ready; extend with the multipliers and "recently occurred" |
| Flags, extra lines, remembered lines in briefings, recaps and cards | Ready |
| Player removed, world continues | Ready (autopilot) |
| Hidden variables (not shown on the status bars) | Small extension |
| Derived variables (C, F, G, V, safeguards, warning) | New: formulas in the rules file |
| Loops: conditions, tilted strength, effects, strength reporting | New rule type; generalises today's round feedback and drift |
| Asymmetry levels and tilts | New |
| Three resources and option costs | Extension of capital |
| Feasibility levels and modifiers (instead of today's role odds) | New |
| Options closed by lock-in, with reasons | New |
| Groups: relationships, weights, derived Support, lobbying and meetings, help and trouble | New (six derived-weight variables, option reactions, recap rules, a briefing panel and a groups sheet) |
| Standing, backing, commitments and world pull | New (derived variable, option conditions, programme without upkeep, a per-stage rule) |
| Programmes, upkeep and review | New (simplified) |
| Scientific environment | New (one hidden setting) |
| Scenario classification each stage and its history | New |
| Five-part endings, named endings and UK positions by rule order | New |
| Ledger | New (extends the history the engine keeps) |
| The map | New screen |
| Quotations: the register as content, moment tags, the choice rule, the source sheet | New (a content file and a screen element); the content check refuses unverified quotations in public builds |
| Facilitator and analysis views of loops and asymmetries | Extensions of existing tools |
| Stress test, sandbox, actor decision models, other personas, counterfactual replay | Later |

### 10.2 Phases

| Phase | What | Done when |
|---|---|---|
| 0 Paper test | Play one or two stages with these rules in a spreadsheet, with a facilitator as the engine | The loops, resources and lock-in produce interesting decisions |
| 1 Model core | Everything in 10.1 up to the endings, with placeholder text; the simulation tests T1 to T16 (the detailed plan is `build-plan.md`) | The tests pass with calibrated numbers |
| 2 Player experience | Briefings, the 36 options' stories (108 outcomes), endings, the map, player language, wording approval | Playtests on phones and laptops |
| 3 Workshop and analysis | Facilitator view, ledger inspector, narrative explorer support, templates for the new fields | A pilot workshop can run on it |
| Later | Stress test, sandbox, actor models, personas, counterfactual replay | |

### 10.3 Defaults for building (proposed in step 1, for the owner to confirm)

Building the data files and the model core (build plan, steps 1 and 2) needed answers the sections above leave open. Each default below is used by the data files and the model until the owner changes it. [CALIBRATE all numbers]

| # | Gap | Default |
|---|---|---|
| G1 | Chance words (4.4) | From the "works" figure: **Very likely** 60% or more; **Likely** 45 to 59%; **Even** 35 to 44%; **Unlikely** 20 to 34%; **Long shot** below 20%. Each feasibility level then has its own word before modifiers. |
| G2 | Surprise likelihood (4.8) | Each surprise lists **prerequisites** (weight 0 unless all hold) and **strong conditions**. Weight 1 when none of the strong conditions holds, 2 when one does, 4 when two or more do; then × 0.5 when its protection is in place, × 0.25 when it occurred in the last two stages, and any environment multiplier (EV01, EV02). "High" means 3.5 or more and "low" 2.5 or less, as for the drivers. The conditions for each surprise are in its file. |
| G3 | "Between" scenarios (3.7) | Low and high drivers sit at anchor values 2 and 4. When a driver is intermediate, the candidates are the scenarios that agree with the drivers that are not; the location is the nearest candidate by straight-line distance on (C, F, G), and the briefing names the two nearest ("between S5 and S7"). The nearest is what the route and endings use. |
| G4 | Autopilot after removal (2.5) | The open option with the lowest Budget plus Capacity cost; ties go to the fewest angered-group points (a little 1, some 2, a lot 3), then to option order. Surprises take response A. |
| G5 | Your contribution (5.1) | Each decision's direct effects as recorded, summed as absolute changes to driver components and outcomes (after the national share). The two or three largest are named. Luck: a "works" when its chance was below 35%, or a "fails" when it was 60% or more. No counterfactual replay in the first version. |
| G6 | Test thresholds (section 9) | In the build plan's test table (step 4); the main ones: "reachable" means the final scenario in at least 2% of games for some player in some environment; "rarely last" means an average stay under two stages; "more" or "differ" means by at least 0.3 on the 1–5 scale or 10 points of chance. |
| G7 | Order within a stage (3.3) | (1) Start: Budget and Capacity refill, programme upkeep is paid or the programme erodes, relationships drift. (2) Home decision: costs and angered groups at once, roll, effects, pleased or let-down groups, programmes and flags; standing recalculated. (3) Table decision: the same, plus commitments made or breached; standing recalculated. (4) Surprise: draw, response, effects. (5) World: the world pull, then the loops, then the consequence rules, then drivers, agency, safeguards, the warning and the scenario. (6) Recap: help and trouble, Support, the removal check, the standing record fades, programme review. |
| G8 | Which options are "technical" or "need approval" (4.4) | Tagged in each decision file. Technical (+10 at X ≥ 3.5): D01-B, D02-A, D02-B, D02-C, D04-B, D08-A, D09-C. Needs approval (+10 at Support ≥ 4): D01-A, D01-B, D01-C, D04-A, D05-A, D05-B, D06-B, D07-B, D10-A, D11-C, D12-B. Options whose own modifiers already use X or Support (D03-A, D11-B) do not count it twice. |
| G9 | Surprise responses (4.8) | Certain: no roll, unless the file says otherwise (EV07's "activate alternatives" works only if its condition holds). |
| G10 | Emergency (3.10) | "An emergency response is offered as a surprise": a tenth surprise, **EV10 Emergency**, forced (not drawn) when the warning has been critical for two stages running. Its two responses are placeholders in its file. [DECIDE] |
| G11 | "Q rose little last stage" (L8) | Q rose by less than 0.1. |
| G12 | Mandate verdicts (5.1) | Each aim's measure: **Good** at 3.5 or more, **Mixed** from 2.5, **Poor** below 2.5; humanity's future is **Critical** whenever the warning ended critical. |
| G13 | The national share (2.3) | Worked out from scope rather than marked: an effect on a global variable is scaled by the share unless its option is collective (whatever the result). A response may mark an effect `full`. The catalogue's "(n)" marks are checked against this rule. |
| G14 | Political lock-in (3.9 and 4.4) | The two sections differ (−20 in 3.9; −10 per lock-in in 4.4). Political lock-in uses 3.9's −20 and operational lock-in its extra Budget; the generic −10 is not added on top. |
| G15 | When an option's extras take effect (4.7) | Asymmetry changes, programmes, commitments and flags come with the works effects: in full when it works, asymmetry changes halved when it half works (programmes, commitments and flags still created), none when it fails, unless the file says otherwise (D10-C's flag comes on failure). |
| G16 | Surprise details (4.8) | EV01's protection is GT and safeguards both 3.5 or more. EV03's "A or Q rising fast" is a rise of 0.3 or more last stage. EV08's "Leg high" is a strong condition, since protection would make an opportunity rarer. EV04's "W protected" means the response itself costs no welfare. |
| G17 | The standing record (2.4.2) | Commitments kept add 0.25 each while they last (up to 0.5) and do not fade. Breaches, failed unbacked proposals and the allies' help or trouble go into a shift that fades by 0.25 at each recap. |
| G18 | Which table options standing and backing affect (2.4.3) | Collective options only. A national option at the table is not a negotiation, so neither standing nor backing changes its chance. |
| G19 | Programmes in the stage (4.6) | Their ongoing effects apply in the world update, after the world pull and before the loops. A programme started this stage under A1 ≥ 4 becomes operational at the next stage's start. After removal the autopilot keeps every programme. |
| G20 | Small cases | If no option is both open and affordable, the options that no rule closes become available at whatever the player can pay. The emergency (EV10) cannot recur within two stages. "Q rose little last stage" (L8) cannot hold in stage 1, when there is no last stage. |

---

## 11. Decisions

Settled by the owner on 15 December 2026.

| # | Decision | Settled |
|---|---|---|
| 1 | The setting | **The real UK.** Named institutions and powers, each verified; a dated starting situation (2.1) |
| 2 | The first audience | **Policy professionals first**; a public version later |
| 3 | Campaign length | **Six stages, twelve decisions**, plus surprises; each stage **a decision at home, then one at the table** (4.1) |
| 4 | What is visible in ordinary play | **The layout as mocked up** (6.1): a compact header always; on phones the full map in briefings, recaps and on tap; on laptops the map always in a side column |
| 5 | Resource allocation screen | **None in the first version**; resources refill and are spent on options and programmes |
| 6 | Losing the post | **Observer epilogue**: the world plays on, and the ending separates the player's contribution |
| 7 | Catastrophe | **Warnings only** in the first version; a labelled stress-test mode later |
| 8 | Programmes | **Yes, simplified** (4.6) |
| 9 | Scientific environment | **A hidden tractability level drawn at the start, which a breakthrough can raise** (3.6) |
| 10 | The player's reach | **The game is about the international level; home choices set the UK's position.** A national share of one quarter at ordinary standing. The ending reports where the world and the UK ended, with the UK largely following the world (2.4) |
| 11 | Risk clusters and pathways | **One safety and harm track plus the warning** in the first version; clusters and pathways revisited once defined |
| 12 | Named endings | **All fourteen**, chosen by ordered rules (5.2) |
| 13 | Player-facing names | **Plain names as drafted** (section 7), with the framework's terms beside them for professionals |
| 14 | Quotations | **Shown at decisions and other key moments**, from the owner's register (6.4, `quotes.md`) |
| 15 | Political capital | **Groups lobbying the player** in place of a single Support resource; Support is derived from the relationships (2.6) |
| 16 | Start worlds | **A chosen set of five or more named, realistic start worlds** that constrain the destination; endings are the six principal futures; surprises can open possibilities (3.6a) |

**Still open**

- The names of the UK's positions (5.4).
- The six groups and their names (2.6.1), and whether a meeting should cost Capacity (2.6.4).
- Whether to keep Q037 (a fictional event naming real countries), and replacements for the fragments Q029 and Q052 (`quotes.md`, checks).

---

## 12. Changes from Version 2.0

| Version 2.0 | This version | Why |
|---|---|---|
| Autonomous actor decision models drive the world | The framework's loop contests drive it; actors explain loops in briefings | Faithful to "transitions occur when competing feedback loops change the balance of drivers"; fewer unknown parameters |
| Loops reported after the fact | Loop strengths are the update itself | The briefing reports what actually moved the world |
| Asymmetries as separate mechanics | Asymmetry levels tilt the loops, and policy reduces them; some also show as a mechanic | Faithful to the framework's §3 |
| No use of dominant loops per scenario | A simulation test (T2) | A direct check on faithfulness |
| No stated goal | The framework's purpose is the mandate and the ending's three measures | Players know what they are aiming for |
| Agency as one outcome indicator | Agency calculated, and lock-in closes options that renewal reopens | Faithful to the framework's §7; agency is experienced |
| Fifteen archetypes with qualitative conditions | Five-part ending (world and UK); titles and UK positions chosen by ordered rules with thresholds | Endings can be decided |
| Two scales for the player's resources | Support (1–5, derived from six groups), Budget and Capacity in units | Consistent |
| K and GK both international cooperation | GK only | Duplicate removed |
| Mandate and credibility, and political capital | Support, derived from the groups lobbying the player (2.6) | Duplicate merged |
| Feasibility modifiers in "points" without a rule | 10 points move between fails and works | Defined |
| Stage variants for three kinds of world | Each of the eight locations maps to one of the three | Complete |
| Plausibility for six scenarios | All eight, from the framework, for narrative only | Faithful; S3 and S4 included |
| Seven risk clusters and five compound pathways | Deferred (decision 11) | Not defined in the framework |
| Detailed terrain map | A simple first map; terrain later | Buildable |
| Citation fragments, no links | Cleaned; each source to be verified with a link | Evidence discipline |
