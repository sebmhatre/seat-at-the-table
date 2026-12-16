# AI Futures: candidate starting points

**Draft for the owner's review, 16 December 2026.** All player-facing text here is a placeholder for the writing phase, and none is approved.

## How starting points work

Every game opens with the same **common opening**: the world and the UK today. It is followed by a short **variant**: the one assumption about the world that differs in this game.

The variant does not tell a story of its own, and it does not replace the narrative moments that come later from decisions and surprises. Its job is to show that **different assumptions about the world we are in lead to different futures, and call for different decisions.** It names the assumption plainly, so the player knows the world they are playing. It never names an ending (endings stay unnamed until the end).

**In every variant:**
- the UK is the same (specification 3.6a; `levers/start-box.json`);
- only one unknown is changed, or a closely linked pair, so the assumption stays clear;
- the decisions, surprises and tipping points are the same; what changes is how likely each surprise is, how much each decision matters, and where the world can go.

The numbers below come from the model with the tipping points, the candidate surprises and the trial tuning, including "Limits bite" weakening strategic incentives. They show **the share of games in which a player aiming at each ending reaches it**, from 100 games per player and scientific environment. They are uncalibrated and show direction, not final balance.

## The common opening (placeholder)

> It is 2027. A handful of companies, most of them American, are spending more on artificial intelligence than any industry has spent on anything. Governments in Washington and Beijing call it a race they cannot afford to lose. Every few months the systems get better, and no one can say for sure how far that will go.
>
> The UK has world-class researchers and one of the best AI safety institutes anywhere. But its public services and businesses run on other countries' technology, its public finances are tight, and trust in government is fragile.
>
> You are a senior adviser on AI. Ministers want three things from you: keep people safe from the worst risks, make sure ordinary people gain, and keep the country free to choose its own path.

## The candidates

### 1. The sprint: breakthroughs are close

**The assumption:** scientific barriers are low. Current methods keep working, and big leaps are a few years away.

**Variant (placeholder):**
> In this world, the experts who expect rapid breakthroughs are right. The systems are already more capable than most people realise, and the next leap is close. Every lab fears coming second, and evaluation is struggling to keep up.

