"""Model v6: 16 dials, five 3-year eras (2027-2041, scored 2042), odds, event cards."""
import random, json, copy
from collections import Counter

names = ['Steered', 'Fortress', 'Hollow', 'Crisis']
#        D1 D2 D3 D4 D5 D6 D7 D8 D9 D10 D11 D12 D13 D14 D15 D16
S = {'Steered':  [4, 4, 4, 5, 4, 4, 4, 2, 4, 3, 4, 4, 4, 5, 4, 4],
     'Fortress': [2, 2, 2, 3, 4, 2, 2, 2, 2, 2, 2, 4, 3, 3, 3, 3],
     'Hollow':   [4, 5, 3, 1, 5, 5, 3, 2, 2, 1, 2, 1, 2, 2, 1, 1],
     'Crisis':   [1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 2]}
X0 = [2, 3, 2, 2, 5, 1.5, 1.5, 3, 2, 2, 2.5, 2, 2, 2.5, 1.5, 2]
core = {0, 3, 5, 11, 14, 15}
W = [2 if i in core else 1 for i in range(16)]
def dist(a, b): return sum(w * abs(x - y) for w, x, y in zip(W, a, b)) / (4 * sum(W))

# ------------------------------------------------------------------ tunable knobs
P = dict(
    drift={8: -0.3, 6: 0.15, 7: 0.15, 16: -0.15},
    fb_up=0.4, fb_dn=0.2,
    odds_shift=0.05,      # added to every bold probability
    effect_scale=1.0,     # scales positive effects
    shock_scale=0.7,      # scales negative event shocks
    event_extra=0.25,     # chance of a second event in eras 2-5
    neg_event_bias=1.0,   # multiplies weights of negative events
    fail_trust=0.4,       # trust lost when a bold option fails
    neg_scale=0.6,        # scales negative option effects (prices)
)

# ------------------------------------------------------------------ decision cards
# option = (label, effects{dial:delta}, cond)   a = bold, b = modest, c = none/unwind
# base = base success chance of the bold option 'a'
C = {}
def card(cid, era, title, base, opts, hook=''):
    C[cid] = dict(id=cid, era=era, title=title, base=base, opts=opts)

card('N1', 1, 'Nuclear arms: new limits or none?', .40,
     [('a', {1: 1.5, 3: 0.5, 12: 0.3}, None), ('b', {1: 0.7, 3: 0.2}, None),
      ('c', {1: -1.0, 3: -0.7, 12: -0.3}, None)])
card('C1', 1, 'Wars: settle, or freeze the front?', .35,
     [('a', {3: 1.3, 1: 0.5, 12: 0.1, 15: 0.3}, None), ('b', {3: 0.6, 1: 0.2, 15: -0.2}, None),
      ('c', {3: -0.5, 15: -0.3, 12: -0.1}, None)])
card('I1', 1, 'Should the super-rich pay a global minimum tax?', .30,
     [('a', {16: 1.2, 10: 0.8, 12: 0.3, 14: 0.3, 2: -0.3, 1: -0.2}, 'd1'),
      ('b', {16: 0.4, 10: 0.3}, None),
      ('c', {16: -0.5, 10: -0.4, 12: -0.2}, None)])

card('N2O', 2, 'Should AI be bound by treaty?', .40,
     [('a', {4: 2.5, 5: -0.5, 12: 0.3, 14: 0.5, 13: 0.5, 2: -0.2, 16: 0.3}, 'cap'),
      ('b', {4: 1.2, 2: 0.3, 5: -0.1}, None),
      ('c', {4: -1.0, 2: 0.4, 6: 0.6, 10: -0.6, 12: -0.3, 5: 0.1, 16: -0.5}, None)])
card('N2S', 2, 'Key metals: team up or compete?', .45,
     [('a', {15: 0.7, 2: -0.7, 1: -0.4}, None),
      ('b', {15: 1.0, 2: 0.6, 1: 0.5, 12: 0.2, 10: -0.2}, 'd1'),
      ('c', {15: -0.3, 2: -1.2, 1: -0.7, 12: -0.3}, None)])
card('C2', 2, 'Poor-country debt: relief or repay?', .50,
     [('a', {10: 0.6, 15: 0.6, 14: 0.3, 12: 0.2, 2: -0.2}, None),
      ('b', {10: 0.2, 15: 0.2}, None),
      ('c', {10: -0.7, 15: -0.5, 12: -0.3, 11: -0.1}, None)])
