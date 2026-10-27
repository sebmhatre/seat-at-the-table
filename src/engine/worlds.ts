// Worlds for reviewing decisions (npm run review:sheet and the /dev/outcomes page): the start of 2027, a tense
// world and a cooperative one (the start with calm, wars contained and trust moved down or up), and the four
// future profiles.
import type { FutureId, Model } from './types.ts';

export type WorldId = 'start' | 'tense' | 'cooperative' | FutureId;
export const MOOD_DIALS = [1, 3, 12]; // calm between big powers, wars contained, trust

export function reviewWorlds(M: Model): Record<WorldId, number[]> {
  const set = (v: number) => M.dials.start.map((x, i) => (MOOD_DIALS.includes(i + 1) ? v : x));
  return { start: M.dials.start.slice(), tense: set(1.6), cooperative: set(3.6), ...structuredClone(M.dials.scenarios) };
}
