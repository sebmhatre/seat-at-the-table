// Motif library for the paper-cut pictures (session 3, direction A). Each motif is a small group of
// flat shapes in a 240 x 150 picture. Colours come from CSS variables in art.css.
import type { ComponentChildren } from 'preact';
import { useId } from 'preact/hooks';

export const C = {
  bg: 'var(--art-bg)', bg2: 'var(--art-bg2)', sky1: 'var(--art-sky1)', sky2: 'var(--art-sky2)',
  ground: 'var(--art-ground)', ground2: 'var(--art-ground2)', ground3: 'var(--art-ground3)',
  card: 'var(--art-card)', card2: 'var(--art-card2)', ink: 'var(--art-ink)', ink2: 'var(--art-ink2)',
  red: 'var(--art-red)', red2: 'var(--art-red2)', amber: 'var(--art-amber)', gold: 'var(--art-gold)',
  blue: 'var(--art-blue)', blue2: 'var(--art-blue2)', wood: 'var(--art-wood)', light: 'var(--art-light)',
  white: 'var(--art-white)', grey: 'var(--art-grey)', steel: 'var(--art-steel)', smoke: 'var(--art-smoke)',
};

// 1 success, 0.5 half a win, 0 failure; null when no outcome is shown.
export type Done = number | null;

// A picture frame: background, optional ground, and a "cut card" layer with a soft shadow.
// Extra svg attributes (x, y, width, height, preserveAspectRatio) place a frame inside another picture.
export function Frame({ children, ground = true, bg = C.bg, back, ...box }: { children: ComponentChildren; ground?: boolean; bg?: string; back?: ComponentChildren; x?: number; y?: number; width?: number; height?: number; preserveAspectRatio?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <svg viewBox="0 0 240 150" aria-hidden="true" focusable="false" {...box}>
      <defs>
        <filter id={`s${id}`} x="-10%" y="-10%" width="120%" height="140%">
          <feDropShadow dx="0" dy="2.5" stdDeviation="2" flood-color="var(--art-shadow)" flood-opacity="1" />
        </filter>
      </defs>
      <rect width="240" height="150" fill={bg} />
      {back}
      {ground && <path d="M0 122 Q120 104 240 122 V150 H0Z" fill={C.ground} />}
      <g filter={`url(#s${id})`}>{children}</g>
    </svg>
  );
}