card('I2', 2, 'Who really owns what? Lift the veil on offshore wealth?', .40,
     [('a', {16: 1.0, 13: 0.4, 12: 0.4, 14: 0.4, 2: -0.2}, None),
      ('b', {16: 0.5, 12: 0.1}, None),
      ('c', {16: -0.4, 12: -0.3}, None)])

card('N3O', 3, 'Ending fossil fuels: who pays?', .45,
     [('a', {7: 1.2, 9: 1.5, 6: 1.2, 10: 0.3, 12: 0.3, 15: 0.6, 3: -0.2}, None),
      ('b', {7: 0.6, 9: 0.3}, None), ('c', {7: -0.3, 9: -0.3, 12: -0.2}, None)])
card('N3S', 3, 'Power for all: who pays?', .50,
     [('a', {6: 1.5, 7: 0.5, 14: 0.3, 10: 0.3, 15: -0.2}, None),
      ('b', {6: 0.8, 7: 0.3}, None), ('c', {6: 0.3, 7: -0.8, 9: -0.3, 15: -0.2}, None)])
card('C3', 3, 'Tax imports by carbon footprint?', .45,
     [('a', {7: 1.0, 2: 0.2, 12: 0.3, 1: 0.3, 10: -0.2}, None),
      ('b', {7: 0.6, 10: 0.4, 2: -0.1, 12: 0.2}, None),
      ('c', {7: 0.4, 2: -1.0, 1: -0.4, 12: -0.3}, None)])
card('R3', 3, 'Arms control, round two?', .55,
     [('a', {1: 0.8, 3: 0.3, 12: 0.2, 4: 0.3}, None), ('b', {1: 0.3}, None),
      ('c', {1: -0.8, 3: -0.5, 12: -0.3}, None)])

card('N4O', 4, 'Fix the UN or let it shrink?', .40,
     [('a', {14: 1.5, 12: 0.5, 15: 1.0}, None), ('b', {14: 0.4}, None),
      ('c', {14: -1.0, 12: -0.4, 15: -0.5, 1: -0.3}, None)])
card('N4S', 4, 'Regulate online lies across borders?', .45,
     [('a', {13: 1.5, 12: 0.3, 2: -0.2}, 'cap'), ('b', {13: 0.6}, None),
      ('c', {13: -0.5, 12: -0.2}, None)])
card('C4', 4, 'Share virus samples and vaccines?', .45,
     [('a', {15: 1.2, 14: 0.5, 12: 0.3, 10: 0.3, 2: -0.1}, None), ('b', {15: 0.4}, None),
      ('c', {15: -0.4, 12: -0.3, 14: -0.3}, None)])
card('R4', 4, 'AI rules: tighten or relax?', .50,
     [('a', {4: 1.2, 5: -0.3, 13: 0.2, 2: -0.1}, None), ('b', {4: 0.2}, None),
      ('c', {4: -0.8, 5: 0.3, 10: -0.3}, None)])
card('I3', 4, 'Big tech and AI giants: break them up, regulate them, or let them grow?', .35,
     [('a', {16: 1.3, 10: 0.4, 12: 0.2, 13: 0.3, 5: -0.3, 2: -0.2}, None),
      ('b', {16: 0.6, 13: 0.2}, None),
      ('c', {16: -0.8, 10: -0.4, 13: -0.3, 5: 0.3}, None)])

card('N5O', 5, 'Should AI profits be taxed globally?', .40,
     [('a', {10: 1.4, 11: 0.3, 12: 0.3, 14: 0.3, 2: -0.1, 16: 0.4}, None),
      ('b', {10: 0.8}, None), ('c', {10: -0.7, 14: -0.3, 12: -0.3, 16: -0.4}, None)])
card('N5S', 5, 'Foreign workers for ageing societies?', .40,
     [('a', {11: 1.5, 10: 0.5, 12: 0.3}, None), ('b', {11: 0.7}, None),
      ('c', {11: -0.7, 3: -0.2, 12: -0.2}, None)])
card('C5', 5, 'Share AI power with poorer nations?', .45,
     [('a', {10: 0.8, 5: 0.3, 12: 0.3, 4: -0.3}, None), ('b', {10: 0.3, 5: 0.3, 4: -0.4}, None),
      ('c', {10: -0.5, 5: -0.1, 2: -0.3, 12: -0.2}, None)])
card('R5', 5, 'Climate: raise the bar or hold?', .55,
     [('a', {7: 0.9, 9: 0.3, 12: 0.2, 2: -0.1}, None), ('b', {7: 0.1}, None),
      ('c', {7: -0.6, 12: -0.2, 9: -0.2}, None)])
