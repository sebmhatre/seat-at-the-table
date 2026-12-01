// The facilitator view, for a workshop host: add ?facilitator to the address. Under each screen it shows how close
// the world is to each ending and, on a decision or event, each option's chance and what each outcome would change in
// the world as it is now (after the rules), so a group can see why things happened. Off unless asked for: it names
// the endings, which players otherwise only see at the end. Its words are in content/ui.yaml (facilitator).
import { content, fill } from '../content/index.ts';
import { futuresOf, model, OUTCOMES, type Engine, type Step } from '../engine/index.ts';
import { oddsWord } from '../game/format.ts';

export const FACILITATOR = typeof location !== 'undefined' && new URLSearchParams(location.search).has('facilitator');

const signed = (v: number) => `${v > 0 ? '+' : ''}${(Math.round(v * 100) / 100).toFixed(2)}`;

export function Facilitator({ engine, step }: { engine: Engine; step: Step | null }) {
  const W = content.ui.facilitator, M = engine.st.D;
  const end = engine.ending();
  const options = step && (step.t === 'card' || step.t === 'event') ? step.options : [];
  const texts = step && (step.t === 'card' || step.t === 'event') ? content.decisions[step.id]?.options ?? {} : {};
  return (
    <aside class="facilitator" aria-label={W.title}>
      <h2>{W.title}</h2>
      <h3>{W.endings}</h3>
      <ul class="fac-endings">
        {futuresOf(model).map((f) => (
          <li key={f} data-future={f}>
            <span>{content.futures[f]?.name ?? f}</span>
            <span class="fac-bar"><span style={{ width: `${Math.round(Math.max(0, 1 - end.ds[f]) * 100)}%` }} /></span>
            <span class="fac-note">{end.order[0] === f ? (end.ds[f] <= model.dials.radius[f] ? W.clearly : W.nearest) : ''}</span>
          </li>
        ))}
      </ul>
      {options.map((o) => (
        <section key={o.lab} class="fac-option" data-option={o.lab}>
          <h3>{texts[o.lab]?.label ?? o.lab}</h3>
          <p>{o.rolls ? fill(W.chance, { pct: Math.round(o.p * 100), word: oddsWord(o.p) }) : W.certain}</p>
          {OUTCOMES.filter((out) => o.outcomes[out] && (o.rolls || out === 'success')).map((out) => {
            const after = engine.applyEffects(M, o.outcomes[out]!, o.cond, o.role, out);
            const moved = after.map((x, i) => [i, x - M[i]] as const).filter(([, v]) => Math.abs(v) >= 0.005);
            return (
              <div key={out} class="fac-out" data-outcome={out}>
                <p class="fac-head">{o.rolls ? content.ui.outcomeHeads[out] : W.effects}</p>
                {moved.length
                  ? <ul>{moved.map(([i, v]) => <li key={i}>{content.dials[String(i + 1)]?.name} {signed(v)}</li>)}</ul>
                  : <p>{W.noChange}</p>}
              </div>
            );
          })}
        </section>
      ))}
    </aside>
  );
}