// ---------------------------------------------------------------- people's things
export const Table = ({ x, y, w = 76 }: { x: number; y: number; w?: number }) => (
  <g><rect x={x} y={y} width={w} height="8" rx="4" fill={C.ink} /><rect x={x + 8} y={y + 8} width="5" height={122 - y - 8} fill={C.ink} /><rect x={x + w - 13} y={y + 8} width="5" height={122 - y - 8} fill={C.ink} /></g>
);
export const Chair = ({ x, flip = false, fallen = false }: { x: number; flip?: boolean; fallen?: boolean }) => {
  const d = flip ? 'M0 0 h-7 v18 h-14 v20 h5 v-14 h11 v14 h5Z' : 'M0 0 h7 v18 h14 v20 h-5 v-14 h-11 v14 h-5Z';
  return <path d={d} fill={C.wood} transform={fallen ? `translate(${x + (flip ? -10 : 10)} 122) rotate(${flip ? -90 : 90})` : `translate(${x} 84)`} />;
};
// A sheet of paper: whole, torn in two, or sealed (a large red seal with a ribbon, readable when small).
export const Paper = ({ x, y, w = 34, torn = false, seal = false }: { x: number; y: number; w?: number; torn?: boolean; seal?: boolean }) => torn ? (
  <g fill={C.white}><path d={`M${x} ${y} h${w / 2 - 1} l-3 6 l3 6 v4 h-${w / 2 - 1}Z`} transform={`rotate(-9 ${x} ${y})`} /><path d={`M${x + w / 2 + 2} ${y} h${w / 2 - 1} v16 h-${w / 2 - 1} l-3 -5 l3 -6Z`} transform={`rotate(11 ${x + w} ${y})`} /></g>
) : (
  <g>
    <rect x={x} y={y} width={w} height="16" rx="2" fill={C.white} />
    <path d={`M${x + 5} ${y + 5} h${w - 10} M${x + 5} ${y + 9} h${w - 14}`} stroke={C.card2} stroke-width="1.5" />
    {seal && <g><path d={`M${x + w - 9} ${y + 14} l-3 9 l4 -2 l2 4 l2 -10Z M${x + w - 5} ${y + 14} l3 9 l-4 -2 l-2 4 l-2 -10Z`} fill={C.red} /><circle cx={x + w - 7} cy={y + 12} r="7" fill={C.red} /><circle cx={x + w - 7} cy={y + 12} r="4" fill="none" stroke={C.white} stroke-width="1.2" /></g>}
  </g>
);
export const House = ({ x, w = 22, h = 20, lit = 0, roof = C.red }: { x: number; w?: number; h?: number; lit?: number; roof?: string }) => (
  <g>
    <rect x={x} y={122 - h} width={w} height={h} fill={C.card} />
    <path d={`M${x - 3} ${122 - h} L${x + w / 2} ${122 - h - 11} L${x + w + 3} ${122 - h}Z`} fill={roof} />
    <rect x={x + w / 2 - 3} y={122 - h * 0.55} width="6" height={h * 0.55} fill={C.ink2} />
    <rect x={x + 3} y={122 - h * 0.8} width="5" height="5" fill={lit > 0 ? C.light : C.ink2} opacity={lit > 0 ? 1 : 0.5} />
  </g>
);
export const Building = ({ x, w, h, base = 122, fill = C.card, lit = 0.6, rx = 5 }: { x: number; w: number; h: number; base?: number; fill?: string; lit?: number; rx?: number }) => {
  const rows = Math.max(1, Math.floor((h - 10) / 12)), cols = Math.max(1, Math.floor((w - 6) / 10));
  const win = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const on = ((r * 7 + c * 3) % 10) / 10 < lit;
    win.push(<rect key={`${r}-${c}`} x={x + 5 + c * 10} y={base - h + 7 + r * 12} width="5" height="6" rx="1" fill={on ? C.light : C.ink2} opacity={on ? 1 : 0.35} />);
  }
  return <g><rect x={x} y={base - h} width={w} height={h} rx={rx} fill={fill} />{win}</g>;
};
export const Coins = ({ x, n = 5, y = 122 }: { x: number; n?: number; y?: number }) => (
  <g>{Array.from({ length: n }, (_, i) => <g key={i}><ellipse cx={x} cy={y - 3 - i * 5} rx="11" ry="4" fill={C.gold} /><ellipse cx={x} cy={y - 5 - i * 5} rx="11" ry="4" fill={C.amber} /></g>)}</g>
);
export const Banknotes = ({ x, y, n = 3 }: { x: number; y: number; n?: number }) => (
  <g>{Array.from({ length: n }, (_, i) => <g key={i}><rect x={x} y={y - i * 5} width="30" height="15" rx="2" fill="#7DB37A" /><circle cx={x + 15} cy={y - i * 5 + 7.5} r="4" fill="#5E9659" /></g>)}</g>
);
export const Lock = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-6 0 v-6 a6 6 0 0 1 12 0 v6" fill="none" stroke={C.steel} stroke-width="3" /><rect x="-9" y="0" width="18" height="14" rx="2" fill={C.amber} /><circle cx="0" cy="6" r="2" fill={C.ink} /></g>
);
export const Calendar = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><rect width="30" height="30" rx="3" fill={C.white} /><rect width="30" height="9" rx="3" fill={C.red} /><path d="M6 15 h4 M13 15 h4 M20 15 h4 M6 22 h4 M13 22 h4 M20 22 h4" stroke={C.ink2} stroke-width="2.5" /></g>
);
export const Book = ({ x, y, open = 1 }: { x: number; y: number; open?: number }) => (
  <g><path d={`M${x} ${y} q16 -6 30 0 v20 q-14 -6 -30 0Z`} fill={C.white} /><path d={`M${x + 30} ${y} q14 -6 30 0 v20 q-16 -6 -30 0Z`} fill={C.card2} opacity={open} /><path d={`M${x + 30} ${y} v20`} stroke={C.ink2} stroke-width="1.5" /><path d={`M${x + 5} ${y + 6} h18 M${x + 5} ${y + 11} h14`} stroke={C.ink2} stroke-width="1.2" /></g>
);
export const Scroll = ({ x, y, w = 50 }: { x: number; y: number; w?: number }) => (
  <g><rect x={x} y={y} width={w} height="12" fill={C.white} /><circle cx={x} cy={y + 6} r="6" fill={C.card2} /><circle cx={x + w} cy={y + 6} r="6" fill={C.card2} /><rect x={x + w / 2 - 4} y={y - 1} width="8" height="14" fill={C.red} /></g>
);
export const Suitcase = ({ x, y }: { x: number; y: number }) => (
  <g><rect x={x} y={y} width="26" height="18" rx="3" fill={C.wood} /><path d={`M${x + 9} ${y} v-4 h8 v4`} fill="none" stroke={C.ink} stroke-width="2" /><path d={`M${x} ${y + 8} h26`} stroke={C.ink} stroke-width="1.5" opacity=".4" /></g>
);
export const Tag = ({ x, y, w = 30, color = C.white }: { x: number; y: number; w?: number; color?: string }) => (
  <g><path d={`M${x} ${y} h${w} l8 9 l-8 9 h-${w}Z`} fill={color} /><circle cx={x + w} cy={y + 9} r="2.5" fill={C.ink} /><path d={`M${x + 6} ${y + 6} h${w - 14} M${x + 6} ${y + 12} h${w - 18}`} stroke={C.ink2} stroke-width="2" /></g>
);
export const Arrow = ({ x, y, up = true, color = C.red }: { x: number; y: number; up?: boolean; color?: string }) => (
  <path d={up ? `M${x} ${y} l12 -14 l12 14 h-7 v14 h-10 v-14Z` : `M${x} ${y} l12 14 l12 -14 h-7 v-14 h-10 v14Z`} fill={color} />
);

