# D02 and D09 redraft (for review)

**17 December 2026.** From the owner's playtest notes and review: D02 is built around what a G20 presidency really agrees (signals, mandates, money, binding rules) and three strategic priorities, safety, growth and sovereignty, each of which moves the needle in a different direction (Set 1); D09 gives three different answers to how public services buy AI. Nothing in the game has changed yet. Option letters are kept so that links still work, with the changes listed under each decision.

## D02 The G20 presidency

**Title:** The G20 presidency

**Question:** The UK holds the G20 presidency in 2027, and AI is on the agenda. What should the presidency put first?

**Today** *(to check)*: The UK holds the G20 presidency in 2027, with the leaders' summit in Manchester. The Prime Minister has proposed a "Manchester Compact" on keeping advanced AI under human control. The G20 agreed shared AI principles in 2019, but they bind no one, and the AI Security Institute coordinates an international network of institutes that test and evaluate AI.

**Stakes:** A presidency sets the agenda for the world's largest economies, the US and China among them. What it produces is mostly signals and mandates: easy to announce, hard to make count, and hardest of all when they ask countries to commit money or accept checks. Which priority the UK chooses says what it thinks AI should serve, and who it expects to stand with.

### A. The Manchester Compact *(safety)*

| Field | Text |
|---|---|
| **What** | Make safety the presidency's flagship: G20 leaders sign the Manchester Compact, committing to keep advanced AI under human control, to have the most powerful models tested independently before release through the existing network of institutes, and to share what the tests find. |
| **Hard** | The US is wary of new rules and China of outside testing, and either can block it. The labs must open their best models to several governments. Pushing hard spends goodwill the UK may need later. |
| **Who backs it** | The AI Security Institute, the EU, safety groups and several middle powers: a presidency is the moment to lead, and testing shared by many countries is more credible than any one country's. |
| **Upside** | A world better able to test and steer frontier AI, and the UK at the centre of it. |
| **Risk** | A public failure if the great powers balk; the leading firms resist outside testing; a compact without checks may be ignored. |
| **Works** | The G20 signs the Manchester Compact, and the network of institutes starts testing new models before release. |
| **Half works** | Leaders sign the principles, but the testing is left for later and the leading labs keep their best models out. |
| **Fails** | The great powers block it, and the summit ends with a vague statement and a bruised UK. |

