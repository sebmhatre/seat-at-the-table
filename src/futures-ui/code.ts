// A game code (owner's request, 17 December 2026): the start world, the seed and the choices, so a tester can paste it
// into the feedback form ("/" separates the parts, since a choice such as end:fallbacks holds a colon) and the game can be replayed exactly (scripts/futures-code.ts). It holds nothing personal.
export const makeCode = (s: { world: string; seed: number; choices: string[] }) => `${s.world}/${s.seed}/${s.choices.join('.')}`;

export function readCode(code: string): { world: string; seed: number; choices: string[] } {
  const [world, seed, choices = ''] = code.trim().split('/');
  if (!world || !/^\d+$/.test(seed ?? '')) throw new Error(`Not a game code: "${code}". It looks like wall/123/A.B+1.C`);
  return { world, seed: Number(seed), choices: choices ? choices.split('.') : [] };
}