card('I4', 5, 'Money in politics: cap it, expose it, or leave it?', .35,
     [('a', {16: 1.2, 12: 0.6, 14: 0.4, 13: 0.3}, None), ('b', {16: 0.5, 12: 0.2}, None),
      ('c', {16: -0.7, 12: -0.5, 14: -0.3}, None)])

# second-look modifiers: (positive multiplier for a, negative multiplier for c, odds shift for a)
MOD = {'R3': {'a': (1.3, 1.4, .15), 'b': (1, 1, 0), 'c': (.6, .8, -.15)},
       'R4': {'a': (1.2, 1.3, .15), 'b': (1, 1, 0), 'c': (.7, .8, -.15), 'none': (.7, .8, -.15)},
       'R5': {'a': (1.3, 1.3, .15), 'b': (1, 1, 0), 'c': (.6, .8, -.15)}}
PRIOR = {'R3': 'N1', 'R4': 'N2O', 'R5': 'C3'}

# era card order: (mood card pair, shared cards...)
def era_cards(era, D):
    post = posture(D)
    seq = {1: ['N1', 'C1', 'I1'],
           2: ['N2' + post, 'C2', 'I2'],
           3: ['N3' + post, 'C3', 'R3'],
           4: ['N4' + post, 'C4', 'R4', 'I3'],
           5: ['N5' + post, 'C5', 'R5', 'I4']}[era]
    return seq

# ------------------------------------------------------------------ event cards
# kind: 'surprise' | 'unilateral' | 'luck'; resil = dial index that damps the shock
E = {}
def event(eid, kind, title, weight, shock, resil, opts, base=(.45,)):
    E[eid] = dict(id=eid, kind=kind, title=title, weight=weight, shock=shock, resil=resil, opts=opts)

event('pandemic', 'surprise', 'A new pandemic spreads', lambda D: 1.0 + .35 * (3 - D[14]) + .2 * (3 - D[11]),
      {15: -0.5, 10: -0.3, 12: -0.2, 2: -0.2}, 15,
      [('a', {15: 0.6, 12: 0.3, 14: 0.2}, None, .45), ('b', {15: 0.3}, None, .85),
       ('c', {12: -0.2, 14: -0.2}, None, 1)])
event('crash', 'surprise', 'A financial crash', lambda D: 1.0 + .3 * (3 - D[9]) + .2 * (3 - D[14]),
      {10: -0.4, 2: -0.3, 12: -0.2, 15: -0.3}, 15,
      [('a', {10: 0.4, 15: 0.3, 12: 0.2, 14: 0.2}, None, .45), ('b', {10: 0.2, 15: 0.1}, None, .85),
       ('c', {10: -0.3, 12: -0.3, 2: -0.2}, None, 1)])
event('aiincident', 'surprise', 'A serious AI incident', lambda D: 0.8 + .3 * (D[4] - 3) + .3 * (3 - D[3]),
      {13: -0.4, 12: -0.3, 15: -0.2}, 4,
      [('a', {4: 1.0, 12: 0.3, 13: 0.2, 14: 0.2, 5: -0.2}, None, .45), ('b', {4: 0.4}, None, .85),
       ('c', {4: -0.3, 12: -0.2, 16: -0.2}, None, 1)])
event('climatedisaster', 'surprise', 'A climate disaster hits several countries', lambda D: 1.2 + .3 * (3 - D[7]) ,
      {9: -0.3, 10: -0.2, 6: -0.2, 12: -0.1}, 9,
      [('a', {9: 0.6, 10: 0.3, 12: 0.3, 7: 0.2}, None, .45), ('b', {9: 0.3}, None, .85),
       ('c', {12: -0.3, 10: -0.2}, None, 1)])
event('energyspike', 'surprise', 'An energy price spike', lambda D: 1.0 + .25 * (3 - D[5]) + .2 * (3 - D[6]),
      {6: -0.3, 10: -0.3, 12: -0.2, 2: -0.1}, 15,
      [('a', {7: 0.4, 6: 0.4, 12: 0.2, 15: 0.3}, None, .45), ('b', {6: 0.2, 10: 0.1}, None, .85),
       ('c', {1: -0.3, 2: -0.4, 12: -0.2}, None, 1)])