// ---------------------------------------------------------------- arms and conflict
// A missile rising out of an open silo hatch (lid swung back).
export const Silo = ({ x }: { x: number }) => (
  <g>
    <rect x={x + 13} y="46" width="20" height="62" rx="4" fill={C.card} />
    <path d={`M${x + 13} 48 Q${x + 23} 18 ${x + 33} 48Z`} fill={C.red} />
    <rect x={x + 13} y="64" width="20" height="4" fill={C.red} />
    <path d={`M${x} 122 L${x + 6} 106 H${x + 40} L${x + 46} 122Z`} fill={C.ink} />
    <rect x={x - 2} y="98" width="18" height="5" rx="2" fill={C.ink} transform={`rotate(-28 ${x + 6} 106)`} />
  </g>
);
export const Warship = ({ x, y, s = 1, flip = false }: { x: number; y: number; s?: number; flip?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}><path d="M-34 0 h68 l-10 12 h-50Z" fill={C.steel} /><rect x="-12" y="-12" width="20" height="12" fill={C.steel} /><rect x="-4" y="-20" width="6" height="8" fill={C.ink2} /><path d="M8 -6 h18" stroke={C.ink2} stroke-width="3" /></g>
);
export const Plane = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M-14 0 h24 l6 -2 l-6 -2 h-6 l-8 -8 h-4 l4 8 h-8 l-3 -4 h-3 l2 5 l-2 5 h3 l3 -4 h8 l-4 8 h4 l8 -8 h6Z" fill={C.ink2} />
);
export const Drone = ({ x, y }: { x: number; y: number }) => (
  <g><rect x={x - 8} y={y - 2} width="16" height="5" rx="2" fill={C.ink2} /><path d={`M${x - 14} ${y - 3} h10 M${x + 4} ${y - 3} h10`} stroke={C.ink2} stroke-width="2" /><path d={`M${x - 9} ${y - 3} v-2 M${x + 9} ${y - 3} v-2`} stroke={C.ink2} stroke-width="2" /></g>
);
export const Satellite = ({ x, y }: { x: number; y: number }) => (
  <g transform={`rotate(-20 ${x} ${y})`}><rect x={x - 6} y={y - 5} width="12" height="10" fill={C.card} /><rect x={x - 26} y={y - 4} width="18" height="8" fill={C.blue} /><rect x={x + 8} y={y - 4} width="18" height="8" fill={C.blue} /></g>
);
export const Fire = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><circle cy="-14" r="15" fill={C.amber} opacity=".25" /><path d="M-8 0 q-2 -13 8 -24 q2 10 8 13 q3 -6 2 -11 q9 9 3 22Z" fill={C.red} /><path d="M-3 0 q-1 -8 3 -13 q4 7 3 13Z" fill={C.light} /></g>
);
export const Smoke = ({ x, y, n = 3, color = C.smoke }: { x: number; y: number; n?: number; color?: string }) => (
  <g>{Array.from({ length: n }, (_, i) => <circle key={i} cx={x + i * 7} cy={y - i * 11} r={7 + i * 3} fill={color} opacity={0.75 - i * 0.12} />)}</g>
);
export const Barrier = ({ x, y, open = 0, w = 60 }: { x: number; y: number; open?: number; w?: number }) => (
  <g><rect x={x - 4} y={y - 4} width="8" height={122 - y + 4} fill={C.ink} /><rect x={x} y={y - 3} width={w} height="7" fill={C.red} transform={`rotate(${-open * 70} ${x} ${y})`} /><path d={`M${x + 12} ${y - 3} v7 M${x + 30} ${y - 3} v7 M${x + 48} ${y - 3} v7`} stroke={C.white} stroke-width="5" transform={`rotate(${-open * 70} ${x} ${y})`} /></g>
);
export const Gate = ({ x, w = 70, open = 0 }: { x: number; w?: number; open?: number }) => (
  <g>
    <rect x={x - 6} y="62" width="10" height="60" fill={C.ink} /><rect x={x + w - 4} y="62" width="10" height="60" fill={C.ink} />
    {[0, 1].map((k) => (
      <g key={k} transform={`translate(${k ? x + w - 4 : x + 4} 0) scale(${(k ? -1 : 1) * (1 - open * 0.8)} 1)`}>
        <rect x="0" y="68" width={w / 2 - 4} height="52" fill="none" stroke={C.steel} stroke-width="3" />
        {[1, 2, 3].map((i) => <path key={i} d={`M${(i * (w / 2 - 4)) / 4} 68 v52`} stroke={C.steel} stroke-width="3" />)}
      </g>
    ))}
  </g>
);

