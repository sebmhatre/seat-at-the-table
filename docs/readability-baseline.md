# Readability baseline

Measured 2026-10-22 with text-readability 1.1.1 (Flesch-Kincaid grade), on the wording converted from `reference/content6.json` before any approved edits.

- Lines measured: 850
- Lines above grade 7: 269, of which 104 are four words or fewer

Flesch-Kincaid is unreliable on very short lines: one two-syllable word scores about 8.4, so many short labels appear below. None of this wording has been changed. `npm run check:content` shows these lines as warnings only. It fails for any new or edited line above grade 7, and for any line whose score is worse than its baseline.

| Grade | Where | Text |
|---|---|---|
| 32.4 | `dials.yaml` dials.13.name | Reliable information |
| 32.0 | `dials.yaml` dials.15.high | Resilient |
| 32.0 | `dials.yaml` dials.16.mid | Concentrated |
| 29.2 | `events/mediapurchase.yaml` options.b.label | Require editorial transparency |
| 26.5 | `capital.yaml` capital.name | Political capital |
| 22.2 | `debates/I3.yaml` options.a.label | Coordinated break-up powers and strict interoperability |
| 21.0 | `debates/C4.yaml` options.b.label | Voluntary, bilateral deals |
| 21.0 | `debates/N5S.yaml` options.a.label | Large-scale work-visa agreements |
| 21.0 | `events/audittools.yaml` options.b.label | Encourage voluntary audits |
| 20.6 | `dials.yaml` dials.8.name | Climate stability |
| 20.6 | `dials.yaml` dials.9.mid | Coping unevenly |
| 20.2 | `dials.yaml` dials.8.low | Unstable |
| 20.2 | `dials.yaml` dials.10.mid | Uneven |
| 20.2 | `dials.yaml` dials.14.high | Capable |
| 20.2 | `ui.yaml` oddsWords.1.label | Unlikely |
| 20.2 | `ui.yaml` labels.continue | Continue |
| 20.2 | `ui.yaml` labels.capital | Capital |
| 17.4 | `debates/I2.yaml` options.b.price | Limited public scrutiny. |
| 17.0 | `events/aiincident.yaml` options.a.label | Set up emergency international audits |
| 15.5 | `debates/N2O.yaml` hook.source | UN Independent International Scientific Panel on AI |
| 15.5 | `events/leak.yaml` options.b.success | Investigations expose some wrongdoing. |
| 14.7 | `dials.yaml` dials.7.name | Cutting emissions |
| 14.7 | `eras.yaml` moods.O.name | Cooperative mood |
| 14.7 | `events/climatedisaster.yaml` options.a.label | Agree an emergency loss-and-damage fund |
| 14.7 | `events/leak.yaml` options.b.label | Order investigations and promise reform |
| 14.7 | `futures.yaml` futures.Hollow.name | Hollow Abundance |
| 14.7 | `futures.yaml` futures.Crisis.name | Compounding Crisis |
| 14.7 | `trends.yaml` trends.2.title | Critical metals |
| 14.7 | `ui.yaml` labels.onAutopilot | , on autopilot |
| 14.3 | `debates/I1.yaml` hook.source | The Local France; CleanTechnica (an advocacy estimate) |
| 14.3 | `dials.yaml` dials.6.text | How many people have reliable, affordable power. |
| 14.3 | `dials.yaml` dials.14.text | How capable governments and international bodies are. |
| 13.9 | `debates/R4.yaml` hook.source | UN Independent International Scientific Panel on AI; JD Supra |
| 13.4 | `debates/R4.yaml` hook.text | The UN's Global Dialogue on AI meets again in May 2027, and the EU has pushed its high-risk AI obligations back to December 2027 under a provisional agreement from 7 May 2026. |
| 13.1 | `debates/N3S.yaml` options.a.label | A big development-bank scale-up |
| 13.1 | `events/rejoin.yaml` options.b.partial | The power returns half-heartedly. |
| 13.1 | `events/tariffs.yaml` setup | One big economy imposes sweeping tariffs on its trading partners, without asking anyone. |
| 12.7 | `debates/N1.yaml` hook.source | Arms Control Association |
| 12.7 | `debates/N4O.yaml` options.c.price | Weaker institutions, less trust, less resilience. |
| 12.7 | `debates/R3.yaml` hook.source | Arms Control Association |
| 12.7 | `dials.yaml` dials.11.name | Ageing and migration |
| 12.7 | `dials.yaml` dials.16.name | Power not concentrated |
| 12.7 | `events/crash.yaml` options.c.label | Austerity: cut spending to restore confidence |
| 12.7 | `events/mediapurchase.yaml` options.a.label | Agree cross-border rules on media ownership |
| 12.7 | `trends.yaml` trends.3.title | Climate and adaptation |
| 12.7 | `trends.yaml` trends.4.text | AI data centres use huge amounts of electricity, while hundreds of millions of people still have no reliable power at all. |
| 12.3 | `debates/C4.yaml` options.c.price | Less resilience, trust and capacity. |
| 12.3 | `debates/I2.yaml` hook.text | In 2022 the EU's top court ruled that unrestricted public access to company-owner registers breaches privacy rights, and in September 2026 it applied the same reasoning to Latvian shareholder data. New EU anti-money-laundering rules start applying on 10 July 2027. |
| 12.3 | `debates/N5S.yaml` why | Work-visa agreements ease shortages and keep services running, but they need public consent that is often missing. |
| 12.3 | `debates/R4.yaml` options.a.label | Tighten after a serious incident |
| 12.3 | `events/flareup.yaml` options.b.label | Quiet diplomacy, and reassure allies |
| 12.3 | `events/tariffs.yaml` options.b.label | Negotiate quietly and seek exemptions |
| 11.9 | `debates/I1.yaml` hook.text | In October 2025 France's National Assembly voted 228 to 172 against a minimum 2% tax on wealth above 100 million euros, and a softer 3% version on assets above 10 million also failed. Supporters estimate a global version could raise about 250 billion dollars a year from roughly 3,000 billionaires. |
| 11.9 | `debates/I4.yaml` hook.text | In July 2026 the UK government accepted a 100,000 pound annual cap on donations from overseas electors, banned donations in cryptoassets from 25 March 2026 and promised know-your-donor checks on gifts over 11,180 pounds. Researchers at RUSI count state-backed interference in at least 21 of the elections held in 2024. |
| 11.9 | `debates/N3O.yaml` options.a.label | A phase-out roadmap with tripled adaptation aid and energy finance |
| 11.9 | `debates/R5.yaml` hook.text | The EU's carbon border tax certificates go on sale from February 2027, and the UN climate summit COP31 meets in Antalya on 9-20 November 2026. |
| 11.9 | `dials.yaml` dials.11.text | How well societies handle ageing populations and movement of workers. |
| 11.9 | `events/rejoin.yaml` title | A major power rejoins an international body |
| 11.5 | `events/reformwave.yaml` setup | A wave of public demand for cleaner, fairer politics sweeps several democracies. |
| 11.3 | `debates/I4.yaml` options.a.success | Countries adopt common limits on political money and publish lobbying records. Elections get cleaner and trust recovers. |
| 11.3 | `debates/N4O.yaml` options.a.success | Agencies are merged and properly funded. International bodies can act faster. |
| 11.1 | `debates/I4.yaml` options.a.label | Global norms: spending caps, lobbying disclosure and protection from foreign money |
| 10.7 | `debates/N3O.yaml` options.a.price | Oil-producing states lose income, which raises the risk of instability. |
| 10.7 | `trends.yaml` trends.7.text | Pandemics, crashes and supply cuts keep arriving. Countries and companies keep stockpiles thin, and international bodies are short of money. |
| 10.4 | `debates/I4.yaml` options.b.label | Transparency only: publish donors and ads |
| 10.4 | `debates/N2O.yaml` options.b.label | Shared standards that firms follow voluntarily |
| 10.4 | `debates/N5O.yaml` options.b.label | Extend the existing minimum tax only |
| 10.4 | `debates/R3.yaml` options.b.price | The agreement falls behind new technology. |
| 10.4 | `events/aiincident.yaml` options.b.label | Ask labs to follow voluntary safeguards |
| 10.4 | `events/climatedisaster.yaml` title | A climate disaster hits several countries |
| 10.4 | `events/mediapurchase.yaml` options.a.success | Allied governments set ownership and transparency rules. The network's influence is checked. |
| 10.3 | `debates/C1.yaml` hook.text | In February 2026 there was no ceasefire in Ukraine. A US 20-point plan is on the table, and 35 countries signed the Paris Declaration on 6 January 2026 on monitoring a ceasefire and sending multinational forces. |
| 10.3 | `debates/C3.yaml` options.c.result | Rival border taxes and retaliation shrink trade between blocs. |
| 10.3 | `events/rejoin.yaml` setup | A major power that left an international body announces it will rejoin. |
| 10.1 | `debates/I3.yaml` hook.text | On 16 September 2026 a US judge refused to force Google to sell its ad exchange and ordered six years of oversight instead of the 15 the government sought. The EU has fined Apple and Meta a total of 700 million euros under its Digital Markets Act. |
| 10.0 | `debates/C1.yaml` options.b.label | A ceasefire freeze, guarantees later |
| 10.0 | `debates/C4.yaml` options.a.price | Industry resistance slows open trade. |
| 10.0 | `debates/I3.yaml` options.c.price | More concentrated power and less trust in information. |
| 10.0 | `debates/N1.yaml` options.b.label | Only hotlines and risk-reduction steps |
| 10.0 | `events/aiincident.yaml` options.b.success | Labs agree new safeguards and publish incident reports. |
| 10.0 | `events/crash.yaml` options.b.success | Targeted support steadies the system. |
| 10.0 | `events/mediapurchase.yaml` title | A tech billionaire buys a global media network |
| 10.0 | `events/thaw.yaml` title | An unexpected thaw between rivals |
| 9.9 | `debates/C1.yaml` options.c.result | The war continues, with more refugees, damaged economies and tense neighbours. |
| 9.9 | `debates/N4O.yaml` hook.text | The UN80 plan proposes cutting the UN Secretariat's 3.7 billion dollar budget by 20% and has more than fifty merger ideas. The Secretary-General's term ends in December 2026. |
| 9.8 | `debates/I3.yaml` options.c.result | A few giants dominate markets and media. Governments protect their own champions, and power concentrates. |
| 9.8 | `debates/R4.yaml` options.a.success | Rules gain audits, compute limits and incident reporting. Safety improves and trust recovers a little. |
| 9.7 | `debates/I3.yaml` why | Giant firms bring cheap services and fast progress, but critics say they crush rivals and hold too much power over news, markets and politics. Defenders say breaking them up would slow innovation and hand the lead to rival countries. |
| 9.6 | `debates/I1.yaml` options.b.failure | Countries cannot agree even on sharing data. |
| 9.6 | `debates/N5S.yaml` options.c.result | Shortages grow, services shrink and tension rises. |
| 9.6 | `dials.yaml` dials.14.name | Institutions able to act |
| 9.6 | `events/aiincident.yaml` title | A serious AI incident |
| 9.6 | `events/cleanbreakthrough.yaml` options.a.label | Share the licences openly |
| 9.6 | `events/energyspike.yaml` options.b.label | Subsidise bills for households |
| 9.6 | `events/reformwave.yaml` title | A wave of public demand for reform sweeps several democracies |
| 9.6 | `events/thaw.yaml` options.b.partial | Talks continue without results. |
| 9.5 | `debates/C2.yaml` hook.text | A group of lenders and borrowers is trying to speed up the G20's debt-relief process. The US wants Senegal's case finished within a year, and wider eligibility will be discussed next year. |
| 9.5 | `debates/C3.yaml` hook.text | The EU's carbon border tax became definitive on 1 January 2026, covering six sectors, with certificates on sale from February 2027. China says it damages trust. |
| 9.5 | `debates/N2S.yaml` options.a.failure | Members cannot agree on prices and the club falls apart, leaving suppliers wary. |
| 9.5 | `debates/R3.yaml` options.a.success | Arms control expands to the new weapons that worry military planners, and the chance of a surprise attack falls. |
| 9.5 | `events/mediapurchase.yaml` setup | A tech billionaire buys a global news network and starts reshaping its coverage. |
| 9.3 | `debates/I4.yaml` why | Limits on donations and lobbying stop rich donors and foreign states buying influence. Critics say limits restrict free speech and favour those already in power. |
| 9.2 | `clusters.yaml` clusters.0.name | Peace and security |
| 9.2 | `clusters.yaml` clusters.1.name | Planet and energy |
| 9.2 | `clusters.yaml` clusters.2.name | Technology and truth |
| 9.2 | `clusters.yaml` clusters.4.name | Trust and institutions |
| 9.2 | `debates/C3.yaml` options.b.label | Border taxes with exemptions and aid for poorer exporters |
| 9.2 | `debates/N2S.yaml` hook.source | MiningMX; Yahoo Finance |
| 9.2 | `debates/N2S.yaml` options.c.price | Open trade collapses. |
| 9.2 | `debates/N3O.yaml` options.b.success | A coalition starts the phase-out while others keep burning. |
| 9.2 | `debates/N4O.yaml` options.a.partial | Some agencies merge and funding rises, but the biggest reforms are delayed. |
| 9.2 | `debates/N5S.yaml` options.b.label | Regional deals only |
| 9.2 | `debates/N5S.yaml` options.c.price | Shortages and tension. |
| 9.2 | `debates/R3.yaml` options.a.label | Widen it to cover AI-enabled weapons, space and cyber |
| 9.2 | `debates/R4.yaml` context.a | Four years ago a binding treaty set red lines. Audits and regulators already exist, so tightening is easier. |
| 9.2 | `dials.yaml` dials.6.name | Access to energy |
| 9.2 | `events/crash.yaml` options.a.failure | Governments cannot agree. Markets keep falling. |
| 9.2 | `events/crash.yaml` options.c.result | Governments cut spending. The recovery is slow, inequality widens and trust falls. |
| 9.2 | `trends.yaml` trends.7.title | Shocks and resilience |
| 9.1 | `debates/C4.yaml` options.a.success | Countries share virus samples quickly and drug makers share some output, so the next pandemic is met sooner. |
| 9.1 | `debates/C5.yaml` hook.text | The UN Secretary-General has proposed a Global Fund for AI of about 3 billion dollars over two to four years. It is not yet set up, and the General Assembly's 81st session is to design it. |
| 9.1 | `debates/N3S.yaml` hook.text | Mission 300, from the World Bank and African Development Bank, has connected 64 million people toward a goal of 300 million by 2030. Nearly 600 million Africans still lack electricity. |
| 9.1 | `eras.yaml` moods.S.text | Rivalry and distrust make big deals harder, and the world is pulled toward its own supply and security. |
| 9.1 | `events/ailawdelay.yaml` setup | A leading bloc announces it will delay and water down its AI law, citing competition. |
| 9.0 | `debates/I2.yaml` why | Open registers make it harder to hide stolen or untaxed money. Privacy advocates warn that publishing owners' names can expose people to harm. |
| 9.0 | `debates/N2S.yaml` options.a.success | Friendly countries get guaranteed supply. Outsiders pay more, and some retaliate. |
| 8.9 | `ui.yaml` welcome.body.0 | It is January 2027. The big powers, the biggest companies and the international bodies are all trying to decide what to do about weapons, wars, AI, climate and money. |
| 8.8 | `debates/C1.yaml` options.c.label | No settlement |
| 8.8 | `debates/C2.yaml` options.a.price | Higher borrowing costs and less open capital flow. |
| 8.8 | `debates/C3.yaml` options.b.price | A moderate gain, with friction among trading partners. |
| 8.8 | `debates/C3.yaml` options.b.success | Carbon border taxes spread with exemptions, and poorer exporters get help. |
| 8.8 | `debates/C5.yaml` hook.source | Policy Edge |
| 8.8 | `debates/I2.yaml` options.a.label | A public register of real owners, with sanctions on secrecy havens |
| 8.8 | `debates/I4.yaml` hook.source | UK Government, Rycroft Review response, July 2026; RUSI |
| 8.8 | `debates/N2O.yaml` ask | Should advanced AI be governed by international law? |
| 8.8 | `debates/N3O.yaml` options.b.failure | Even the coalition cannot agree on a date. |
| 8.8 | `dials.yaml` dials.2.mid | Partly open |
| 8.8 | `dials.yaml` dials.3.mid | Wars simmering |
| 8.8 | `dials.yaml` dials.7.low | Barely moving |
| 8.8 | `dials.yaml` dials.7.mid | Moving slowly |
| 8.8 | `dials.yaml` dials.13.high | Trusted sources |
| 8.8 | `dials.yaml` dials.15.name | Shock resistance |
| 8.8 | `events/ailawdelay.yaml` options.a.partial | A common baseline is agreed on paper only. |
| 8.8 | `events/leak.yaml` options.a.success | Anger turns into reform. Governments agree tougher rules on hidden wealth, and trust in institutions recovers. |
| 8.8 | `events/pandemic.yaml` options.a.success | Countries share data and doses. The outbreak is contained faster than expected, and cooperation grows stronger. |
| 8.8 | `futures.yaml` futures.Steered.name | Steered Transition |
| 8.8 | `futures.yaml` futures.Fortress.feel.1 | AI develops in separate camps with separate rules. |
| 8.8 | `trends.yaml` trends.0.title | Frontier AI |
| 8.8 | `trends.yaml` trends.1.text | The last treaty limiting US and Russian nuclear weapons has expired. China's arsenal is growing, and new technology is blurring old rules. |
| 8.8 | `ui.yaml` oddsWords.4.label | Very likely |
| 8.8 | `ui.yaml` labels.firstEraHeading | January 2027 |
| 8.8 | `ui.yaml` labels.endTag | January 2042 |
| 8.8 | `ui.yaml` labels.yourDecisions | Your decisions |
| 8.8 | `ui.yaml` labels.copyResult | Copy result |
| 8.6 | `debates/I3.yaml` options.a.success | Allied regulators can split dominant firms and force their services to work with rivals. New competitors appear and power spreads out. |
| 8.6 | `events/aiincident.yaml` options.a.success | An emergency audit regime is agreed. Rules tighten, and trust in oversight recovers a little. |
| 8.4 | `clusters.yaml` short.1 | Planet |
| 8.4 | `clusters.yaml` short.3 | Fairness |
| 8.4 | `clusters.yaml` states.0.label | Fragile |
| 8.4 | `clusters.yaml` states.2.label | Solid |
| 8.4 | `debates/I2.yaml` options.b.label | Each country keeps a register, shared with tax authorities only |
| 8.4 | `debates/N1.yaml` options.b.success | Hotlines and test notices are agreed. Accidents become less likely, but arsenals keep growing. |
| 8.4 | `debates/N3O.yaml` hook.source | UNU |
| 8.4 | `debates/N3S.yaml` options.a.success | Development banks lend at scale, and tens of millions more households get power. |
| 8.4 | `debates/N4O.yaml` options.a.failure | Reform collapses over who gets what, and agencies are left weaker than before. |
| 8.4 | `debates/N4S.yaml` ask | Should online lies and fake content be regulated across borders? |
| 8.4 | `debates/N4S.yaml` options.a.partial | Rules apply in some regions. Platforms comply unevenly. |
| 8.4 | `debates/N5S.yaml` ask | Should countries open up to foreign workers as populations age? |
| 8.4 | `debates/N5S.yaml` options.a.success | Workers move to where they are needed, and ageing countries keep hospitals and care homes running. |
| 8.4 | `debates/R3.yaml` hook.text | New START expired on 5 February 2026 with no replacement. Talks that include China were being discussed around the Asia-Pacific summit in Shenzhen in November 2026. |
| 8.4 | `debates/R5.yaml` context.b | Six years ago border taxes spread with exemptions. Raising targets is possible, but contested. |
| 8.4 | `dials.yaml` dials.5.mid | Steady |
| 8.4 | `dials.yaml` dials.8.high | Stable |
| 8.4 | `dials.yaml` dials.9.low | Exposed |
| 8.4 | `dials.yaml` dials.11.high | Balanced |
| 8.4 | `dials.yaml` dials.12.text | How far people trust each other, institutions and other countries. |
| 8.4 | `dials.yaml` dials.12.mid | Wary |
| 8.4 | `dials.yaml` dials.14.low | Gridlock |
| 8.4 | `dials.yaml` dials.15.low | Brittle |
| 8.4 | `events/aiincident.yaml` kindLabel | Surprise |
| 8.4 | `events/audittools.yaml` setup | Cheap, trusted tools appear that let anyone audit the safety of AI systems. |
| 8.4 | `events/climatedisaster.yaml` kindLabel | Surprise |
| 8.4 | `events/crash.yaml` kindLabel | Surprise |
| 8.4 | `events/energyspike.yaml` kindLabel | Surprise |
| 8.4 | `events/flareup.yaml` kindLabel | Surprise |
| 8.4 | `events/leak.yaml` kindLabel | Surprise |
| 8.4 | `events/leak.yaml` options.a.failure | Defenders of secrecy win the argument and the anger fades. |
| 8.4 | `events/mediapurchase.yaml` shock | Power over information concentrates and trust in the news falls. |
| 8.4 | `events/pandemic.yaml` kindLabel | Surprise |
| 8.4 | `events/tariffs.yaml` options.a.success | Trading partners agree a joint response, and the tariffs are softened. Trade recovers. |
| 8.4 | `ui.yaml` oddsWords.2.label | Even |
| 8.4 | `ui.yaml` oddsWords.3.label | Likely |
| 8.4 | `ui.yaml` labels.begin | Begin |
| 8.4 | `ui.yaml` labels.decide | Decide |
| 8.4 | `ui.yaml` labels.debateTag | Debate |
| 8.4 | `ui.yaml` labels.steady | steady |
| 8.4 | `ui.yaml` labels.copied | Copied |
| 8.3 | `debates/C5.yaml` options.a.success | Poorer countries get computing, data and training, so AI reaches them sooner and the gains are shared more widely. |
| 8.3 | `debates/I1.yaml` why | Supporters say billionaires pay a smaller share of their wealth than ordinary workers, and a floor would fix that. Critics say the rich can move money and homes abroad, and that taxing wealth could hurt jobs and investment. |
| 8.2 | `debates/I2.yaml` options.b.success | Tax authorities share owner data. Evasion gets harder, but the public sees little. |
| 8.2 | `debates/N3O.yaml` why | A phase-out works only if poor countries and oil-producing countries are paid to join it. Governments worry about jobs, prices and who carries the cost. |
| 8.0 | `debates/C2.yaml` options.b.success | Restructurings still happen one by one, a little faster. |
| 8.0 | `debates/C3.yaml` options.c.price | Open trade collapses and tension rises. |
| 8.0 | `debates/C5.yaml` options.b.label | Open AI models and voluntary gifts |
| 8.0 | `debates/I1.yaml` options.b.label | Tighten the existing minimum tax and share tax data |
| 8.0 | `debates/N2O.yaml` options.c.label | No agreement, every country for itself |
| 8.0 | `debates/N4S.yaml` hook.source | Reuters Institute Digital News Report 2026 |
| 8.0 | `debates/N5O.yaml` options.b.failure | Countries cannot agree on the extension. |
| 8.0 | `debates/R3.yaml` why | Three years on, the rules for nuclear weapons, or the lack of them, shape what is possible. New technology, such as AI-enabled weapons, space and cyber, is outrunning old treaties. |
| 8.0 | `eras.yaml` moods.O.text | Powers are calm enough and people trust each other enough for deals to be easier. |
| 8.0 | `events/cleanbreakthrough.yaml` setup | A new battery and solar breakthrough slashes the cost of clean power. |
| 8.0 | `events/crash.yaml` options.a.label | Coordinate: a joint backstop and stimulus |
| 8.0 | `events/pandemic.yaml` setup | A new virus spreads across several continents. Hospitals fill and borders close. |
| 8.0 | `events/pandemic.yaml` options.a.label | Coordinate: share data, vaccines and funding |
| 7.8 | `events/mediapurchase.yaml` options.c.result | The purchase goes ahead. Power over information concentrates and trust falls. |
| 7.6 | `capital.yaml` capital.lose_fail | You lost 2 political capital. |
| 7.6 | `capital.yaml` capital.lose_partial | You lost 1 political capital. |
| 7.6 | `debates/C1.yaml` options.a.price | A long commitment for the guarantors, and a precedent for land taken by force. |
| 7.6 | `debates/C3.yaml` options.a.price | Poorer exporters carry the cost. |
| 7.6 | `debates/I4.yaml` options.a.partial | A group of democracies adopt the rules. Enforcement is uneven. |
| 7.6 | `debates/N1.yaml` hook.text | The last US-Russia treaty, New START, expired on 5 February 2026. Talks that include China were being discussed around the Asia-Pacific summit in Shenzhen on 18-19 November 2026. |
| 7.6 | `debates/N2O.yaml` hook.text | The UN held the first session of its Global Dialogue on AI Governance in Geneva on 6-7 July 2026, with the next in May 2027. It cannot make binding rules, so a treaty goes beyond what is on the table. |
| 7.6 | `debates/N2O.yaml` options.b.success | Companies adopt common safety standards, but no one can make them. |
| 7.6 | `debates/R5.yaml` options.b.partial | Targets stay, but compliance weakens. |
| 7.6 | `eras.yaml` eras.4.S | The world is under strain, with ageing societies short of workers. The last debates cover work, sharing, climate and money in politics. |
| 7.6 | `events/audittools.yaml` options.a.label | Write audits into law everywhere |
| 7.6 | `events/reformwave.yaml` options.a.label | Channel it into lasting reforms |
| 7.6 | `events/thaw.yaml` options.a.failure | The talks collapse over details. |
| 7.6 | `futures.yaml` futures.Steered.tagline | The world manages change together. |
| 7.6 | `futures.yaml` futures.Fortress.tagline | Rival camps, each protecting itself. |
| 7.6 | `ui.yaml` labels.capitalAria | Political capital {cap} of 8 |
| 7.4 | `events/climatedisaster.yaml` options.a.success | An emergency fund pays for rescue and rebuilding. Countries see the value of working together and push on with climate action. |
| 7.4 | `trends.yaml` trends.0.text | A handful of firms are building AI systems that grow more capable every year. No binding international rules cover them yet. |
| 7.3 | `debates/N5O.yaml` hook.text | The UN tax convention talks finished their fifth session on 13 August 2026 with full draft texts. One draft covers taxing digital services, and developing countries want AI services named. The US withdrew in February 2025 and says it will oppose the outcome. The sixth session opens in Nairobi on 30 November 2026. |
| 7.2 | `debates/C2.yaml` options.c.label | Lenders enforce, no relief |
| 7.2 | `debates/C3.yaml` hook.source | S&P Global, January 2026 |
| 7.2 | `debates/C5.yaml` options.b.success | AI spreads through open models, without safeguards. |
| 7.2 | `debates/I2.yaml` options.a.partial | A register is agreed, but access is limited to officials and journalists. Some havens sign up and others stay out. |
| 7.2 | `debates/I2.yaml` options.c.result | Secrecy continues. Hidden wealth grows, and trust in fairness drops. |
| 7.2 | `debates/N2S.yaml` options.a.label | A US-led club that guarantees minimum prices |
| 7.2 | `debates/N4O.yaml` hook.source | CFR, The UN80 Initiative |
| 7.2 | `debates/N4O.yaml` options.b.label | Trim and merge agencies |
| 7.2 | `debates/N4S.yaml` options.a.price | Less open content flow. Weak institutions weaken it. |
| 7.2 | `debates/N4S.yaml` options.c.price | Trust in information slips. |
| 7.2 | `debates/N5O.yaml` options.a.failure | Opposition led by the US sinks the levy, and firms shift profits further. |
| 7.2 | `debates/N5O.yaml` options.b.success | Minimum-tax rules are extended, and firms still shift some profits. |
| 7.2 | `debates/N5S.yaml` options.b.failure | Even regional deals stall. |
| 7.2 | `debates/R4.yaml` why | Rules written years ago may be too weak after a serious accident, or too heavy for a field that keeps moving. Each country fears falling behind. |
| 7.2 | `debates/R5.yaml` options.a.label | Raise targets and widen the carbon-pricing club |
| 7.2 | `debates/R5.yaml` context.c | Six years ago blocs fought over carbon taxes. Raising targets now risks more retaliation. |
| 7.2 | `events/ailawdelay.yaml` kindLabel | One government acts alone |
| 7.2 | `events/energyspike.yaml` shock | Power gets less affordable, living costs rise and tempers fray. |
| 7.2 | `events/energyspike.yaml` options.a.failure | Countries release stockpiles at different times and prices stay high. |
| 7.2 | `events/energyspike.yaml` options.b.partial | Subsidies reach only some. |
| 7.2 | `events/energyspike.yaml` options.b.failure | Subsidies add to debt without easing prices. |
| 7.2 | `events/exportban.yaml` kindLabel | One government acts alone |
| 7.2 | `events/exportban.yaml` options.a.success | A shared stockpile and new suppliers keep factories running. Dependence on one producer falls. |
| 7.2 | `events/leak.yaml` options.b.failure | The inquiry fizzles out. |
| 7.2 | `events/mediapurchase.yaml` kindLabel | One government acts alone |
| 7.2 | `events/pandemic.yaml` options.b.label | Help the hardest-hit places |
| 7.2 | `events/rejoin.yaml` kindLabel | One government acts alone |
| 7.2 | `events/rejoin.yaml` options.b.label | Welcome it back quietly |
| 7.2 | `events/tariffs.yaml` kindLabel | One government acts alone |
| 7.2 | `events/tariffs.yaml` title | A big economy slaps on sweeping tariffs |
| 7.2 | `events/tariffs.yaml` options.a.label | Build a coalition to push back together |
| 7.2 | `futures.yaml` futures.Hollow.feel.2 | Prosperity looks fine on paper but feels unfair and fragile. |
| 7.2 | `trends.yaml` trends.1.title | Rivalry and nuclear arms |
| 7.2 | `ui.yaml` labels.eraRecapNote | Over three years the climate keeps warming, and demand for energy keeps growing. |
| 7.2 | `ui.yaml` labels.seatLostAutopilot | Seat lost, then autopilot |