event('flareup', 'surprise', 'A clash between great powers', lambda D: 0.8 + .5 * (3 - D[0]),
      {1: -0.4, 3: -0.4, 2: -0.2, 12: -0.1}, 15,
      [('a', {1: 0.7, 3: 0.4, 12: 0.2}, None, .45), ('b', {1: 0.3, 3: 0.1}, None, .85),
       ('c', {1: -0.5, 3: -0.4}, None, 1)])

event('leak', 'surprise', 'A leak exposes the offshore wealth of the powerful', lambda D: 0.8 + .2 * (D[15] < 2.5),
      {12: -0.2, 13: -0.1}, 14,
      [('a', {16: 0.8, 12: 0.4, 14: 0.2, 13: 0.2}, None, .45), ('b', {16: 0.3, 12: 0.1}, None, .85),
       ('c', {16: -0.2, 12: -0.3}, None, 1)])
event('tariffs', 'unilateral', 'A big economy slaps on sweeping tariffs', lambda D: 1.0 + .3 * (3 - D[0]),
      {2: -0.5, 1: -0.2, 10: -0.1}, 15,
      [('a', {2: 0.5, 1: 0.2, 12: 0.2}, None, .45), ('b', {2: 0.2}, None, .85),
       ('c', {2: -0.4, 1: -0.3, 12: -0.2}, None, 1)])
event('exportban', 'unilateral', 'A producer bans exports of metals or chips', lambda D: 0.9 + .3 * (3 - D[0]) + .2 * (3 - D[14]),
      {15: -0.4, 2: -0.3, 1: -0.1}, 15,
      [('a', {15: 0.6, 2: 0.3, 1: 0.2}, None, .45), ('b', {15: 0.3}, None, .85),
       ('c', {1: -0.3, 2: -0.3}, None, 1)])

event('ailawdelay', 'unilateral', 'A leading bloc delays and waters down its AI law', lambda D: 1.0 + .2 * (D[4] - 3),
      {4: -0.4, 16: -0.1}, 14,
      [('a', {4: 0.7, 12: 0.2, 14: 0.2}, None, .45), ('b', {4: 0.3}, None, .85),
       ('c', {4: -0.3, 16: -0.3}, None, 1)])
event('mediapurchase', 'unilateral', 'A tech billionaire buys a global media network', lambda D: 0.8 + .35 * (3 - D[15]) + .2 * (D[4] - 3),
      {16: -0.4, 13: -0.3, 12: -0.1}, 14,
      [('a', {16: 0.7, 13: 0.4, 12: 0.2, 14: 0.2}, None, .45), ('b', {16: 0.3, 13: 0.2}, None, .85),
       ('c', {16: -0.4, 13: -0.3}, None, 1)])
event('cleanbreakthrough', 'luck', 'A breakthrough makes clean power far cheaper', lambda D: 0.9,
      {7: 0.5, 6: 0.4}, 15,
      [('a', {10: 0.5, 16: 0.3, 6: 0.3, 12: 0.2}, None, .45), ('b', {10: 0.2, 6: 0.1}, None, .85),
       ('c', {16: -0.3, 10: -0.2}, None, 1)])
event('thaw', 'luck', 'An unexpected thaw between rivals', lambda D: 0.6 + .15 * (D[0] - 2),
      {1: 0.4, 12: 0.2}, 15,
      [('a', {1: 0.8, 3: 0.4, 12: 0.4, 14: 0.2}, None, .45), ('b', {1: 0.3, 12: 0.1}, None, .85),
       ('c', {1: -0.3}, None, 1)])

event('audittools', 'luck', 'Cheap, trusted tools to audit AI systems appear', lambda D: 0.9,
      {4: 0.4, 13: 0.2, 14: 0.2}, 14,
      [('a', {4: 0.8, 12: 0.3, 14: 0.3, 16: 0.2}, None, .45), ('b', {4: 0.3}, None, .85),
       ('c', {16: -0.2, 4: -0.1}, None, 1)])
event('reformwave', 'luck', 'A wave of public demand for reform sweeps several democracies', lambda D: 0.8,
      {12: 0.3, 14: 0.2, 16: 0.2}, 14,
      [('a', {16: 0.8, 12: 0.4, 14: 0.4, 10: 0.3}, None, .45), ('b', {16: 0.3, 12: 0.2}, None, .85),
       ('c', {12: -0.2}, None, 1)])
event('rejoin', 'unilateral', 'A major power rejoins an international body', lambda D: 0.7 + .1 * (D[0] - 2),
      {14: 0.4, 12: 0.3, 1: 0.2}, 14,
      [('a', {14: 0.6, 12: 0.4, 1: 0.3}, None, .45), ('b', {14: 0.2}, None, .85),
       ('c', {14: -0.2}, None, 1)])

