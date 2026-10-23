# The world scene: dial-to-cue mapping (session 3, C3)

The world scene (`src/art/world.tsx`) is drawn from the 16 dials. Every dial has at least one visible cue. The five status clusters each own a zone of the picture, so a player can read them at a glance. Try any combination on `/dev/scenes/`.

| Dial | Cue | Where |
|---|---|---|
| 1 Calm between big powers | Storm clouds gather, with lightning near the bottom; the sky darkens | Sky |
| 2 Open trade and travel | The bridge is whole (or breaks and tilts apart); cargo ships on the sea; a crenellated city wall rises as trade closes ("walls up") | Front, sea and city |
| 3 Wars contained | Fires and smoke columns on the far horizon (up to three); the sky darkens | Right horizon, sky |
| 4 Rules for AI | A steady green light on the data centre, or a red warning light and loose drones | Right, data centre |
| 5 Speed AI spreads | The data centre grows from one block to four, and its server lights glow brighter | Right, data centre |
| 6 Access to energy | Windows light up across the city and the low town | City, low town |
| 7 Cutting emissions | Wind turbines on the far hills, or smoking chimneys | Left, far hills |
| 8 Climate stability | The sea rises; the sun turns red and a heat haze appears | Sea, sun |
| 9 Coping with climate harm | The sea wall rises; when the sea is over the wall, the low town floods | Front, sea wall |
| 10 Who shares the gains | The low town's houses are tidy with red roofs, or grey and patched | Front left, low town |
| 11 Ageing and migration | A train brings carriages of workers (none to four) | Railway along the front |
| 12 Trust | People gather in the park, or a fence closes it | Front centre, park |
| 13 Reliable information | A big screen shows a clear signal, or red static | On the tower |
| 14 Institutions able to act | The domed hall stands whole with its flag high, or under scaffolding with the flag low | Left, hall |
| 15 Shock resistance | Stockpile silos are full or empty; cracks appear in buildings when it is low | Right front, city |
| 16 Power not concentrated | One gold tower grows over the skyline as power concentrates | City centre |

## The five clusters at a glance

| Cluster (status strip) | Dials | Read it from |
|---|---|---|
| Peace and security | 1, 3, 15 | The sky (storms), the horizon (fires), the silos |
| Planet and energy | 6, 7, 8, 9 | The hills (turbines or smoke), the sea and sea wall, the lights |
| Technology and truth | 4, 5, 13 | The data centre and its light, the big screen |
| Fairness and power | 10, 11, 16 | The low town's houses, the train, the gold tower |
| Trust and institutions | 12, 14, 2 | The park, the hall, the bridge and wall |

## The five profiles

Screenshots: `docs/art-review/scenes-profiles-phone.png` and `-desktop.png`.

- **Start of 2027:** a grey, stormy sky, smoking chimneys, fires on the horizon, a low wall, the park fenced, the hall under scaffolding.
- **Steered:** a bright sky, turbines, a whole bridge and ships, people in the park, an even skyline, full silos.
- **Fortress:** a high city wall across the city, a broken bridge, a fairly calm sky, people in the park (trust inside the walls), full silos.
- **Hollow:** a very tall gold tower, every window lit, ships everywhere, patched houses, loose drones, the park fenced, the hall under scaffolding.
- **Crisis:** a dark purple sky with lightning, fires, a high wall, a broken bridge, the low town flooded, empty silos, dark windows.

## Motion

- After a decision the world moves to its new state over `settings.world.changeMs` (1.5 seconds) with a small camera push.
- On an era recap it plays a time-lapse from the era's start to its end over `settings.world.timelapseMs`.
- Under reduced motion it crossfades instead, over `settings.world.crossfadeMs`.
- Era cards use the same scene at the era's start, with the light moving from dawn (era 1) to dusk (era 5). The ending scenes are the same scene at each future's profile, in late light.
