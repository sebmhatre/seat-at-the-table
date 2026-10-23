// Developer page: the world scene at the start of 2027 and at the four future profiles, plus a slider for
// every dial (session 3, C3). Developer-only text, exempt from the rule that words live in content/.
import { render } from 'preact';
import { useState } from 'preact/hooks';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/newsreader';
import '../styles/base.css';
import '../art/art.css';
import './dev.css';
import { content } from '../content/index.ts';
import { model } from '../engine/index.ts';
import { World } from '../art/world.tsx';

const PROFILES: [string, number[]][] = [['Start of 2027', model.dials.start], ...Object.entries(model.dials.scenarios).map(([k, v]) => [k, v] as [string, number[]])];

function Sliders() {
  const [D, setD] = useState(model.dials.start.slice());
  return (
    <section class="dev-block" data-block="sliders">
      <h2>Try the dials</h2>
      <div class="dev-world"><World D={D} /></div>
      <div class="sliders">
        {D.map((v, i) => (
          <label key={i}><span>{i + 1}. {content.dials[i + 1].name}: {v.toFixed(1)}</span>
            <input type="range" min="1" max="5" step="0.1" value={v} onInput={(e) => { const n = D.slice(); n[i] = +(e.target as HTMLInputElement).value; setD(n); }} />
          </label>
        ))}
      </div>
      <div class="btns">{PROFILES.map(([n, p]) => <button key={n} type="button" onClick={() => setD(p.slice())}>{n}</button>)}</div>
    </section>
  );
}

render(
  <main class="dev-page">
    <h1>World scenes</h1>
    <p>Every dial has a cue (docs/world-scene.md). Each profile should be told apart in two seconds.</p>
    <section class="dev-block grid-scenes" data-block="profiles">
      {PROFILES.map(([n, D]) => <figure key={n} data-profile={n}><div class="dev-world"><World D={D} /></div><figcaption>{n}</figcaption></figure>)}
    </section>
    <Sliders />
  </main>,
  document.getElementById('app')!,
);
