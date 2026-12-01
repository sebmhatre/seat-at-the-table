// The game's screens. Every word comes from content/ (via content or label()).
import { useEffect, useRef, useState } from 'preact/hooks';
import { content, fill } from '../content/index.ts';
import { model, ROUNDS, type ChoiceResult, type Engine, type HistoryEntry, type Label, type Option, type Step } from '../engine/index.ts';
import {
  avg, clusterState, dialWord, distances, label, missingTrendsLine, oddsClass, oddsWord, pctMatch, reducedMotion, trendOf, trendTitleOf, yearsOf,
} from '../game/format.ts';
import { hintSeen } from '../game/storage.ts';
import { extraLine, linesThatHold } from '../game/story.ts';
import { biggestChanges, clusterMoves, endingStory, epilogue, momentum, setsUp, turningPoints, whyLines } from '../game/explain.ts';
import { Btn, Dock, Hint, Pips } from './parts.tsx';
import { PanelStage, Reveal, useProgress } from './visuals.tsx';
import { Picture } from '../art/Picture.tsx';

// A story picture; trend pictures get worse over settings.story.worsenMs as the panel opens.
function StoryPicture({ slot, worsens, k }: { slot: string; worsens: boolean; k: string }) {
  const t = useProgress(C.ui.settings?.story?.worsenMs ?? 2400, k);
  return <Picture slot={slot} w={worsens ? 0.15 + 0.85 * t : 1} />;
}

const C = content;
const CAP = model.params.capitalSettings[model.params.capitalSetting];
// Certain mode (model/rules.yaml, uncertainty: certain): no odds, no roll, no outcome word, no luck line.
const CERTAIN = model.params.certain === true;
const MOODS = model.params.roles.mood.length > 0; // no mood categories: no mood chip or mood line
type CardStep = Extract<Step, { t: 'card' }>;
type EventStep = Extract<Step, { t: 'event' }>;

// ---------------------------------------------------------------- title
export function Title(props: { canContinue: boolean; cleared: boolean; onContinue: () => void; onNew: () => void }) {
  const [confirm, setConfirm] = useState(false);
  return (
    <section class="card">
      <h1>{C.ui.title}</h1>
      <p class="lede">{C.ui.subtitle}</p>
      <p class="why">{label('aboutTime')}</p>
      {props.cleared && <p class="warnbox" role="status">{label('saveCleared')}</p>}
      {confirm && (
        <div class="confirm" role="group" aria-labelledby="confirm-q">
          <p id="confirm-q">{label('restartConfirm')}</p>
          <div class="btn-row">
            <Btn id="restart-no" ghost onClick={() => setConfirm(false)}>{label('restartNo')}</Btn>
            <Btn id="restart-yes" onClick={props.onNew}>{label('restartYes')}</Btn>
          </div>
        </div>
      )}
      {!confirm && (
        <Dock>
          {props.canContinue ? (
            <>
              <Btn id="new" ghost onClick={() => setConfirm(true)}>{label('newGame')}</Btn>
              <Btn id="continue" onClick={props.onContinue}>{label('continue')}</Btn>
            </>
          ) : (
            <Btn id="begin" onClick={props.onNew}>{label('begin')}</Btn>
          )}
        </Dock>
      )}
    </section>
  );
}

