"""Intro, trends, dials, eras, capital, outcome and ending text."""

TITLE = "2042 - A Seat at the Table"
SUBTITLE = "Steer the world from 2027 to 2042. Every choice has a price, and no choice is guaranteed."

INTRO = [
    dict(id='welcome', heading="You have a seat at the table",
         body=["It is January 2027. The big powers, the biggest companies and the international bodies are all trying to decide what to do about weapons, wars, AI, climate and money.",
               "You hold a seat where those collective decisions are made. Over 15 years you will face about 17 big debates and about 6 surprises. Some of your choices will work. Some will not.",
               "This is a game, not a forecast. The effects are estimates, and the real world is messier."]),
    dict(id='trends', heading="Eight forces are reshaping the world",
         body=["Every debate in this game grows out of one of these eight trends."]),
    dict(id='how', heading="How a game works",
         body=["The game has five eras of three years each: 2027-29, 2030-32, 2033-35, 2036-38 and 2039-41. In each era you will face two to four debates and one or two surprises.",
               "Every debate has three answers: a bold deal, a modest step, or nothing. Bold deals can fail. Before you choose, you will see how likely each one is, from long shot to likely.",
               "When a bold choice fails, you lose political capital. You begin with 8 points. A failure costs 2, a half-win costs 1, and a bold success earns 1 back. Each era brings you 1 back, up to 8. If you run out, you lose your seat.",
               "The mood of the world also matters. When the big powers are calm and people trust each other, the world is in a cooperative mood and deals are easier. When they are not, it is in a tense mood and the debates change."]),
    dict(id='futures', heading="Four futures to steer toward or away from",
         body=["In January 2042 the game compares your world with four futures. You will see which one it is closest to, and how close."]),
    dict(id='today', heading="The world today",
         body=["Today's world is closest to Fortress Blocs, with Compounding Crisis and Hollow Abundance not far behind. It is furthest from Steered Transition.",
               "Calm between the big powers is thin, trust is low, rules for AI are weak, and clean energy is far from where it needs to be. Open flows of goods and ideas still hold, and AI is spreading fast."]),
]

TRENDS = [
    dict(id='T1', title="Frontier AI", text="A handful of firms are building AI systems that grow more capable every year. No binding international rules cover them yet.", debates=['N2O', 'R4', 'I3']),
    dict(id='T2', title="Rivalry and nuclear arms", text="The last treaty limiting US and Russian nuclear weapons has expired. China's arsenal is growing, and new technology is blurring old rules.", debates=['N1', 'R3', 'C1']),
    dict(id='T3', title="Critical metals", text="Phones, electric cars and AI chips depend on a few metals that a few countries control. Export bans have become a tool of power.", debates=['N2S']),
    dict(id='T4', title="Climate and adaptation", text="Emissions are still rising, and floods, heat and drought are getting worse. Poor countries face the biggest bills for damage they did not cause.", debates=['N3O', 'C3', 'R5']),
    dict(id='T5', title="Hunger for power", text="AI data centres use huge amounts of electricity, while hundreds of millions of people still have no reliable power at all.", debates=['N3S']),
    dict(id='T6', title="AI, work and wealth", text="AI may create vast wealth, but the gains are flowing to a few firms and a few people. Wealth at the very top has been growing fast.", debates=['I1', 'I2', 'N5O', 'C5']),
    dict(id='T7', title="Truth online", text="Fake content is cheap to make and fast to spread. Trust in news is low, and elections are targets for money and influence from abroad.", debates=['N4S', 'I4']),
    dict(id='T8', title="Shocks and resilience", text="Pandemics, crashes and supply cuts keep arriving. Countries and companies keep stockpiles thin, and international bodies are short of money.", debates=['N4O', 'C4', 'C2', 'N5S']),
]

CLUSTERS = [
    dict(id='peace', name="Peace and security", dials=[1, 3, 15]),
    dict(id='planet', name="Planet and energy", dials=[6, 7, 8, 9]),
    dict(id='tech', name="Technology and truth", dials=[4, 5, 13]),
    dict(id='fair', name="Fairness and power", dials=[10, 11, 16]),
    dict(id='trust', name="Trust and institutions", dials=[12, 14, 2]),
]
CLUSTER_STATES = [dict(max=2.2, label="Fragile"), dict(max=3.4, label="Mixed"), dict(max=5.1, label="Solid")]

