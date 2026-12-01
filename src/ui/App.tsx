// Game flow: title, story, then the engine's steps (brief, debate, event, roll, outcome, recap), lost seat, ending.
import { useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { content } from '../content/index.ts';
import { model, type ChoiceResult, type Label } from '../engine/index.ts';
import { checkSave, clearSave, newSeed, resume, seedFromHash, Session } from '../game/session.ts';
import { reducedMotion } from '../game/format.ts';
import { Hud, StatusStrip } from './parts.tsx';
import { WorldView } from './visuals.tsx';
import { FACILITATOR, Facilitator } from './facilitator.tsx';
import { biggestChanges } from '../game/explain.ts';
import { Brief, Debate, Ending, EventCard, Lost, Outcome, Recap, Roll, Story, Title } from './screens.tsx';

type Phase = 'title' | 'story' | 'play' | 'roll' | 'outcome' | 'lost' | 'end';

export function App() {
  const [saved, setSaved] = useState(() => { const s = checkSave(); if (s.kind === 'stale') clearSave(); return s; });
  const hashSeed = useMemo(() => seedFromHash(location.hash), []);
  // #seed=N starts that game, unless a save of the same game exists (then the title offers Continue).
  const startSeeded = hashSeed !== null && !(saved.kind === 'ok' && saved.save.seed === hashSeed);
  const [phase, setPhase] = useState<Phase>(startSeeded ? 'story' : 'title');
  const [session, setSession] = useState<Session | null>(() => {
    if (!startSeeded) return null;
    clearSave();
    return new Session(hashSeed!);
  });
  const [res, setRes] = useState<ChoiceResult | null>(null);
  const [, setTick] = useState(0);
  const rerender = () => setTick((t) => t + 1);

  // A new screen: scroll to the top and move keyboard and screen-reader focus to its heading, so the next
  // Tab lands in the new content. Focus stays put if the player is using the status strip.
  const first = useRef(true);
  // Before paint, so a key pressed on the new screen never races the focus move.
  useLayoutEffect(() => {
    try { window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' }); } catch { window.scrollTo(0, 0); }
    if (first.current) { first.current = false; return; }
    const active = document.activeElement;
    if (active && active !== document.body && !document.getElementById('stage')?.contains(active) && document.contains(active)) return;
    const h = document.querySelector<HTMLElement>('#stage h1, #stage h2, #stage .out-head');
    if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }, [phase, session?.engine.st.si, session?.engine.st.era, session?.engine.st.hist.length]);

  const canContinue = saved.kind === 'ok' && !session;

  const startNew = () => {
    clearSave();
    setSession(new Session(hashSeed ?? newSeed()));
    setPhase('story');
  };
  const doContinue = () => {
    if (saved.kind !== 'ok') return;
    const s = resume(saved.save);
    if (!s) { clearSave(); startNew(); return; }
    setSession(s);
    if (s.last?.lostNow) setPhase('lost');
    else toPlay(s);
  };
  const toPlay = (s: Session) => {
    if (s.engine.current().t === 'end') { clearSave(); setPhase('end'); } else setPhase('play');
    rerender();
  };
  const advance = () => { session!.engine.advance(); toPlay(session!); };
  const decide = (lab: Label) => {
    const r = session!.choose(lab);
    setRes(r);
    setPhase(r.u === null ? 'outcome' : 'roll');
  };
  const afterOutcome = () => {
    if (res?.lostNow) { setPhase('lost'); return; }
    setRes(null);
    advance();
  };
  const seeEnding = () => { session!.engine.advance(); session!.engine.autoFinish(); clearSave(); setPhase('end'); };
  const again = () => { clearSave(); history.replaceState(null, '', location.pathname + location.search); setSaved({ kind: 'none' }); setSession(null); setRes(null); setPhase('title'); };

  const eng = session?.engine;
  const D = eng ? eng.st.D : model.dials.start;
  const showHud = eng && (phase === 'play' || phase === 'roll' || phase === 'outcome' || phase === 'lost');
  // On an era recap the world replays the era as a time-lapse, from its start to now.
  const curStep = eng && phase === 'play' ? eng.current() : null;
  const replayFrom = curStep?.t === 'recap' ? curStep.start : undefined;

  let screen = null;
  if (phase === 'title') screen = <Title canContinue={canContinue} cleared={saved.kind === 'stale'} onContinue={doContinue} onNew={startNew} />;
  else if (phase === 'story') screen = <Story onDone={() => toPlay(session!)} />;
  else if (phase === 'roll' && res) screen = <Roll key={eng!.st.hist.length} res={res} data={content.decisions[res.id]} onDone={() => setPhase('outcome')} />;
  else if (phase === 'outcome' && res) screen = <Outcome key={eng!.st.hist.length} res={res} engine={eng!} onNext={afterOutcome} />;
  else if (phase === 'lost') screen = <Lost onSee={seeEnding} />;
  else if (phase === 'end' && eng) screen = <Ending engine={eng} seed={session!.seed} onAgain={again} />;
  else if (phase === 'play' && eng) {
    const cur = eng.current();
    const world = { D: eng.st.D, hist: eng.st.hist };
    if (cur.t === 'brief') screen = <Brief key={`b${cur.era}`} step={cur} D={eng.st.D} world={world} onGo={advance} />;
    else if (cur.t === 'card') screen = <Debate key={`c${cur.id}`} step={cur} world={world} onDecide={decide} />;
    else if (cur.t === 'event') screen = <EventCard key={`e${cur.id}`} step={cur} world={world} onDecide={decide} />;
    else if (cur.t === 'recap') screen = <Recap key={`r${cur.era}`} step={cur} world={world} onNext={advance} />;
  }

  return (
    <div id="layout" data-phase={phase} class={content.images?.['world-scene'] ? undefined : 'no-world'}>
      <header id="left">
        {phase !== 'title' && <h1 class="sr-only">{content.ui.title}</h1>}
        {showHud && <Hud engine={eng!} />}
        {/* The story and the ending have their own pictures, so the world scene steps aside there. */}
        {/* On an outcome, the cues of the two biggest changes get a spotlight while the world moves. */}
        {phase !== 'story' && phase !== 'end' && content.images?.['world-scene'] && <WorldView D={D} replayFrom={replayFrom} alt={content.images['world-scene'].alt}
          focus={phase === 'outcome' && res ? biggestChanges(res.before, res.after, 2).map((c) => c.k) : undefined} />}
        {showHud && <StatusStrip D={D} refD={eng!.st.eraStartD.length ? eng!.st.eraStartD : D} era={eng!.st.era} />}
      </header>
      <main id="stage" data-key={`${phase}:${eng?.st.era ?? 0}:${eng?.st.si ?? 0}:${eng?.st.hist.length ?? 0}`}>{screen}
        {FACILITATOR && eng && phase !== 'story' && phase !== 'end' && <Facilitator engine={eng} step={curStep} />}</main>
    </div>
  );
}