// ---------------------------------------------------------------- story
export function Story({ onDone }: { onDone: () => void }) {
  const panels: any[] = C.story.panels;
  const [i, setI] = useState(0);
  const p = panels[i], last = i === panels.length - 1;
  const trend = p.trend ? C.trends.trends.find((t: any) => t.id === p.trend) : null;
  return (
    <section class="card story" data-panel={p.id}>
      <div class="dots" aria-hidden="true">{panels.map((x, j) => <i key={x.id} class={j === i ? 'on' : ''} />)}</div>
      <PanelStage k={p.id}>
        <StoryPicture slot={p.image} worsens={!!trend} k={p.id} />
        <div class="panel-text">
          {trend ? (
            <>
              <p class="kicker">{C.trends.heading}</p>
              <h2>{trend.title}</h2>
              <Reveal key={p.id} class="lede" text={trend.text} />
            </>
          ) : (
            <Reveal key={p.id} class="lede story-text" text={p.text} />
          )}
        </div>
      </PanelStage>
      <Dock>
        {i > 0 ? <Btn id="back" ghost onClick={() => setI(i - 1)}>{label('back')}</Btn> : <Btn id="skip" ghost onClick={onDone}>{label('skipStory')}</Btn>}
        <Btn id="next" onClick={() => (last ? onDone() : setI(i + 1))}>{last ? label('takeSeat') : label('next')}</Btn>
      </Dock>
    </section>
  );
}

// ---------------------------------------------------------------- era brief
// What the world remembers: lines chosen by the rules in src/game/story.ts, from the world and the choices so far.
type World = { D: number[]; hist: HistoryEntry[] };

export function Brief({ step, D, world, onGo }: { step: Extract<Step, { t: 'brief' }>; D: number[]; world?: World; onGo: () => void }) {
  const e = C.eras.eras[step.era - 1];
  const mood = C.eras.moods[step.mood];
  const groups = (e.brief ?? []).map((g: any) => ({ heading: g.heading, lines: world ? linesThatHold(g.lines, world.D, world.hist) : [] })).filter((g: any) => g.lines.length);
  return (
    <section class="card" data-screen="brief">
      <Picture slot={`era-${step.era}`} D={D} />
      <div class="meta"><span class="tag">{yearsOf(step.era)}</span>{MOODS && <span class={`chip ${step.mood}`}><i />{mood.name}</span>}</div>
      <h2>{step.era === 1 ? label('firstEraHeading') : label('newEraHeading')}</h2>
      {groups.map((g: any, i: number) => (
        <div class="remember" key={i} data-block="remember">
          {g.heading && <p class="kicker">{g.heading}</p>}
          {g.lines.map((t: string, j: number) => <p key={j}>{t}</p>)}
        </div>
      ))}
      <Reveal key={step.era} class="lede" text={step.era === 1 ? e.intro : e[step.mood] ?? e.intro} />
      {MOODS && <p class="why">{mood.text}</p>}
      <p class="why">{label('debatesThisEra', { n: step.cards })}</p>
      <Dock><Btn id="go" onClick={onGo}>{label('openFirstDebate')}</Btn></Dock>
    </section>
  );
}

// ---------------------------------------------------------------- debate and event
function Options({ step, data, onDecide }: { step: CardStep | EventStep; data: any; onDecide: (l: Label) => void }) {
  const [sel, setSel] = useState<Label | null>(null);
  return (
    <>
      <Hint id="firstAnswer" />
      <div class="opts" role="group" aria-label={label('yourChoices')}>
        {step.options.map((o) => {
          const l = o.lab, d = data.options[l];
          return (
            <button type="button" class="opt" key={l} data-lab={l} aria-pressed={sel === l} onClick={() => setSel(l)}>
              <div class="opt-top">
                <span class="opt-label">{d.label}</span>
                {/* Certain mode has no odds: the word is left out. */}
                {o.rolls && <span class={`odds ${oddsClass(o.p)}`} data-odds>{oddsWord(o.p)}</span>}
              </div>
              <span class="opt-backed" data-backers>{label('backedBy', { backers: d.backers })}</span>
              {o.cost > 0 && C.ui.labels.costsCapital && <span class="opt-cost" data-cost>{label('costsCapital', { n: o.cost })}</span>}
              {d.price && <span class="opt-price">{d.price}</span>}
              {sel === l && <span class="opt-case" data-case>{d.case}</span>}
            </button>
          );
        })}
      </div>
      <Dock><Btn id="decide" disabled={!sel} onClick={() => sel && onDecide(sel)}>{sel ? label('decide') : label('chooseAnswer')}</Btn></Dock>
    </>
  );
}