DIALS = {
    1:  dict(name="Calm between big powers", text="How well rivalries are kept from boiling over.", low="On the brink", mid="An uneasy peace", high="Real calm"),
    2:  dict(name="Open trade and travel", text="How freely goods, money, people and ideas cross borders.", low="Walls up", mid="Partly open", high="Wide open"),
    3:  dict(name="Wars contained", text="How well conflicts are stopped from spreading or lasting.", low="Wars spreading", mid="Wars simmering", high="Wars contained"),
    4:  dict(name="Rules for AI", text="How well advanced AI is governed.", low="No real rules", mid="Patchy rules", high="Strong rules"),
    5:  dict(name="Speed AI spreads", text="How fast AI moves into the economy.", low="Slow", mid="Steady", high="Very fast"),
    6:  dict(name="Access to energy", text="How many people have reliable, affordable power.", low="Many in the dark", mid="Gaps remain", high="Power for most"),
    7:  dict(name="Cutting emissions", text="How fast the world moves off fossil fuels.", low="Barely moving", mid="Moving slowly", high="Moving fast"),
    8:  dict(name="Climate stability", text="How stable the climate is.", low="Unstable", mid="Strained", high="Stable"),
    9:  dict(name="Coping with climate harm", text="How well societies adapt to floods, heat and drought.", low="Exposed", mid="Coping unevenly", high="Well prepared"),
    10: dict(name="Who shares the gains", text="How widely the benefits of growth are spread.", low="A few take most", mid="Uneven", high="Widely shared"),
    11: dict(name="Ageing and migration", text="How well societies handle ageing populations and movement of workers.", low="Shortages and strain", mid="Muddling through", high="Balanced"),
    12: dict(name="Trust", text="How far people trust each other, institutions and other countries.", low="Deep distrust", mid="Wary", high="High trust"),
    13: dict(name="Reliable information", text="How far people can tell true from false online.", low="Lies spread freely", mid="Mixed", high="Trusted sources"),
    14: dict(name="Institutions able to act", text="How capable governments and international bodies are.", low="Gridlock", mid="Slow but working", high="Capable"),
    15: dict(name="Shock resistance", text="How well the world absorbs wars, pandemics and supply cuts.", low="Brittle", mid="Holding up", high="Resilient"),
    16: dict(name="Power not concentrated", text="How far wealth and influence are spread rather than held by a few.", low="A few hold it all", mid="Concentrated", high="Spread out"),
}

FUTURES = {
    'Steered': dict(name="Steered Transition", tagline="The world manages change together.",
                    text="Rules are strong, trust is high and the gains from technology are shared. Big powers still compete, but they keep the peace.",
                    feel=["Rival powers talk and keep their promises.", "AI is governed and its gains reach many people.", "Climate harm is real, but the world is coping and cutting emissions."]),
    'Fortress': dict(name="Fortress Blocs", tagline="Rival camps, each protecting itself.",
                     text="The world splits into blocs. Trade and trust fall between camps, and each bloc builds its own rules, supply chains and weapons.",
                     feel=["Trade flows inside blocs, not between them.", "AI develops in separate camps with separate rules.", "Peace holds, but nobody feels safe."]),
    'Hollow': dict(name="Hollow Abundance", tagline="Fast wealth, weak foundations.",
                   text="AI and cheap energy make the world richer, but with few rules, little trust and wealth held by a few.",
                   feel=["Goods and money flow freely across borders.", "A few firms and people hold most of the wealth and power.", "Prosperity looks fine on paper but feels unfair and fragile."]),
    'Crisis': dict(name="Compounding Crisis", tagline="Shocks pile up and nobody can respond.",
                   text="Wars, climate harm, pandemics and failed rules feed on each other. Trust has gone and institutions cannot act.",
                   feel=["Wars last longer and spread wider.", "Poor countries and poor people bear most of the damage.", "Each new shock finds the world less able to cope."]),
}

MOODS = dict(
    O=dict(name="Cooperative mood", text="Powers are calm enough and people trust each other enough for deals to be easier."),
    S=dict(name="Tense mood", text="Rivalry and distrust make big deals harder, and the world is pulled toward its own supply and security."))

ERAS = [
    dict(n=1, years="2027-29", intro="The world starts in an uneasy mood. Old treaties have lapsed, wars are still being fought, and wealth at the top is growing. The first choices will set the tone for everything after."),
    dict(n=2, years="2030-32", O="Calm has held and trust has grown a little. The next debates are about the rules for AI and who owns what.", S="Rivalry has hardened. The next debates are about who controls the metals every economy needs, and who owns what."),
    dict(n=3, years="2033-35", O="The world feels able to act together on climate. Fossil fuels and carbon pricing are on the table.", S="The world is tense, and power matters more than promises. The debates are about who gets electricity, and what carbon costs."),
    dict(n=4, years="2036-38", O="International bodies are working, but they are straining. Their future is on the table.", S="Distrust has spread online and offline. Truth, and who controls information, is on the table."),
    dict(n=5, years="2039-41", O="There is enough trust to ask who gains from AI. The last debates cover tax, sharing, climate and money in politics.", S="The world is under strain, with ageing societies short of workers. The last debates cover work, sharing, climate and money in politics."),
]

OUTCOME_HEADS = dict(success="It worked", partial="Half a win", failure="It failed")
OUTCOME_ODDS = [dict(max=0.30, label="Long shot"), dict(max=0.45, label="Unlikely"), dict(max=0.60, label="Even"), dict(max=0.80, label="Likely"), dict(max=1.01, label="Very likely")]

CAPITAL = dict(
    name="Political capital",
    start=8, fail=2, partial=1, win=1, era=1,
    lose_fail="You lost 2 political capital.",
    lose_partial="You lost 1 political capital.",
    gain_win="You earned 1 political capital back.",
    gain_era="A new era brings 1 political capital back.",
    low="Your political capital is running low. A failed bold choice could cost you your seat.",
    lost_title="You have lost your seat",
    lost_text="Your political capital has run out. Others take over and play it safe for the rest of the game. Here is where the world ended up.")

ENDING = dict(
    nearest="Closest to {name}",
    clearly="Your world landed clearly in {name}.",
    between="Your world sits between {a} and {b}.",
    leaning="Your world is closest to {name}, but not clearly there.",
    luck="You won {w} of your {n} rolls. {tail}",
    luck_tails=dict(low="You had bad luck, and bad luck matters.", mid="You had about the luck anyone would.", high="You had good luck."),
    note="This is a game, not a forecast. The effects are estimates, and real events are messier.",
    replay="Play again",
    share="I steered the world to {name} in 2042 - A Seat at the Table. Where would you take it?")
