// The world scene, paper-cut style (session 3, C3). Every one of the 16 dials has at least one visible
// cue (docs/world-scene.md). Pure drawing from the dials: no text, colours from art.css.
import { useId } from 'preact/hooks';
import { clip } from '../engine/index.ts';
import { C, Fire, Smoke } from './motifs.tsx';

// Dial value 1..5 to 0..1.
const n = (D: number[], k: number) => clip((D[k - 1] - 1) / 4, 0, 1);
// Mix two CSS colours by t (0 = a, 1 = b). Uses CSS color-mix() where the browser has it (Safari 16.2+,
// Chrome 111+, Firefox 113+); elsewhere it reads the theme's colours and mixes them here.
const HAS_COLOR_MIX = typeof CSS === 'undefined' || CSS.supports('color', 'color-mix(in srgb, red 50%, blue)');
function resolve(c: string): number[] {
  const v = c.startsWith('var(') ? getComputedStyle(document.documentElement).getPropertyValue(c.slice(4, -1)).trim() : c;
  const h = v.startsWith('#') && v.length === 4 ? `#${v[1]}${v[1]}${v[2]}${v[2]}${v[3]}${v[3]}` : v;
  return /^#[0-9a-f]{6}$/i.test(h) ? [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) : [128, 128, 128];
}
const mix = (a: string, b: string, t: number) => {
  const k = clip(t, 0, 1);
  if (HAS_COLOR_MIX) return `color-mix(in srgb, ${b} ${Math.round(k * 100)}%, ${a})`;
  const x = resolve(a), y = resolve(b);
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * k)).join(',')})`;
};

const BLDS: [number, number, number][] = [[150, 24, 46], [178, 20, 34], [222, 26, 52], [252, 22, 40], [278, 28, 58], [310, 20, 36]];

// time: 0 dawn .. 0.5 midday .. 1 dusk (era cards). focus: dials whose cue gets a spotlight (an outcome's changes).
export interface WorldProps { D: number[]; time?: number; focus?: number[] }

// Where each dial's cue sits in the 400 x 225 picture (docs/world-scene.md): [cx, cy, rx, ry].
export function spotZone(k: number, D: number[]): [number, number, number, number] {
  const tower = 46 + (1 - n(D, 16)) * 104, coping = n(D, 9);
  const Z: Record<number, [number, number, number, number]> = {
    1: [110, 38, 92, 22], 2: [262, 156, 140, 14], 3: [370, 100, 34, 20], 4: [345, 112, 36, 28], 5: [345, 126, 38, 30],
    6: [240, 128, 80, 30], 7: [58, 82, 56, 26], 8: [330, 54, 30, 30], 9: [200, 201 - coping * 11, 196, 10], 10: [68, 172, 66, 16],
    11: [296, 181, 62, 10], 12: [188, 171, 46, 13], 13: [179, 168 - tower * 0.5, 20, 14], 14: [86, 122, 34, 34],
    15: [366, 164, 22, 18], 16: [208, 154 - tower / 2, 18, tower / 2 + 4],
  };
  return Z[k];
}

export function World({ D, time, focus }: WorldProps) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const calm = Math.pow(n(D, 1), 0.7), trade = n(D, 2), wars = n(D, 3), rules = n(D, 4), ai = n(D, 5), energy = n(D, 6),
    clean = n(D, 7), climate = n(D, 8), coping = n(D, 9), shares = n(D, 10), ageing = n(D, 11), trust = n(D, 12),
    info = n(D, 13), inst = n(D, 14), shock = n(D, 15), spread = n(D, 16);
  const mood = (calm + wars) / 2;                          // the sky: calm and peace (trust shows in the park)
  const water = 206 - (1 - climate) * 20;                  // sea rises as climate stability falls
  const wall = 200 - coping * 22;                          // top of the sea wall rises with coping
  const flood = clip((wall - water) / 10, 0, 1);           // water over the wall: the low town floods
  const tower = 46 + (1 - spread) * 104;                  // one tower dominates when power is concentrated
  const sky1 = mix('#4F4658', C.sky1, mood), sky2 = mix('#9C7B68', C.sky2, mood);
  // Era cards: dawn is cool blue, midday clear, dusk warm orange.
  const tint = time === undefined ? null : time < 0.5 ? mix('#A9BDF2', '#FFFFFF', time * 2) : mix('#FFFFFF', '#F07A3C', (time - 0.5) * 2);
  return (
    <svg viewBox="0 0 400 225" aria-hidden="true" focusable="false" class="world-svg">
      <defs>
        <linearGradient id={`k${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color={sky1} /><stop offset="1" stop-color={sky2} /></linearGradient>
        <filter id={`s${id}`} x="-10%" y="-10%" width="120%" height="140%"><feDropShadow dx="0" dy="2.5" stdDeviation="2" flood-color="var(--art-shadow)" /></filter>
      </defs>
      <rect width="400" height="225" fill={`url(#k${id})`} />
      {/* 8 climate stability: sun turns hot and hazy; heat haze band */}
      <circle cx="330" cy="54" r={34} fill={C.light} opacity={0.15 + mood * 0.2} />
      <circle cx="330" cy="54" r="17" fill={mix(C.red2, C.light, 0.35 + climate * 1.3)} opacity={0.45 + mood * 0.55} />
      <rect y="70" width="400" height="40" fill={C.amber} opacity={clip(0.5 - climate, 0, 1) * 0.3} />
      {/* 1 calm between big powers: storm clouds and lightning */}
      {[[60, 40, 1], [170, 28, 0.6], [250, 46, 0.3]].map(([x, y, k], i) => (
        <g key={i} opacity={clip((1 - calm) * 1.4 - k * 0.5 + 0.3, 0, 1)}>
          <ellipse cx={x} cy={y} rx="34" ry="11" fill={C.smoke} /><ellipse cx={x + 20} cy={y - 7} rx="22" ry="10" fill={C.smoke} /><ellipse cx={x - 18} cy={y - 5} rx="18" ry="8" fill={C.smoke} />
          {i === 0 && calm < 0.25 && <path d={`M${x + 4} ${y + 8} l-8 14 h8 l-6 14`} stroke={C.light} stroke-width="2.5" fill="none" />}
        </g>
      ))}
      {/* 3 wars contained: fires and smoke on the far horizon */}
      {[[372, 104], [392, 110], [350, 112]].map(([x, y], i) => wars < 0.75 - i * 0.25 ? <g key={i}><Smoke x={x} y={y - 18} n={3} /><Fire x={x} y={y} s={0.6} /></g> : null)}
      {/* far hills; 7 cutting emissions: turbines or smokestacks */}
      <path d="M0 116 Q70 82 150 102 T300 98 T400 106 V225 H0Z" fill={mix(C.grey, C.ground2, mood)} filter={`url(#s${id})`} />
      {[20, 46, 72, 98].map((x, i) => clean > 0.2 + i * 0.2 ? (
        <g key={x}><path d={`M${x - 1.5} ${100 - (i % 2) * 6} L${x - 0.6} ${66} h1.2 L${x + 1.5} ${100 - (i % 2) * 6}Z`} fill={C.white} /><g transform={`translate(${x} 66)`}>{[0, 120, 240].map((a) => <path key={a} d="M0 0 l-2 -1.5 l2 -16 l2 16Z" fill={C.white} transform={`rotate(${a + x})`} />)}</g></g>
      ) : null)}
      {[[40, 92], [62, 96]].map(([x, y], i) => clean < 0.6 - i * 0.25 ? <g key={i}><rect x={x} y={y - 26} width="8" height="26" fill={C.ink2} /><Smoke x={x + 4} y={y - 34} n={3} /></g> : null)}
      {/* near hill */}
      <path d="M0 150 Q100 122 200 140 T400 134 V225 H0Z" fill={mix(C.grey, C.ground, mood)} filter={`url(#s${id})`} />
      <g filter={`url(#s${id})`}>
        {/* 14 institutions able to act: the domed hall, whole or under scaffolding */}
        <g>
          <path d="M64 120 a22 22 0 0 1 44 0Z" fill={C.card2} /><rect x="58" y="120" width="56" height="34" fill={C.card} />
          {[0, 1, 2, 3].map((i) => <rect key={i} x={64 + i * 13} y="124" width="5" height="30" fill={C.card2} />)}
          <path d="M86 98 v-16" stroke={C.ink} stroke-width="2" /><rect x="86" y={inst > 0.5 ? 82 : 92} width="12" height="7" fill={C.blue} />
          {inst < 0.45 && <g stroke={C.wood} stroke-width="2.5">{[0, 1, 2].map((i) => <path key={i} d={`M${60 + i * 26} 104 v50`} />)}{[0, 1, 2].map((i) => <path key={i} d={`M56 ${112 + i * 14} h60`} />)}</g>}
        </g>
        {/* 5 speed AI spreads: data centre blocks; 4 rules for AI: a steady green light or red warning and loose drones */}
        <g>
          {Array.from({ length: 1 + Math.round(ai * 3) }, (_, i) => <g key={i}><rect x={330 - i * 4} y={136 - i * 10} width="40" height="18" rx="3" fill={C.ink2} />{[0, 1, 2].map((r) => <rect key={r} x={334 - i * 4 + r * 12} y={141 - i * 10} width="8" height="3" fill="#7FE0B0" opacity={0.4 + ai * 0.6} />)}</g>)}
          <circle cx="350" cy={128 - Math.round(ai * 3) * 10} r="4" fill={rules > 0.5 ? '#7FE0B0' : C.red} />
          {rules < 0.45 && [[300, 84], [318, 72], [360, 78]].map(([x, y], i) => <g key={i} opacity={clip((0.45 - rules) * 3 - i * 0.3, 0, 1)}><rect x={x - 5} y={y - 1.5} width="10" height="3" rx="1.5" fill={C.ink} /><path d={`M${x - 9} ${y - 3} h6 M${x + 3} ${y - 3} h6`} stroke={C.ink} stroke-width="1.5" /></g>)}
        </g>
        {/* 16 power not concentrated: the skyline, with one tower that grows as power concentrates; 6 access to energy: lit windows */}
        {BLDS.map(([x, w, h], b) => (
          <g key={x}>
            <rect x={x} y={154 - h} width={w} height={h} rx="4" fill={C.card} />
            {Array.from({ length: Math.floor((h - 8) / 11) }, (_, r) => [0, 1].map((c) => <rect key={`${r}${c}`} x={x + 4 + c * (w - 12)} y={160 - h + r * 11} width="4" height="5" fill={C.light} opacity={((r * 5 + c * 3 + b * 2) % 10) / 10 < energy ? 0.95 : 0} />))}
            {shock < 0.35 && b % 2 === 0 && <path d={`M${x + w / 2} ${154 - h} l-3 8 l5 6 l-4 9`} stroke={C.ink} stroke-width="1.5" fill="none" />}
          </g>
        ))}
        <g>
          <rect x="196" y={154 - tower} width="24" height={tower} rx="4" fill={mix(C.card, C.gold, 1 - spread)} />
          {Array.from({ length: Math.floor((tower - 8) / 11) }, (_, r) => <rect key={r} x="205" y={160 - tower + r * 11} width="6" height="5" fill={C.light} opacity={(r % 4) / 4 < energy ? 0.95 : 0} />)}
          {/* 13 reliable information: a big screen, clear or full of static */}
          <rect x="166" y={160 - tower * 0.5} width="26" height="17" rx="2" fill={C.ink} />
          {info > 0.5 ? <path d={`M170 ${172 - tower * 0.5} h6 v-6 h6 v4 h6`} stroke="#7FE0B0" stroke-width="2" fill="none" /> : <path d={`M169 ${166 - tower * 0.5} l4 6 l4 -6 l4 6 l4 -6 l4 6 M169 ${172 - tower * 0.5} l4 -4 l5 6 l4 -6 l5 4`} stroke={C.red2} stroke-width="1.5" fill="none" />}
        </g>
        {/* 15 shock resistance: stockpile silos, full or empty */}
        {[0, 1].map((i) => <g key={i}><rect x={350 + i * 18} y="150" width="14" height="28" rx="7" fill={C.card2} /><rect x={350 + i * 18} y={150 + 28 * (1 - shock)} width="14" height={28 * shock} rx="7" fill={C.amber} /></g>)}
      </g>
      {/* 2 open trade and travel: a city wall rises as trade closes ("walls up") */}
      {trade < 0.6 && (() => { const h = (0.6 - trade) * 46; return (
        <g filter={`url(#s${id})`}><rect x="124" y={156 - h} width="276" height={h + 2} fill={C.ink2} />
          {Array.from({ length: 23 }, (_, i) => <rect key={i} x={124 + i * 12} y={150 - h} width="7" height="7" fill={C.ink2} />)}
          {h > 8 && <rect x="226" y={164 - h} width="14" height={h - 6} rx="6" fill={C.ink} />}</g>
      ); })()}
      {/* low town: 10 who shares the gains: tidy houses or patched shacks */}
      <g filter={`url(#s${id})`}>
        {[0, 1, 2, 3, 4].map((i) => {
          const x = 8 + i * 26, good = shares > i / 5;
          return <g key={i}><rect x={x} y="168" width="20" height="16" fill={good ? C.card : C.grey} /><path d={`M${x - 3} 168 L${x + 10} ${good ? 158 : 162} L${x + 23} 168Z`} fill={good ? C.red : C.wood} />{!good && <rect x={x + 3} y="172" width="7" height="4" fill={C.card2} transform={`rotate(-12 ${x + 6} 174)`} />}<rect x={x + 12} y="172" width="4" height="5" fill={C.light} opacity={energy > i / 5 ? 1 : 0} /></g>;
        })}
      </g>
      {/* 12 trust: people in the park, or empty barriers */}
      <g>
        {trust > 0.4 ? Array.from({ length: Math.round(trust * 6) }, (_, i) => <g key={i}><circle cx={150 + i * 13} cy="166" r="3" fill={C.ink2} /><rect x={147 + i * 13} y="169" width="6" height="9" rx="3" fill={i % 2 ? C.blue : C.red2} /></g>)
          : <g>{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={146 + i * 16} y="162" width="3" height="18" fill={C.ink} />)}<path d="M146 164 h83 M146 170 h83 M146 176 h83" stroke={C.ink} stroke-width="1.2" opacity=".7" /><path d={Array.from({ length: 10 }, (_, k) => `M${148 + k * 8} 164 l8 12 M${156 + k * 8} 164 l-8 12`).join(' ')} stroke={C.ink} stroke-width=".8" opacity=".5" /></g>}
      </g>
      {/* 11 ageing and migration: a train bringing workers, with carriages by the balance */}
      <g>
        <rect x="0" y="186" width="400" height="2" fill={C.ink2} opacity=".6" />
        <rect x="236" y="176" width="22" height="10" rx="3" fill={C.red} />
        {Array.from({ length: Math.round(ageing * 4) }, (_, i) => <rect key={i} x={260 + i * 20} y="178" width="18" height="8" rx="2" fill={C.card2} />)}
      </g>
      {/* 9 coping with climate harm: the sea wall; the town floods when the sea is higher */}
      <rect x="0" y={wall} width="400" height={204 - wall} fill={C.card2} />
      <rect x="0" y={wall} width="400" height="2.5" fill={C.ink2} opacity=".5" />
      <rect y={water} width="400" height={225 - water} fill={mix(C.steel, C.blue, mood)} opacity=".95" />
      <path d={`M0 ${water} q25 -4 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0`} stroke={C.white} stroke-opacity=".4" fill="none" />
      {/* the low town floods when the sea is over the wall */}
      <path d={`M0 ${184 - flood * 12} q35 -4 70 0 t70 0 v${30} h-140Z`} fill={C.blue} opacity={flood * 0.85} />
      {/* 2 open trade and travel: the bridge whole or broken, and ships */}
      <g filter={`url(#s${id})`} fill={C.ink}>
        {Array.from({ length: Math.round(trade * 3) }, (_, i) => <g key={i} transform={`translate(${40 + i * 130} ${Math.max(water, 206) + 8})`}><path d="M0 0 h40 l-6 7 h-28Z" fill={C.ink2} /><rect x="6" y="-7" width="10" height="7" fill={C.red} /><rect x="18" y="-7" width="10" height="7" fill={C.blue} /></g>)}
        {[0, 1].map((k) => { const g = (1 - trade) * 26, x0 = k ? 200 + g : -10 - g, piv = k ? 200 + g : 200 - g; return <g key={k} transform={`rotate(${(k ? -1 : 1) * (1 - trade) * 4} ${piv} 200)`}><rect x={x0} y="198" width="210" height="4" rx="2" />{[0, 1, 2, 3].map((p) => <rect key={p} x={x0 + 24 + p * 52} y="202" width="3" height="10" />)}</g>; })}
      </g>
      {tint && <rect width="400" height="225" fill={tint} style={{ mixBlendMode: 'multiply' }} opacity=".5" />}
      {/* Spotlight on the cues an outcome changed: a soft glow and a ring (a plain ring under reduced motion). */}
      {focus?.map((k) => { const [cx, cy, rx, ry] = spotZone(k, D); return (
        <g key={k} class="spot" data-spot={k}>
          <ellipse cx={cx} cy={cy} rx={rx + 4} ry={ry + 4} fill={C.light} opacity=".18" />
          <ellipse cx={cx} cy={cy} rx={rx + 4} ry={ry + 4} fill="none" stroke={C.light} stroke-width="2.5" />
        </g>
      ); })}
    </svg>
  );
}