# ------------------------------------------------------------------ mechanics
def g(D): return (D[0] + D[11]) / 2
def posture(D): return 'O' if g(D) >= 2.5 - 1e-9 else 'S'
def clip(x, lo, hi): return max(lo, min(hi, x))

def odds_for(D, base, label, shift=0.0):
    """probability that the option fully succeeds"""
    if label == 'c': return 1.0
    if label == 'b': return clip(0.85 + 0.05 * (g(D) - 2.5), 0.6, 0.95)
    return clip(base + 0.10 * (g(D) - 2.5) + 0.05 * (D[13] - 2.5) + shift + P['odds_shift'], 0.08, 0.9)

def apply_effects(D, eff, cond, label, factor, extra=1.0):
    """factor: 1 success, .5 partial, 0 failure. positives scaled by mood, cond, factor."""
    D = D[:]
    m = clip(0.35 * g(D), 0.5, 1.4) * P['effect_scale']
    c = 1.0
    if cond == 'cap' and D[13] < 2.5: c = 0.7
    if cond == 'd1' and D[0] < 2.5: c = 0.6
    pos_scale = m * c * factor
    for k, v in eff.items():
        D[k - 1] += v * pos_scale if v > 0 else v * P['neg_scale']
    s = eff.get(10, 0) + eff.get(13, 0)
    D[11] += 0.3 * s * (pos_scale if s > 0 else 1)
    if label == 'a' and factor == 0: D[11] -= P['fail_trust']
    if D[11] <= 2.0 + 1e-9:
        D[3] = min(D[3], 3.5); D[14] = min(D[14], 3.5)
    return [clip(x, 1, 5) for x in D]

def roll_outcome(p, rng):
    u = rng.random()
    if u < p: return 'success', 1.0
    if u < p + (1 - p) * 0.4: return 'partial', 0.5
    return 'failure', 0.0

def era_end(D):
    gg = g(D); D = D[:]
    if gg >= 3.0:
        for k in (1, 2, 3, 12, 14): D[k - 1] += P['fb_up']
    elif gg < 2.0:
        for k in (1, 2, 3, 12): D[k - 1] -= P['fb_dn']
    for k, v in P['drift'].items(): D[k - 1] += v
    if D[11] <= 2.0 + 1e-9:
        D[3] = min(D[3], 3.5); D[14] = min(D[14], 3.5)
    return [clip(x, 1, 5) for x in D]

def card_options(cid, prior):
    """returns list of (label, eff, cond, odds_shift, pos_mult, neg_mult)"""
    out = []
    mod = None
    if cid in MOD:
        key = prior.get(PRIOR[cid], 'none')
        mod = MOD[cid][key if key in MOD[cid] else 'none']
    for lab, eff, cond in C[cid]['opts']:
        e = dict(eff); shift = 0.0
        if mod:
            if lab == 'a': e = {k: (v * mod[0] if v > 0 else v) for k, v in e.items()}; shift = mod[2]
            if lab == 'c': e = {k: (v * mod[1] if v < 0 else v) for k, v in e.items()}
        out.append((lab, e, cond, shift))
    return out

def draw_events(D, used, rng, n=1):
    ids = [i for i in E if i not in used]
    w = []
    for i in ids:
        x = E[i]['weight'](D)
        if E[i]['kind'] != 'luck': x *= P['neg_event_bias']
        w.append(max(0.05, x))
    return rng.choices(ids, weights=w, k=1)[0]

def apply_shock(D, ev):
    D = D[:]
    s = clip(1.6 - 0.3 * D[ev['resil'] - 1], 0.4, 1.4)
    for k, v in ev['shock'].items():
        D[k - 1] += v * (s * P['shock_scale'] if v < 0 else 1)
    return [clip(x, 1, 5) for x in D]

