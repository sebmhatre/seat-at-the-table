# D01 redraft: the UK's AI strategy (for review)

**17 December 2026.** Draft for the owner's review; nothing in the game has changed yet. It is built from the analysis of the UK AI debate: three rival answers to one question (how the UK gets AI's benefits while keeping a hand on it). International leadership stays in D02; "people and places first" is a candidate for a later home decision.

Option letters: governance stays **B**, so D02's and D04's backing ("D01-B in place") and D06's ("D01-A in place") keep working.

## The decision

**Title:** The UK's AI strategy

**Question:** The UK will depend on AI for growth, public services and security. How should it get the benefits while keeping a hand on it?

**Today** *(every claim to check before release)*: The UK's AI Opportunities Action Plan (January 2025) puts growth and adoption first, in partnership with the big providers. Most government AI tools run on American models. The Prime Minister's principles for human control of AI rest on voluntary standards: the AI Security Institute has no statutory powers, and there is no general AI law.

**Stakes:** Working with the big firms, setting the terms and building British capability will all happen to some degree. This choice decides which comes first, and which cost the UK will bear: dependence on firms it does not control, investment that goes elsewhere, or money it may not get back. The Bank of England warns that AI investment may be a bubble, so every path is a bet. Your strategy becomes a pledge: later choices that fit it come easier, and U-turns cost trust.

## A. Work with the big firms

| Field | Text |
|---|---|
| **What** | Back businesses and public services in using the best AI available now, in close partnership with the leading American providers and labs: deals for investment and data centres, fast adoption, and light rules that keep the UK attractive. |
| **Hard** | Mostly in the government's hands and welcomed by business. The difficulty comes later: the more the UK relies on a few firms, the less it can say no to them. |
| **Who backs it** | Business, the big providers and a Treasury looking for growth: the gains are available now, stricter rules could cost the UK access to the best models, and the UK cannot outbuild the US. |
| **Upside** | The fastest gains in services and productivity, and investment that arrives quickly. |
| **Risk** | Dependence grows each year: providers can raise prices, suffer outages or change terms, and US policy can attach conditions. Safety groups will push back. |
| **Works** | Leading firms expand in the UK, AI spreads through services and businesses, and productivity starts to rise. |
| **Half works** | Gains arrive in a few sectors, while government grows reliant on a handful of providers. |
| **Fails** | Promised investment stalls, the gains do not appear, and the UK is left dependent with little to show. |

## B. Set the terms

| Field | Text |
|---|---|
| **What** | Turn today's voluntary safety promises into law. A new statutory AI regulator, drawing on the AI Security Institute's expertise, gains powers to check the most advanced models before release and to delay or block those that are not safe. Public money for AI comes with conditions. The UK keeps using the big providers, on terms it sets, and urges its G20 partners to do the same. |
| **Hard** | It changes today's voluntary course and needs Parliament's time. The firms will lobby hard, and the UK market is smaller than the EU's, where some firms have already held back products over its rules. |
| **Who backs it** | The Commons business and science committee, safety campaigners and public-interest groups: if the UK is going to depend on these firms, it must be able to check them. |
| **Upside** | Public trust, safety, and a model others want to copy: the UK leads by example at the G20. |
| **Risk** | Firms may delay launching models in the UK or invest elsewhere. Writing the rules takes time, and it can look as if the UK is falling behind. |
| **Works** | A new AI regulator gains legal powers, firms accept the terms, and other countries ask to copy the UK's model. |
| **Half works** | The law passes, but the regulators are stretched and some firms delay launches in the UK. |
| **Fails** | Firms threaten to leave, the bill is watered down, and the UK ends up with rules that bind little. |

