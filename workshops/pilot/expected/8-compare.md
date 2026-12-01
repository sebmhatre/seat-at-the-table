# What changed in city-budget since 7898f97

## Changes to items (77)

**model/rules.yaml**

- Round 3: decisions clinics, voice → clinics, voice, flood

**content/decisions/flood.yaml** (new file)

- Decision flood: a new decision
- Decision flood: adds round 3
- Decision flood: adds question The river floods part of town. What should the council do?
- Decision flood: adds why Flood walls cost a lot. Doing little means homes flood again.
- flood option a: adds label Build a flood wall
- flood option a: adds role bold
- flood option a: adds price Costs a lot of money.
- flood option a: adds backers people who live by the river
- flood option a: adds case A wall keeps the water out for years.
- flood option b: adds label Help people protect their homes
- flood option b: adds role steady
- flood option b: adds price Some homes still flood.
- flood option b: adds backers insurers and home owners
- flood option b: adds case Grants for flood doors and pumps help fast.
- flood option c: adds label Let the riverside become a park
- flood option c: adds role alone
- flood option c: adds price Some families must move.
- flood option c: adds backers park groups and planners
- flood option c: adds case A park can take the water and stays green.
- flood option a, success: adds the success outcome
- flood option a, success: adds headline A flood wall goes up
- flood option a, success: adds story Builders raise a wall along the river. The next flood stays out of the streets. The cost eats into other plans.
- flood option a, success: adds legacy In year 3 the city built a flood wall.
- flood option a, success: adds City money down a lot
- flood option a, success: adds Homes people can afford up a little
- flood option a, success: adds Trust in the council up some
- flood option b, success: adds the success outcome
- flood option b, success: adds headline Homes get flood doors
- flood option b, success: adds story Families get grants for flood doors and pumps. The next flood does less harm. A few streets still fill with water.
- flood option b, success: adds legacy In year 3 the city helped people protect their homes from floods.
- flood option b, success: adds City money down a little
- flood option b, success: adds Homes people can afford up a little
- flood option c, success: adds the success outcome
- flood option c, success: adds headline The river gets room to spread
- flood option c, success: adds story Homes near the water are bought, and the land becomes a park. The next flood fills the park, not the streets. Some families miss their old homes.
- flood option c, success: adds legacy In year 3 the riverside became a park that takes the floods.
- flood option c, success: adds City money down some
- flood option c, success: adds Homes people can afford down a little
- flood option c, success: adds Clean air and parks up a lot
- flood option c, success: adds Trust in the council down a little

**review/sources.yaml**

- Decision flood: adds status draft
- Decision flood: adds sources W3
- budget option b: status draft → discussed
- budget option b: sources W1 → W2
- flood option a: adds status draft
- flood option a: adds sources W3
- flood option b: adds status draft
- flood option b: adds sources W3
- flood option c: adds status draft
- flood option c: adds sources W3
- budget option b, success: status draft → discussed
- budget option b, success: sources W1 → W2
- flood option a, success: adds status draft
- flood option a, success: adds sources W3
- flood option b, success: adds status draft
- flood option b, success: adds sources W3
- flood option c, success: adds status draft
- flood option c, success: adds sources W3
- Source W2: adds session Pilot workshop
- Source W2: adds date 2026-12-08
- Source W2: adds group Group A
- Source W2: adds notes Paper cards, typed up in the break.
- Source W3: adds session Pilot workshop
- Source W3: adds date 2026-12-08
- Source W3: adds group Group B
- Source W3: adds notes Shared spreadsheet.

**content/decisions/budget.yaml**

- budget option b: label Trim spending on parks and libraries → Sell empty council buildings
- budget option b: price changes from: Parks and libraries open less. to:   The city loses buildings it may need later.
- budget option b: backers some councillors and business owners → some councillors and builders
- budget option b: case changes from: Small cuts spread the pain and keep tax the same. to:   Empty buildings cost money. Selling them brings in cash now.
- budget option b, success: headline Parks and libraries open less → The council sells empty buildings
- budget option b, success: story changes from: Libraries close two days a week, and park staff are cut. The budget gap shrinks. Families miss their weekend visits. to:   Three empty offices are sold to builders. The money fills most of the gap. Some people ask where the city will find space later.
- budget option b, success: legacy changes from: In year 2 parks and libraries opened less to save money. to:   In year 2 the council sold empty buildings to fill the gap.
- budget option b, success: adds Homes people can afford up a little
- budget option b, success: removes Clean air and parks (was down a little)
- budget option b, success: Schools and clinics down some → down a little

## Removed: none

## Other changes: none

## Balance

- A city that works: random games 42% → 27%; aiming for it 100% → 100%
- Tight and tired: random games 9% → 4%; aiming for it 100% → 100%
- Shiny but broke: random games 49% → 69%; aiming for it 100% → 100%
- New warning: clinics option b is almost never the best choice, whatever ending a player aims for (at most 3% of the times it comes up).

