# Picture briefs (session 3, B1)

One line per picture: what is pictured. 54 pictures: 8 story panels, 5 era cards, 21 debates, 16 events and 4 ending scenes.

Rules for every picture:

- **A topic picture shows the topic, never a stance.** It shows what the choice is about (silos, a mine, a ballot box), not which answer is right. No faces of real people, no named leaders, no party colours, no flags of real countries except as generic coloured shapes.
- **Readable at 360 pixels wide.** One big subject, at most three supporting shapes, a clear silhouette. Nothing that relies on text inside the picture.
- **Only the four ending scenes may show a future's character**, and they appear only on the ending screen.
- Every picture gets alt text and a caption in `content/images.yaml` (written in Part C, for approval).

Slot ids follow the content ids, so `debate-N1` is the picture for debate N1. Story trend panels are named by trend id (`story-T1`), so reordering panels never moves a picture.

## Story panels (8)

Each trend panel shows its trend in a worsening state. The T8 panel shows the other five trends' pictures linked and worsening together.

| Slot | Panel | Pictured |
|---|---|---|
| story-p01 | Opening | A round table seen from above, chairs all round, one empty chair with a place card |
| story-T1 | T1 Frontier AI | Rows of server racks, glowing brighter, with a thin rulebook left open and blank on top |
| story-T2 | T2 Rivalry and nuclear arms | Two missile silos either side of an empty negotiating table, a treaty page torn in half between them |
| story-T4 | T4 Climate and adaptation | A street of houses with flood water rising to the windows under a hazy, hot sun |
| story-T6 | T6 AI, work and wealth | One very tall tower over a row of small houses, with a stack of coins at the foot of the tower |
| story-T7 | T7 Truth online | A phone screen with many speech bubbles, some of them doubled and blurred like copies |
| story-T8 | T8 Shocks that compound | The five earlier pictures as tiles joined by a chain; a crack runs from tile to tile and each grows darker |
| story-p08 | Handoff | The table again, seen from the empty chair, which is pulled out and waiting |

## Era cards (5)

Each era card uses the world scene as it stands at the start of that era. The light moves from dawn to dusk across the fifteen years, and a small year band sits along the bottom edge.

| Slot | Era | Pictured |
|---|---|---|
| era-1 | 2027-29 | The world scene at dawn, low light from the left |
| era-2 | 2030-32 | The world scene in morning light |
| era-3 | 2033-35 | The world scene at midday, short shadows |
| era-4 | 2036-38 | The world scene in afternoon light |
| era-5 | 2039-41 | The world scene at dusk, long shadows, first lights in windows |

## Debates (21)

| Slot | Debate | Pictured |
|---|---|---|
| debate-N1 | Nuclear limits | Two missile silos with an empty negotiating table between them |
| debate-C1 | Wars: settle or freeze | A front line of trenches crossed by one road with a closed barrier gate |
| debate-I1 | Global minimum tax on the super-rich | A large house on a hill above a row of small houses, a blank tax form in the foreground |
| debate-N2O | AI and international law | Server racks with a rolled treaty scroll resting on top |
| debate-N2S | Critical metals | An open-pit mine with a cargo ship behind it and a phone and battery cell in the foreground |
| debate-C2 | Debt relief for poor countries | A heavy ledger with a chain round it, beside a small school building |
| debate-I2 | Offshore wealth | A small palm island with a locked safe on the shore |
| debate-N3O | An end date for fossil fuels | An oil derrick beside a wind turbine, with a calendar page between them |
| debate-N3S | Power for people who have none | A village at night with one power line arriving and most windows dark |
| debate-C3 | Carbon border tax | A port gate with stacked containers, one with a smokestack symbol on its side |
| debate-R3 | Arms control, round two | A missile, a satellite and a drone above one treaty page |
| debate-N4O | Reform of global bodies | A large assembly hall with a row of plain flags and scaffolding against one wall |
| debate-N4S | Online lies across borders | A phone with speech bubbles crossing a dashed border line |
| debate-C4 | Virus samples and vaccine profits | A rack of test tubes, a vaccine vial and a folder with a padlock |
| debate-R4 | AI rules, round two | A robot arm beside a large dial with a slider, set to the middle |
| debate-I3 | Big tech and AI giants | One giant building casting a long shadow over small shopfronts |
| debate-N5O | A global tax on AI profits | A data centre with a stream of coins flowing out of one side |
| debate-N5S | Foreign workers for ageing societies | A hospital entrance with a suitcase on the step and a border gate in the distance |
| debate-C5 | Sharing AI with poorer countries | A large laptop and a small laptop joined by a cable that forms a bridge |
| debate-R5 | Climate targets, round two | A tall thermometer beside a target board with arrows |
| debate-I4 | Money in politics | A ballot box with banknotes stacked beside it on a table |

