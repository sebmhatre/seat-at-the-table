// Developer page: three picture directions for 2042 - A Seat at the Table (session 3, B2).
// Each shows the world today, the world in a bad state, a topic picture (nuclear arms), an event
// picture (pandemic) and the outcome treatment on the topic picture, in light and dark.
// Developer-only text, so exempt from the rule that words live in content/.
import { render } from 'preact';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/newsreader';
import '../styles/base.css';
import './style-tiles.css';
import { model } from '../engine/index.ts';
import type { Outcome } from './tiles/common.ts';
import { PaperNuclear, PaperPandemic, PaperWorld } from './tiles/paper.tsx';
import { InkNuclear, InkPandemic, InkWorld } from './tiles/ink.tsx';
import { BlocksNuclear, BlocksPandemic, BlocksWorld } from './tiles/blocks.tsx';

type Theme = 'light' | 'dark';
const TODAY = model.dials.start, BAD = model.dials.scenarios.Crisis, GOOD = model.dials.scenarios.Steered;

const DIRECTIONS = [
  { key: 'paper', name: 'A. Paper cut', note: 'Flat layered shapes with soft shadows, like cut card. Warm, friendly, reads well small.',
    World: PaperWorld, Topic: PaperNuclear, Event: PaperPandemic },
  { key: 'ink', name: 'B. Ink line', note: 'Monoline drawings with hatching and one accent colour, like an editorial illustration. Calm blue turns to red.',
    World: InkWorld, Topic: InkNuclear, Event: InkPandemic },
  { key: 'blocks', name: 'C. Isometric blocks', note: 'A small island world built from shaded blocks, like a board game. Strong light; blocks rise, sink and light up.',
    World: BlocksWorld, Topic: BlocksNuclear, Event: BlocksPandemic },
];

function Tile({ label, children, outcome = 'none' }: { label: string; children: preact.ComponentChildren; outcome?: Outcome }) {
  return (
    <figure class={`tile tr-${outcome}`}>
      <div class="frame">{children}</div>
      <figcaption>{label}</figcaption>
    </figure>
  );
}

function Direction({ d, theme }: { d: (typeof DIRECTIONS)[number]; theme: Theme }) {
  const id = (s: string) => `${d.key}-${theme}-${s}`;
  return (
    <div class={`set theme-${theme}`}>
      <h3>{theme === 'light' ? 'Light' : 'Dark'}</h3>
      <div class="grid three">
        <Tile label="World today (start of 2027)"><d.World D={TODAY} theme={theme} uid={id('w1')} /></Tile>
        <Tile label="World in a bad state (Crisis profile)"><d.World D={BAD} theme={theme} uid={id('w2')} /></Tile>
        <Tile label="For range: Steered profile"><d.World D={GOOD} theme={theme} uid={id('w3')} /></Tile>
      </div>
      <div class="grid">
        <Tile label="Topic: nuclear arms"><d.Topic theme={theme} outcome="none" uid={id('t0')} /></Tile>
        <Tile label="Event: a new pandemic"><d.Event theme={theme} uid={id('e0')} /></Tile>
      </div>
      <div class="grid three">
        {(['success', 'partial', 'failure'] as const).map((o) => (
          <Tile key={o} label={`Outcome: ${o === 'partial' ? 'half a win' : o}`} outcome={o}><d.Topic theme={theme} outcome={o} uid={id(`t-${o}`)} /></Tile>
        ))}
      </div>
    </div>
  );
}

function Page() {
  return (
    <main class="tiles-page">
      <h1>Style tiles</h1>
      <p class="lede">Three directions for the pictures. All are drawn in code, with no outside assets. The world scenes use the real dials: today's start and the Crisis profile.</p>
      {DIRECTIONS.map((d) => (
        <section key={d.key} class="direction" data-direction={d.key}>
          <h2>{d.name}</h2>
          <p>{d.note}</p>
          <div class="themes"><Direction d={d} theme="light" /><Direction d={d} theme="dark" /></div>
        </section>
      ))}
    </main>
  );
}

render(<Page />, document.getElementById('app')!);