**In the model:** scientific barriers 1.75 (today's estimate 3.5); capability 3.25 (2.5); technical governability 2 (2.5).

**Where it can lead:**
- unrestrained acceleration 65%;
- the expensive race 36%;
- acceleration under governance pressure 27%.

**What it does to the game:**
- Time is short: safeguards, testing and expertise early on (D01–D04) matter most.
- A global incident is the most likely tipping point. Whether the world is ready for it decides between acceleration with and without governance.
- The warnings rise early.

### 2. The wall: a scientific plateau

**The assumption:** scientific barriers are high. Current methods are running out, and the labs know it before the markets do.

**Variant (placeholder):**
> In this world, the sceptics are right. Current methods are close to their limit, and bigger systems bring smaller gains. The labs see it first. The money keeps flowing for now, but a race that cannot be won is a costly one to keep running.

**In the model:** scientific barriers 4.75 (3.5); material constraints 4.25 (4); commercial incentives 4.5 (5); strategic incentives 4.75 (5); financing 4.5 (4).

**Where it can lead:**
- ungoverned expansion 57%;
- the expensive race 55%;
- governed expansion 26%.

**What it does to the game:**
- The investment bubble bursting is the most likely tipping point (more than half of games).
- When the race fades, power and dependence decide what follows. Competition, procurement and resilience (D05, D09, D10) matter most.
- Whether the world is ready when the bubble bursts decides between expansion under rules and expansion without them.

### 3. The power crunch: material limits

**The assumption:** energy, chips and data-centre capacity are scarcer than expected. The science could advance, but building costs more and takes longer.

**Variant (placeholder):**
> In this world, the limits are physical. Power grids, chip factories and water supplies cannot keep up with demand. The science may still advance, but every step costs more and takes longer, and those who control the supply hold the power.

**In the model:** material constraints 4.75 (4); scientific barriers 3.25 (3.5); financing 3.5 (4); commercial incentives 4.5 (5).

**Where it can lead:**
- the expensive race 74%;
- ungoverned expansion 44%;
- governed expansion 28%.

**What it does to the game:**
- Compute and chips (D07, D08) become the hinge: secure access through allies, pool it, or build public capacity.
- The chip supply shock and the energy price shock (candidate surprises) fit this world.

### 4. Thin cooperation: less trust than it looks

**The assumption:** international cooperation is weaker than the summits and declarations suggest.

**Variant (placeholder):**
> In this world, the summits and declarations are mostly for show. Behind the handshakes, each power trusts only itself. Agreements are easy to announce and hard to keep, and when a crisis comes, countries are likely to look after themselves.

**In the model:** international cooperation 1.5 (2).

**Where it can lead:**
- the expensive race 81%;
- ungoverned expansion 26%;
- the governed endings are nearly out of reach (directed competition 4%, governed expansion 6%).

**What it does to the game:**
- Collective options rarely work, and when a tipping point comes the world is almost never ready (6 in 197 times).
- The UK's own resilience and alternatives (national options at the table, D09-B) matter more.
- This is the world where acting alone looks most tempting, and the governed futures slip furthest away.

**Status:** reaches only two endings at the 25% bar. As a deliberately bleak variant, it could stand as it is, or it could be paired with a second assumption to open a third ending. See the questions below.

### 5. Deeper trust: more than it looks

**The assumption:** international cooperation is stronger than the headlines suggest.

**Variant (placeholder):**
> In this world, there is more trust between the powers than the headlines show. Officials and scientists have kept talking through every crisis. The rivalry is real, but if the moment came, an agreement might be closer than anyone admits.

**In the model:** international cooperation 2.75 (2).

**Where it can lead:**
- the expensive race 61%;
- ungoverned expansion 43%;
- governed expansion 36%;
- directed competition 22%.

**What it does to the game:**
- Collective options pay off, and the world is often ready when a tipping point comes (31 in 192 times).
- Leading at the table (D04, D06, D12) and leading at tipping points are where the UK makes its difference.
- It is the clearest case of the UK's role as an initiator.

**A variant of this variant:** with capability also a little higher (3), so that the world is worried as well as trusting, directed competition rises to 28%. Four endings clear the bar: the expensive race 51%, governed expansion 34%, ungoverned expansion 31% and directed competition 28%.

### Optional extras

**6. The quiet giant: capability is hidden.** Systems are far more capable than anyone can show, and the first proof may be an incident.
- In the model: capability 3.25, technical governability 2, scientific barriers 3.
- Where it can lead: the expensive race 76%, directed competition 28%, unrestrained acceleration 24%.
- Its value to the set: it is the strongest world for directed competition.

**7. The hollow boom: money outruns returns.** Capability is plateauing, but money has never been easier.
- In the model: scientific barriers 4, commercial incentives 5, financing 4.75.
- Where it can lead: the expensive race 81%, ungoverned expansion 28%.
- Its value to the set: it is the only world mainly about incentives. It reaches two endings, so it would need tuning to reach a third.

## How the five cover the endings

| Starting point | Unrestrained acceleration | Under governance pressure | Expensive race | Directed competition | Ungoverned expansion | Governed expansion |
|---|---|---|---|---|---|---|
| The sprint | **65%** | **27%** | **36%** | 14% | 2% | 2% |
| The wall | 0 | 0 | **55%** | 6% | **57%** | **26%** |
| The power crunch | 0 | 0 | **74%** | 5% | **44%** | **28%** |
| Thin cooperation | 5% | 0 | **81%** | 4% | **26%** | 6% |
| Deeper trust | 7% | 5% | **61%** | 22% | **43%** | **36%** |

Bold marks endings at or above 25%. Between them the five reach five of the six endings at 25%. Directed competition reaches 22% in deeper trust and 28% in its worried variant, or in the quiet giant.

**Points to weigh:**
- **Three variants share the same endings** (the wall, the power crunch and deeper trust: the expensive race, ungoverned expansion and governed expansion), though the routes differ. The wall and the power crunch get there through limits and the bubble; deeper trust gets there through cooperation and readiness. The earlier criterion asked for different combinations. These differ in route and in which decisions matter, but not in destinations.
- **Pairs of variants make the point you want to illustrate.** The sprint and the wall differ only in scientific barriers, yet share only one ending (the expensive race). Thin cooperation and deeper trust differ only in cooperation, yet one closes the governed futures and the other opens them.
- **Directed competition is the weakest-covered ending.** Using the worried version of deeper trust, or adding the quiet giant, would fix that.

## Questions for the owner

1. Do these five capture the assumptions you want to illustrate, and is the common opening the right shape?
2. Should **thin cooperation** stay as a deliberately bleak variant with two endings, or be paired with a second assumption to open a third?
3. **Deeper trust:** the pure version (cooperation only) or the worried version (cooperation and capability), which adds directed competition?
4. Is it acceptable that three variants share the same endings, given that their routes and key decisions differ?
5. Should the quiet giant or the hollow boom be added (six or seven variants), or held in reserve?
6. In the variant text, should the assumption be stated as fact ("In this world, the sceptics are right"), as here, or as a belief the player holds ("You suspect the sceptics are right")?
