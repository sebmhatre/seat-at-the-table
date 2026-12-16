// The UK's position at the ending (content/endings.yaml positions; specification 5.4), each one clear metaphor in the
// style of the other pictures. The UK is always the same small figure carrying its flag, so the player can find it.
// Slots and alt text are in content/images.yaml, under position-<id>; shown only on the ending.
import type { ComponentChildren, JSX } from 'preact';
import { Robot } from './metaphors.tsx';
import { C, Closeup, Flag, Paper, Person, T } from './motifs.tsx';

const A = T('alliances');
const Pos = ({ bg, children }: { bg: string; children: ComponentChildren }) => <Closeup theme="alliances" bg={bg} emblem={false}>{children}</Closeup>;
// The UK: a figure in the UK's colour, holding its flag.
const UK = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g><Person x={x} y={y} fill={A.ink} s={s} /><path d={`M${x + 8 * s} ${y - 10 * s} v${-26 * s}`} stroke={C.ink} stroke-width="2" />
    <path d={`M${x + 8 * s} ${y - 36 * s} h${14 * s} l${-3 * s} ${4 * s} l${3 * s} ${4 * s} h${-14 * s}z`} fill={C.coral} /></g>
);
// A small boat; the UK can stand in it.
const Boat = ({ x, y, w = 40, fill = C.coral }: { x: number; y: number; w?: number; fill?: string }) => <path d={`M${x} ${y} h${w} l-6 12 h${-(w - 12)}z`} fill={fill} />;

