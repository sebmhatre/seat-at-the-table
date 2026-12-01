# A general policy-game engine: proposed architecture (for the owner's decision)

## The goal

One engine, many games. A game is a folder of files the owner can edit: its risk categories, ending scenarios, eras, decisions and their consequences, probabilities, rules, words and pictures. Changing any of these needs no code. Any game can also run in a **certain mode**, where choices have no dice.

*2042 - A Seat at the Table* becomes the first game in this engine. It must play exactly as it does today: a parity test of recorded games guards every step, as it did in Stage A.

## What is fixed in the code today

| Fixed today | Where |
|---|---|
| 16 dials, known only by number | `model/dials.json`; the engine uses dials 1, 12 and 14 for mood, trust and institutions |
| Four futures, by name | `src/engine/types.ts`, the engine, the test players, the ending pictures |
| Five eras | the engine, the era recap, the progress pips, the era pictures |
| Three options with fixed roles | a is bold (capital back, trust penalty on failure, second-look bonus), c needs no partners (gains ignore the mood) |
| Every rule (capital, mood, era feedback, low-trust caps) | always on, in `src/engine/engine.ts` |
| The world scene and topic pictures | drawn in code for these 16 dials and 37 decisions |
| Many checks | specific to this game (T8 last, R3-R5 intros, the prototype wording) |

## The proposed design

### 1. A game is a folder

```
games/
  seat-2042/                the current game, moved here
    game.yaml               title, mode, eras, schedule, rules on or off
    world.yaml              risk categories (dials), their groups, roles and start values
    futures.yaml            ending scenarios: name, words and a target value for each dial
    decisions/<id>.yaml     as today
    text/                   the words for screens, story, hints (today's content/*.yaml)
    art/                    optional picture files
    approvals.yaml          this game's approved wording
  example-city/             a small second game, to prove the engine is general
engine/ ui/ tools/          shared by every game
```

`npm run dev -- --game example-city` (or `GAME=example-city`) picks the game. `npm run new-game <name>` copies a small template.

### 2. Risk categories have names, not numbers

```yaml
# world.yaml
dials:
  - { id: calm, name: Calm between big powers, start: 2, weight: 2, low: On the brink, mid: An uneasy peace, high: Real calm }
  - { id: trust, name: Trust, start: 2, weight: 2, low: Deep distrust, mid: Wary, high: High trust }
groups:                     # the status bars (today's clusters); any number
  - { id: peace, name: Peace and security, short: Peace, dials: [calm, wars, shocks] }
roles:                      # which dials the rules use; a rule whose role is missing is off
  mood: [calm, trust]
  institutions: institutions
  trust: trust
```

Any number of dials and groups. Decisions already use dial names; they would use the ids, or keep names.

### 3. Ending scenarios are a list

```yaml
# futures.yaml
futures:
  - id: steered
    name: Steered Transition
    tagline: The world manages change together.
    target: { calm: 4, trust: 4, ... }   # where this future sits on each dial
    radius: 0.175                        # how close counts as "clearly there"
    story: { clearly: ..., leaning: ..., between: ... }
```

Any number of futures (two or more). The test players aim at them by id.

### 4. Options declare a role, not a letter

```yaml
options:
  bold:   { role: bold, label: ..., chance: 0.4, outcomes: ... }
  steady: { role: steady, ... }
  alone:  { role: alone, ... }
```

Roles carry the rules that are letters today. `bold` earns capital back and pays a trust penalty when it fails; `alone`'s gains ignore the mood; and so on, all set in `game.yaml`. A role with no rules is plain. A decision can have two, three or four options. Today's a, b and c become `bold`, `steady` and `alone` (or keep the letters as ids, mapped to roles).

### 5. Certain mode (no dice)

```yaml
# game.yaml
uncertainty: dice          # dice: as today. certain: no rolls.
```

In certain mode every choice turns out as written in its `success` outcome. The roll screen, odds words, chance and half-win share are not shown or needed. Capital is either off, or charged as a fixed cost per option (a choice below). A decision may also set `certain: true` on one option in a dice game.

