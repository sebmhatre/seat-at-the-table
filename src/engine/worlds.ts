// Worlds for reviewing decisions (npm run review:sheet and the /dev/outcomes page): the start, a tense world and a
// cooperative one (the start with the tension categories, params.roles.tension, at 1.6 or 3.6), and each ending's
// target levels.
import type { FutureId, Model } from './types.ts';

export type WorldId = 'start' | 'tense' | 'cooperative' | FutureId;

export function reviewWorlds(M: Model): Record<WorldId, number[]> {
  const set = (v: number) => M.dials.start.map((x, i) => (M.params.roles.tension.includes(i + 1) ? v : x));
  return { start: M.dials.start.slice(), tense: set(1.6), cooperative: set(3.6), ...structuredClone(M.dials.scenarios) };
}
