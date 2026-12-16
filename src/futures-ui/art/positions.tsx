// The UK's position at the ending (content/endings.yaml positions; specification 5.4), each one clear metaphor in the
// style of the other pictures. The UK is always the same small figure carrying the Union Jack, so the player can find
// it. Slots and alt text are in content/images.yaml, under position-<id>; shown only on the ending.
import type { ComponentChildren, JSX } from 'preact';
import { AIBrain, Box, UnionJack } from './metaphors.tsx';
import { C, Closeup, Cloud, Flag, Hand, Person, T } from './motifs.tsx';

const A = T('alliances');
const Pos = ({ bg, children }: { bg: string; children: ComponentChildren }) => <Closeup theme="alliances" bg={bg} emblem={false}>{children}</Closeup>;
// The UK: a figure holding the Union Jack on a pole.
const UK = ({ x, y, s = 1, fill = A.ink }: { x: number; y: number; s?: number; fill?: string }) => (
  <g><Person x={x} y={y} fill={fill} s={s} /><path d={`M${x + 8 * s} ${y - 10 * s} v${-28 * s}`} stroke={C.ink} stroke-width="2" />
    <UnionJack x={x + 8 * s} y={y - 38 * s} w={20 * s} /></g>
);
// A rulebook: closed, amber, with a page edge.
const Book = ({ x, y, w = 30, rot = 0 }: { x: number; y: number; w?: number; rot?: number }) => (
  <g transform={`rotate(${rot} ${x + w / 2} ${y + w * 0.4})`}><rect x={x} y={y} width={w} height={w * 0.78} rx="2" fill={C.amber} />
    <rect x={x + w * 0.08} y={y + w * 0.7} width={w * 0.84} height={w * 0.06} fill={C.card} /><rect x={x + w * 0.3} y={y + w * 0.2} width={w * 0.4} height={w * 0.12} rx="1" fill={C.amber2} /></g>
);