export function Debate({ step, world, onDecide }: { step: CardStep; world?: World; onDecide: (l: Label) => void }) {
  const d = C.decisions[step.id], hook = d.news;
  const notes = world ? linesThatHold(d.cardLines, world.D, world.hist) : [];
  const ctx = d.context && step.ctxKey ? d.context[step.ctxKey] : null;
  return (
    <section class="card" data-debate={step.id}>
      <Picture slot={`debate-${step.id}`} />
      <div class="meta"><span class="tag">{trendTitleOf[step.id] ?? label('debateTag')}</span><span>{yearsOf(step.era)}</span></div>
      <h2>{d.ask}</h2>
      <p class="why">{d.why}</p>
      {ctx && <p class="ctx">{ctx}</p>}
      {notes.map((t, i) => <p class="ctx" key={i} data-block="remember">{t}</p>)}
      {/* The news line is optional (a game's decisions may have none). */}
      {hook?.text && (
        <div class="news">
          <span class="news-head">{label('inTheNews')}</span>
          <span>{hook.text}</span>
          <span class="src">{hook.source}{hook.asOf ? `, ${hook.asOf}` : ''}</span>
          {hook.thin && <span class="thin">{label('thinEvidence')}</span>}
        </div>
      )}
      <Options key={step.id} step={step} data={d} onDecide={onDecide} />
    </section>
  );
}

export function EventCard({ step, world, onDecide }: { step: EventStep; world?: World; onDecide: (l: Label) => void }) {
  const ev = C.decisions[step.id];
  const notes = world ? linesThatHold(ev.cardLines, world.D, world.hist) : [];
  return (
    <section class="card" data-event={step.id}>
      <Picture slot={`event-${step.id}`} />
      <div class="meta"><span class={`tag ${step.kind}`}>{ev.kindLabel}</span><span>{yearsOf(step.era)}</span></div>
      <h2>{ev.title}</h2>
      <p>{ev.setup}</p>
      <p class={`shock ${step.kind === 'luck' ? 'luck' : ''}`}>{ev.shock}</p>
      {notes.map((t, i) => <p class="ctx" key={i} data-block="remember">{t}</p>)}
      <p class="ask-respond">{label('howRespond')}</p>
      <Options key={step.id} step={step} data={ev} onDecide={onDecide} />
    </section>
  );
}

// ---------------------------------------------------------------- roll
export function Roll({ res, data, onDone }: { res: ChoiceResult; data: any; onDone: () => void }) {
  const reduce = reducedMotion();
  const marker = useRef<HTMLElement>(null);
  // While the first-roll hint shows, wait for a tap instead of moving on by itself.
  const [waitForTap] = useState(() => !hintSeen('firstRoll'));
  const p = res.p, pp = (1 - p) * res.ps, pf = 1 - p - pp;
  useEffect(() => {
    const m = marker.current;
    if (m) {
      if (reduce) m.style.left = `${res.u! * 100}%`;
      else requestAnimationFrame(() => requestAnimationFrame(() => { m.style.left = `${res.u! * 100}%`; }));
    }
    if (waitForTap) return;
    const t = setTimeout(onDone, reduce ? 300 : 1900);
    return () => clearTimeout(t);
  }, []);
  return (
    <section class="card roll" data-screen="roll">
      <div class="meta"><span class="tag">{label('rollTag')}</span></div>
      <h2>{data.options[res.lab].label}</h2>
      <p class="why">{label('rollHelp')}</p>
      <Hint id="firstRoll" />
      <div class="track" aria-hidden="true">
        <span class="s" style={{ width: `${p * 100}%` }} /><span class="p" style={{ width: `${pp * 100}%` }} /><span class="f" style={{ width: `${pf * 100}%` }} />
        <i class={`marker ${reduce ? 'instant' : ''}`} ref={marker} />
      </div>
      <div class="legend"><span>{label('rollSuccess')}</span><span>{label('rollPartial')}</span><span>{label('rollFailure')}</span></div>
      <Dock><Btn id="roll-next" onClick={onDone}>{label('next')}</Btn></Dock>
    </section>
  );
}

