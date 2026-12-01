// A picture slot from content/images.yaml: a built-in drawing ("draw: <id>") or a file the owner
// supplies ("file: assets/art/<name>"). Changing draw to file swaps the picture with no code change.
import type { JSX } from 'preact';
import { content } from '../content/index.ts';
import type { Outcome } from '../engine/index.ts';
import { SCENES, type SceneProps } from './scenes.tsx';
import { TOPICS } from './topics.tsx';
import { World } from './world.tsx';

// Picture files the game supplies (its assets/art/ folder); a slot names one as assets/art/<name>.
const files = import.meta.glob('@game/assets/art/*', { query: '?url', import: 'default', eager: true }) as Record<string, string>;
const fileUrl = (f: string) => Object.entries(files).find(([k]) => k.endsWith(`/${f}`))?.[1];

export type Treatment = Outcome | 'decided' | null; // decided: a certain option c

export function draw(id: string, p: SceneProps & { done?: number | null }): JSX.Element | null {
  if (id === 'world') return <World D={p.D!} />;
  if (TOPICS[id]) return TOPICS[id]({ done: p.done ?? null });
  if (SCENES[id]) return SCENES[id](p);
  return null;
}

// alone: option c, a choice a country makes alone, shown with a low fence across the front (any outcome).
export function Picture({ slot, outcome = null, alone = false, D, w, class: cls = '' }: { slot: string; outcome?: Treatment; alone?: boolean; D?: number[]; w?: number; class?: string }) {
  const s = content.images[slot];
  if (!s) return null;
  const done = outcome === 'success' ? 1 : outcome === 'partial' ? 0.5 : outcome === 'failure' ? 0 : null;
  const tr = outcome && outcome !== 'decided' ? `tr-${outcome}` : '';
  return (
    <figure class={`picture ${tr} ${cls}`} role="img" aria-label={s.alt} data-slot={slot}>
      {s.file ? <img src={fileUrl(s.file)} alt="" /> : draw(s.draw, { D, w, done })}
      {/* Option c: a country going its own way. A low fence runs across the front. */}
      {(alone || outcome === 'decided') && (
        <svg class="decided-overlay" viewBox="0 0 240 150" aria-hidden="true" focusable="false" preserveAspectRatio="none">
          <rect x="0" y="128" width="240" height="4" fill="var(--art-ink)" />
          <rect x="0" y="138" width="240" height="4" fill="var(--art-ink)" />
          {Array.from({ length: 13 }, (_, i) => <rect key={i} x={4 + i * 19} y="120" width="6" height="30" rx="2" fill="var(--art-wood)" />)}
        </svg>
      )}
    </figure>
  );
}