// ---------------------------------------------------------------- technology
export const ServerRack = ({ x, h = 70, glow = 0.6 }: { x: number; h?: number; glow?: number }) => (
  <g><rect x={x} y={122 - h} width="28" height={h} rx="3" fill={C.ink2} />
    {Array.from({ length: Math.floor(h / 10) }, (_, i) => <g key={i}><rect x={x + 4} y={126 - h + i * 10} width="20" height="6" rx="1" fill={C.ink} /><circle cx={x + 20} cy={129 - h + i * 10} r="1.6" fill={i / Math.floor(h / 10) < glow ? '#7FE0B0' : C.grey} /></g>)}
  </g>
);
export const Phone = ({ x, y, h = 70 }: { x: number; y: number; h?: number }) => (
  <g><rect x={x} y={y} width={h * 0.55} height={h} rx="7" fill={C.ink} /><rect x={x + 4} y={y + 8} width={h * 0.55 - 8} height={h - 16} rx="3" fill={C.bg2} /></g>
);
export const Bubble = ({ x, y, w = 40, blur = false, color = C.white }: { x: number; y: number; w?: number; blur?: boolean; color?: string }) => (
  <g opacity={blur ? 0.5 : 1}>{blur && <path d={`M${x + 3} ${y + 3} h${w} v14 h-${w - 8} l-6 6 v-6 h-2Z`} fill={color} />}<path d={`M${x} ${y} h${w} v14 h-${w - 8} l-6 6 v-6 h-2Z`} fill={color} /><path d={`M${x + 5} ${y + 5} h${w - 12} M${x + 5} ${y + 9} h${w - 18}`} stroke={C.ink2} stroke-width="1.5" /></g>
);
export const Laptop = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><rect x="0" y="0" width="44" height="30" rx="3" fill={C.ink} /><rect x="4" y="4" width="36" height="22" fill={C.blue} /><path d="M-6 30 h56 l-4 6 h-48Z" fill={C.steel} /></g>
);
export const Monitor = ({ x, y }: { x: number; y: number }) => (
  <g><rect x={x} y={y} width="80" height="56" rx="4" fill={C.ink} /><rect x={x + 5} y={y + 5} width="70" height="46" fill="#123" />
    <path d={`M${x + 8} ${y + 34} l10 0 l5 -12 l6 22 l6 -16 l5 6 h12`} fill="none" stroke="#7FE0B0" stroke-width="2" />
    <rect x={x + 34} y={y + 56} width="12" height="10" fill={C.ink} /><rect x={x + 24} y={y + 66} width="32" height="4" fill={C.ink} /></g>
);
export const Warning = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M0 -16 L16 12 H-16Z" fill={C.amber} /><rect x="-2" y="-6" width="4" height="10" fill={C.ink} /><rect x="-2" y="6" width="4" height="3.5" fill={C.ink} /></g>
);
export const Chip = ({ x, y }: { x: number; y: number }) => (
  <g><rect x={x} y={y} width="30" height="30" rx="3" fill={C.ink} />{[6, 13, 20].map((d) => <path key={d} d={`M${x + d + 2} ${y - 5} v5 M${x + d + 2} ${y + 30} v5 M${x - 5} ${y + d + 2} h5 M${x + 30} ${y + d + 2} h5`} stroke={C.steel} stroke-width="2.5" />)}<rect x={x + 8} y={y + 8} width="14" height="14" fill={C.gold} /></g>
);
export const Circuit = ({ x, y, w = 120, h = 60 }: { x: number; y: number; w?: number; h?: number }) => (
  <g><rect x={x} y={y} width={w} height={h} rx="4" fill="#2F6E5A" /><path d={`M${x + 10} ${y + 15} h30 v20 h30 M${x + 10} ${y + 45} h50 v-10 M${x + 80} ${y + 10} v40 h30 M${x + 90} ${y + 20} h20`} stroke={C.gold} stroke-width="2" fill="none" />{[[40, 35], [60, 35], [110, 50], [110, 20]].map(([a, b], i) => <circle key={i} cx={x + a} cy={y + b} r="3" fill={C.gold} />)}</g>
);
export const Magnifier = ({ x, y, r = 22 }: { x: number; y: number; r?: number }) => (
  <g><circle cx={x} cy={y} r={r} fill={C.white} opacity=".35" /><circle cx={x} cy={y} r={r} fill="none" stroke={C.ink} stroke-width="6" /><path d={`M${x + r * 0.7} ${y + r * 0.7} l18 18`} stroke={C.ink} stroke-width="9" stroke-linecap="round" /></g>
);
export const RobotArm = ({ x }: { x: number }) => (
  <g><rect x={x} y="110" width="34" height="12" rx="3" fill={C.ink} /><path d={`M${x + 17} 112 L${x + 30} 74 L${x + 64} 60`} stroke={C.amber} stroke-width="10" stroke-linecap="round" fill="none" /><circle cx={x + 30} cy="74" r="7" fill={C.ink} /><path d={`M${x + 64} 60 l10 -6 M${x + 64} 60 l10 6`} stroke={C.ink} stroke-width="5" stroke-linecap="round" /></g>
);
export const Dial = ({ x, y, v = 0.5 }: { x: number; y: number; v?: number }) => (
  <g><path d={`M${x - 34} ${y} a34 34 0 0 1 68 0`} fill={C.card} /><path d={`M${x - 34} ${y} a34 34 0 0 1 22 -32`} fill="none" stroke="#7FB37A" stroke-width="8" /><path d={`M${x + 12} ${y - 32} a34 34 0 0 1 22 32`} fill="none" stroke={C.red} stroke-width="8" /><path d={`M${x} ${y} l${Math.cos(Math.PI * (1 - v)) * 28} ${-Math.sin(Math.PI * (1 - v)) * 28}`} stroke={C.ink} stroke-width="4" stroke-linecap="round" /><circle cx={x} cy={y} r="5" fill={C.ink} /></g>
);