export const POSITIONS: Record<string, () => JSX.Element> = {
  // Rule-maker: the UK stands at the head of the table holding up the rulebook; the others take copies.
  'position-rule_maker': () => (
    <Pos bg={C.sky2}>
      {[100, 132, 164].map((x, i) => <Person x={x} y={106} fill={[C.coral, C.ground2, C.ink2][i]} />)}
      <rect x="54" y="100" width="150" height="8" rx="3" fill={C.ink} /><path d="M64 108 v30 M194 108 v30" stroke={C.ink} stroke-width="5" />
      {[100, 132, 164].map((x) => <Paper x={x - 9} y={94} w={18} />)}
      <UK x={34} y={138} s={1.3} />
      <g transform="rotate(-8 64 70)"><rect x="50" y="52" width="34" height="26" rx="2" fill={C.amber} /><path d="M67 52 v26" stroke={C.amber2} stroke-width="2" /><path d="M56 60 h7 M71 60 h7 M56 66 h7 M71 66 h7" stroke={C.amber2} stroke-width="1.6" /></g>
    </Pos>
  ),
  // Bridge-builder: the UK lays the last plank of a bridge between two cliffs, each with a power's flag.
  'position-bridge_builder': () => (
    <Pos bg={C.sky}>
      <path d="M0 70 H60 L54 150 H0z" fill={C.ground} /><path d="M240 70 H180 L186 150 H240z" fill={C.ground} />
      <Flag x={22} y={70} fill={C.coral} /><Flag x={220} y={70} fill={A.ink} />
      <path d="M60 70 Q120 92 180 70" fill="none" stroke={C.ink2} stroke-width="2" /><path d="M60 62 Q120 84 180 62" fill="none" stroke={C.ink2} stroke-width="2" />
      {Array.from({ length: 9 }, (_, i) => { const x = 64 + i * 13, y = 70 + Math.sin((i + 0.5) / 9 * Math.PI) * 14; return i === 6 ? null : <rect x={x} y={y - 2} width="11" height="5" fill={C.amber} />; })}
      <UK x={150} y={80} s={0.9} />
      <rect x="140" y="56" width="16" height="5" fill={C.amber} transform="rotate(-20 148 58)" />
    </Pos>
  ),
  // Shelter: the UK holds a great umbrella over its people while the storm rages around them.
  'position-shelter': () => (
    <Pos bg={C.storm}>
      <g stroke={C.sky2} stroke-width="2" stroke-linecap="round" opacity=".7">{[[20, 14], [44, 40], [196, 20], [220, 50], [30, 80], [210, 92], [10, 120], [228, 120]].map(([x, y]) => <path d={`M${x} ${y} l-4 10`} />)}</g>
      <path d="M190 10 l-10 18 h8 l-6 16" fill="none" stroke={C.amber} stroke-width="3" />
      <path d="M40 72 Q120 0 200 72 Q186 64 174 72 Q160 62 147 72 Q133 62 120 72 Q107 62 93 72 Q80 62 66 72 Q54 64 40 72z" fill={C.coral} />
      <path d="M120 30 V122 q0 10 -10 10" fill="none" stroke={C.ink} stroke-width="3.5" />
      <UK x={136} y={140} s={1.1} />
      {[70, 90, 160, 180].map((x, i) => <Person x={x} y={140} fill={[C.amber, C.ground2, C.ink2, C.coral2][i]} s={0.85} />)}
    </Pos>
  ),
  // Client state: the UK's little boat is towed behind a great provider's ship.
  'position-client_state': () => (
    <Pos bg={C.sky}>
      <rect x="0" y="108" width="240" height="42" fill={C.sea} />
      <path d="M100 96 h132 l-12 22 h-110z" fill={C.ink} /><rect x="130" y="62" width="70" height="34" fill={C.ink2} /><rect x="150" y="44" width="16" height="18" fill={C.ink} />
      {[140, 156, 172, 188].map((x) => <rect x={x} y="72" width="8" height="8" fill={C.light} />)}
      <path d="M104 104 Q72 112 50 104" fill="none" stroke={C.ink3} stroke-width="2.5" />
      <Boat x={14} y={104} w={40} />
      <UK x={34} y={104} s={0.85} />
      <path d="M10 126 q12 -6 24 0 t24 0 M130 132 q12 -6 24 0 t24 0" fill="none" stroke={C.sky2} stroke-width="2" />
    </Pos>
  ),
  // Bystander: the UK watches from behind the rope as the race goes past without it.
  'position-bystander': () => (
    <Pos bg={C.sky}>
      <path d="M0 108 H240" stroke={C.card} stroke-width="3" />
      <g transform="rotate(-10 150 104)"><Robot x={150} y={104} s={0.75} fill={C.ink} /></g>
      <g transform="rotate(-10 200 104)"><Robot x={200} y={104} s={0.75} fill={C.coral} /></g>
      <path d="M110 70 h-20 M114 86 h-26" stroke={C.ink3} stroke-width="3" stroke-linecap="round" />
      <path d="M10 124 h120" stroke={C.coral} stroke-width="3" /><path d="M16 124 v20 M76 124 v20 M124 124 v20" stroke={C.ink} stroke-width="4" />
      <UK x={44} y={142} s={0.9} />
    </Pos>
  ),
  // Rule-taker: the rules are written at a high table the UK is not at, and handed down to it.
  'position-rule_taker': () => (
    <Pos bg={C.sky2}>
      <rect x="96" y="40" width="130" height="8" rx="3" fill={C.ink} /><path d="M108 48 v30 M214 48 v30" stroke={C.ink} stroke-width="5" />
      {[120, 150, 180, 206].map((x, i) => <Person x={x} y={40} fill={[C.coral, C.ink2, C.ground2, C.amber][i]} s={0.9} />)}
      <rect x="84" y="78" width="160" height="6" fill={C.ink2} />
      <g transform="rotate(14 74 92)"><rect x="60" y="80" width="30" height="22" rx="2" fill={C.amber} /><path d="M75 80 v22" stroke={C.amber2} stroke-width="2" /></g>
      <path d="M96 66 Q84 70 82 78" fill="none" stroke={C.ink3} stroke-width="2" stroke-dasharray="3 3" />
      <UK x={50} y={140} s={1.1} />
    </Pos>
  ),
  // Carried along: the UK's little boat is swept along by a great current it does not steer.
  'position-carried_along': () => (
    <Pos bg={C.sky}>
      <path d="M0 80 Q60 60 120 80 T240 80 V150 H0z" fill={C.sea} />
      <path d="M0 96 Q60 76 120 96 T240 96" fill="none" stroke={C.sky2} stroke-width="3" />
      <path d="M0 118 Q60 98 120 118 T240 118" fill="none" stroke={C.sky2} stroke-width="3" />
      <path d="M150 104 h40 l-10 10 M190 104 l-10 -10" fill="none" stroke={C.card} stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
      <g transform="rotate(-8 96 84)"><Boat x={76} y={84} w={44} /><UK x={98} y={84} s={0.85} /></g>
      <path d="M40 40 l-10 6 M52 30 l-4 10" stroke={C.ink3} stroke-width="2.5" stroke-linecap="round" />
    </Pos>
  ),
};
