// A picture slot from content/images.yaml, drawn in the paper-cut style. With a result, the light changes as in
// Seat at the Table: warm when it works, drained when it half works, dark when it fails.
import { images } from '../load.ts';
import { PICTURES } from './pictures.tsx';

export function Picture({ slot, result = null }: { slot: string; result?: 'works' | 'half' | 'fails' | null }) {
  const s = images[slot], draw = s && PICTURES[s.draw];
  if (!draw) return null;
  return <figure class={`fx-pic${result ? ` ${result}` : ''}`} role="img" aria-label={s.alt} data-slot={slot}>{draw()}</figure>;
}
