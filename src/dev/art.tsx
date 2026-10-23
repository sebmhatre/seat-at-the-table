// Developer page: every picture slot in content/images.yaml, in each outcome treatment (session 3, C6).
// Developer-only text, exempt from the rule that words live in content/.
import { render } from 'preact';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/newsreader';
import '../styles/base.css';
import '../art/art.css';
import './dev.css';
import { content } from '../content/index.ts';
import { model } from '../engine/index.ts';
import { Picture } from '../art/Picture.tsx';

const slots = Object.keys(content.images);
const groups: [string, (s: string) => boolean, boolean][] = [
  ['Story panels', (s) => s.startsWith('story-'), false],
  ['Era cards', (s) => s.startsWith('era-'), false],
  ['Debates', (s) => s.startsWith('debate-'), true],
  ['Events', (s) => s.startsWith('event-'), true],
  ['Endings', (s) => s.startsWith('ending-'), false],
  ['World', (s) => s === 'world-scene', false],
];
const TREATMENTS = [null, 'success', 'partial', 'failure', 'decided'] as const;

render(
  <main class="dev-page">
    <h1>Picture gallery</h1>
    <p>Every picture slot, with its alt text. Topic pictures are shown plain, then after success, half a win, failure, and a certain option c.</p>
    {groups.map(([name, test, outcomes]) => (
      <section key={name} class="dev-block" data-block={name}>
        <h2>{name}</h2>
        {slots.filter(test).map((s) => (
          <div key={s} class="gallery-row" data-gallery={s}>
            <h3>{s}</h3>
            <div class={`gallery ${outcomes ? 'five' : ''}`}>
              {(outcomes ? TREATMENTS : [null]).map((o) => <figure key={String(o)}><Picture slot={s} outcome={o} D={model.dials.start} /><figcaption>{o ?? 'plain'}</figcaption></figure>)}
            </div>
            <p class="alt">{content.images[s].alt}</p>
          </div>
        ))}
      </section>
    ))}
  </main>,
  document.getElementById('app')!,
);