Model: collective; low-moderate; tags technical, approval; cost C3; works GT +some, GK +a little, GP +a little; fails GK −a little; pleases safety, allies; angers firms (some); asymmetry A5 −0.5; commitment: testing network; backed by D01-B in place or expertise (X) 3.5 or more. *(Close to today's A, with political will added.)*

### B. An AI productivity agenda *(growth)*

| Field | Text |
|---|---|
| **What** | Make growth the presidency's AI priority: the UK leads the G20 to agree shared principles for using AI in public services and industry, and to recognise each other's AI standards so that AI products and services can be sold across borders more easily. |
| **Hard** | The easiest of the three to agree: the US, the leading firms and most members want it. What is hard is making it more than a statement. |
| **Who backs it** | Business, the Treasury, the US and most G20 members: AI's gains come from using it, and trade barriers slow them. |
| **Upside** | Faster adoption at home and abroad, new markets for UK firms, and a presidency most members welcome. |
| **Risk** | Safety groups say the UK has blessed a race; easier trade spreads AI faster than anyone can govern it; it leaves the hard questions for later. |
| **Works** | The G20 adopts the productivity agenda, and AI services start to flow more freely between members. |
| **Half works** | Members agree the principles, but few change their rules. |
| **Fails** | The agenda is lost among other summit business, and little changes. |

Model: **national** (the UK champions it; it asks no one to commit, which keeps a national option at the table, as the rules require); high; tags approval; cost B1 C1; works A +some, E +a little, FC (n) +a little; fails {}; pleases firms, treasury, allies; angers safety (some). *(New.)*

### C. The right to switch *(sovereignty and openness)*

| Field | Text |
|---|---|
| **What** | Make sovereignty the presidency's priority: members commit to common standards that let any country move its data and services between AI providers, to open models and tools where they can, and to buying in ways that keep more than one supplier in play, so that no country depends on a single firm. |
| **Hard** | Middle powers, the EU and much of the Global South welcome it, but the leading firms lobby against it, Washington quietly resists, and standards take years to agree. |
| **Who backs it** | Middle powers, the EU and countries worried about depending on a few foreign firms: a country that cannot switch providers cannot say no to them. |
| **Upside** | Real alternatives to the giants, more bargaining power for every member, and the start of a middle-power bloc. |
| **Risk** | The leading firms and Washington push back; standards can be met on paper and ignored in practice; open models also spread capability that cannot be recalled. |
| **Works** | Members agree common switching standards, and smaller providers win contracts across the G20. |
| **Half works** | The standards are agreed, but few countries apply them. |
| **Fails** | The firms and their governments water the agreement down to a statement. |

Model: collective; moderate; tags approval; cost C2; works GL +some, GK +a little, Alt +a little, D −a little; fails GK −a little; pleases challengers, allies; angers firms (some); asymmetry A6 −0.5; new commitment **open standards** (matches D05-C, D06-B, D09-B; breaches D09-A); backed by D01-C in place or alternative providers (Alt) 2.5 or more; key ideas: interoperability, middle powers. *(New.)*

**Why these three:** each moves the needle, in a different direction. A governs the technology, B spreads its use, C keeps countries free to choose. Their difficulty comes from real sources: great-power resistance for A, firms and Washington for C, easy consensus but a race-feeding risk for B. Money, the hardest ask at any G20, appears through backing: the UK can put its own Resources behind whichever option it chooses. The three echo D01's strategies (set the terms, work with the big firms, build British capability), so a player can stay consistent or change course.

**Links that change:** the testing-network commitment now comes from A only (D04-B's backing and TP04 still read it); the new open-standards commitment needs one entry in `content/commitments.yaml`; D06-B gains a backing route from D02-C. D02-B no longer creates a commitment.

## D09 Procurement and resilience

**Question:** Public services are starting to depend on AI. How should they buy it from now on?

**Today** *(unchanged, checked)*: Much of UK government runs on a few US cloud providers, and the Competition and Markets Authority has found competition concerns in cloud services.

**Stakes:** Public services are starting to depend on AI. Buying it the easy way now can lock them in for years; keeping options open, or growing new suppliers, costs more today.

### A. One platform *(as now: "Integrated platform", renamed)*

| Field | Text |
|---|---|
| **What** | Buy one provider's integrated AI platform for public services such as the NHS and councils: simpler, cheaper, and quicker to roll out. |
| **Hard** | One contract, one supplier, and the supplier is keen. |
| **Who backs it** | Service managers in the NHS and local government, and the Treasury: one integrated system is simpler to run and cheapest now. |
| **Upside** | Better services, quickly and cheaply. |
| **Risk** | Locks services into one provider: if it fails, they fail, and leaving later is slow and expensive. |
| **Works / Half / Fails** | Services improve on a single integrated platform. / Gains come with integration problems. / Outages hit services, and the contract is hard to leave. |

Model: unchanged.

### B. Buy with the right to leave *(portability and interoperability)*

| Field | Text |
|---|---|
| **What** | Buy from any supplier, but write the right to leave into every contract: open standards, data that can be moved elsewhere, interfaces other suppliers can plug into, and a tested plan for switching, so suppliers have to keep earning the work. |
| **Hard** | It costs more to specify and manage, departments have little experience of buying this way, and providers can comply on paper while making switching hard in practice. |
| **Who backs it** | Digital specialists and the competition authority: a service that can switch suppliers cannot be held to ransom by one. |
| **Upside** | Less dependence, real resilience, and better terms, because suppliers know they can be replaced. |
| **Risk** | Costly to set up; it only works if switching is actually tested; the big firms object; impossible once dependence is too deep. |
| **Works** | Services can switch suppliers, and keep running if one fails. |
| **Half works** | The terms are in the contracts, but switching stays slow and costly. |
| **Fails** | The terms are ignored in practice, and services stay tied to their suppliers. |

Model: as today's B without the joint-buying part: cost C3 B2; moderate; operational lock-in; works D −some, Alt +a little, R +some; fails W −a little; pleases challengers; angers firms (some), treasury (a little); asymmetry A3 −0.5; programme: fallbacks (ongoing R +0.1); key idea: interoperability. *(GL +a little is dropped: it came from buying with partners.)*

### C. Back British suppliers *(the government as first customer)*

| Field | Text |
|---|---|
| **What** | Use the government's buying power to grow British AI firms: set aside a share of public AI spending for UK suppliers, run fast pilots with start-ups, and make it easier for small firms to bid, so that public services help build the alternatives they need. |
| **Hard** | Young firms are less proven, so early projects carry more risk; value-for-money rules and trade partners push back against favouring home suppliers. |
| **Who backs it** | UK AI firms and their industry body, and those who want sovereign capability: the state is the biggest customer in the country, and first customers make companies. |
| **Upside** | UK firms with real scale, jobs, and alternatives to the giants for public services. |
| **Risk** | Higher early costs and some failed projects; trade partners object; favoured firms may come to depend on public contracts. |
| **Works** | Public contracts help a cluster of UK AI firms grow, and services gain new suppliers. |
| **Half works** | A few firms grow, but most services still buy from the giants. |
| **Fails** | Pilots disappoint, services suffer, and the programme is quietly dropped. |

Model: national; moderate; tags approval; cost B3; works Alt +some, D −a little, E +a little; fails W −a little, E −a little; pleases challengers, workers; angers firms (some), allies (a little); programme "British suppliers" (ongoing Alt +0.1). *(Replaces "Retained public capability".)*

**Why these three:** each is a different way to keep a hand on suppliers, with a different cost. A is fast and cheapest now but locks services in; B keeps them free to switch through contract terms; C grows new suppliers through public demand. They match D01's strategies: A works with the big firms, B sets the terms, C builds British capability.

**Links that change:** the pledges stay as they are (Partnership matches A; Oversight matches B; Capability matches C and breaks with A). D10-A "Provider accountability compact" (audits, leaving without penalty) stays backed by B; I would drop C from its backing, since growing UK suppliers does not back a compact on exit rights. D12-B "Limits backed by market access" loses D09-B as a backing route (it came from joint buying) and keeps the coalition commitment, and gains D02-C's open-standards commitment.

**Superseded wording (21 December 2026):** D02-A and D02-C were reworded after review; the decision file is the current text.