As the Commons committee recommends (owner's choice, 17 December 2026), the statutory powers go to a new regulator separate from the AI Security Institute, which provides the expertise. The "whole-of-government" central unit is dropped, so that B is defined by law and oversight.

## C. Build British capability

| Field | Text |
|---|---|
| **What** | Build enough British capability that the UK's most critical systems do not depend on any one foreign firm: public compute in AI Growth Zones, a much larger sovereign AI fund for UK models and firms, and UK-run capacity for critical public services. The rest of the economy still uses the big providers. |
| **Hard** | It needs billions beyond today's £500m and years before it pays off. The UK still depends on foreign chips, and must build where it can win rather than try to match the US. |
| **Who backs it** | UK tech firms and their industry body, who call reliance on foreign AI a national resilience risk, and those alarmed that most government AI runs on American models: a country that cannot run its own critical systems has little say over them. |
| **Upside** | Resilience, real alternatives, and a stronger hand in negotiating with providers and allies. |
| **Risk** | The most expensive path, and the most exposed if the AI boom turns to bust. It may end up a thin British layer on American hardware, and the big providers and Washington may cool. |
| **Works** | British compute and models run critical public services, and providers start offering the UK better terms. |
| **Half works** | Capacity is built, but slowly, and most critical systems still run on foreign platforms. |
| **Fails** | Costs overrun, the capacity is soon outdated, and the Treasury pulls the plug. |

## Model settings (proposed)

Each option pays in a different currency and on a different timescale. A is cheap now, and its risk grows through dependence. B's risk comes early, when firms decide whether to stay. C costs the most up front and pays back through an ongoing programme.

| | A. Work with the big firms | B. Set the terms | C. Build British capability |
|---|---|---|---|
| Price | B1 C1 (2) | B1 C2 (3) | B3 C1 (4) |
| Feasibility | Moderate–high | Moderate (tagged approval, technical, safeguards) | Moderate (tagged approval) |
| Works | A +some; W +a little; E +a little; D +a little | GN +some; S +a little; Leg +a little; GT +a little | Alt +some; X +a little; D −a little; E −a little; GL +a little (world, through the national share; added after the batch test) |
| Fails | D +a little; E −a little | A −a little | E −some |
| Pleases | Firms, Treasury, allies | Safety, workers | Challengers |
| Angers | Safety (some) | Firms (a lot) | Treasury (some), firms (a little) |
| Asymmetries | none | A1 −0.5, A5 −0.5 (as today's B) | none |
| Programme | None: no running cost. Its risk shows up later through dependence. | "AI oversight in law" (keeps the id `public_institute`), ongoing GN +0.1 | "British AI capability" (`sovereign_capability`), ongoing Alt +0.1 |
| Pledge | Partnership pledge | Oversight pledge | Capability pledge |

In the model, C's resilience gain is indirect: resilience moves towards the mean of Alt, 6 − D and X, and C raises all three. The old frontier programme (`frontier_programme`) is retired.

## Pledges (proposed)

Each pledge now pulls one way across the decade. Today's Growth and Applications pledges overlap (both match D07-A), and no pledge matches the "build our own" options (D05-C, D07-B, D09-C).

| Pledge | From | Matches (easier) | Breaches (U-turn) |
|---|---|---|---|
| Partnership pledge (`pledge_partners`) | D01-A | D03-C Light-touch; D05-A Strategic champions; D07-A Major provider partnership; D09-A Integrated platform; D12-A Renew leadership strategy | D03-A Enforceable safeguards; D05-B Competition enforcement |
| Oversight pledge (`pledge_governance`, renamed) | D01-B | D03-A Enforceable safeguards; D05-B Competition enforcement; D07-C Conditional public finance; D09-B Modular suppliers with fallbacks; D11-B Structural reform | D03-C Light-touch; D05-A Strategic champions |
| Capability pledge (`pledge_capability`) | D01-C | D05-C Interoperability; D07-B Public and competitive compute; D09-C Retained public capability | D07-A Major provider partnership; D09-A Integrated platform |

**Optional:** add D08-A (test Chinese open models on UK soil) to the Capability pledge's matches, and D10-A (provider accountability compact) to the Oversight pledge's. Both are table decisions. Today only D12-A crosses from home to table, so this would be a small step further.

## What building it changes

- **Content:** D01.yaml, commitments.yaml (three pledges), specification.md (D01 rows, pledge table, asymmetry notes).
- **Tests:** futures-core.test.ts refers to `pledge_growth`, `frontier_programme`, D01-C and B's old price (B3 C2). About eight assertions need updating.
- **Unchanged:** D02's and D04's backing (D01-B in place) and D06's (D01-A in place). Both still make sense: governance still helps the G20 testing network, and partnering with the big firms still helps an alliance with a leading power.
- **Pictures:** none. D01 keeps its existing picture.
- **Testing:** quick checks only (tsc, vitest, content and spec checks, a few text-play games). The batch run, needed because A's and C's effects are new, would wait for the next batch.
