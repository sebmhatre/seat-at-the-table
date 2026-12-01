# Readability baseline

Measured 2026-10-23 with text-readability 1.1.1 (Flesch-Kincaid grade), on the wording in `content/` at that date. Regenerated in session 3 at the owner's request, after the 12-word minimum was introduced. In session 6 the lines of content/debates/ and content/events/ moved to content/decisions/; their keys were moved with them, unchanged.

- Lines measured: 1104, of which 283 have 12 words or more
- Lines of 12 words or more above grade 7: 65

Flesch-Kincaid is unreliable on short lines, so lines under 12 words never fail or warn on grade. None of the wording below has been changed. `npm run check:content` shows these lines as warnings only. It fails for any new or edited line above grade 7 that the owner has not approved, and for any unapproved edit that reads worse than its baseline.

| Grade | Where | Text |
|---|---|---|
| 13.4 | `decisions/R4.yaml` news.text | The UN's Global Dialogue on AI meets again in May 2027, and the EU has pushed its high-risk AI obligations back to December 2027 under a provisional agreement from 7 May 2026. |
| 13.1 | `decisions/tariffs.yaml` setup | One big economy imposes sweeping tariffs on its trading partners, without asking anyone. |
| 12.3 | `decisions/I2.yaml` news.text | In 2022 the EU's top court ruled that unrestricted public access to company-owner registers breaches privacy rights, and in September 2026 it applied the same reasoning to Latvian shareholder data. New EU anti-money-laundering rules start applying on 10 July 2027. |
| 12.3 | `decisions/N5S.yaml` why | Work-visa agreements ease shortages and keep services running, but they need public consent that is often missing. |
| 11.9 | `decisions/I1.yaml` news.text | In October 2025 France's National Assembly voted 228 to 172 against a minimum 2% tax on wealth above 100 million euros, and a softer 3% version on assets above 10 million also failed. Supporters estimate a global version could raise about 250 billion dollars a year from roughly 3,000 billionaires. |
| 11.9 | `decisions/I4.yaml` news.text | In July 2026 the UK government accepted a 100,000 pound annual cap on donations from overseas electors, banned donations in cryptoassets from 25 March 2026 and promised know-your-donor checks on gifts over 11,180 pounds. Researchers at RUSI count state-backed interference in at least 21 of the elections held in 2024. |
| 11.9 | `decisions/R5.yaml` news.text | The EU's carbon border tax certificates go on sale from February 2027, and the UN climate summit COP31 meets in Antalya on 9-20 November 2026. |
| 11.5 | `decisions/reformwave.yaml` setup | A wave of public demand for cleaner, fairer politics sweeps several democracies. |
| 11.3 | `decisions/I4.yaml` options.a.outcomes.success.story | Countries adopt common limits on political money and publish lobbying records. Elections get cleaner and trust recovers. |
| 10.4 | `decisions/mediapurchase.yaml` options.a.outcomes.success.story | Allied governments set ownership and transparency rules. The network's influence is checked. |
| 10.3 | `decisions/C1.yaml` news.text | In February 2026 there was no ceasefire in Ukraine. A US 20-point plan is on the table, and 35 countries signed the Paris Declaration on 6 January 2026 on monitoring a ceasefire and sending multinational forces. |
| 10.3 | `decisions/rejoin.yaml` setup | A major power that left an international body announces it will rejoin. |
| 10.1 | `decisions/I3.yaml` news.text | On 16 September 2026 a US judge refused to force Google to sell its ad exchange and ordered six years of oversight instead of the 15 the government sought. The EU has fined Apple and Meta a total of 700 million euros under its Digital Markets Act. |
| 9.9 | `decisions/N4O.yaml` news.text | The UN80 plan proposes cutting the UN Secretariat's 3.7 billion dollar budget by 20% and has more than fifty merger ideas. The Secretary-General's term ends in December 2026. |
| 9.8 | `decisions/R4.yaml` options.a.outcomes.success.story | Rules gain audits, compute limits and incident reporting. Safety improves and trust recovers a little. |
| 9.7 | `decisions/I3.yaml` why | Giant firms bring cheap services and fast progress, but critics say they crush rivals and hold too much power over news, markets and politics. Defenders say breaking them up would slow innovation and hand the lead to rival countries. |
| 9.5 | `decisions/C2.yaml` news.text | A group of lenders and borrowers is trying to speed up the G20's debt-relief process. The US wants Senegal's case finished within a year, and wider eligibility will be discussed next year. |
| 9.5 | `decisions/C3.yaml` news.text | The EU's carbon border tax became definitive on 1 January 2026, covering six sectors, with certificates on sale from February 2027. China says it damages trust. |
| 9.5 | `decisions/N2S.yaml` options.a.outcomes.failure.story | Members cannot agree on prices and the club falls apart, leaving suppliers wary. |
| 9.5 | `decisions/R3.yaml` options.a.outcomes.success.story | Arms control expands to the new weapons that worry military planners, and the chance of a surprise attack falls. |
| 9.5 | `decisions/mediapurchase.yaml` setup | A tech billionaire buys a global news network and starts reshaping its coverage. |
| 9.3 | `decisions/I4.yaml` why | Limits on donations and lobbying stop rich donors and foreign states buying influence. Critics say limits restrict free speech and favour those already in power. |
| 9.2 | `decisions/N4O.yaml` options.a.outcomes.partial.story | Some agencies merge and funding rises, but the biggest reforms are delayed. |
| 9.2 | `decisions/R4.yaml` context.a | Four years ago a binding treaty set red lines. Audits and regulators already exist, so tightening is easier. |
| 9.1 | `decisions/C4.yaml` options.a.outcomes.success.story | Countries share virus samples quickly and drug makers share some output, so the next pandemic is met sooner. |
| 9.1 | `decisions/C5.yaml` news.text | The UN Secretary-General has proposed a Global Fund for AI of about 3 billion dollars over two to four years. It is not yet set up, and the General Assembly's 81st session is to design it. |
| 9.1 | `decisions/N3S.yaml` news.text | Mission 300, from the World Bank and African Development Bank, has connected 64 million people toward a goal of 300 million by 2030. Nearly 600 million Africans still lack electricity. |
| 9.1 | `eras.yaml` moods.S.text | Rivalry and distrust make big deals harder, and the world is pulled toward its own supply and security. |
| 9.1 | `decisions/ailawdelay.yaml` setup | A leading bloc announces it will delay and water down its AI law, citing competition. |
| 9.0 | `decisions/I2.yaml` why | Open registers make it harder to hide stolen or untaxed money. Privacy advocates warn that publishing owners' names can expose people to harm. |
| 8.9 | `ui.yaml` welcome.body.0 | It is January 2027. The big powers, the biggest companies and the international bodies are all trying to decide what to do about weapons, wars, AI, climate and money. |
| 8.8 | `decisions/leak.yaml` options.a.outcomes.success.story | Anger turns into reform. Governments agree tougher rules on hidden wealth, and trust in institutions recovers. |
| 8.8 | `decisions/pandemic.yaml` options.a.outcomes.success.story | Countries share data and doses. The outbreak is contained faster than expected, and cooperation grows stronger. |
| 8.6 | `decisions/I3.yaml` options.a.outcomes.success.story | Allied regulators can split dominant firms and force their services to work with rivals. New competitors appear and power spreads out. |
| 8.6 | `decisions/aiincident.yaml` options.a.outcomes.success.story | An emergency audit regime is agreed. Rules tighten, and trust in oversight recovers a little. |
| 8.4 | `decisions/N1.yaml` options.b.outcomes.success.story | Hotlines and test notices are agreed. Accidents become less likely, but arsenals keep growing. |
| 8.4 | `decisions/N3S.yaml` options.a.outcomes.success.story | Development banks lend at scale, and tens of millions more households get power. |
| 8.4 | `decisions/N4O.yaml` options.a.outcomes.failure.story | Reform collapses over who gets what, and agencies are left weaker than before. |
| 8.4 | `decisions/N5S.yaml` options.a.outcomes.success.story | Workers move to where they are needed, and ageing countries keep hospitals and care homes running. |
| 8.4 | `decisions/R3.yaml` news.text | New START expired on 5 February 2026 with no replacement. Talks that include China were being discussed around the Asia-Pacific summit in Shenzhen in November 2026. |
| 8.4 | `decisions/R5.yaml` context.b | Six years ago border taxes spread with exemptions. Raising targets is possible, but contested. |
| 8.4 | `decisions/audittools.yaml` setup | Cheap, trusted tools appear that let anyone audit the safety of AI systems. |
| 8.4 | `decisions/tariffs.yaml` options.a.outcomes.success.story | Trading partners agree a joint response, and the tariffs are softened. Trade recovers. |
| 8.3 | `decisions/C5.yaml` options.a.outcomes.success.story | Poorer countries get computing, data and training, so AI reaches them sooner and the gains are shared more widely. |
| 8.3 | `decisions/I1.yaml` why | Supporters say billionaires pay a smaller share of their wealth than ordinary workers, and a floor would fix that. Critics say the rich can move money and homes abroad, and that taxing wealth could hurt jobs and investment. |
| 8.2 | `decisions/I2.yaml` options.b.outcomes.success.story | Tax authorities share owner data. Evasion gets harder, but the public sees little. |
| 8.2 | `decisions/N3O.yaml` why | A phase-out works only if poor countries and oil-producing countries are paid to join it. Governments worry about jobs, prices and who carries the cost. |
| 8.0 | `decisions/R3.yaml` why | Three years on, the rules for nuclear weapons, or the lack of them, shape what is possible. New technology, such as AI-enabled weapons, space and cyber, is outrunning old treaties. |
| 8.0 | `eras.yaml` moods.O.text | Powers are calm enough and people trust each other enough for deals to be easier. |
| 8.0 | `decisions/cleanbreakthrough.yaml` setup | A new battery and solar breakthrough slashes the cost of clean power. |
| 8.0 | `decisions/pandemic.yaml` setup | A new virus spreads across several continents. Hospitals fill and borders close. |
| 7.6 | `decisions/C1.yaml` options.a.price | A long commitment for the guarantors, and a precedent for land taken by force. |
| 7.6 | `decisions/N1.yaml` news.text | The last US-Russia treaty, New START, expired on 5 February 2026. Talks that include China were being discussed around the Asia-Pacific summit in Shenzhen on 18-19 November 2026. |
| 7.6 | `decisions/N2O.yaml` news.text | The UN held the first session of its Global Dialogue on AI Governance in Geneva on 6-7 July 2026, with the next in May 2027. It cannot make binding rules, so a treaty goes beyond what is on the table. |
| 7.6 | `eras.yaml` eras.4.S | The world is under strain, with ageing societies short of workers. The last debates cover work, sharing, climate and money in politics. |
| 7.6 | `trends.yaml` trends.1.text | The last treaty limiting US and Russian nuclear weapons has expired. China's arsenal is growing, and new technology is blurring old rules. Export bans on key metals have become another tool of power. |
| 7.4 | `decisions/climatedisaster.yaml` options.a.outcomes.success.story | An emergency fund pays for rescue and rebuilding. Countries see the value of working together and push on with climate action. |
| 7.4 | `trends.yaml` trends.0.text | A handful of firms are building AI systems that grow more capable every year. No binding international rules cover them yet. |
| 7.3 | `decisions/N5O.yaml` news.text | The UN tax convention talks finished their fifth session on 13 August 2026 with full draft texts. One draft covers taxing digital services, and developing countries want AI services named. The US withdrew in February 2025 and says it will oppose the outcome. The sixth session opens in Nairobi on 30 November 2026. |
| 7.2 | `decisions/I2.yaml` options.a.outcomes.partial.story | A register is agreed, but access is limited to officials and journalists. Some havens sign up and others stay out. |
| 7.2 | `decisions/N5O.yaml` options.a.outcomes.failure.story | Opposition led by the US sinks the levy, and firms shift profits further. |
| 7.2 | `decisions/R4.yaml` why | Rules written years ago may be too weak after a serious accident, or too heavy for a field that keeps moving. Each country fears falling behind. |
| 7.2 | `decisions/R5.yaml` context.c | Six years ago blocs fought over carbon taxes. Raising targets now risks more retaliation. |
| 7.2 | `decisions/exportban.yaml` options.a.outcomes.success.story | A shared stockpile and new suppliers keep factories running. Dependence on one producer falls. |
| 7.2 | `ui.yaml` labels.eraRecapNote | Over three years the climate keeps warming, and demand for energy keeps growing. |
