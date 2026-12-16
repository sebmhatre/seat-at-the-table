// Developer page /dev/futures-art/: every AI Futures picture, plain and in each result's light, and the map, so the
// owner can review the paper-cut set. Not part of the game; exempt from the text rules.
import { render } from 'preact';
import { useState } from 'preact/hooks';
import '@fontsource-variable/bricolage-grotesque';
import '../styles/base.css';
import './art/art.css';
import './futures.css';
import { images, loadModel } from './load.ts';
import { Picture } from './art/Picture.tsx';
import { FuturesMap } from './Map.tsx';

const m = loadModel();
function Gallery() {
  const [result, setResult] = useState<'works' | 'half' | 'fails' | null>(null);
  const [theme, setTheme] = useState<string>('auto');
  document.documentElement.dataset.theme = theme === 'auto' ? '' : theme;
  const places = [{ stage: 0, scenario: 'S5', between: null, C: 4.6, F: 4.65, G: 2.2, warning: 0 }, { stage: 1, scenario: 'S5', between: 'S7', C: 4.5, F: 4.2, G: 2.4, warning: 0 }];
  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', fontFamily: 'var(--f-display)' }}>
      <h1 style={{ margin: '16px 0' }}>AI Futures pictures</h1>
      <p>Light: {[null, 'works', 'half', 'fails'].map((r) => <button class="fx-chip" style={{ marginRight: '6px' }} onClick={() => setResult(r as any)}>{r ?? 'plain'}</button>)}
        {' '}Theme: {['auto', 'light', 'dark'].map((x) => <button class="fx-chip" style={{ marginRight: '6px' }} onClick={() => setTheme(x)}>{x}</button>)}</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
        {Object.entries(images).map(([id, s]) => (
          <div><Picture slot={id} result={id === 'opening' ? null : result} /><b>{id}</b> {m.decisions[id]?.title ?? ''}<p style={{ fontSize: '14px', color: 'var(--ink2)' }}>{s.alt}</p></div>
        ))}
        <div><FuturesMap m={m} places={places as any} labels={m.ui.screens.sheets} /><b>map</b></div>
      </div>
    </div>
  );
}
render(<Gallery />, document.getElementById('app')!);