// ---------------------------------------------------------------- outcome
// The outcome (session 6, D1): headline, story, what changed, why it went this way, what it sets up, capital.
// opt: the option as the engine offered it (its second-look shift and condition); the step on screen by default.
export function Outcome({ res, engine, onNext, opt }: { res: ChoiceResult; engine: Engine; onNext: () => void; opt?: Pick<Option, 'shift' | 'cond'> }) {
  const data = C.decisions[res.id];
  const o = data.options[res.lab], told = o.outcomes[res.out];
  const extra = extraLine(told, res.before, engine.st.hist.slice(0, -1));
  const step = engine.current();
  const offered = opt ?? ((step.t === 'card' || step.t === 'event') && step.id === res.id ? step.options.find((x) => x.lab === res.lab) : undefined);
  const changes = biggestChanges(res.before, res.after), moves = clusterMoves(res.before, res.after);
  const why = whyLines(res, oddsWord, offered?.shift ?? 0, offered?.cond ?? null);
  const sets = res.kind === 'card' ? setsUp(res.id, res.lab, res.out) : null;
  const U = C.ui.outcome;
  const K = C.capital;
  // A half win that costs nothing has its own line where the game gives one (capital.hold_partial).
  const capTxt = res.capDelta <= -CAP.fail ? K.lose_fail : res.capDelta < 0 ? K.lose_partial : res.capDelta > 0 ? K.gain_win : res.out === 'partial' && !res.auto ? K.hold_partial ?? '' : '';
  const lowWarn = !res.lostNow && engine.st.cap <= CAP.fail && engine.st.cap > 0;
  return (
    <section class="card" data-outcome={res.out}>
      <Picture slot={`${res.kind === 'card' ? 'debate' : 'event'}-${res.id}`} outcome={CERTAIN ? null : res.out} alone={res.role === 'alone'} />
      <div class="meta">
        <span class="tag">{res.kind === 'card' ? (trendTitleOf[res.id] ?? label('debateTag')) : data.kindLabel}</span>
        <span>{o.label}</span>
      </div>
      {!CERTAIN && <div class={`out-head out-${res.out}`} role="status">{C.ui.outcomeHeads[res.out]}</div>}
      {told.headline && <h2 class="out-headline">{told.headline}</h2>}
      {told.story && <p class="lede">{told.story}</p>}
      {extra && <p class="lede extra">{extra}</p>}
      <section class="out-block" data-block="changed">
        <h3 class="h3">{label('whatChanged')}</h3>
        {changes.length ? <ul class="changes">{changes.map((c) => <li key={c.k} class={c.d > 0 ? 'up' : 'down'}><span aria-hidden="true">{c.d > 0 ? '▲' : '▼'}</span> {c.line}</li>)}</ul> : <p class="why">{U.nothingChanged}</p>}
        <div class="strip mini" aria-hidden="true">
          {moves.map((m) => (
            <div class={`cl st-${clusterState(m.v)}`} key={m.id}>
              <div class="cl-top"><span>{m.short}</span><span class={`arrow ${m.dir}`}>{m.dir === 'up' ? '▲' : m.dir === 'down' ? '▼' : '–'}</span></div>
              <div class="bar"><i style={{ width: `${Math.round(((m.v - 1) / 4) * 100)}%` }} /></div>
            </div>
          ))}
        </div>
      </section>
      {why.length > 0 && (
        <section class="out-block" data-block="why">
          <h3 class="h3">{U.whyHeading}</h3>
          <p>{why.join(' ')}</p>
        </section>
      )}
      {sets && (
        <section class="out-block" data-block="sets">
          <h3 class="h3">{U.setsUpHeading}</h3>
          <p>{fill(U.setsUp, { ask: sets.ask })} {sets.line}</p>
        </section>
      )}
      {capTxt && model.params.capitalOn !== false && <div class="capline"><span>{capTxt}</span><Pips cap={engine.st.cap} /></div>}
      <Hint id="firstCapital" when={res.capDelta !== 0} />
      {lowWarn && <p class="warnbox">{K.low}</p>}
      <Dock><Btn id="cont" onClick={onNext}>{res.lostNow ? label('continue') : label('next')}</Btn></Dock>
    </section>
  );
}