// ---------------------------------------------------------------- energy and climate
export const Turbine = ({ x, y = 122, h = 60, color = C.white }: { x: number; y?: number; h?: number; color?: string }) => (
  <g><path d={`M${x - 2} ${y} L${x - 1} ${y - h} h2 L${x + 2} ${y}Z`} fill={color} /><g transform={`translate(${x} ${y - h})`}>{[0, 120, 240].map((a) => <path key={a} d="M0 0 l-3 -2 l3 -22 l3 22Z" fill={color} transform={`rotate(${a})`} />)}<circle r="3" fill={C.ink2} /></g></g>
);
export const Derrick = ({ x }: { x: number }) => (
  <g><path d={`M${x} 122 L${x + 14} 46 L${x + 28} 122`} fill="none" stroke={C.ink} stroke-width="4" /><path d={`M${x + 5} 98 h18 M${x + 8} 78 h12 M${x + 11} 60 h6`} stroke={C.ink} stroke-width="3" /><rect x={x + 9} y="40" width="10" height="8" fill={C.red} /></g>
);
export const Solar = ({ x, y, w = 70 }: { x: number; y: number; w?: number }) => (
  <g><path d={`M${x} ${y + 30} L${x + 14} ${y} H${x + w + 14} L${x + w} ${y + 30}Z`} fill={C.blue2} /><path d={`M${x + 7} ${y + 15} H${x + w + 7} M${x + w / 3 + 5} ${y} L${x + w / 3 - 9} ${y + 30} M${x + (2 * w) / 3 + 9} ${y} L${x + (2 * w) / 3 - 5} ${y + 30}`} stroke={C.white} stroke-width="1.5" opacity=".6" /><rect x={x + w / 2} y={y + 30} width="5" height={122 - y - 30} fill={C.ink} /></g>
);
export const Battery = ({ x, y, level = 0.8 }: { x: number; y: number; level?: number }) => (
  <g><rect x={x} y={y} width="28" height="46" rx="4" fill={C.ink} /><rect x={x + 9} y={y - 5} width="10" height="5" fill={C.ink} /><rect x={x + 4} y={y + 4 + 38 * (1 - level)} width="20" height={38 * level} rx="2" fill="#7FD08A" /></g>
);
export const Spark = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><circle r="16" fill={C.light} opacity=".35" /><path d="M-4 -16 L6 -2 H0 L4 16 L-8 0 H-2Z" fill={C.light} /></g>
);
export const Pylon = ({ x, h = 60 }: { x: number; h?: number }) => (
  <g stroke={C.ink2} stroke-width="2.5" fill="none"><path d={`M${x - 10} 122 L${x} ${122 - h} L${x + 10} 122 M${x - 12} ${136 - h} h24 M${x - 9} ${150 - h} h18`} /></g>
);
export const Water = ({ y, color = C.blue, waves = true }: { y: number; color?: string; waves?: boolean }) => (
  <g><rect x="0" y={y} width="240" height={150 - y} fill={color} opacity=".92" />{waves && <path d={`M0 ${y} q15 -4 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0`} stroke={C.white} stroke-opacity=".45" fill="none" stroke-width="1.5" />}</g>
);
export const Sun = ({ x, y, r = 16, hot = 0 }: { x: number; y: number; r?: number; hot?: number }) => (
  <g><circle cx={x} cy={y} r={r * 2.2} fill={hot > 0.5 ? C.amber : C.light} opacity=".2" /><circle cx={x} cy={y} r={r} fill={hot > 0.5 ? C.amber : C.light} /></g>
);
export const Thermometer = ({ x, level = 0.8 }: { x: number; level?: number }) => (
  <g><rect x={x} y="24" width="18" height="86" rx="9" fill={C.white} /><circle cx={x + 9} cy="110" r="14" fill={C.red} /><rect x={x + 5} y={30 + 76 * (1 - level)} width="8" height={80 * level} rx="4" fill={C.red} />{[0, 1, 2, 3].map((i) => <path key={i} d={`M${x + 18} ${40 + i * 18} h6`} stroke={C.ink2} stroke-width="2" />)}</g>
);
export const Target = ({ x, y, r = 30 }: { x: number; y: number; r?: number }) => (
  <g><circle cx={x} cy={y} r={r} fill={C.white} /><circle cx={x} cy={y} r={r * 0.68} fill={C.red} /><circle cx={x} cy={y} r={r * 0.38} fill={C.white} /><circle cx={x} cy={y} r={r * 0.14} fill={C.red} /></g>
);
export const Pump = ({ x }: { x: number }) => (
  <g><rect x={x} y="50" width="40" height="72" rx="5" fill={C.red} /><rect x={x + 7} y="60" width="26" height="18" rx="2" fill={C.white} /><path d={`M${x + 40} 70 q16 0 14 24 v14`} fill="none" stroke={C.ink} stroke-width="4" /><rect x={x + 48} y="104" width="10" height="14" rx="2" fill={C.ink} /></g>
);

