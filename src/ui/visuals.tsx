// Moving pictures and text: the animated world view, the line-by-line text reveal, and a progress hook.
// Speeds and styles come from content/ui.yaml (settings). Under reduced motion: plain crossfades.
import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { content } from '../content/index.ts';
import { World } from '../art/world.tsx';
import { reducedMotion } from '../game/format.ts';

const S = () => content.ui.settings ?? {};
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const lerpD = (a: number[], b: number[], t: number) => a.map((x, i) => x + (b[i] - x) * t);

// A value that runs from 0 to 1 over `ms` once mounted (at once under reduced motion).
export function useProgress(ms: number, key: unknown = null) {
  const [t, setT] = useState(() => (reducedMotion() ? 1 : 0));
  useEffect(() => {
    if (reducedMotion()) { setT(1); return; }
    setT(0);
    const start = performance.now(); let raf = 0;
    const tick = (now: number) => { const x = Math.min(1, (now - start) / ms); setT(x); if (x < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [key]);
  return t;
}

// The world scene. When the dials change it moves to the new state over settings.world.changeMs with a
// small camera push; with replayFrom it plays a time-lapse from that state (era recaps). Reduced motion:
// a crossfade from the old picture to the new one.
export function WorldView({ D, replayFrom, alt, focus }: { D: number[]; replayFrom?: number[]; alt: string; focus?: number[] }) {
  const W = S().world ?? {};
  const key = D.map((x) => x.toFixed(3)).join(',') + (replayFrom ? `|${replayFrom.join(',')}` : '');
  const [shown, setShown] = useState(D);
  const [prev, setPrev] = useState<number[] | null>(null);
  const [push, setPush] = useState(false);
  const last = useRef(D);
  useEffect(() => {
    const from = replayFrom ?? last.current, to = D;
    last.current = D;
    if (reducedMotion()) { setPrev(from); setShown(to); const t = setTimeout(() => setPrev(null), W.crossfadeMs ?? 400); return () => clearTimeout(t); }
    const ms = replayFrom ? W.timelapseMs ?? 2600 : W.changeMs ?? 1500;
    setPush(true);
    const start = performance.now(); let raf = 0;
    const tick = (now: number) => {
      const x = Math.min(1, (now - start) / ms);
      setShown(lerpD(from, to, ease(x)));
      if (x < 1) raf = requestAnimationFrame(tick); else setPush(false);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [key]);
  return (
    <figure class={`picture world ${push ? 'push' : ''}`} role="img" aria-label={alt} data-slot="world-scene">
      {prev && <div class="world-layer old"><World D={prev} /></div>}
      <div class={`world-layer ${prev ? 'new' : ''}`}><World D={shown} focus={focus} /></div>
    </figure>
  );
}

// Text that arrives one line (sentence) at a time. Tap or press a key on it to show it all.
export function Reveal({ text, class: cls = '', as = 'p' }: { text: string | string[]; class?: string; as?: 'p' | 'div' }) {
  const R = S().reveal ?? {};
  const lines = (Array.isArray(text) ? text : [text]).flatMap((t) => t.match(/[^.!?]+[.!?]+["')]?|\S[^.!?]*$/g) ?? [t]).map((l) => l.trim()).filter(Boolean);
  const [all, setAll] = useState(reducedMotion() || R.style === 'none');
  const Tag = as;
  return (
    <Tag class={`reveal ${all ? 'shown' : ''} reveal-${R.style ?? 'rise'} ${cls}`} onClick={() => setAll(true)}>
      {lines.map((l, i) => <span key={i} class="reveal-line" style={{ animationDelay: `${i * (R.lineDelayMs ?? 450)}ms` }}>{l} </span>)}
    </Tag>
  );
}

// A picture that crossfades or pans in when its key changes (story panels), with a gentle parallax:
// the picture and the text below it move by different amounts.
export function PanelStage({ k, children }: { k: string; children: ComponentChildren }) {
  const st = S().story ?? {};
  return <div key={k} class={`panel-stage enter-${reducedMotion() ? 'fade' : st.transition ?? 'pan'}`}>{children}</div>;
}
