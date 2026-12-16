// The AI Futures pictures for surprises, tipping points and elections: like the decisions, one big close-up metaphor
// on its theme's colour, and for surprises a lightning badge beside the theme's emblem. Tipping points and elections
// have their own themes. Slots, themes and alt text are in content/images.yaml.
import type { JSX } from 'preact';
import { C, Chip, Closeup, Flag, Hand, Institute, Person, Pylon, Shield, T } from './motifs.tsx';

const S = T('safety'), M = T('markets'), K = T('compute'), A = T('alliances'), I = T('institutions'), TP = T('tipping'), PO = T('politics');

// A rocket: body, window, fins and flame.
const Rocket = ({ x, y, s = 1, fill = C.coral, flame = true }: { x: number; y: number; s?: number; fill?: string; flame?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {flame && <path d="M-6 30 Q0 52 6 30z" fill={C.amber} />}
    <path d="M-10 30 V4 Q0 -22 10 4 V30z" fill={fill} /><circle cx="0" cy="6" r="4.5" fill={C.card} />
    <path d="M-10 18 L-18 32 H-10z M10 18 L18 32 H10z" fill={C.ink} />
  </g>
);
// A crowd of people, some holding placards.
const Crowd = ({ y = 138, placards = true }: { y?: number; placards?: boolean }) => (
  <g>{[30, 54, 78, 102, 126, 150, 174, 198].map((x, i) => (
    <g>{placards && i % 2 === 0 && <g><path d={`M${x} ${y - 30} v-20`} stroke={C.ink} stroke-width="2" /><rect x={x - 12} y={y - 66} width="24" height="16" rx="2" fill={C.card} /></g>}
      <Person x={x} y={y} fill={[C.ink, C.coral, A.ink, C.ink2, S.ink, C.amber, C.ink, I.ink][i]} /></g>
  ))}</g>
);
// A bank: pediment, columns, steps.
const Bank = ({ x, y = 128, w = 90 }: { x: number; y?: number; w?: number }) => (
  <g><path d={`M${x - 6} ${y - 56} L${x + w / 2} ${y - 76} L${x + w + 6} ${y - 56}Z`} fill={C.card} />
    <rect x={x} y={y - 56} width={w} height="6" fill={C.card2} />
    {[0, 1, 2, 3, 4].map((i) => <rect x={x + 6 + i * (w - 18) / 4} y={y - 48} width="6" height="40" fill={C.card} />)}
    <rect x={x - 6} y={y - 8} width={w + 12} height="8" fill={C.card2} /></g>
);
// Lightning.
const Bolt = ({ x, y, s = 1, fill = C.amber }: { x: number; y: number; s?: number; fill?: string }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M6 -20 L-8 2 h8 l-4 18 l14 -24 h-8z" fill={fill} />
);
// A globe.
const Globe = ({ x, y, r = 40 }: { x: number; y: number; r?: number }) => (
  <g><circle cx={x} cy={y} r={r} fill={C.sea} />
    <path d={`M${x - r * 0.6} ${y - r * 0.5} q${r * 0.3} -${r * 0.2} ${r * 0.6} 0 t${r * 0.3} ${r * 0.4} q-${r * 0.4} ${r * 0.3} -${r * 0.7} ${r * 0.1}z M${x + r * 0.1} ${y + r * 0.2} q${r * 0.4} -${r * 0.1} ${r * 0.6} ${r * 0.3} q-${r * 0.2} ${r * 0.4} -${r * 0.5} ${r * 0.3}z`} fill={C.ground} />
    <circle cx={x} cy={y} r={r} fill="none" stroke={C.ink} stroke-width="2.5" /></g>
);

export const EVENTS: Record<string, () => JSX.Element> = {
  // EV01 Frontier breakthrough: a chip smashes up through a glass ceiling.
  EV01: () => (
    <Closeup theme="compute" jolt>
      <path d="M0 64 H240" stroke={C.card} stroke-width="5" opacity=".9" />
      <path d="M120 64 l-24 -20 M120 64 l20 -26 M120 64 l34 -8 M120 64 l-36 6 M120 64 l-8 -34" stroke={C.card} stroke-width="2" />
      <path d="M96 52 l-8 -10 l10 2z M146 46 l8 -8 l-2 10z M108 34 l-2 -10 l6 6z" fill={C.card} />
      <Chip x={98} y={60} s={44} fill={C.ink} core={C.amber} />
      <path d="M100 118 v18 M120 118 v24 M140 118 v18" stroke={K.ink} stroke-width="4" stroke-linecap="round" opacity=".6" />
    </Closeup>
  ),
  // EV02 Scientific disappointment: a balloon carrying a chip sags back to earth.
  EV02: () => (
    <Closeup theme="compute" jolt>
      <path d="M86 30 C 70 70, 110 88, 120 92 C 132 86, 168 70, 152 32 C 140 14, 100 12, 86 30z" fill={C.coral2} />
      <path d="M100 40 q20 10 40 0 M96 58 q24 12 48 0" fill="none" stroke={C.coral} stroke-width="2" />
      <path d="M112 92 L108 112 M128 92 L132 112" stroke={C.ink} stroke-width="1.6" />
      <rect x="102" y="112" width="36" height="18" rx="3" fill={C.ink2} /><Chip x={112} y={115} s={12} fill={C.amber} core={C.amber2} />
      <rect x="0" y="132" width="240" height="18" fill={K.ink} opacity=".25" />
      <path d="M170 40 v20 M180 50 v14 M190 44 v18" stroke={K.ink} stroke-width="3" stroke-linecap="round" opacity=".5" />
    </Closeup>
  ),
  // EV03 Resource bottleneck: chips trickle through the narrow neck of an hourglass.
  EV03: () => (
    <Closeup theme="compute" jolt>
      <rect x="82" y="14" width="76" height="8" rx="3" fill={C.ink} /><rect x="82" y="128" width="76" height="8" rx="3" fill={C.ink} />
      <path d="M90 22 h60 C150 54 126 64 124 75 C126 86 150 96 150 128 h-60 C90 96 114 86 116 75 C114 64 90 54 90 22z" fill={C.card} opacity=".8" />
      <path d="M96 30 h48 C142 48 126 58 122 66 h-4 C114 58 98 48 96 30z" fill={C.amber} />
      <rect x="118" y="72" width="4" height="30" fill={C.amber} />
      <path d="M100 128 C104 116 112 108 120 106 C128 108 136 116 140 128z" fill={C.amber} />
      <path d="M50 120 l14 -10 M190 120 l-14 -10" stroke={K.ink} stroke-width="2" opacity=".5" />
    </Closeup>
  ),
  // EV04 Investment correction: a market line crashes off a cliff, coins tumbling after it.
  EV04: () => (
    <Closeup theme="markets" jolt>
      <path d="M24 110 L60 86 L90 92 L124 52 L150 40 L166 120" fill="none" stroke={C.ink} stroke-width="5" stroke-linejoin="round" />
      <path d="M158 112 l8 14 l8 -14" fill="none" stroke={C.ink} stroke-width="5" stroke-linejoin="round" />
      {[[176, 60], [190, 84], [204, 106], [184, 126]].map(([x, y]) => <g><circle cx={x} cy={y} r="8" fill={C.amber} /><circle cx={x} cy={y} r="5" fill="none" stroke={C.amber2} stroke-width="1.5" /></g>)}
      <rect x="0" y="132" width="240" height="18" fill={M.ink} opacity=".2" />
    </Closeup>
  ),
  // EV05 Competitor acceleration: a rival's rocket shoots far ahead of the allies' one.
  EV05: () => (
    <Closeup theme="alliances" jolt>
      <Rocket x={150} y={18} s={1.4} fill={C.coral} />
      <Rocket x={82} y={82} s={1} fill={A.ink} />
      <path d="M150 90 v40 M138 96 v26 M162 96 v26" stroke={C.coral2} stroke-width="3" stroke-linecap="round" opacity=".7" />
      <rect x="0" y="134" width="240" height="16" fill={A.ink} opacity=".2" />
    </Closeup>
  ),
  // EV06 Safety or misuse incident: a cracked shield behind a warning sign.
  EV06: () => (
    <Closeup theme="safety" jolt>
      <Shield x={120} y={18} s={3.4} fill={S.ink} />
      <path d="M120 22 l-8 30 l12 10 l-10 26 l8 18" fill="none" stroke={C.card} stroke-width="3" />
      <path d="M150 110 l20 -34 l20 34z" fill={C.amber} /><rect x="168" y="88" width="4" height="12" fill={C.ink} /><rect x="168" y="103" width="4" height="4" fill={C.ink} />
    </Closeup>
  ),
  // EV07 Critical service disruption: the plug of a hospital's service is pulled out, sparking.
  EV07: () => (
    <Closeup theme="services" jolt>
      <rect x="22" y="50" width="70" height="56" rx="6" fill={C.card} /><path d="M50 62h14v12h12v14h-12v12h-14v-12h-12v-14h12z" fill={C.ink3} />
      <path d="M92 78 H130" stroke={C.ink} stroke-width="5" />
      <rect x="130" y="64" width="22" height="28" rx="4" fill={C.ink} /><path d="M152 70 h12 M152 86 h12" stroke={C.ink2} stroke-width="4" />
      <rect x="190" y="56" width="30" height="44" rx="5" fill={C.card} /><path d="M200 70 v8 M210 70 v8" stroke={C.ink} stroke-width="4" />
      <path d="M172 62 l6 6 M176 78 h8 M172 94 l6 -6" stroke={C.amber} stroke-width="3" stroke-linecap="round" />
    </Closeup>
  ),
  // EV08 Cooperation opportunity: two puzzle pieces from different countries are about to fit together.
  EV08: () => (
    <Closeup theme="alliances" jolt>
      <path d="M40 46 h40 c0 -10 20 -10 20 0 h12 v24 c10 0 10 20 0 20 v24 h-72z" fill={C.coral} />
      <path d="M132 46 h68 v68 h-68 v-24 c-10 0 -10 -20 0 -20z" fill={A.ink} />
      <path d="M118 60 h8 M118 80 h8 M118 100 h8" stroke={C.amber} stroke-width="3" stroke-linecap="round" />
      <Flag x={56} y={74} fill={C.card} /><Flag x={170} y={74} fill={C.card} />
    </Closeup>
  ),
  // EV09 Economic disruption: a robot arm lifts a worker's hard hat from a closed factory gate.
  EV09: () => (
    <Closeup theme="services" jolt>
      <rect x="26" y="56" width="90" height="74" fill={C.card} /><path d="M26 56 L46 40 L66 56 L86 40 L106 56 L116 56" fill={C.card} />
      <path d="M40 76 h62 M40 92 h62 M40 108 h62" stroke={C.card2} stroke-width="3" /><path d="M36 70 L108 124 M108 70 L36 124" stroke={C.coral} stroke-width="4" />
      <path d="M220 130 V98 L180 72 L156 84" fill="none" stroke={C.ink2} stroke-width="9" stroke-linejoin="round" />
      <circle cx="180" cy="72" r="7" fill={C.ink} /><circle cx="220" cy="98" r="7" fill={C.ink} />
      <path d="M140 84 a16 12 0 0 1 32 0z" fill={C.amber} /><rect x="136" y="84" width="40" height="5" rx="2" fill={C.amber} />
      <Person x={150} y={140} fill={C.ink3} />
    </Closeup>
  ),
  // EV10 Emergency: a red alarm light flashing.
  EV10: () => (
    <Closeup theme="safety" jolt>
      <path d="M120 44 L60 14 M120 44 L180 14 M120 44 L40 50 M120 44 L200 50" stroke={C.coral} stroke-width="5" stroke-linecap="round" opacity=".55" />
      <path d="M90 104 V70 a30 30 0 0 1 60 0 V104z" fill={C.coral} /><path d="M104 70 a16 16 0 0 1 16 -16" fill="none" stroke={C.coral2} stroke-width="5" stroke-linecap="round" />
      <rect x="78" y="104" width="84" height="18" rx="4" fill={C.ink} />
    </Closeup>
  ),
  // EV11 Efficiency leap: on a balance, a tiny chip outweighs a giant one.
  EV11: () => (
    <Closeup theme="compute" jolt>
      <path d="M120 40 V132 M96 132 h48" stroke={C.ink} stroke-width="5" />
      <path d="M50 58 L190 34" stroke={C.ink} stroke-width="4" />
      <path d="M50 58 l-16 30 h32z M190 34 l-16 30 h32z" fill="none" stroke={C.ink2} stroke-width="1.6" />
      <rect x="30" y="88" width="40" height="5" fill={C.ink} /><rect x="170" y="64" width="40" height="5" fill={C.ink} />
      <Chip x={42} y={74} s={14} fill={C.amber} core={C.amber2} />
      <Chip x={172} y={22} s={40} fill={C.ink2} core={C.ink3} />
    </Closeup>
  ),
  // EV12 Chip supply shock: the chain that carries chips snaps.
  EV12: () => (
    <Closeup theme="compute" jolt>
      {[24, 56].map((x) => <rect x={x} y="64" width="40" height="20" rx="10" fill="none" stroke={C.ink} stroke-width="6" />)}
      <path d="M88 64 h8 a10 10 0 0 1 0 20 h-8" fill="none" stroke={C.ink} stroke-width="6" />
      <path d="M152 64 h-8 a10 10 0 0 0 0 20 h8" fill="none" stroke={C.ink} stroke-width="6" />
      {[150, 182].map((x) => <rect x={x} y="64" width="40" height="20" rx="10" fill="none" stroke={C.ink} stroke-width="6" />)}
      <Bolt x={120} y={74} s={1.1} />
      <Chip x={60} y={102} s={18} fill={C.coral} core={C.coral2} /><Chip x={160} y={112} s={18} fill={C.coral} core={C.coral2} />
    </Closeup>
  ),
  // EV13 Frontier model released openly: a box bursts open and small chips fly out to everyone.
  EV13: () => (
    <Closeup theme="markets" jolt>
      <path d="M80 86 h80 v46 h-80z" fill={C.amber} /><path d="M80 86 l-18 -20 h80 l18 20z" fill={C.amber2} /><path d="M160 86 l18 -24 l-8 -4 l-18 28z" fill={C.amber2} />
      {[[60, 30], [96, 18], [140, 14], [182, 30], [206, 60], [40, 58]].map(([x, y]) => <Chip x={x} y={y} s={14} fill={C.ink} core={C.coral} />)}
      <path d="M108 70 l-10 -24 M124 66 l0 -30 M140 70 l14 -24" stroke={M.ink} stroke-width="2" stroke-dasharray="3 3" />
    </Closeup>
  ),
  // EV14 Break-up ruling abroad: a judge's gavel splits a giant firm's tower in two.
  EV14: () => (
    <Closeup theme="markets" jolt>
      <path d="M86 132 V40 h30 l-4 92z" fill={C.ink} /><path d="M154 132 V40 h-30 l4 92z" fill={C.ink2} />
      <path d="M112 40 l6 20 l-4 18 l6 20 l-4 34" fill="none" stroke={C.amber} stroke-width="2.5" />
      <g transform="rotate(-30 170 40)"><rect x="148" y="22" width="48" height="22" rx="4" fill={C.coral} /><rect x="168" y="44" width="8" height="50" rx="3" fill={C.ink} /></g>
      <rect x="0" y="132" width="240" height="18" fill={M.ink} opacity=".2" />
    </Closeup>
  ),
  // EV15 AI-enabled financial attack: lightning strikes the bank and coins scatter.
  EV15: () => (
    <Closeup theme="markets" jolt>
      <Bank x={74} w={92} />
      <Bolt x={120} y={30} s={1.6} fill={C.coral} />
      {[[50, 120], [190, 112], [206, 128], [36, 132]].map(([x, y]) => <circle cx={x} cy={y} r="7" fill={C.amber} />)}
    </Closeup>
  ),
  // EV16 Rivals strike a deal: the two rival powers' hands shake.
  EV16: () => (
    <Closeup theme="alliances" jolt>
      <Hand x={110} y={78} rot={0} s={1.5} sleeve={C.coral} />
      <Hand x={130} y={78} rot={180} s={1.5} sleeve={A.ink} />
      <path d="M108 50 l4 -10 M120 46 v-12 M132 50 l-4 -10" stroke={C.amber} stroke-width="3" stroke-linecap="round" />
    </Closeup>
  ),
  // EV17 Mass public backlash: a crowd with placards.
  EV17: () => (
    <Closeup theme="institutions" jolt>
      <Crowd />
    </Closeup>
  ),
  // EV18 Whistleblower at a frontier lab: a whistle blows, and the lab's papers fly out.
  EV18: () => (
    <Closeup theme="safety" jolt>
      <path d="M40 80 a26 26 0 1 0 52 0 h56 v-18 h-74z" fill={C.ink} /><circle cx="66" cy="84" r="9" fill={C.ink2} />
      <path d="M156 54 l14 -10 M160 70 h18 M156 86 l14 10" stroke={C.amber} stroke-width="4" stroke-linecap="round" />
      {[[178, 24, -12], [196, 66, 10], [170, 104, -6]].map(([x, y, r]) => <g transform={`rotate(${r} ${x} ${y})`}><rect x={x} y={y} width="30" height="22" rx="2" fill={C.card} /><path d={`M${x + 4} ${y + 6}h22M${x + 4} ${y + 11}h18M${x + 4} ${y + 16}h20`} stroke={C.card2} stroke-width="1.6" /></g>)}
    </Closeup>
  ),
  // EV19 Energy price shock: a pylon with a price arrow soaring past it.
  EV19: () => (
    <Closeup theme="compute" jolt>
      <g transform="translate(-20 6)"><Pylon x={86} h={96} /></g>
      <path d="M110 120 L140 92 L156 100 L196 40" fill="none" stroke={C.coral} stroke-width="6" stroke-linejoin="round" />
      <path d="M182 40 h16 v16" fill="none" stroke={C.coral} stroke-width="6" stroke-linejoin="round" />
      <Bolt x={60} y={40} s={0.9} />
      <rect x="0" y="124" width="240" height="26" fill={K.ink} opacity=".2" />
    </Closeup>
  ),
  // EV20 Evaluation breakthrough: a key fits the lock of a chip, so outsiders can look inside.
  EV20: () => (
    <Closeup theme="safety" jolt>
      <Chip x={120} y={36} s={64} fill={C.ink} core={C.ink2} />
      <circle cx="152" cy="62" r="6" fill={C.card} /><path d="M150 66 h4 l2 12 h-8z" fill={C.card} />
      <circle cx="62" cy="70" r="16" fill="none" stroke={C.amber} stroke-width="7" /><path d="M78 70 h48 M110 70 v10 M120 70 v8" stroke={C.amber} stroke-width="7" />
    </Closeup>
  ),

  // TP01 A major AI incident with global reach: a cracked globe sends out alarm waves.
  TP01: () => (
    <Closeup theme="tipping">
      <path d="M58 40 a80 80 0 0 0 0 70 M42 30 a96 96 0 0 0 0 90 M182 40 a80 80 0 0 1 0 70 M198 30 a96 96 0 0 1 0 90" fill="none" stroke={TP.ink} stroke-width="3" stroke-linecap="round" opacity=".6" />
      <Globe x={120} y={75} r={48} />
      <path d="M120 27 l-10 24 l14 10 l-12 22 l8 20 l-4 20" fill="none" stroke={C.card} stroke-width="3" />
    </Closeup>
  ),
  // TP02 The AI investment bubble bursts: a bubble with a chip inside pops.
  TP02: () => (
    <Closeup theme="tipping">
      <circle cx="120" cy="72" r="48" fill={C.card} opacity=".55" /><path d="M96 46 a32 32 0 0 1 22 -10" fill="none" stroke={C.card} stroke-width="4" stroke-linecap="round" />
      <path d="M120 72 m-58 -24 l-14 -6 M178 48 l14 -6 M62 100 l-14 8 M178 100 l14 8 M120 14 v-10 M120 130 v10" stroke={TP.ink} stroke-width="3" stroke-linecap="round" />
      <Chip x={100} y={52} s={40} fill={C.ink} core={C.amber} />
      <circle cx="120" cy="72" r="48" fill="none" stroke={TP.ink} stroke-width="2.5" stroke-dasharray="14 10" />
    </Closeup>
  ),
  // TP03 Rival powers open talks on frontier limits: two chairs face each other across a table.
  TP03: () => (
    <Closeup theme="tipping">
      <rect x="70" y="80" width="100" height="10" rx="4" fill={C.ink} /><path d="M80 90 v40 M160 90 v40" stroke={C.ink} stroke-width="6" />
      <path d="M44 46 v84 M44 92 h30 v38" fill="none" stroke={C.coral} stroke-width="8" stroke-linejoin="round" />
      <path d="M196 46 v84 M196 92 h-30 v38" fill="none" stroke={A.ink} stroke-width="8" stroke-linejoin="round" />
      <Flag x={104} y={80} fill={C.coral} /><Flag x={136} y={80} fill={A.ink} />
    </Closeup>
  ),
  // TP04 A breakthrough in evaluating AI: a lighthouse beam cuts through fog to show a chip.
  TP04: () => (
    <Closeup theme="tipping">
      <path d="M58 46 L240 10 V80z" fill={C.light} opacity=".55" />
      <path d="M46 132 L52 54 H66 L72 132z" fill={C.card} /><path d="M48 104 h22 M50 80 h18" stroke={C.coral} stroke-width="6" />
      <rect x="48" y="40" width="22" height="14" fill={C.ink} /><path d="M46 40 L59 28 L72 40z" fill={C.coral} />
      <Chip x={176} y={36} s={30} fill={C.ink} core={C.coral} />
      <path d="M100 110 q30 -10 60 0 t60 0 M90 124 q34 -10 68 0 t68 0" fill="none" stroke={C.card} stroke-width="5" stroke-linecap="round" opacity=".7" />
    </Closeup>
  ),
  // TP05 A public turning point: a crowd tips a see-saw towards reform.
  TP05: () => (
    <Closeup theme="tipping">
      <path d="M40 78 L200 46" stroke={C.ink} stroke-width="6" stroke-linecap="round" /><path d="M110 132 L120 62 L130 132z" fill={C.ink} />
      {[52, 66, 80].map((x, i) => <Person x={x} y={76 - (x - 40) * 0.2} fill={[C.coral, S.ink, C.amber][i]} s={0.8} />)}
      <Institute x={168} y={52} w={26} h={16} />
      <path d="M186 22 v-10 M196 26 l6 -8 M176 26 l-6 -8" stroke={TP.ink} stroke-width="3" stroke-linecap="round" />
    </Closeup>
  ),

  // EL01 The general election: a renewed mandate. A ballot box, ticked, with a rising arrow.
  EL01: () => (
    <Closeup theme="politics">
      <rect x="72" y="62" width="96" height="70" rx="5" fill={C.card} /><rect x="102" y="68" width="36" height="6" rx="3" fill={C.ink} />
      <g transform="rotate(-6 120 40)"><rect x="98" y="24" width="44" height="40" rx="2" fill={C.card} /><path d="M108 44 l8 8 l16 -18" fill="none" stroke={PO.ink} stroke-width="5" stroke-linecap="round" stroke-linejoin="round" /></g>
      <path d="M180 120 L206 70" stroke={C.ground2} stroke-width="6" stroke-linecap="round" /><path d="M192 70 h16 v16" fill="none" stroke={C.ground2} stroke-width="6" stroke-linejoin="round" />
    </Closeup>
  ),
  // EL02 The general election: a new government. Keys handed over at the door, with boxes.
  EL02: () => (
    <Closeup theme="politics">
      <rect x="84" y="20" width="64" height="112" rx="4" fill={C.ink} /><path d="M84 20 a32 26 0 0 1 64 0" fill={C.ink} />
      <rect x="94" y="40" width="44" height="34" rx="2" fill={C.ink2} /><rect x="94" y="82" width="44" height="40" rx="2" fill={C.ink2} />
      <circle cx="132" cy="88" r="3" fill={C.amber} /><rect x="108" y="48" width="16" height="6" rx="2" fill={C.card} />
      <rect x="22" y="104" width="40" height="28" fill={C.amber} /><path d="M22 112 h40" stroke={C.amber2} stroke-width="2" /><rect x="34" y="84" width="30" height="20" fill={C.amber2} />
      <Hand x={190} y={84} rot={180} sleeve={PO.ink} />
      <circle cx="160" cy="98" r="6" fill="none" stroke={C.amber} stroke-width="3" /><path d="M160 104 v14 M160 112 h5" stroke={C.amber} stroke-width="3" />
    </Closeup>
  ),
};
