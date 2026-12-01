// Shared pieces: heads-up bar, status strip, futures gauge, dock, hint, buttons.
import type { ComponentChildren } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { content } from '../content/index.ts';
import { FUTURES, model, ROUNDS, type Engine } from '../engine/index.ts';
import { avg, clusterState, dialWord, distances, label, pctMatch, trendOf, yearsOf } from '../game/format.ts';
import { hintSeen, markHintSeen, type HintId } from '../game/storage.ts';

const C = content;
// A game whose rules give no mood categories (roles.mood) has no mood to show.
export const MOODS = model.params.roles.mood.length > 0;

export function Btn(props: { id?: string; onClick: () => void; ghost?: boolean; disabled?: boolean; children: ComponentChildren }) {
  return (
    <button type="button" id={props.id} class={`btn ${props.ghost ? 'ghost' : ''}`} disabled={props.disabled} onClick={props.onClick}>
      {props.children}
    </button>
  );
}

// The sticky bottom bar that holds the main button(s).
export const Dock = ({ children }: { children: ComponentChildren }) => <div class="dock"><div class="btn-row">{children}</div></div>;

// One pip per point of capital, up to the game's starting capital (the most a player can hold).
export function Pips({ cap }: { cap: number }) {
  const max = model.params.capitalSettings[model.params.capitalSetting]?.start ?? 8;
  return (
    <span class="pips" role="img" aria-label={label('capitalAria', { cap, max })}>
      {Array.from({ length: max }, (_, i) => <b key={i} class={i < cap ? 'on' : ''} />)}
    </span>
  );
}

export function Hud({ engine }: { engine: Engine }) {
  const st = engine.st, cur = engine.current();
  const total = model.params.totalDecisions;
  const nd = Math.min(st.nDec + (cur.t === 'card' && !st.outcome ? 1 : 0), total);
  const m = engine.posture(st.D);
  return (
    <div class="hud">
      <div class="hud-row">
        <div>
          <div class="era-name">{yearsOf(st.era)}</div>
          <div class="sub">{label('decisionCount', { n: Math.max(nd, 1), total })}</div>
        </div>
        <div class="hud-right">
          {MOODS && <span class={`chip ${m}`}><i />{C.eras.moods[m].name}</span>}
          {model.params.capitalOn !== false && <span class="cap"><span class="cap-lab">{label('capital')}</span><Pips cap={st.cap} /></span>}
        </div>
      </div>
      <div class="eras" aria-hidden="true">
        {Array.from({ length: ROUNDS }, (_, i) => i + 1).map((e) => <i key={e} class={e < st.era ? 'done' : e === st.era ? 'now' : ''} />)}
      </div>
    </div>
  );
}

// How close the world is to each future. Only shown when content/ui.yaml turns it on.
export function FuturesGauge({ D, heading }: { D: number[]; heading: string }) {
  const ds = distances(D);
  return (
    <div class="futures-gauge">
      <div class="row-head"><span>{heading}</span></div>
      {FUTURES.map((n) => (
        <div class="fg-row" key={n}>
          <span>{C.futures[n].name}</span>
          <div class="bar"><i style={{ width: `${pctMatch(ds[n])}%` }} /></div>
          <span class="pct">{pctMatch(ds[n])}%</span>
        </div>
      ))}
    </div>
  );
}

export function StatusStrip({ D, refD, era }: { D: number[]; refD: number[]; era: number }) {
  const [open, setOpen] = useState(false);
  const rows = C.clusters.clusters.map((cl: { id: string; name: string; dials: number[] }, i: number) => {
    const v = avg(D, cl.dials);
    return { cl, i, v, st: clusterState(v), tr: trendOf(v - avg(refD, cl.dials)) };
  });
  return (
    <div class="status">
      <button type="button" class="strip-btn" aria-expanded={open} onClick={() => setOpen(!open)}>
        <div class="strip">
          {rows.map((r: any) => (
            <div class={`cl st-${r.st}`} key={r.cl.id}>
              <div class="cl-top"><span>{C.clusters.short[r.i]}</span><span class={`arrow ${r.tr.dir}`} aria-label={r.tr.word}>{r.tr.sym}</span></div>
              <div class="bar"><i style={{ width: `${Math.round(((r.v - 1) / 4) * 100)}%` }} /></div>
            </div>
          ))}
        </div>
        <div class="strip-hint"><span>{label('stateOfWorld')}</span><span>{open ? label('hideDetail') : label('showDetail')}</span></div>
      </button>
      {open && (
        <div class="panel">
          {rows.map((r: any) => (
            <div class="row" key={r.cl.id}>
              <div class="row-head"><span>{r.cl.name}</span><span class={`st-word ${r.st}`}>{r.st} <span class={`arrow ${r.tr.dir}`}>{r.tr.sym}</span></span></div>
              <div class="dials">{r.cl.dials.map((k: number) => `${C.dials[k].name}: ${dialWord(k, D[k - 1])}`).join('. ')}.</div>
            </div>
          ))}
          {C.ui.settings.showFuturesGauge && era >= 3 && <FuturesGauge D={D} heading={label('howCloseToEach')} />}
        </div>
      )}
    </div>
  );
}

// A one-time hint: shown the first time only, then remembered.
export function Hint({ id, when = true }: { id: HintId; when?: boolean }) {
  const [show] = useState(() => when && !hintSeen(id));
  useEffect(() => { if (show) markHintSeen(id); }, [show]);
  return show ? <p class="hint" role="note">{C.ui.hints[id]}</p> : null;
}
