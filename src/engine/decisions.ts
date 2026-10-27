// Builds the engine's model from the decision files (content/decisions/*.yaml), the dial names in
// content/dials.yaml, and model/dials.json and model/params.json. Effects in the files use dial names;
// the engine uses dial numbers. Throws a plain-English error for a name it does not know.
import type { CardModel, DialsModel, Effects, EventModel, Label, Line, Model, OptionModel, Outcome, Params, WeightTerm } from './types.ts';

export type DialNames = Record<string, { name: string }>; // content/dials.yaml: "1" -> { name: "Calm between big powers" }
export type EffectsText = Record<string, number | number[]>; // dial name -> change (a list for a gain and a cost)

const OUTS: Outcome[] = ['success', 'partial', 'failure'];

export function dialLookup(names: DialNames) {
  const byName = new Map(Object.entries(names).map(([k, d]) => [d.name, Number(k)]));
  return (name: unknown, where: string): number => {
    const k = byName.get(String(name));
    if (k === undefined) throw new Error(`${where}: there is no dial called "${name}". Dial names are in content/dials.yaml.`);
    return k;
  };
}

export function linesOf(effects: EffectsText | null | undefined, dial: (n: unknown, w: string) => number, where: string): Line[] {
  const out: Line[] = [];
  for (const [name, v] of Object.entries(effects ?? {})) {
    const k = dial(name, where);
    for (const x of Array.isArray(v) ? v : [v]) {
      if (typeof x !== 'number' || !Number.isFinite(x)) throw new Error(`${where}: the change for "${name}" must be a number, not "${x}".`);
      out.push([k, x]);
    }
  }
  return out;
}

function options(id: string, d: any, dial: ReturnType<typeof dialLookup>): OptionModel[] {
  return (['a', 'b', 'c'] as Label[]).map((label) => {
    const o = d.options?.[label];
    if (!o) throw new Error(`Decision ${id} has no option ${label}.`);
    const outcomes: OptionModel['outcomes'] = {};
    for (const out of OUTS) if (o.outcomes?.[out]) outcomes[out] = linesOf(o.outcomes[out].effects, dial, `Decision ${id}, option ${label}, ${out}`);
    return {
      label, chance: o.chance, partialShare: o.partial_share, outcomes,
      cond: o.condition ? dial(o.condition, `Decision ${id}, option ${label}, condition`) : null,
    };
  });
}

export function buildModel(decisions: Record<string, any>, names: DialNames, dials: DialsModel, params: Params): Model {
  const dial = dialLookup(names);
  const cards: Record<string, CardModel> = {}, events: Record<string, EventModel> = {};
  for (const [id, d] of Object.entries(decisions)) {
    if (d.type === 'event') {
      const terms: WeightTerm[] = (d.likelihood?.terms ?? []).map((t: any) => ({ ...t, dial: dial(t.dial, `Event ${id}, likelihood`) }));
      const shock: Effects = {};
      for (const [k, v] of linesOf(d.shock_effects, dial, `Event ${id}, shock_effects`)) shock[k] = v;
      events[id] = {
        kind: d.kind, resilienceDial: dial(d.resilience_dial, `Event ${id}, resilience_dial`), shock,
        weight: { base: d.likelihood?.base ?? 1, terms }, options: options(id, d, dial),
      };
    } else {
      const card: CardModel = { era: d.era, options: options(id, d, dial) };
      const look = d.second_look;
      if (look) {
        const mod: Record<string, [number, number, number]> = {};
        for (const [k, m] of Object.entries<any>(look.earlier_choice ?? {})) mod[k] = [m.option_a_gains ?? 1, m.option_c_costs ?? 1, m.option_a_chance ?? 0];
        card.secondLook = { after: look.after, mod };
      }
      cards[id] = card;
    }
  }
  return { dials, cards, events, params };
}