export const POSITIONS: Record<string, () => JSX.Element> = {
  // Rule-maker: the UK at the lectern holds up its rulebook, and every country around the table holds the same book.
  'position-rule_maker': () => (
    <Pos bg={C.sky2}>
      <Person x={56} y={112} fill={A.ink} s={1.2} />
      <path d="M48 96 L44 62 M64 96 L70 60" stroke={A.ink} stroke-width="6" stroke-linecap="round" />
      <rect x="36" y="98" width="40" height="40" fill={C.ink} /><path d="M32 98 h48 l-4 -8 h-40z" fill={C.ink2} />
      <UnionJack x={44} y={110} w={24} />
      <Book x={38} y={30} w={38} rot={-6} />
      {[[116, C.coral], [146, C.ground2], [176, C.amber], [206, C.ink2]].map(([x, fill]) => (
        <g><Person x={x as number} y={136} fill={fill as string} /><Book x={(x as number) - 9} y={118} w={18} /></g>
      ))}
      <path d="M80 44 Q150 34 206 112 M80 44 Q124 56 116 112" fill="none" stroke={C.ink3} stroke-width="2" stroke-dasharray="4 4" />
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
      <rect x="138" y="56" width="16" height="5" fill={C.amber} transform="rotate(-20 146 58)" />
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
      {[70, 90, 166, 186].map((x, i) => <Person x={x} y={140} fill={[C.amber, C.ground2, C.ink2, C.coral2][i]} s={0.85} />)}
    </Pos>
  ),
  // Client state: the UK is a puppet, its strings worked by a giant provider's hand.
  'position-client_state': () => (
    <Pos bg={C.bg}>
      <rect x="168" y="6" width="68" height="28" rx="4" fill={C.ink2} /><Cloud x={186} y={8} s={0.5} fill={C.card} />
      <path d="M64 10 h106 v28 c0 8 -6 12 -14 12 h-80 c-10 0 -14 -6 -14 -14z" fill={C.ink} />
      <path d="M72 36 v20 M96 40 v20 M120 40 v20 M144 36 v20" stroke={C.ink} stroke-width="11" stroke-linecap="round" />
      <path d="M64 20 c-14 2 -20 12 -18 22" fill="none" stroke={C.ink} stroke-width="11" stroke-linecap="round" />
      <path d="M72 58 L106 126 M96 62 L116 100 M120 62 L120 100 M144 58 L132 126" stroke={C.ink3} stroke-width="1.4" />
      <UK x={118} y={138} s={1.5} />
    </Pos>
  ),
  // Bystander: on the outside looking in. The UK stands out in the cold, face to the window, while the powers decide
  // at a warm, lit table inside.
  'position-bystander': () => (
    <Pos bg={C.storm}>
      <rect x="96" y="14" width="136" height="124" fill={C.ink2} />
      <rect x="108" y="26" width="112" height="80" fill={C.amber2} />
      <path d="M164 26 V106 M108 66 H220" stroke={C.ink2} stroke-width="4" />
      <rect x="120" y="82" width="88" height="6" rx="2" fill={C.ink} />
      <Person x={136} y={82} fill={C.coral} s={0.8} /><Person x={164} y={80} fill={C.ink} s={0.8} /><Person x={192} y={82} fill={C.ground2} s={0.8} />
      <Flag x={150} y={82} fill={C.coral} /><Flag x={178} y={82} fill={C.ink} />
      <rect x="104" y="104" width="120" height="6" fill={C.card2} />
      <g fill={C.card}>{[[20, 20], [50, 44], [30, 76], [70, 16], [80, 60], [14, 110]].map(([x, y]) => <circle cx={x} cy={y} r="2.2" />)}</g>
      <path d="M0 138 H96" stroke={C.card} stroke-width="6" />
      <UK x={76} y={138} s={1.15} />
      <path d="M86 108 l8 -4" stroke={C.ink3} stroke-width="2" stroke-dasharray="2 2" />
    </Pos>
  ),
  // Rule-taker: toeing the line. Another power's hand paints the line on the ground, and the UK walks carefully along
  // it, wherever it goes.
  'position-rule_taker': () => (
    <Pos bg={C.sky2}>
      <path d="M0 132 C40 132 50 104 90 104 S140 128 170 112 S200 84 206 74" fill="none" stroke={C.card} stroke-width="7" stroke-linecap="round" />
      <path d="M0 132 C40 132 50 104 90 104 S140 128 170 112" fill="none" stroke={C.card2} stroke-width="2" stroke-dasharray="1 6" />
      <path d="M206 74 L214 50" stroke={C.amber} stroke-width="5" stroke-linecap="round" /><path d="M201 82 l5 -10 l6 3 l-3 10z" fill={C.card} />
      <Hand x={218} y={40} rot={118} s={1.1} sleeve={C.coral} />
      <UK x={84} y={106} s={1} />
      <path d="M68 116 l-8 2 M64 108 l-8 0" stroke={C.ink3} stroke-width="2" stroke-linecap="round" />
      <path d="M100 96 q12 -4 20 4" fill="none" stroke={C.ink3} stroke-width="2" stroke-dasharray="3 3" /><path d="M116 96 l5 4 l-6 2" fill="none" stroke={C.ink3} stroke-width="2" />
    </Pos>
  ),
  // Carried along: the UK rides a conveyor belt it did not choose, towards the machine at its end.
  'position-carried_along': () => (
    <Pos bg={C.sky}>
      <rect x="10" y="104" width="180" height="12" rx="6" fill={C.ink} />
      {[22, 52, 82, 112, 142, 172].map((x) => <circle cx={x} cy="110" r="4" fill={C.ink3} />)}
      <path d="M40 132 h40 l-6 -5 M80 132 l-6 5 M110 132 h40 l-6 -5 M150 132 l-6 5" fill="none" stroke={C.ink3} stroke-width="2.4" stroke-linecap="round" />
      <Box x={24} y={84} w={26} h={20} /><Box x={132} y={84} w={26} h={20} />
      <UK x={90} y={104} s={1} />
      <rect x="186" y="56" width="50" height="64" rx="6" fill={C.ink2} /><path d="M186 92 h-6 v-20 h6" fill={C.night} />
      <AIBrain x={211} y={80} s={0.55} />
    </Pos>
  ),
};
