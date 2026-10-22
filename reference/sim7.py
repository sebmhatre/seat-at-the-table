"""v6 + political capital + event timing. Reuses sim6 mechanics."""
import random, json
from collections import Counter
import sim6
from sim6 import *

def play7(strategy, seed, pc=None, hold_first=True, autopilot=True):
    """pc: dict(start, fail, partial, era, win) or None. Returns D, hist, lost (era,index) or None, pc_trace"""
    rng = random.Random(seed)
    D = X0[:]; prior = {}; used = set(); hist = []
    cap = pc['start'] if pc else None; lost = None; trace = []
    def charge(out, bold):
        nonlocal cap, lost
        if not pc or lost: return
        if out == 'failure': cap -= pc['fail']
        elif out == 'partial': cap -= pc['partial']
        elif out == 'success' and bold: cap = min(pc['start'], cap + pc['win'])
    def do_event(D, era, idx):
        eid = draw_events(D, used, rng); used.add(eid)
        D2, out, lab = apply_event7(D, eid, strategy if not lost else s_modest, rng, hist)
        charge(out, lab == 'a')
        return D2
    for era in range(1, 6):
        n_ev = 1 + (1 if era > 1 and rng.random() < P['event_extra'] else 0)
        if not (era == 1 and hold_first):
            D = do_event(D, era, -1)
        cards = era_cards(era, D)
        for idx, cid in enumerate(cards):
            if era == 1 and hold_first and idx == 1:
                D = do_event(D, era, idx)
            if n_ev == 2 and idx == 2:
                D = do_event(D, era, idx)
            if lost and not autopilot: break
            opts = card_options(cid, prior)
            strat = strategy if not lost else s_modest
            ch = strat(D, C[cid], opts, rng, kind='card') if not (pc and not lost and getattr(strategy, 'pc_aware', False)) else strategy(D, C[cid], opts, rng, kind='card', cap=cap, pc=pc)
            lab, eff, cond, shift = opts[ch]
            p = odds_for(D, C[cid]['base'], lab, shift)
            out, f = roll_outcome(p, rng) if lab != 'c' else ('success', 1.0)
            D = apply_effects(D, eff, cond, lab, f)
            if cid in PRIOR.values(): prior[cid] = lab
            hist.append((cid, lab, out))
            charge(out, lab == 'a')
            if pc and cap <= 0 and not lost: lost = (era, len(hist))
        D = era_end(D)
        if pc and not lost: cap = min(pc['start'], cap + pc.get('era', 0))
        trace.append(cap)
    return D, hist, lost, trace

def apply_event7(D, eid, strategy, rng, hist):
    ev = E[eid]
    D = apply_shock(D, ev)
    opts = [(lab, eff, cond, 0.0) for lab, eff, cond, base in ev['opts']]
    ch = strategy(D, dict(id=eid, base=.45, opts=ev['opts']), opts, rng, kind='event')
    lab, eff, cond, shift = opts[ch]
    p = odds_for(D, .45, lab, shift)
    out, f = roll_outcome(p, rng) if lab != 'c' else ('success', 1.0)
    D = apply_effects(D, eff, cond, lab, f)
    hist.append((eid, lab, out))
    return D, out, lab

# PC-aware wrappers: when capital is at or below the cost of a failure, avoid bold options
def pc_aware(base_strategy, margin=1):
    def s(D, card, opts, rng, kind, cap=None, pc=None):
        if cap is not None and pc is not None and cap <= pc['fail'] * margin:
            # play it safe: take modest unless it is the no-deal option that clearly helps
            return 1
        return base_strategy(D, card, opts, rng, kind)
    s.pc_aware = True
    return s

def monte7(strategy, n, pc, seed0=0, hold_first=True):
    c = Counter(); insS = 0; lostc = 0; lost_era = Counter(); inside = 0; fails = 0; surv_c = Counter(); surv_n = 0
    for i in range(n):
        D, hist, lost, tr = play7(strategy, seed0 + i, pc, hold_first)
        near, ds = final_ending(D); c[near] += 1
        if any(ds[k] <= R[k] for k in names): inside += 1
        if ds['Steered'] <= R['Steered']: insS += 1
        if lost: lostc += 1; lost_era[lost[0]] += 1
        else: surv_c[near] += 1; surv_n += 1
    return dict(near={k: round(c[k] / n, 3) for k in names}, inside=round(inside / n, 3), insS=round(insS / n, 3), lost=round(lostc / n, 3),
                lost_era={k: round(v / n, 3) for k, v in sorted(lost_era.items())},
                surv_near={k: round(surv_c[k] / max(1, surv_n), 3) for k in names})

if __name__ == '__main__':
    typ = make_mix(.3, .5); th7 = make_thoughtful(.7)
    print('no PC, events moved:')
    for nm, st, n in [('random', s_random, 3000), ('typical', typ, 3000), ('th70', th7, 1000), ('expert', s_careful, 800)]:
        r = monte7(st, n, None); print(nm, r['near'], 'inside', r['inside'], flush=True)