// ---------------------------------------------------------------- lost seat
export function Lost({ onSee }: { onSee: () => void }) {
  const K = C.capital;
  return (
    <section class="card" data-screen="lost">
      <div class="meta"><span class="tag surprise">{label('seatLostTag')}</span></div>
      <h2>{K.lost_title}</h2>
      <p class="lede">{K.lost_text}</p>
      <Dock><Btn id="see" onClick={onSee}>{label('seeWhereWorldEnded')}</Btn></Dock>
    </section>
  );
}

// ---------------------------------------------------------------- era recap
export function Recap({ step, world, onNext }: { step: Extract<Step, { t: 'recap' }>; world?: World; onNext: () => void }) {
  const last = step.era === ROUNDS;
  return (
    <section class="card" data-screen="recap">
      <div class="meta"><span class="tag">{label('eraOver', { years: yearsOf(step.era) })}</span></div>
      <h2>{last ? label('lastDecisions') : label('whereWorldStands')}</h2>
      <div class="panel plain">
        {C.clusters.clusters.map((cl: any) => {
          const v = avg(step.before, cl.dials), tr = trendOf(v - avg(step.start, cl.dials)), s = clusterState(v);
          return (
            <div class="row" key={cl.id}>
              <div class="row-head"><span>{cl.name}</span><span class={`st-word ${s}`}>{s} <span class={`arrow ${tr.dir}`} aria-label={tr.word}>{tr.sym}</span></span></div>
            </div>
          );
        })}
      </div>
      <p class="why">{(world && linesThatHold(C.eras.eras[step.era - 1]?.recap, world.D, world.hist).join(' ')) || label('eraRecapNote')} {step.refill ? C.capital.gain_era : ''}</p>
      <Dock><Btn id="cont" onClick={onNext}>{last ? label('seeWorld2042') : label('startNextEra')}</Btn></Dock>
    </section>
  );
}