# ------------------------------------------------------------------ game loop
def play(strategy, seed, log=False):
    rng = random.Random(seed)
    D = X0[:]; prior = {}; used = set(); hist = []
    for era in range(1, 6):
        mood_start = posture(D)
        # events
        n_ev = 1 + (1 if era > 1 and rng.random() < P['event_extra'] else 0)
        pre_ev = 1 if era == 1 else (1 if n_ev == 1 else 1)
        evs = []
        eid = draw_events(D, used, rng); used.add(eid); evs.append(eid)
        if n_ev == 2:
            eid2 = None  # second event happens mid-era
        D_before = D[:]
        D = apply_event(D, eid, strategy, rng, hist, log)
        cards = era_cards(era, D)
        for idx, cid in enumerate(cards):
            if n_ev == 2 and idx == 2:
                e2 = draw_events(D, used, rng); used.add(e2)
                D = apply_event(D, e2, strategy, rng, hist, log)
            opts = card_options(cid, prior)
            ch = strategy(D, C[cid], opts, rng, kind='card')
            lab, eff, cond, shift = opts[ch]
            p = odds_for(D, C[cid]['base'], lab, shift)
            out, f = roll_outcome(p, rng) if lab != 'c' else ('success', 1.0)
            D = apply_effects(D, eff, cond, lab, f)
            if cid in PRIOR.values(): prior[cid] = lab
            hist.append((cid, lab, out))
        D = era_end(D)
    return D, hist

def apply_event(D, eid, strategy, rng, hist, log):
    ev = E[eid]
    D = apply_shock(D, ev)
    opts = [(lab, eff, cond, 0.0) for lab, eff, cond, base in ev['opts']]
    bases = {lab: base for lab, eff, cond, base in ev['opts']}
    ch = strategy(D, dict(id=eid, base=.45, opts=ev['opts']), opts, rng, kind='event')
    lab, eff, cond, shift = opts[ch]
    p = odds_for(D, bases['a'], lab, shift)
    out, f = roll_outcome(p, rng) if lab != 'c' else ('success', 1.0)
    D = apply_effects(D, eff, cond, lab, f)
    hist.append((eid, lab, out))
    return D

# ------------------------------------------------------------------ strategies
def s_random(D, card, opts, rng, kind): return rng.randrange(3)
def s_bold(D, card, opts, rng, kind): return 0
def s_modest(D, card, opts, rng, kind): return 1
def s_none(D, card, opts, rng, kind): return 2

def expected_dist(D, opt, base, target='Steered'):
    lab, eff, cond, shift = opt
    p = odds_for(D, base, lab, shift)
    tot = 0.0
    for prob, f in ((p, 1.0), ((1 - p) * .4, .5), ((1 - p) * .6, 0.0)):
        if lab == 'c': prob, f = (1.0, 1.0) if f == 1.0 else (0.0, f)
        if prob <= 0: continue
        tot += prob * dist(apply_effects(D, eff, cond, lab, f), S[target])
    return tot

def make_careful(target='Steered'):
    def s(D, card, opts, rng, kind):
        base = card['base'] if kind == 'card' else .45
        scores = [expected_dist(D, o, base, target) for o in opts]
        return scores.index(min(scores))
    return s
s_careful = make_careful('Steered')

def make_mix(pa, pb):
    def s(D, card, opts, rng, kind):
        u = rng.random()
        return 0 if u < pa else (1 if u < pa + pb else 2)
    return s

def final_ending(D):
    ds = {n: dist(D, S[n]) for n in names}
    return min(ds, key=ds.get), ds

R = {'Steered': .175, 'Fortress': .175, 'Hollow': .18, 'Crisis': .18}

def monte(strategy, n, seed0=0):
    c = Counter(); inr = Counter(); outside = 0; fails = []
    for i in range(n):
        D, hist = play(strategy, seed0 + i)
        near, ds = final_ending(D)
        c[near] += 1
        for k in names:
            if ds[k] <= R[k]: inr[k] += 1
        if all(ds[k] > R[k] for k in names): outside += 1
        fails.append(sum(1 for h in hist if h[2] == 'failure'))
    return {k: round(c[k] / n, 3) for k in names}, {k: round(inr[k] / n, 3) for k in names}, round(outside / n, 3), round(sum(fails) / n, 2)

if __name__ == '__main__':
    import sys
    for nm, st in [('random', s_random), ('bold', s_bold), ('modest', s_modest), ('none', s_none), ('careful', s_careful)]:
        n = 4000 if nm == 'careful' else 20000
        print(nm, monte(st, n))

def make_thoughtful(q, target='Steered'):
    g_ = make_careful(target)
    def s(D, card, opts, rng, kind):
        return g_(D, card, opts, rng, kind) if rng.random() < q else rng.randrange(3)
    return s

HOLLOW_C = {'N2O', 'R4', 'I1', 'I2', 'I3', 'I4', 'N5O', 'C5', 'N4S'}
def s_hollowist(D, card, opts, rng, kind):
    if kind == 'event': return 0
    return 2 if card['id'] in HOLLOW_C else 0
