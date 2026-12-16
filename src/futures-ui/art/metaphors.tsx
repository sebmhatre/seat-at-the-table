// Shared pieces for the AI Futures metaphor pictures (owner's review, 16 December 2026: each picture must be a clear
// metaphor for its topic). Familiar images first: the AI brain, a robot, a brick wall, caution tape, a pause button.
import type { JSX } from 'preact';
import { useId } from 'preact/hooks';
import { C } from './motifs.tsx';

// The AI brain: the everyday symbol for AI, a brain with circuit traces. Centred on x, y; about 64 wide at s = 1.
export const AIBrain = ({ x, y, s = 1, fill = C.coral2, line = C.card }: { x: number; y: number; s?: number; fill?: string; line?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-30 2 C-33 -15 -20 -27 -7 -23 C-3 -30 11 -30 15 -23 C28 -25 36 -12 30 2 C36 15 25 27 13 24 C8 31 -7 31 -11 24 C-25 27 -34 15 -30 2Z" fill={fill} />
    <g fill="none" stroke={line} stroke-width="2.4" stroke-linecap="round">
      <path d="M0 -26 V27 M-20 -10 h12 v12 h8 M-22 10 h12 M6 -14 v8 h14 M6 16 v-8 h16" />
    </g>
    <g fill={line}><circle cx="-20" cy="-10" r="2.6" /><circle cx="-22" cy="10" r="2.6" /><circle cx="20" cy="-6" r="2.6" /><circle cx="22" cy="8" r="2.6" /></g>
  </g>
);

// A robot: square head with antenna and eyes, a body and arms, standing on y. About 34 wide at s = 1.
export const Robot = ({ x, y, s = 1, fill = C.ink2, eye = C.light }: { x: number; y: number; s?: number; fill?: string; eye?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 -72 v-8" stroke={fill} stroke-width="2.5" /><circle cx="0" cy="-82" r="3" fill={C.coral} />
    <rect x="-15" y="-72" width="30" height="24" rx="5" fill={fill} />
    <circle cx="-6" cy="-60" r="3.5" fill={eye} /><circle cx="6" cy="-60" r="3.5" fill={eye} />
    <rect x="-13" y="-44" width="26" height="30" rx="4" fill={fill} />
    <rect x="-22" y="-42" width="7" height="22" rx="3" fill={fill} /><rect x="15" y="-42" width="7" height="22" rx="3" fill={fill} />
    <rect x="-11" y="-14" width="8" height="14" rx="2" fill={fill} /><rect x="3" y="-14" width="8" height="14" rx="2" fill={fill} />
    <rect x="-6" y="-38" width="12" height="8" rx="2" fill={C.ink3} />
  </g>
);

// A brick wall from x to x + w, y to y + h.
export const Wall = ({ x, y, w, h, fill = C.coral, mortar = C.card2 }: { x: number; y: number; w: number; h: number; fill?: string; mortar?: string }) => {
  const rows = Math.ceil(h / 12), bricks: JSX.Element[] = [];
  for (let r = 0; r < rows; r++) for (let bx = x - (r % 2 ? 12 : 0); bx < x + w; bx += 24) {
    const x0 = Math.max(x, bx), x1 = Math.min(x + w, bx + 22);
    if (x1 > x0) bricks.push(<rect x={x0} y={y + r * 12} width={x1 - x0} height={Math.min(10, y + h - (y + r * 12))} fill={fill} />);
  }
  return <g><rect x={x} y={y} width={w} height={h} fill={mortar} />{bricks}</g>;
};

// Caution tape from (x1, y1) to (x2, y2): an amber band with dark stripes.
export const Tape = ({ x1, y1, x2, y2, w = 14 }: { x1: number; y1: number; x2: number; y2: number; w?: number }) => {
  const len = Math.hypot(x2 - x1, y2 - y1), ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return (
    <g transform={`translate(${x1} ${y1}) rotate(${ang})`}>
      <rect x="0" y={-w / 2} width={len} height={w} fill={C.amber} />
      {Array.from({ length: Math.floor(len / 14) }, (_, i) => <path d={`M${i * 14 + 2} ${w / 2} l7 ${-w} h6 l-7 ${w}z`} fill={C.ink} />)}
    </g>
  );
};

// A warning triangle with an exclamation mark.
export const Warning = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M0 -20 L20 14 H-20Z" fill={C.amber} stroke={C.ink} stroke-width="2.5" stroke-linejoin="round" />
    <rect x="-2" y="-8" width="4" height="12" rx="1" fill={C.ink} /><circle cx="0" cy="9" r="2.4" fill={C.ink} /></g>
);

// The pause symbol in a circle.
export const Pause = ({ x, y, r = 30, fill = C.ink, bar = C.card }: { x: number; y: number; r?: number; fill?: string; bar?: string }) => (
  <g><circle cx={x} cy={y} r={r} fill={fill} /><rect x={x - r * 0.4} y={y - r * 0.45} width={r * 0.27} height={r * 0.9} rx="2" fill={bar} /><rect x={x + r * 0.13} y={y - r * 0.45} width={r * 0.27} height={r * 0.9} rx="2" fill={bar} /></g>
);

// A cardboard box, with things sticking out of the top when full.
export const Box = ({ x, y, w = 34, h = 24, full = false }: { x: number; y: number; w?: number; h?: number; full?: boolean }) => (
  <g>{full && <g><rect x={x + 5} y={y - 10} width="8" height="14" fill={C.ground} /><circle cx={x + w - 9} cy={y - 4} r="6" fill={C.coral2} /><rect x={x + 14} y={y - 8} width="10" height="12" fill={C.card} /></g>}
    <rect x={x} y={y} width={w} height={h} fill={C.amber} /><path d={`M${x} ${y} l-5 -6 h${w} l5 6`} fill={C.amber2} /><rect x={x + w / 2 - 6} y={y + 6} width="12" height="3" fill={C.amber2} /></g>
);

// A coin.
export const Coin = ({ x, y, r = 8 }: { x: number; y: number; r?: number }) => (
  <g><circle cx={x} cy={y} r={r} fill={C.amber} /><circle cx={x} cy={y} r={r * 0.62} fill="none" stroke={C.amber2} stroke-width="1.6" /></g>
);

// The Union Jack, w wide, top-left at x, y (2:1). Blue field, white and red saltires, white and red crosses.
export function UnionJack({ x, y, w = 20 }: { x: number; y: number; w?: number }) {
  const h = w / 2, id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <g>
      <defs><clipPath id={`uj${id}`}><rect x={x} y={y} width={w} height={h} /></clipPath></defs>
      <g clip-path={`url(#uj${id})`}>
        <rect x={x} y={y} width={w} height={h} fill="#1D3A8A" />
        <path d={`M${x} ${y} L${x + w} ${y + h} M${x + w} ${y} L${x} ${y + h}`} stroke="#FFFFFF" stroke-width={h * 0.3} />
        <path d={`M${x} ${y} L${x + w} ${y + h} M${x + w} ${y} L${x} ${y + h}`} stroke="#C8102E" stroke-width={h * 0.1} />
        <path d={`M${x + w / 2} ${y} V${y + h} M${x} ${y + h / 2} H${x + w}`} stroke="#FFFFFF" stroke-width={h * 0.34} />
        <path d={`M${x + w / 2} ${y} V${y + h} M${x} ${y + h / 2} H${x + w}`} stroke="#C8102E" stroke-width={h * 0.2} />
      </g>
    </g>
  );
}
