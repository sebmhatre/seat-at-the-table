// Story continuity: outcomes can set flags (sets:), and an outcome can carry extra lines, each with a plain
// "when" rule. The first extra line whose rule holds is shown after the story; at most one is shown.
// Rules (docs/how-to-edit.md):
//   { mood: tense }  or  { mood: cooperative }         the world's mood before the choice
//   { dial: Trust, below: 2 }  or  { dial: Trust, above: 3.5 }   a dial before the choice
//   { flag: treaty_signed }                            set by an earlier outcome
//   { earlier: N1, option: a, outcome: success }       an earlier choice (option and outcome optional)
import { content } from '../content/index.ts';
import { dialLookup, gauge, model, type HistoryEntry } from '../engine/index.ts';

const dial = dialLookup(content.dials);

export type When = { mood?: 'tense' | 'cooperative'; dial?: string; below?: number; above?: number; flag?: string; earlier?: string; option?: string; outcome?: string };

// Every flag set by the outcomes so far.
export function flagsFrom(hist: Pick<HistoryEntry, 'id' | 'lab' | 'out'>[]): Set<string> {
  const flags = new Set<string>();
  for (const h of hist) for (const f of content.decisions[h.id]?.options?.[h.lab]?.outcomes?.[h.out]?.sets ?? []) flags.add(f);
  return flags;
}

export function holds(w: When, D: number[], hist: Pick<HistoryEntry, 'id' | 'lab' | 'out'>[]): boolean {
  if (w.mood) return (gauge(D) >= model.params.moodThreshold - 1e-9 ? 'cooperative' : 'tense') === w.mood;
  if (w.dial) {
    const v = D[dial(w.dial, 'An extra line') - 1];
    return (w.below === undefined || v < w.below) && (w.above === undefined || v > w.above);
  }
  if (w.flag) return flagsFrom(hist).has(w.flag);
  if (w.earlier) return hist.some((h) => h.id === w.earlier && (!w.option || h.lab === w.option) && (!w.outcome || h.out === w.outcome));
  return false;
}

// The extra line to show for an outcome, if any. D is the world before the choice; hist the earlier choices.
export function extraLine(outcome: any, D: number[], hist: Pick<HistoryEntry, 'id' | 'lab' | 'out'>[]): string | null {
  for (const x of outcome?.extra ?? []) if (x?.when && holds(x.when, D, hist)) return x.text;
  return null;
}