// ---------------------------------------------------------------- places
export const Hospital = ({ x, y = 52, w = 100, h = 70 }: { x: number; y?: number; w?: number; h?: number }) => (
  <g><rect x={x} y={y} width={w} height={h} rx="5" fill={C.card} /><rect x={x + w / 2 - 8} y={y + 12} width="16" height="40" fill={C.red} /><rect x={x + w / 2 - 20} y={y + 24} width="40" height="16" fill={C.red} /></g>
);
export const Ambulance = ({ x }: { x: number }) => (
  <g><rect x={x} y="100" width="48" height="20" rx="4" fill={C.white} /><rect x={x + 36} y="92" width="14" height="14" rx="3" fill={C.white} /><rect x={x + 18} y="106" width="10" height="4" fill={C.red} /><circle cx={x + 11} cy="122" r="6" fill={C.ink} /><circle cx={x + 38} cy="122" r="6" fill={C.ink} /></g>
);
export const Virus = ({ x, y, r = 10 }: { x: number; y: number; r?: number }) => (
  <g transform={`translate(${x} ${y})`}>{Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return <line key={i} x1={Math.cos(a) * r} y1={Math.sin(a) * r} x2={Math.cos(a) * (r + 5)} y2={Math.sin(a) * (r + 5)} stroke={C.red} stroke-width="2.5" stroke-linecap="round" />; })}<circle r={r} fill={C.red2} /></g>
);
export const Hall = ({ x, w = 140, scaffold = false }: { x: number; w?: number; scaffold?: boolean }) => (
  <g><path d={`M${x} 64 L${x + w / 2} 40 L${x + w} 64Z`} fill={C.card2} /><rect x={x + 4} y="64" width={w - 8} height="58" fill={C.card} />{Array.from({ length: 6 }, (_, i) => <rect key={i} x={x + 14 + i * ((w - 30) / 5)} y="70" width="7" height="52" fill={C.card2} />)}
    {scaffold && <g stroke={C.wood} stroke-width="3">{[0, 1, 2].map((i) => <path key={i} d={`M${x + w - 30 + i * 12} 50 v72`} />)}{[0, 1, 2, 3].map((i) => <path key={i} d={`M${x + w - 34} ${60 + i * 18} h32`} />)}</g>}</g>
);
export const Flags = ({ x, n = 5, gap = 26 }: { x: number; n?: number; gap?: number }) => (
  <g>{Array.from({ length: n }, (_, i) => <g key={i}><path d={`M${x + i * gap} 40 v-26`} stroke={C.ink} stroke-width="2" /><rect x={x + i * gap} y="14" width="16" height="10" fill={[C.blue, C.red, C.amber, '#7FB37A', C.steel][i % 5]} /></g>)}</g>
);
export const Dome = ({ x, w = 110 }: { x: number; w?: number }) => (
  <g><path d={`M${x + 15} 72 a${w / 2 - 15} ${w / 2 - 15} 0 0 1 ${w - 30} 0Z`} fill={C.card2} /><rect x={x} y="72" width={w} height="50" fill={C.card} />{[0, 1, 2, 3].map((i) => <rect key={i} x={x + 12 + i * ((w - 24) / 3) - 4} y="78" width="8" height="44" fill={C.card2} />)}<rect x={x + w / 2 - 2} y="28" width="4" height="14" fill={C.ink} /></g>
);
export const Crowd = ({ x, n = 7 }: { x: number; n?: number }) => (
  <g>{Array.from({ length: n }, (_, i) => { const px = x + i * 22, tall = i % 2; return <g key={i}><circle cx={px} cy={104 - tall * 4} r="6" fill={C.ink2} /><rect x={px - 7} y={110 - tall * 4} width="14" height={16 + tall * 4} rx="5" fill={C.ink2} />{i % 2 === 0 && <g><path d={`M${px + 6} 108 v-34`} stroke={C.wood} stroke-width="2.5" /><rect x={px - 6} y="60" width="26" height="16" fill={C.white} /></g>}</g>; })}</g>
);
export const Mansion = ({ x }: { x: number }) => (
  <g><rect x={x} y="40" width="70" height="36" fill={C.card} /><path d={`M${x - 6} 40 L${x + 35} 20 L${x + 76} 40Z`} fill={C.red} />{[0, 1, 2, 3].map((i) => <rect key={i} x={x + 8 + i * 15} y="48" width="8" height="10" fill={C.light} />)}<rect x={x + 29} y="60" width="12" height="16" fill={C.ink2} /></g>
);
export const Island = ({ x, y = 112 }: { x: number; y?: number }) => (
  <g><ellipse cx={x} cy={y} rx="56" ry="12" fill="#E8D49A" /><path d={`M${x - 4} ${y - 4} q-4 -30 4 -50`} stroke={C.wood} stroke-width="5" fill="none" /><g transform={`translate(${x} ${y - 54})`}>{[-50, -10, 30, 70, 150].map((a) => <path key={a} d="M0 0 q14 -10 30 2 q-14 -2 -30 -2Z" fill="#5E9C6A" transform={`rotate(${a})`} />)}</g></g>
);
export const Safe = ({ x, y }: { x: number; y: number }) => (
  <g><rect x={x} y={y} width="40" height="40" rx="4" fill={C.steel} /><circle cx={x + 20} cy={y + 20} r="9" fill={C.ink2} /><path d={`M${x + 20} ${y + 11} v18 M${x + 11} ${y + 20} h18`} stroke={C.steel} stroke-width="2" /></g>
);
export const Ledger = ({ x, y, chained = true }: { x: number; y: number; chained?: boolean }) => (
  <g><rect x={x} y={y} width="50" height="62" rx="3" fill={C.wood} /><rect x={x + 6} y={y + 6} width="38" height="50" fill={C.card} /><path d={`M${x + 12} ${y + 16} h26 M${x + 12} ${y + 24} h20 M${x + 12} ${y + 32} h24`} stroke={C.ink2} stroke-width="2" />
    {chained && <g fill="none" stroke={C.steel} stroke-width="3.5">{[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={x - 4 + i * 14} cy={y + 34 + (i % 2) * 2} rx="7" ry="4" />)}</g>}</g>
);
export const School = ({ x }: { x: number }) => (
  <g><rect x={x} y="78" width="60" height="44" fill={C.card} /><path d={`M${x - 4} 78 L${x + 30} 58 L${x + 64} 78Z`} fill={C.blue} /><rect x={x + 26} y="98" width="10" height="24" fill={C.ink2} /><rect x={x + 8} y="86" width="10" height="10" fill={C.light} /><rect x={x + 44} y="86" width="10" height="10" fill={C.light} /><path d={`M${x + 30} 58 v-12`} stroke={C.ink} stroke-width="2" /><rect x={x + 30} y="46" width="10" height="7" fill={C.red} /></g>
);
export const Container = ({ x, y, w = 46, color = C.red }: { x: number; y: number; w?: number; color?: string }) => (
  <g><rect x={x} y={y} width={w} height="20" fill={color} />{Array.from({ length: Math.floor(w / 7) }, (_, i) => <path key={i} d={`M${x + 4 + i * 7} ${y + 3} v14`} stroke={C.ink} stroke-width="1.2" opacity=".3" />)}</g>
);
export const Ship = ({ x, y, w = 80 }: { x: number; y: number; w?: number }) => (
  <g><path d={`M${x} ${y} h${w} l-10 14 h-${w - 20}Z`} fill={C.ink2} /><Container x={x + 10} y={y - 12} w={20} color={C.red} /><Container x={x + 32} y={y - 12} w={20} color={C.blue} /><rect x={x + w - 22} y={y - 22} width="12" height="22" fill={C.card} /></g>
);
export const Columns = ({ x, w = 110, crack = 0 }: { x: number; w?: number; crack?: number }) => (
  <g><path d={`M${x - 6} 52 L${x + w / 2} 30 L${x + w + 6} 52Z`} fill={C.card2} /><rect x={x - 4} y="52" width={w + 8} height="8" fill={C.card} />{Array.from({ length: 5 }, (_, i) => <rect key={i} x={x + 4 + i * ((w - 16) / 4)} y="60" width="10" height="56" fill={C.card} />)}<rect x={x - 6} y="116" width={w + 12} height="6" fill={C.card2} />
    {crack > 0 && <path d={`M${x + w / 2} 30 l-6 14 l8 8 l-10 16 l6 10 l-8 18`} stroke={C.ink} stroke-width="2.5" fill="none" opacity={crack} />}</g>
);
export const Village = ({ x, lit = 0.2 }: { x: number; lit?: number }) => (
  <g>{[0, 1, 2, 3].map((i) => <House key={i} x={x + i * 30} w={20} h={18} lit={i / 4 < lit ? 1 : 0} roof={C.wood} />)}</g>
);
export const Tubes = ({ x }: { x: number }) => (
  <g><rect x={x} y="96" width="64" height="8" fill={C.wood} />{[0, 1, 2, 3].map((i) => <g key={i}><rect x={x + 6 + i * 15} y="66" width="8" height="42" rx="4" fill={C.white} /><rect x={x + 6 + i * 15} y={86 - (i % 2) * 8} width="8" height={22 + (i % 2) * 8} rx="4" fill={[C.red2, C.blue, '#7FD08A', C.amber][i]} /></g>)}</g>
);
export const Vial = ({ x }: { x: number }) => (
  <g><rect x={x} y="72" width="22" height="46" rx="4" fill={C.white} /><rect x={x} y="92" width="22" height="26" rx="4" fill={C.blue} /><rect x={x - 2} y="64" width="26" height="10" rx="2" fill={C.steel} /></g>
);
export const Folder = ({ x, y, spill = 0 }: { x: number; y: number; spill?: number }) => (
  <g><path d={`M${x} ${y} h22 l6 6 h32 v40 h-60Z`} fill={C.amber} />{Array.from({ length: Math.round(spill * 4) }, (_, i) => <g key={i} transform={`rotate(${-20 + i * 14} ${x + 30} ${y + 20})`}><rect x={x + 30 + i * 6} y={y - 18 - i * 3} width="24" height="30" fill={C.white} /><Lock x={x + 42 + i * 6} y={y - 6 - i * 3} s={0.45} /></g>)}<path d={`M${x} ${y + 12} h60 v28 h-60Z`} fill={C.gold} /></g>
);
export const Tower = ({ x, h = 100, w = 34, fill = C.gold }: { x: number; h?: number; w?: number; fill?: string }) => (
  <Building x={x} w={w} h={h} fill={fill} lit={0.7} />
);
export const Broadcast = ({ x }: { x: number }) => (
  <g><path d={`M${x - 16} 122 L${x} 30 L${x + 16} 122`} fill="none" stroke={C.ink} stroke-width="4" /><path d={`M${x - 11} 92 h22 M${x - 7} 66 h14`} stroke={C.ink} stroke-width="3" /><circle cx={x} cy="28" r="5" fill={C.red} /><path d={`M${x - 14} 18 a18 18 0 0 1 28 0 M${x - 22} 10 a28 28 0 0 1 44 0`} fill="none" stroke={C.red} stroke-width="2.5" /></g>
);
export const Ballot = ({ x }: { x: number }) => (
  <g><rect x={x} y="74" width="56" height="48" rx="3" fill={C.white} /><rect x={x + 14} y="70" width="28" height="5" fill={C.ink} /><rect x={x + 18} y="54" width="20" height="18" fill={C.card} transform={`rotate(-6 ${x + 28} 63)`} /><path d={`M${x + 22} 63 l4 4 l8 -8`} stroke={C.blue} stroke-width="2.5" fill="none" transform={`rotate(-6 ${x + 28} 63)`} /></g>
);
export const Podium = ({ x }: { x: number }) => (
  <g><path d={`M${x} 82 h40 l-6 40 h-28Z`} fill={C.wood} /><rect x={x + 18} y="64" width="4" height="18" fill={C.ink} /><circle cx={x + 20} cy="62" r="4" fill={C.ink} /></g>
);
export const Trench = ({ y = 108 }: { y?: number }) => (
  <g><path d={`M0 ${y} h240 v8 h-240Z`} fill={C.wood} opacity=".7" />{Array.from({ length: 12 }, (_, i) => <rect key={i} x={i * 21 + 2} y={y - 6} width="16" height="8" rx="3" fill={C.card2} />)}</g>
);
export const Ice = ({ melt = 0.5 }: { melt?: number }) => (
  <g><path d={`M10 110 L${110 - melt * 20} 104 L${100 - melt * 20} 122 L4 124Z`} fill={C.white} /><path d={`M${130 + melt * 20} 104 L232 108 L238 124 L${140 + melt * 20} 122Z`} fill={C.white} /></g>
);
export const Pit = () => (
  <g><path d="M30 122 L50 100 L70 100 L80 90 L160 90 L170 100 L190 100 L210 122Z" fill={C.wood} /><path d="M50 122 L62 108 L180 108 L192 122Z" fill="#6E4A2E" /><rect x="96" y="96" width="30" height="12" rx="3" fill={C.amber} /><circle cx="100" cy="110" r="4" fill={C.ink} /><circle cx="122" cy="110" r="4" fill={C.ink} /></g>
);
export const Ore = ({ x, y }: { x: number; y: number }) => (
  <path d={`M${x} ${y} l10 -14 l16 -2 l10 12 l-4 14 l-24 2Z`} fill={C.steel} />
);
export const Chain = ({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) => {
  const n = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) / 9)), a = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return <g fill="none" stroke={C.steel} stroke-width="3">{Array.from({ length: n }, (_, i) => <ellipse key={i} cx={x1 + ((x2 - x1) * (i + 0.5)) / n} cy={y1 + ((y2 - y1) * (i + 0.5)) / n} rx="6" ry={i % 2 ? 2 : 3.5} transform={`rotate(${a} ${x1 + ((x2 - x1) * (i + 0.5)) / n} ${y1 + ((y2 - y1) * (i + 0.5)) / n})`} />)}</g>;
};
export const Crack = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 0 l8 10 l-6 8 l10 12 l-4 10" stroke={C.ink} stroke-width="3" fill="none" stroke-linejoin="round" />
);