### 6. Rules can be switched on and tuned

```yaml
# game.yaml
rules:
  capital:      { on: true, start: 8, fail: 2, partial: 1, win: 1, era: 1, winFor: [bold, alone] }
  moodOdds:     { on: true, ... }       # today's params.odds
  moodGains:    { on: true, perGauge: 0.35, min: 0.5, max: 1.4, except: [alone] }
  conditions:   { on: true, ... }
  trustFeedback:{ on: true, from: [fairness, information], share: 0.3 }
  failPenalty:  { on: true, role: bold, dial: trust, amount: 0.8 }
  lowTrustCaps: { on: true, ... }
  eraFeedback:  { on: true, fb_up: 0.35, fb_dn: 0.3, drift: { ... } }
  secondLooks:  { on: true, by: outcome }
  events:       { on: true, extra: 0.25, first: after-first-decision }
```

Each rule is a small, named piece of the engine, tested on its own. A new game turns off what it does not need. New kinds of rules still need code, but they plug into the same list.

### 7. Eras and schedule

```yaml
eras:
  - { years: 2027-29, decisions: [N1, C1, I1] }
  - { years: 2030-32, decisions: [N2*, C2, I2] }   # * picks a version by mood, as today
```

Any number of eras, with any number of decisions each.

### 8. Pictures

- Every picture slot can already be a file. That stays, and becomes the normal way for new games.
- **The world scene for a new game:** the status bars alone (no picture), or picture layers chosen by dial levels (`art/world.yaml`: for each dial, an image for low, mid and high). The hand-drawn 2042 scene stays for 2042.

### 9. Tools and checks

- **General checks** for every game: structure, ids, dial and future names, chances, word limits, reading grade, missing lines, futures named early.
- **Game-specific checks** a game can switch on, such as 2042's story order.
- **The wording guard** gets a fresh baseline per game. The comparison with 2042's prototype stays for 2042 only.
- **The review page, spreadsheet and `/dev/outcomes` and `/dev/ending`** work for any game. The spreadsheet gets one column per dial id.
- **Balance tools** (the test players, calibration and always-best options) read the game's futures and roles. Each game keeps its own calibration targets.

## How it would be built (each stage ends with every check passing and 2042 playing identically)

1. **Record and guard:** record 5,000 or more games now as a parity fixture.
2. **Game folder:** move 2042 into `games/seat-2042/` and choose the game at build time. No behaviour change.
3. **Named dials and futures:** `world.yaml` and `futures.yaml`, roles for mood, trust and institutions, any number of dials, groups and futures.
4. **Eras and roles for options:** any number of eras; option roles replace letters.
5. **Rules as a list:** each rule switchable and tuned in `game.yaml`.
6. **Certain mode.**
7. **General tools and checks;** per-game wording baseline.
8. **A second, small game** (for example a city budget: 6 dials, 3 futures, 3 eras, certain mode, no hand-drawn art) built only from files, to prove it works, plus `docs/make-a-game.md`.

I estimate this as several working sessions. Stages 2 to 5 carry most of the risk. The parity test is what makes them safe.

## Decisions for the owner

1. **Certain mode:** should a choice (a) always turn out as its success outcome, or (b) apply a single "expected" result (the average of its three outcomes, weighted by their chances)? I suggest (a): simpler to write for, and the stories stay concrete.
2. **Capital in certain mode:** off, or a fixed cost per option? I suggest a fixed cost per option (optional), so choices still trade off.
3. **Option ids:** keep a, b, c as ids with a `role:`, or rename to role words? I suggest keeping short ids with a `role:`. Existing files and approvals stay valid.
4. **Dial ids:** short ids (`calm`, `trust`) in the files, or keep full names in decision effects? I suggest ids in world.yaml and decisions, with names shown on screen. The editor writes `calm: +1.4`.
5. **Second game:** should I build a small example game as proof (stage 8)? If so, on what topic?
6. **Order:** start now, or finish the 2042 playtest decisions first (bold play, N1, N3O, N4O)?
