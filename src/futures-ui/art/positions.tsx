// The UK's position at the ending (content/endings.yaml positions; specification 5.4), each one clear metaphor in the
// style of the other pictures. The UK is always the same small figure carrying the Union Jack, so the player can find
// it. Slots and alt text are in content/images.yaml, under position-<id>; shown only on the ending.
import type { ComponentChildren, JSX } from 'preact';
import { AIBrain, Box, Robot, UnionJack } from './metaphors.tsx';
import { C, Chip, Closeup, Cloud, Flag, Person, T } from './motifs.tsx';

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
  // Bystander: the UK sits on the bench at the side of the pitch while the powers play the game.
  'position-bystander': () => (
    <Pos bg={C.sky}>
      <path d="M0 60 L240 60 L240 120 L0 120Z" fill={C.ground} />
      <path d="M0 90 H240 M120 60 V120" stroke={C.card} stroke-width="2" opacity=".8" /><circle cx="120" cy="90" r="14" fill="none" stroke={C.card} stroke-width="2" opacity=".8" />
      <g transform="rotate(-8 92 96)"><Robot x={92} y={100} s={0.55} fill={C.coral} /></g>
      <g transform="rotate(8 168 96)"><Robot x={168} y={100} s={0.55} fill={C.ink} /></g>
      <Chip x={124} y={88} s={10} />
      <rect x="24" y="126" width="80" height="6" rx="2" fill={C.ink2} /><path d="M30 132 v12 M98 132 v12" stroke={C.ink2} stroke-width="4" />
      <g><circle cx="58" cy="106" r="6" fill={A.ink} /><path d="M50 126 v-8 a8 8 0 0 1 16 0 v8z" fill={A.ink} /></g>
      <path d="M68 126 v-24" stroke={C.ink} stroke-width="2" /><g transform="rotate(30 68 102)"><UnionJack x={68} y={102} w={18} /></g>
      <Person x={36} y={126} fill={C.ink3} s={0.85} />
    </Pos>
  ),
  // Rule-taker: other countries write the rulebook; the UK receives its copy and ticks the box.
  'position-rule_taker': () => (
    <Pos bg={C.sky2}>
      <path d="M50 14 h70 v60 h-70z M120 14 h70 v60 h-70z" fill={C.card} /><path d="M120 14 V74" stroke={C.card2} stroke-width="2" />
      <path d="M58 28 h52 M58 38 h48 M58 48 h52 M58 58 h40 M128 28 h52 M128 38 h44" stroke={C.card2} stroke-width="3" />
      <Flag x={62} y={92} fill={C.coral} /><Flag x={178} y={92} fill={A.ink} />
      <g transform="rotate(-36 186 46)"><rect x="180" y="20" width="9" height="40" rx="3" fill={C.ink} /><path d="M180 60 h9 l-4.5 9z" fill={C.amber} /></g>
      <rect x="196" y="10" width="44" height="18" rx="3" fill={C.coral} transform="rotate(-36 196 20)" />
      <path d="M120 80 v22" stroke={C.ink3} stroke-width="2" stroke-dasharray="3 3" /><path d="M115 98 l5 6 l5 -6" fill="none" stroke={C.ink3} stroke-width="2" />
      <UK x={108} y={142} s={1} />
      <Book x={122} y={112} w={22} />
      <path d="M150 120 l5 6 l10 -12" fill="none" stroke={T('safety').ink} stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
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