## Events (16)

| Slot | Event | Pictured |
|---|---|---|
| event-pandemic | A new pandemic | Virus particles over a hospital with an ambulance at the door |
| event-crash | A financial crash | A falling chart line breaking through the columns of a bank |
| event-aiincident | A serious AI incident | A hospital monitor with a warning triangle and broken lines of code |
| event-climatedisaster | A climate disaster | Rooftops in flood water, a dry cracked field at one edge |
| event-energyspike | An energy price spike | A fuel pump with a large price tag and an arrow pointing up |
| event-flareup | A clash between great powers | Two warships close together on a narrow sea, two aircraft above |
| event-leak | A leak of offshore wealth | An open folder spilling papers, each with a small lock symbol |
| event-tariffs | Sweeping tariffs | A shipping container held at a dock barrier with a big price tag on it |
| event-exportban | A ban on metals or chips | A computer chip and a lump of ore behind a closed gate |
| event-ailawdelay | An AI law delayed | A rulebook with a calendar page flipping over on top of it |
| event-mediapurchase | A media network bought | A broadcast tower with a large "sold"-style tag shape hanging from it (no words) |
| event-rejoin | A power rejoins a global body | A long table with one chair being pulled back in to its place |
| event-cleanbreakthrough | Cheap clean power | A solar panel and a battery with a bright spark between them |
| event-audittools | Tools to audit AI | A magnifying glass over a circuit board |
| event-reformwave | A wave of demand for reform | A crowd holding blank placards in front of a domed parliament |
| event-thaw | A thaw between rivals | Two chairs facing each other across a sheet of ice that is melting in the middle |

## Ending scenes (4, ending screen only)

These are the only pictures that may show a future's character.

| Slot | Future | Pictured |
|---|---|---|
| ending-Steered | Steered Transition | A bright, calm city: turbines on the hills, the bridge whole and busy, a shared park in the middle |
| ending-Fortress | Fortress Blocs | The city split into walled districts, each with its own gate and its own colour, orderly but closed |
| ending-Hollow | Hollow Abundance | Glittering towers over a band of dark low houses, freight everywhere, screens on every wall |
| ending-Crisis | Compounding Crisis | Smoke over the hills, flood water in the streets, the bridge broken, few lights |

## Outcome rule

On the outcome screen the debate's or event's topic picture stays, with a treatment that matches the result. It never adds words.

| Result | Colour treatment | Motif change (where it helps) |
|---|---|---|
| Success | Full colour, warm light, slightly brighter | The topic's "open" element completes: a table gets its chairs filled, a gate opens, lights come on, a paper gets a seal |
| Half a win | Colour at about half strength, neutral light | The element is half done: half the chairs filled, the gate ajar, some lights on |
| Failure | Nearly grey, cool light, dark edges | The element breaks: a chair tips over, the gate stays shut, lights go out, the paper tears |
| Certain option c (no roll) | Full colour, no change of light | The picture shifts towards option c's own direction, for example a wall or a fence drawn in for a go-it-alone choice, or a lock for a protect-our-own choice |

The motif change uses one element per picture only, so the topic stays recognisable at 360 pixels. Under reduced motion the change is a plain crossfade.
