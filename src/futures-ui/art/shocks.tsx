// Redrawn surprise, tipping-point and election pictures (owner's review, 16 December 2026: the first versions were
// not clear enough metaphors). Each uses an image most people already read at a glance.
import type { JSX } from 'preact';
import { AIBrain, Box, Coin, Robot, Tape, Warning } from './metaphors.tsx';
import { C, Chip, Closeup, Flag, Hand, Person, T } from './motifs.tsx';

const S = T('safety'), A = T('alliances'), TP = T('tipping'), PO = T('politics');

export const SHOCKS: Record<string, () => JSX.Element> = {
  // EV01 Frontier breakthrough: AI's steady growth, step by step, then one sudden giant leap that bursts out of the
  // frame, far past a person for scale.
  EV01: () => (
    <Closeup theme="compute" jolt>
      <path d="M14 132 H226" stroke={C.ink} stroke-width="3" />
      {[[34, 116, 0.32], [64, 108, 0.42], [94, 98, 0.52]].map(([x, top, s]) => <g><rect x={x - 10} y={top} width="20" height={132 - top} fill={C.ink2} /><AIBrain x={x} y={top - 12} s={s} /></g>)}
      <rect x="140" y="64" width="34" height="68" fill={C.ink} />
      <path d="M157 26 l6 -14 l4 12 l12 -8 l-4 14 l14 2 l-12 8 l10 10 l-14 0 l2 14 l-10 -8 l-8 12 l-2 -14 l-14 4 l8 -12 l-12 -6 l14 -4 l-6 -12z" fill={C.light} />
      <AIBrain x={157} y={40} s={1.05} />
      <path d="M112 92 C120 70 128 60 136 54" fill="none" stroke={C.coral} stroke-width="4" stroke-linecap="round" /><path d="M128 50 l9 3 l-4 9" fill="none" stroke={C.coral} stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
      <Person x={210} y={132} fill={C.ink3} s={0.9} />
    </Closeup>
  ),
  // EV02 Scientific disappointment: diminishing returns. Each new model costs far more, shown by ever taller stacks of
  // coins, but the AI brain on top hardly grows; an investor scratches their head.
  EV02: () => (
    <Closeup theme="compute" jolt>
      <path d="M14 132 H226" stroke={C.ink} stroke-width="3" />
      {[[44, 2], [94, 5], [144, 9]].map(([x, n]) => <g>
        {Array.from({ length: n }, (_, i) => <rect x={x - 14} y={128 - i * 8} width="28" height="7" rx="3" fill={i % 2 ? C.amber2 : C.amber} />)}
        <AIBrain x={x} y={128 - n * 8 - 12} s={0.42} />
      </g>)}
      <path d="M30 98 Q90 54 170 50" fill="none" stroke={C.ink3} stroke-width="2.5" stroke-dasharray="5 4" />
      <Person x={204} y={132} fill={C.ink2} s={1.1} />
      <path d="M196 72 a7 7 0 1 1 9 7 v5" fill="none" stroke={C.ink} stroke-width="3.5" stroke-linecap="round" /><circle cx="205" cy="92" r="2.4" fill={C.ink} />
    </Closeup>
  ),
  // EV06 Safety or misuse incident: the AI brain behind caution tape, with a warning sign.
  EV06: () => (
    <Closeup theme="safety" jolt>
      <AIBrain x={120} y={72} s={1.3} />
      <Tape x1={20} y1={44} x2={220} y2={104} />
      <Tape x1={20} y1={110} x2={220} y2={50} />
      <Warning x={196} y={124} s={0.9} />
    </Closeup>
  ),
  // EV08 Cooperation opportunity: two countries' hands reach towards each other, not quite touching.
  EV08: () => (
    <Closeup theme="alliances" jolt>
      <Hand x={96} y={78} rot={-8} s={1.6} sleeve={C.coral} />
      <Hand x={144} y={78} rot={188} s={1.6} sleeve={A.ink} />
      <path d="M114 62 l2 -10 M120 60 v-12 M126 62 l-2 -10" stroke={C.amber} stroke-width="3" stroke-linecap="round" />
      <circle cx="120" cy="76" r="4" fill={C.light} />
      <Flag x={34} y={128} fill={C.coral} /><Flag x={200} y={128} fill={A.ink} />
    </Closeup>
  ),
  // EV09 Economic disruption: a robot takes the worker's desk; the worker leaves with a box of belongings.
  EV09: () => (
    <Closeup theme="services" jolt>
      <rect x="40" y="96" width="96" height="8" rx="2" fill={C.ink} /><path d="M48 104 v34 M128 104 v34" stroke={C.ink} stroke-width="5" />
      <rect x="70" y="66" width="40" height="28" rx="3" fill={C.ink2} /><rect x="74" y="70" width="32" height="20" fill={C.sky} /><rect x="86" y="94" width="8" height="4" fill={C.ink2} />
      <Robot x={60} y={138} s={0.9} />
      <Person x={212} y={140} fill={C.ink3} s={1.2} />
      <Box x={160} y={112} w={34} h={20} full />
    </Closeup>
  ),
  // EV10 Emergency: a hand reaches for a big red emergency stop button, with a flashing light.
  EV10: () => (
    <Closeup theme="safety" jolt>
      <path d="M180 30 l14 -8 M184 44 h16 M180 58 l14 8" stroke={C.coral} stroke-width="3" stroke-linecap="round" />
      <path d="M160 60 V40 a12 12 0 0 1 24 0 V60z" fill={C.coral} transform="translate(-6 0)" />
      <rect x="64" y="108" width="112" height="26" rx="5" fill={C.amber} /><path d="M70 120 h100" stroke={C.ink} stroke-width="2" stroke-dasharray="8 6" />
      <ellipse cx="120" cy="106" rx="34" ry="9" fill={C.ink} />
      <path d="M90 104 V88 a30 14 0 0 1 60 0 V104z" fill={C.coral} /><ellipse cx="120" cy="88" rx="30" ry="12" fill={C.coral2} />
      <Hand x={74} y={58} rot={35} s={1.4} sleeve={C.ink2} />
    </Closeup>
  ),
  // EV12 Chip supply shock: empty shelves with one chip left, and a long queue of countries waiting.
  EV12: () => (
    <Closeup theme="compute" jolt>
      <rect x="20" y="24" width="96" height="112" rx="3" fill={C.ink2} />
      <rect x="26" y="30" width="84" height="30" fill={C.sky2} /><rect x="26" y="66" width="84" height="30" fill={C.sky2} /><rect x="26" y="102" width="84" height="28" fill={C.sky2} />
      <Chip x={86} y={74} s={16} fill={C.coral} core={C.coral2} />
      {[136, 158, 180, 202].map((x, i) => <g><Person x={x} y={138} fill={[C.coral, A.ink, C.ground2, C.amber][i]} /><Flag x={x + 4} y={108} fill={[C.coral, A.ink, C.ground2, C.amber][i]} /></g>)}
    </Closeup>
  ),
  // EV14 Break-up ruling abroad: a foreign court's gavel smashes a giant firm's block into smaller pieces.
  EV14: () => (
    <Closeup theme="markets" jolt>
      <path d="M14 46 L44 30 L74 46Z" fill={C.card} /><rect x="16" y="46" width="56" height="5" fill={C.card2} />
      <path d="M22 54 v38 M34 54 v38 M46 54 v38 M58 54 v38 M68 54 v38" stroke={C.card} stroke-width="5" /><rect x="12" y="92" width="64" height="7" fill={C.card2} />
      <Flag x={44} y={30} fill={C.coral} />
      <rect x="104" y="96" width="30" height="30" rx="2" fill={C.ink} /><rect x="138" y="96" width="30" height="30" rx="2" fill={C.ink2} />
      <rect x="104" y="62" width="30" height="30" rx="2" fill={C.ink2} transform="rotate(-10 119 77)" /><rect x="140" y="60" width="30" height="30" rx="2" fill={C.ink} transform="rotate(12 155 75)" />
      <g transform="rotate(-35 196 34)"><rect x="170" y="16" width="52" height="24" rx="4" fill={C.coral} /><rect x="192" y="40" width="9" height="56" rx="3" fill={C.ink} /></g>
      <path d="M136 52 l-4 -10 M150 48 v-12" stroke={C.amber} stroke-width="3" stroke-linecap="round" />
    </Closeup>
  ),
  // EV15 AI-enabled financial attack: a trading screen crashes red while a computer virus crawls across it.
  EV15: () => (
    <Closeup theme="markets" jolt>
      <rect x="30" y="18" width="180" height="104" rx="6" fill={C.ink} /><rect x="38" y="26" width="164" height="88" rx="2" fill={C.night} />
      <rect x="108" y="122" width="24" height="12" fill={C.ink} /><rect x="88" y="132" width="64" height="6" rx="3" fill={C.ink} />
      <path d="M46 60 L70 50 L92 58 L112 40 L128 46 L148 94 L166 88 L190 106" fill="none" stroke={C.coral} stroke-width="4" stroke-linejoin="round" />
      <g transform="translate(150 54)"><ellipse rx="11" ry="14" fill={C.ground} /><circle cy="-15" r="6" fill={C.ground} />
        <path d="M-11 -6 h-8 M-11 2 h-9 M-11 10 h-8 M11 -6 h8 M11 2 h9 M11 10 h8 M-3 -20 l-4 -6 M3 -20 l4 -6" stroke={C.ground} stroke-width="2.4" /></g>
      <Coin x={60} y={136} r={6} /><Coin x={190} y={136} r={6} />
    </Closeup>
  ),
  // EV20 Evaluation breakthrough: a doctor's check-up for AI, a stethoscope on the AI brain and a ticked checklist.
  EV20: () => (
    <Closeup theme="safety" jolt>
      <AIBrain x={92} y={68} s={1.15} />
      <path d="M44 22 v16 c0 18 30 18 30 0 v-16" fill="none" stroke={C.ink} stroke-width="3" />
      <path d="M59 54 c0 34 10 40 26 30" fill="none" stroke={C.ink} stroke-width="3" /><circle cx="88" cy="82" r="7" fill={C.ink2} stroke={C.ink} stroke-width="2" />
      <rect x="156" y="28" width="56" height="78" rx="4" fill={C.card} /><rect x="172" y="22" width="24" height="10" rx="3" fill={C.ink2} />
      {[44, 62, 80].map((y) => <g><path d={`M164 ${y} l5 5 l9 -10`} fill="none" stroke={S.ink} stroke-width="3" stroke-linecap="round" stroke-linejoin="round" /><path d={`M184 ${y} h20`} stroke={C.card2} stroke-width="3" /></g>)}
    </Closeup>
  ),

  // TP01 A major AI incident with global reach: the globe wrapped in caution tape, with a warning sign.
  TP01: () => (
    <Closeup theme="tipping">
      <circle cx="120" cy="74" r="50" fill={C.sea} />
      <path d="M84 50 q16 -12 34 -4 t22 22 q-18 14 -40 6z M130 86 q22 -6 30 12 q-12 20 -30 14z M78 92 q10 4 12 16 q-10 4 -16 -6z" fill={C.ground} />
      <circle cx="120" cy="74" r="50" fill="none" stroke={C.ink} stroke-width="3" />
      <Tape x1={58} y1={52} x2={186} y2={100} w={13} />
      <Tape x1={60} y1={102} x2={182} y2={42} w={13} />
      <Warning x={204} y={126} s={0.85} />
    </Closeup>
  ),
  // TP02 The AI investment bubble bursts: a pin pops a big bubble full of money and an AI brain.
  TP02: () => (
    <Closeup theme="tipping">
      <circle cx="110" cy="74" r="52" fill={C.card} opacity=".45" /><circle cx="110" cy="74" r="52" fill="none" stroke={TP.ink} stroke-width="2.5" />
      <path d="M78 42 a40 40 0 0 1 26 -14" fill="none" stroke={C.card} stroke-width="5" stroke-linecap="round" />
      <AIBrain x={104} y={70} s={0.85} />
      <Coin x={82} y={104} /><Coin x={100} y={112} /><Coin x={130} y={104} />
      <path d="M220 18 L166 60" stroke={C.ink} stroke-width="3" /><circle cx="222" cy="16" r="6" fill={C.coral} />
      <path d="M160 50 l-10 -8 M168 70 l12 6 M150 64 l-4 10 M172 52 l10 -6" stroke={TP.ink} stroke-width="3" stroke-linecap="round" />
    </Closeup>
  ),
  // EL02 The general election: a new government. One leader carries out a box of belongings as another arrives with
  // a suitcase, at the door of government.
  EL02: () => (
    <Closeup theme="politics">
      <rect x="92" y="22" width="56" height="114" rx="3" fill={C.ink} /><path d="M92 22 a28 20 0 0 1 56 0" fill={C.ink} />
      <rect x="100" y="44" width="40" height="34" rx="2" fill={C.ink2} /><rect x="100" y="84" width="40" height="44" rx="2" fill={C.ink2} />
      <circle cx="120" cy="34" r="5" fill={C.amber2} /><circle cx="134" cy="100" r="3" fill={C.amber} />
      <Person x={66} y={140} fill={C.ink3} s={1.2} /><Box x={14} y={112} w={34} h={20} full />
      <Person x={184} y={140} fill={PO.ink} s={1.2} /><rect x="196" y="112" width="26" height="22" rx="3" fill={C.coral} /><path d="M203 112 v-5 h12 v5" fill="none" stroke={C.coral} stroke-width="2.4" />
      <path d="M78 80 h-14 l4 -4 M64 80 l4 4" fill="none" stroke={C.ink3} stroke-width="2.4" stroke-linecap="round" /><path d="M176 80 h-14 l4 -4 M162 80 l4 4" fill="none" stroke={PO.ink} stroke-width="2.4" stroke-linecap="round" />
    </Closeup>
  ),
};