// ---------------------------------------------------------------- ending (the only place futures are named)
export function Ending({ engine, seed, onAgain }: { engine: Engine; seed: number; onAgain: () => void }) {
  const en = engine.ending();
  const E = C.ending, F = C.futures, S = E.story;
  const f = F[en.nearest];
  const lost = engine.st.lost;
  const luck = fill(E.luck, { w: en.wins, n: en.rolls, tail: E.luck_tails[en.luckTail] });
  const missing = missingTrendsLine(engine.st.hist);
  const ds = distances(en.D);
  const share = fill(E.share, { name: f.name });
  // The story ending (session 6, D2): the future's story, turning points, momentum, then the closest futures.
  const story = endingStory(en), turns = turningPoints(engine.st.hist), mo = momentum(engine), epi = epilogue(engine);
  const [copied, setCopied] = useState(false);
  const [showBox, setShowBox] = useState(false);
  const box = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { if (showBox) box.current?.select(); }, [showBox]);
  // The clipboard is missing over plain http (for example on a phone on the local network):
  // then show the text, selected, so the player can copy it by hand.
  const copy = () => {
    const done = () => { setCopied(true); setTimeout(() => setCopied(false), 1800); };
    try {
      if (!navigator.clipboard) throw new Error('no clipboard');
      navigator.clipboard.writeText(share).then(done, () => setShowBox(true));
    } catch { setShowBox(true); }
  };
  return (
    <section class="card ending" data-screen="ending">
      <Picture slot={`ending-${en.nearest}`} />
      <div class="meta"><span class="tag">{label('endTag')}</span>{lost && <span class="tag surprise">{label('seatLostAutopilot')}</span>}</div>
      <p class="kicker">{fill(E.nearest, { name: '' }).trim()}</p>
      <h1 class="end-name">{f.name}</h1>
      <p class="lede">{f.tagline} <strong class="pct-big">{pctMatch(en.ds[en.nearest])}%</strong></p>
      <h2 data-ending-kind={en.kind}>{story.headline}</h2>
      <Reveal text={story.text} />
      <ul class="feel">{f.feel.map((x: string) => <li key={x}>{x}</li>)}</ul>
      {epi && (
        <section class="out-block" data-block="epilogue">
          <h2 class="h3">{S.lost.heading}</h2>
          <p>{epi.join(' ')}</p>
        </section>
      )}
      {turns.length > 0 && (
        <section class="out-block" data-block="turning">
          <h2 class="h3">{S.turningHeading}</h2>
          <ol class="turns">{turns.map((t) => <li key={t.id}><small>{yearsOf(t.era)} · {t.title}</small><br />{t.legacy}</li>)}</ol>
        </section>
      )}
      {/* Momentum needs something that moves between rounds: drift, or a mood. */}
      {(Object.keys(model.params.drift ?? {}).length > 0 || MOODS) && (
        <section class="out-block" data-block="heading">
          <h2 class="h3">{S.momentum.heading}</h2>
          <p class="momentum-note">{S.momentum.note}</p>
          <p>{mo.lines.join(' ')} {mo.change}</p>
        </section>
      )}
      <div class="matches out-block" aria-label={label('howCloseEach')}>
        <h2 class="h3">{label('howCloseEach')}</h2>
        {en.order.map((n, i) => (
          <div class={`m-row ${i === 0 ? 'top' : ''}`} key={n}>
            <div class="m-head"><span>{F[n].name}</span><span class="pct">{pctMatch(ds[n])}%</span></div>
            <div class="bar"><i style={{ width: `${pctMatch(ds[n])}%` }} /></div>
            <span class="m-tag">{F[n].tagline}</span>
          </div>
        ))}
      </div>
      {missing && <p class="missing" data-missing>{missing}</p>}
      <details>
        <summary>{label('yourDecisions')}</summary>
        <div class="log">
          {engine.st.hist.map((h, i) => {
            const d = C.decisions[h.id];
            return (
              <div key={i}>
                <i class={h.rolled ? h.out : ''} />
                <span>
                  <small>{yearsOf(h.era)}{h.auto ? label('onAutopilot') : ''}</small><br />
                  {h.kind === 'card' ? d.ask : d.title}<br />
                  <small>{d.options[h.lab].label}{h.rolled ? ` – ${C.ui.outcomeHeads[h.out]}` : ''}</small>
                </span>
              </div>
            );
          })}
        </div>
      </details>
      <details>
        <summary>{label('dialByDial')}</summary>
        <div class="dial-rows">
          {en.D.map((v, i) => (
            <div class="dial-row" key={i}>
              <span>{C.dials[i + 1].name}</span><span>{dialWord(i + 1, v)}</span>
              <div class={`bar st-${clusterState(v)}`}><i style={{ width: `${((v - 1) / 4) * 100}%` }} /></div>
            </div>
          ))}
        </div>
      </details>
      {en.rolls > 0 && <p>{luck}</p>}
      <p class="note">{E.note} <span data-seed={seed}>{label('gameNumber', { seed })}</span></p>
      {showBox && <textarea class="copybox" id="share-text" rows={3} readOnly ref={box} aria-label={label('copyResult')} value={share} />}
      <Dock>
        <Btn id="copy" ghost onClick={copy}>{copied ? label('copied') : label('copyResult')}</Btn>
        <Btn id="again" onClick={onAgain}>{E.replay}</Btn>
      </Dock>
    </section>
  );
}
