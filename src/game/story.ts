// Story continuity: outcomes can set flags (sets:), and an outcome can carry extra lines, each with a plain
// "when" rule. The first extra line whose rule holds is shown after the story; at most one is shown.
// The same rules choose remembered lines in three more places: a round's briefing (eras.yaml, brief: groups,
// each with an optional heading), the end-of-round recap (eras.yaml, recap:) and a decision's or surprise's card
// (cardLines:). There, every line whose rule holds is shown, so lines meant as alternatives need rules that
// exclude each other. A line with no rule always shows.
// Rules (docs/how-to-edit.md):
//   { mood: tense }  or  { mood: cooperative }         the world's mood before the choice
//   { dial: Trust, below: 2 }  or  { dial: Trust, above: 3.5 }   a dial before the choice
//   { flag: treaty_signed }                            set by an earlier outcome
//   { earlier: N1, option: a, outcome: success }       an earlier choice (option and outcome optional; either
//                                                     can be a list, such as outcome: [success, partial])
import { content } from '../content/index.ts';
import { dialLookup, gauge, model, type HistoryEntry } from '../engine/index.ts';

const dial = dialLookup(content.dials);

export type When = { mood?: 'tense' | 'cooperative'; dial?: string; below?: number; above?: number; flag?: string; earlier?: string; option?: string | string[]; outcome?: string | string[] };
const isIn = (want: string | string[] | undefined, v: string) => !want || (Array.isArray(want) ? want.includes(v) : want === v);

// Every flag set by the outcomes so far.
export function flagsFrom(hist: Pick<HistoryEntry, 'id' | 'lab' | 'out'>[]): Set<string> {
  const flags = new Set<string>();
  for (const h of hist) for (const f of content.decisions[h.id]?.options?.[h.lab]?.outcomes?.[h.out]?.sets ?? []) flags.add(f);
  return flags;
}

export function holds(w: When, D: number[], hist: (Pick<HistoryEntry, 'id' | 'lab' | 'out'> & { auto?: boolean })[]): boolean {
  if (w.mood) return (gauge(D) >= model.params.moodThreshold - 1e-9 ? 'cooperative' : 'tense') === w.mood;
  if (w.dial) {
    const v = D[dial(w.dial, 'An extra line') - 1];
    return (w.below === undefined || v < w.below) && (w.above === undefined || v > w.above);
  }
  if (w.flag) return flagsFrom(hist).has(w.flag);
  if (w.earlier) return hist.some((h) => h.id === w.earlier && !h.auto && isIn(w.option, h.lab) && isIn(w.outcome, h.out));
  return false;
}

// The extra line to show for an outcome, if any. D is the world before the choice; hist the earlier choices.
// Every line whose rule holds (a line with no rule always holds), in order.
export type RuleLine = { when?: When; text: string };
export function linesThatHold(lines: RuleLine[] | undefined, D: number[], hist: (Pick<HistoryEntry, 'id' | 'lab' | 'out'> & { auto?: boolean })[]): string[] {
  return (lines ?? []).filter((x) => x?.text && (!x.when || holds(x.when, D, hist))).map((x) => x.text);
}

export function extraLine(outcome: any, D: number[], hist: Pick<HistoryEntry, 'id' | 'lab' | 'out'>[]): string | null {
  for (const x of outcome?.extra ?? []) if (x?.text && (!x.when || holds(x.when, D, hist))) return x.text;
  return null;
}
