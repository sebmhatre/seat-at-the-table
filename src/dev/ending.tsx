// Developer page: the story ending for any future and kind, with or without a lost seat (session 6, D3).
// Developer-only text, exempt from the rule that words live in content/.
import { render } from 'preact';
import { useState } from 'preact/hooks';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/newsreader';
import '../styles/base.css';
import '../styles/game.css';
import '../art/art.css';
import './dev.css';
import type { FutureId } from '../engine/index.ts';
import { Ending } from '../ui/screens.tsx';
import { forcedEnding, type Kind } from './forced.ts';

const q = new URLSearchParams(location.search);
function Page() {
  const [future, setFuture] = useState<FutureId>((q.get('future') as FutureId) ?? 'Steered');
  const [kind, setKind] = useState<Kind>((q.get('kind') as Kind) ?? 'clearly');
  const [lost, setLost] = useState(q.get('lost') === '1');
  const e = forcedEnding(future, kind, lost);
  const en = e.ending();
  return (
    <>
      <div class="dev-bar">
        <label class="dev-sel">Future<select data-sel="future" value={future} onChange={(x) => setFuture((x.target as HTMLSelectElement).value as FutureId)}>{['Steered', 'Fortress', 'Hollow', 'Crisis'].map((f) => <option key={f}>{f}</option>)}</select></label>
        <label class="dev-sel">Kind<select data-sel="kind" value={kind} onChange={(x) => setKind((x.target as HTMLSelectElement).value as Kind)}>{['clearly', 'leaning', 'between'].map((k) => <option key={k}>{k}</option>)}</select></label>
        <label class="dev-sel">Seat lost<input type="checkbox" checked={lost} onChange={(x) => setLost((x.target as HTMLInputElement).checked)} /></label>
        <span class="dev-note" data-got={`${en.nearest} ${en.kind}`}>Got: {en.nearest}, {en.kind}</span>
      </div>
      <div id="layout" data-phase="end"><main id="stage"><Ending key={`${future}${kind}${lost}`} engine={e} seed={1} onAgain={() => {}} /></main></div>
    </>
  );
}
render(<Page />, document.getElementById('app')!);
