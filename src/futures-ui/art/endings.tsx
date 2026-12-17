// The AI Futures ending pictures (owner's review, 16 December 2026): each named ending (content/endings.yaml) as one
// clear metaphor, on a colour that sets its mood, without a theme emblem. Slots and alt text are in
// content/images.yaml, under ending-<id>; ending pictures are only ever shown on the ending.
import type { ComponentChildren, JSX } from 'preact';
import { AIBrain, Coin, Pause, Robot } from './metaphors.tsx';
import { C, Chip, Closeup, Flag, House, Person, T } from './motifs.tsx';

const A = T('alliances'), S = T('safety');
const End = ({ bg, children }: { bg: string; children: ComponentChildren }) => <Closeup theme="safety" bg={bg} emblem={false}>{children}</Closeup>;
const Town = ({ x, n = 3, gap = 26, lit = true }: { x: number; n?: number; gap?: number; lit?: boolean }) => (
  <g>{Array.from({ length: n }, (_, i) => <House x={x + i * gap} y={138} w={20} h={16} lit={lit} roof={[C.coral, C.amber, C.ground2][i % 3]} />)}</g>
);
// A rocket with an AI chip in its window, nose up at y - 42, tail at y + 16; for acceleration under pressure.
const Rocket = ({ x, y, rot = 0 }: { x: number; y: number; rot?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <path d="M-6 16 Q0 40 6 16Z" fill={C.amber} /><path d="M-3 16 Q0 30 3 16Z" fill={C.amber2} />
    <path d="M-9 2 L-20 20 L-8 16Z M9 2 L20 20 L8 16Z" fill={C.coral} />
    <path d="M0 -42 C13 -28 13 0 9 16 H-9 C-13 0 -13 -28 0 -42Z" fill={C.card} />
    <circle cx="0" cy="-14" r="8" fill={C.ink2} /><Chip x={-4.5} y={-18.5} s={9} fill={C.amber} core={C.amber2} />
  </g>
);
// A flower whose head is a chip, on a stem from the ground at y up to top; for governed expansion.
const ChipFlower = ({ x, top, y = 140 }: { x: number; top: number; y?: number }) => (
  <g>
    <path d={`M${x} ${y} V${top + 8}`} stroke={C.ground2} stroke-width="3" />
    <path d={`M${x} ${(y + top) / 2 + 6} q-10 -2 -12 -10 q10 0 12 8z M${x} ${(y + top) / 2 + 14} q10 -2 12 -10 q-10 0 -12 8z`} fill={C.ground2} />
    <Chip x={x - 8} y={top - 8} s={16} fill={C.coral} core={C.amber2} />
  </g>
);
// A chess king, for the managed rivalry.
const King = ({ x, fill }: { x: number; fill: string }) => (
  <g><path d={`M${x - 12} 76 h24 l-4 -6 h-16z`} fill={fill} /><path d={`M${x - 8} 70 l4 -30 h8 l4 30z`} fill={fill} /><circle cx={x} cy="36" r="7" fill={fill} />
    <path d={`M${x} 20 v10 M${x - 4} 24 h8`} stroke={fill} stroke-width="3" /></g>
);

export const ENDINGS: Record<string, () => JSX.Element> = {
  // Irreversible outcome: a desk globe, unmistakably the world, split in two and falling from its stand.
  'ending-irreversible': () => (
    <End bg={C.night}>
      <path d="M86 140 h68" stroke={C.amber} stroke-width="6" stroke-linecap="round" /><path d="M120 140 v-14" stroke={C.amber} stroke-width="6" />
      <path d="M62 78 a58 58 0 0 0 58 58" fill="none" stroke={C.amber} stroke-width="5" stroke-linecap="round" />
      <g transform="rotate(-14 100 76)">
        <path d="M114 22 a52 52 0 0 0 0 104 l8 -14 l-10 -12 l12 -16 l-10 -14 l12 -14 l-8 -14 l8 -10z" fill={C.sea} />
        <path d="M80 40 q14 -6 24 4 q-2 12 -14 14 q-10 -6 -10 -18z M70 80 q12 -4 20 6 q-2 14 -14 16 q-8 -8 -6 -22z" fill={C.ground} />
        <g fill="none" stroke={C.card} stroke-width="1.4" opacity=".7"><path d="M66 74 h52 M72 50 h44 M72 98 h44" /><path d="M114 22 c-22 16 -22 88 0 104 M114 22 c-40 18 -40 86 0 104" /></g>
      </g>
      <g transform="translate(18 8) rotate(16 140 76)">
        <path d="M124 22 a52 52 0 0 1 0 104 l-6 -14 l10 -12 l-12 -16 l10 -14 l-12 -14 l8 -14 l-6 -10z" fill={C.sea} />
        <path d="M140 52 q16 -4 22 10 q-6 12 -18 8z M134 92 q14 2 18 14 q-10 8 -20 -2z" fill={C.ground} />
        <g fill="none" stroke={C.card} stroke-width="1.4" opacity=".7"><path d="M128 74 h46 M126 50 h40 M126 98 h40" /><path d="M124 22 c22 16 22 88 0 104 M124 22 c40 18 40 86 0 104" /></g>
      </g>
      <g fill={C.sea}><path d="M112 132 l6 -6 l4 7z" /><path d="M128 136 l5 -7 l5 6z" /></g>
    </End>
  ),
  // Unrestrained future: the post it was tied to stands empty, its lead snapped and its collar lying open, while a
  // giant robot strides away over the tiny town.
  'ending-unrestrained': () => (
    <End bg={C.dawn}>
      <rect x="22" y="70" width="10" height="68" rx="2" fill={C.ink2} /><rect x="18" y="66" width="18" height="6" rx="2" fill={C.ink2} />
      <path d="M32 84 C48 92 52 108 60 112" fill="none" stroke={C.coral} stroke-width="4" stroke-linecap="round" />
      <path d="M60 112 l6 -4 M60 112 l7 2 M60 112 l4 6" stroke={C.coral} stroke-width="2" stroke-linecap="round" />
      <path d="M70 136 a12 6 0 1 1 24 0" fill="none" stroke={C.coral} stroke-width="5" /><circle cx="82" cy="130" r="3" fill={C.amber} />
      <g transform="rotate(10 168 138)"><Robot x={168} y={138} s={1.45} fill={C.ink} eye={C.coral} /></g>
      <path d="M118 124 h-14 M120 108 h-20 M118 92 h-12" stroke={C.ink3} stroke-width="3" stroke-linecap="round" />
      <House x={204} y={140} w={14} h={10} /><House x={222} y={140} w={14} h={10} roof={C.amber} />
    </End>
  ),
  // Governance gap: a race in which a robot sprints far ahead while a snail carrying the rulebook crawls behind.
  'ending-governance_gap': () => (
    <End bg={C.sky}>
      <path d="M0 138 H240" stroke={C.card} stroke-width="3" /><path d="M222 138 V90" stroke={C.ink} stroke-width="2" /><path d="M222 90 h12 v6 h-12z M228 96 h6 v6 h-6z" fill={C.ink} />
      <g transform="rotate(-12 178 120)"><Robot x={178} y={138} s={0.95} fill={C.ink} /></g>
      <path d="M140 92 h-24 M144 106 h-30 M140 120 h-22" stroke={C.ink3} stroke-width="3" stroke-linecap="round" />
      <path d="M22 138 h44 c4 0 6 -4 4 -8 l-4 -2" fill={C.ground} /><circle cx="44" cy="122" r="16" fill={C.amber} /><path d="M44 122 m-9 0 a9 9 0 1 1 9 9" fill="none" stroke={C.amber2} stroke-width="3" />
      <path d="M66 128 l4 -14 M70 128 l8 -12" stroke={C.ground} stroke-width="2.4" stroke-linecap="round" />
      <rect x="30" y="94" width="28" height="18" rx="2" fill={C.card} /><path d="M44 94 v18" stroke={C.card2} stroke-width="2" /><path d="M34 100 h6 M48 100 h6 M34 105 h6 M48 105 h6" stroke={C.card2} stroke-width="1.5" />
    </End>
  ),
  // Governed frontier: a high-speed AI train races ahead, but on rails the public has laid, with a green signal and
  // people waving it through.
  'ending-governed_frontier': () => (
    <End bg={C.sky2}>
      <circle cx="210" cy="26" r="12" fill={C.amber2} />
      <path d="M0 122 Q120 96 240 106" fill="none" stroke={C.ink2} stroke-width="3" /><path d="M0 134 Q120 108 240 118" fill="none" stroke={C.ink2} stroke-width="3" />
      {Array.from({ length: 12 }, (_, i) => { const x = 8 + i * 20, y = 128 - Math.sin((x / 240) * Math.PI) * 24 + (x / 240) * 6; return <rect x={x} y={y - 9} width="5" height="16" fill={C.card2} />; })}
      <g transform="rotate(-8 110 104)">
        <path d="M24 78 h116 c30 0 48 14 54 30 H24z" fill={C.card} />
        <rect x="24" y="98" width="166" height="7" fill={C.ground2} />
        {[34, 56, 78, 100, 122].map((x) => <rect x={x} y="84" width="16" height="10" rx="2" fill={C.ink2} />)}
        <path d="M150 84 c14 2 24 8 30 16 h-30z" fill={C.ink2} />
        <circle cx="44" cy="108" r="5" fill={C.ink} /><circle cx="150" cy="108" r="5" fill={C.ink} />
      </g>
      <AIBrain x={96} y={74} s={0.3} fill={C.coral} />
      <rect x="214" y="58" width="6" height="52" fill={C.ink} /><rect x="208" y="40" width="18" height="22" rx="4" fill={C.ink} /><circle cx="217" cy="51" r="5" fill="#3BB273" />
      <Person x={180} y={142} fill={C.coral} s={0.8} /><Person x={194} y={142} fill={A.ink} s={0.8} />
      <path d="M176 112 l-4 -6 M198 112 l4 -6" stroke={C.ink3} stroke-width="2.4" stroke-linecap="round" />
    </End>
  ),
  // Reckoning: the piggy bank that paid for the race lies broken, coins spilled across the ground.
  'ending-reckoning': () => (
    <End bg={C.storm}>
      <path d="M60 96 a46 32 0 0 1 64 -36 l-4 12 l10 8 l-8 14 l6 12 l-8 14 h-44 a46 32 0 0 1 -16 -24z" fill={C.coral2} />
      <path d="M144 70 l6 10 l-8 14 l6 12 l-4 14 h20 a46 32 0 0 0 -2 -54z" fill={C.coral2} transform="translate(14 6) rotate(12 150 90)" />
      <rect x="70" y="118" width="10" height="16" fill={C.coral2} /><rect x="100" y="118" width="10" height="16" fill={C.coral2} />
      <circle cx="74" cy="84" r="4" fill={C.ink} /><path d="M48 92 h-12" stroke={C.coral2} stroke-width="7" stroke-linecap="round" />
      <Chip x={88} y={72} s={14} fill={C.ink2} core={C.ink3} />
      <Coin x={150} y={134} r={7} /><Coin x={170} y={130} r={7} /><Coin x={194} y={136} r={7} /><Coin x={130} y={138} r={6} />
    </End>
  ),
  // Costly pursuit: a robot runs in a hamster wheel, fed with coins, going nowhere.
  'ending-costly_pursuit': () => (
    <End bg={C.dawn}>
      <circle cx="112" cy="76" r="54" fill="none" stroke={C.ink} stroke-width="6" />
      <g stroke={C.ink2} stroke-width="2">{Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return <path d={`M${112 + Math.cos(a) * 54} ${76 + Math.sin(a) * 54} L${112 + Math.cos(a) * 46} ${76 + Math.sin(a) * 46}`} />; })}</g>
      <path d="M112 76 L82 140 M112 76 L142 140" stroke={C.ink} stroke-width="5" /><circle cx="112" cy="76" r="6" fill={C.ink} />
      <g transform="rotate(-14 112 124)"><Robot x={112} y={128} s={0.72} fill={C.coral} /></g>
      <path d="M200 16 v40 l-14 16 h28 l-14 -16" fill={C.ink2} />
      <Coin x={200} y={10} r={7} /><Coin x={200} y={90} r={6} /><Coin x={196} y={110} r={6} />
    </End>
  ),
  // Managed rivalry: two rival kings face each other across a chessboard, the game played by its rules.
  'ending-managed_rivalry': () => (
    <End bg={C.sky}>
      <path d="M40 112 L84 72 H156 L200 112Z" fill={C.card} />
      {Array.from({ length: 4 }, (_, r) => Array.from({ length: 8 }, (_, c) => {
        if ((r + c) % 2) return null;
        const y0 = 72 + r * 10, l0 = 84 - r * 11, l1 = 84 - (r + 1) * 11, w0 = (72 + r * 22) / 8, w1 = (72 + (r + 1) * 22) / 8;
        return <path d={`M${l0 + c * w0} ${y0} h${w0} L${l1 + (c + 1) * w1} ${y0 + 10} h${-w1}z`} fill={C.ink2} />;
      }))}
      <King x={84} fill={C.coral} /><King x={156} fill={A.ink} />
    </End>
  ),
  // Inherited empire: one firm's tower wears a crown, and the town below sits in its shadow.
  'ending-inherited_empire': () => (
    <End bg={C.bg}>
      <rect x="96" y="50" width="48" height="88" fill={C.ink} /><path d="M104 62 h32 M104 74 h32 M104 86 h32 M104 98 h32 M104 110 h32" stroke={C.ink3} stroke-width="3" />
      <path d="M90 48 L92 18 L106 32 L120 10 L134 32 L148 18 L150 48Z" fill={C.amber} /><circle cx="120" cy="34" r="4" fill={C.coral} /><circle cx="104" cy="40" r="3" fill={C.coral} /><circle cx="136" cy="40" r="3" fill={C.coral} />
      <path d="M144 138 L232 138 L232 128Z" fill={C.ink} opacity=".25" /><path d="M96 138 L8 138 L8 128Z" fill={C.ink} opacity=".25" />
      <Town x={14} n={3} gap={24} /><Town x={160} n={3} gap={24} />
    </End>
  ),
  // Platform society: the whole town lives inside one giant phone screen.
  'ending-platform_society': () => (
    <End bg={C.sky}>
      <rect x="62" y="8" width="116" height="138" rx="14" fill={C.ink} /><rect x="70" y="20" width="100" height="112" rx="4" fill={C.sky2} />
      <rect x="108" y="12" width="24" height="4" rx="2" fill={C.ink2} /><circle cx="120" cy="139" r="3.5" fill={C.ink2} />
      <path d="M70 110 Q120 98 170 110 V132 H70z" fill={C.ground} />
      <House x={78} y={116} w={18} h={14} /><House x={104} y={112} w={18} h={14} roof={C.amber} /><House x={130} y={114} w={18} h={14} roof={C.ground2} />
      <circle cx="146" cy="40" r="8" fill={C.amber2} />
      <Person x={34} y={140} fill={C.coral} /><Person x={206} y={140} fill={A.ink} />
      <path d="M44 112 L64 100 M196 112 L176 100" stroke={C.ink3} stroke-width="2" stroke-dasharray="3 3" />
    </End>
  ),
  // Unequal transformation: a few ride an escalator up to a gleaming city; the rest are left at the bottom.
  'ending-unequal_transformation': () => (
    <End bg={C.sky}>
      <rect x="150" y="20" width="18" height="44" fill={C.ink2} /><rect x="172" y="10" width="20" height="54" fill={C.ink} /><rect x="196" y="26" width="18" height="38" fill={C.ink2} />
      <circle cx="160" cy="30" r="2" fill={C.light} /><circle cx="182" cy="22" r="2" fill={C.light} /><circle cx="182" cy="40" r="2" fill={C.light} /><circle cx="205" cy="38" r="2" fill={C.light} />
      <rect x="140" y="64" width="90" height="6" fill={C.ground2} />
      <path d="M60 138 L150 64 L162 64 L72 138Z" fill={C.card2} /><path d="M60 138 L150 64" stroke={C.ink} stroke-width="3" />
      <Person x={104} y={104} fill={C.amber} s={0.85} /><Person x={130} y={82} fill={C.coral} s={0.85} />
      <rect x="0" y="118" width="62" height="32" fill={C.night} opacity=".3" />
      <Person x={14} y={140} fill={C.ink3} /><Person x={28} y={140} fill={C.ink3} /><Person x={42} y={140} fill={C.ink3} /><Person x={56} y={140} fill={C.ink3} />
    </End>
  ),
  // Recovered future: a green shoot grows from a cracked chip as the sun rises.
  'ending-recovered_future': () => (
    <End bg={C.dawn}>
      <circle cx="120" cy="96" r="58" fill={C.amber2} opacity=".7" />
      <Chip x={84} y={92} s={72} fill={C.ink2} core={C.ink3} />
      <path d="M120 92 l-6 14 l8 10 l-6 14 l4 12" fill="none" stroke={C.night} stroke-width="3" />
      <path d="M120 92 C120 70 118 58 120 40" stroke={C.ground2} stroke-width="5" fill="none" stroke-linecap="round" />
      <path d="M120 60 C104 56 96 44 100 34 C114 36 120 48 120 60z" fill={C.ground} /><path d="M120 50 C134 44 142 32 140 22 C126 24 120 36 120 50z" fill={C.ground} />
    </End>
  ),
  // Governed but fragile: the rules stand, but as a house of cards.
  'ending-governed_but_fragile': () => (
    <End bg={C.sky}>
      {[[0, 3], [1, 2], [2, 1]].map(([row, n]) => Array.from({ length: n }, (_, i) => {
        const w = 32, x = 120 - (n * w) / 2 + i * w, y = 138 - row * 40;
        return <g><path d={`M${x + 2} ${y} L${x + w / 2} ${y - 38} L${x + w / 2 + 3} ${y - 38} L${x + 5} ${y}z`} fill={C.card} /><path d={`M${x + w - 2} ${y} L${x + w / 2} ${y - 38} L${x + w / 2 - 3} ${y - 38} L${x + w - 5} ${y}z`} fill={C.card} />
          {row < 2 && i < n - 1 && <rect x={x + w / 2} y={y - 41} width={w} height="3" fill={C.card} />}</g>;
      }))}
      <Flag x={120} y={56} fill={C.ground2} />
      <path d="M176 40 q10 4 8 14 M184 30 q14 6 12 22" fill="none" stroke={C.ink3} stroke-width="2.5" stroke-linecap="round" />
    </End>
  ),
  // Shared progress: everyone takes an equal slice of the pie that AI has made.
  'ending-shared_progress': () => (
    <End bg={C.sky2}>
      <circle cx="120" cy="78" r="44" fill={C.amber} /><circle cx="120" cy="78" r="36" fill={C.amber2} />
      <path d="M120 78 V34 M120 78 L158 100 M120 78 L82 100" stroke={C.card} stroke-width="3.5" />
      <AIBrain x={120} y={72} s={0.36} fill={C.coral} />
      <Person x={40} y={140} fill={C.coral} /><Person x={70} y={140} fill={A.ink} /><Person x={170} y={140} fill={C.ground2} /><Person x={200} y={140} fill={C.ink2} />
      <path d="M48 100 l18 -10 M192 100 l-18 -10" stroke={C.ink3} stroke-width="2" stroke-dasharray="3 3" />
    </End>
  ),
  // Pause without a plan: everything stops, and no one knows what comes next.
  'ending-pause_without_plan': () => (
    <End bg={C.storm}>
      <Pause x={120} y={72} r={40} fill={C.ink} bar={C.card} />
      {[[52, 50, 1], [190, 44, 1.2], [70, 120, 0.9], [176, 116, 1]].map(([x, y, s]) => (
        <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-7 -6 a7 7 0 1 1 9 7 v5" fill="none" stroke={C.card} stroke-width="4" stroke-linecap="round" /><circle cx="2" cy="14" r="2.6" fill={C.card} /></g>
      ))}
    </End>
  ),
  // Deliberate pause: a planned stop. The pause button, and people around a table drawing up the plan.
  'ending-deliberate_pause': () => (
    <End bg={C.sky2}>
      <Pause x={64} y={56} r={32} fill={S.ink} bar={C.card} />
      <rect x="112" y="92" width="110" height="8" rx="3" fill={C.ink} /><path d="M122 100 v38 M212 100 v38" stroke={C.ink} stroke-width="5" />
      <rect x="132" y="70" width="70" height="24" rx="2" fill={C.card} transform="rotate(-4 167 82)" />
      <path d="M142 86 l12 -8 l12 6 l14 -10 l12 4" fill="none" stroke={C.coral} stroke-width="2.4" />
      <Person x={124} y={140} fill={C.coral} /><Person x={212} y={140} fill={A.ink} />
      <path d="M40 112 l6 6 l12 -14" fill="none" stroke={S.ink} stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
    </End>
  ),
  // The four worlds without a named ending of their own (owner's request, 17 December 2026): when the world ends in
  // one of them but meets none of its named endings' conditions, the ending shows the world's own picture.
  // Acceleration under governance pressure: an AI rocket climbs fast while people on the ground hold it by ropes,
  // leaning back with all their weight: no one yet knows who will win.
  'ending-S2': () => (
    <End bg={C.sky}>
      <path d="M196 34 l18 -12 M204 46 l18 -10 M186 26 l12 -16" stroke={C.card} stroke-width="3" stroke-linecap="round" opacity=".8" />
      {[34, 70, 106].map((px) => <path d={`M${px + 4} 118 L162 71`} stroke={C.ink2} stroke-width="2.2" />)}
      <Rocket x={170} y={60} rot={35} />
      {[34, 70, 106].map((px, i) => <g transform={`rotate(-18 ${px} 142)`}><Person x={px} y={142} s={1.35} fill={[C.coral, A.ink, C.ground2][i]} /></g>)}
    </End>
  ),
  // The expensive race: two robots sprint for a finish line that carries a price tag, shedding coins as they run.
  'ending-S5': () => (
    <End bg={C.dawn}>
      <path d="M0 140 H240" stroke={C.card} stroke-width="3" />
      <path d="M212 140 V70 M232 140 V70" stroke={C.ink} stroke-width="3" /><path d="M212 84 Q222 90 232 84" stroke={C.coral} stroke-width="3" fill="none" />
      <path d="M222 70 V48" stroke={C.ink2} stroke-width="1.5" />
      <g transform="rotate(-12 222 34)"><path d="M208 22 h22 l8 12 l-8 12 h-22z" fill={C.amber} /><circle cx="232" cy="34" r="2.5" fill={C.card} /><Coin x={218} y={34} r={6} /></g>
      <g transform="rotate(-14 158 140)"><Robot x={158} y={140} s={0.95} fill={C.coral} /></g>
      <g transform="rotate(-14 114 140)"><Robot x={114} y={140} s={0.95} fill={A.ink} /></g>
      <path d="M84 82 h-20 M88 98 h-26 M132 76 h-14" stroke={C.ink3} stroke-width="3" stroke-linecap="round" />
      <Coin x={74} y={128} r={5} /><Coin x={54} y={134} r={5} /><Coin x={36} y={126} r={4.5} /><Coin x={18} y={133} r={4.5} /><Coin x={96} y={132} r={4} />
    </End>
  ),
  // Ungoverned expansion: cables grow out of a data centre like vines, creeping over the town's roofs, with no fence
  // and no gardener.
  'ending-S7': () => (
    <End bg={C.bg}>
      <rect x="12" y="96" width="76" height="44" rx="2" fill={C.ink} /><path d="M12 96 l8 -10 h60 l8 10z" fill={C.ink2} />
      {[22, 38, 54, 70].map((rx) => <g><rect x={rx} y="104" width="10" height="30" rx="1" fill={C.ink2} /><circle cx={rx + 5} cy="110" r="1.6" fill={C.amber} /><circle cx={rx + 5} cy="118" r="1.6" fill={C.light} /><circle cx={rx + 5} cy="126" r="1.6" fill={C.amber} /></g>)}
      <Town x={116} n={4} gap={28} />
      <g fill="none" stroke={C.ink2} stroke-width="3.5" stroke-linecap="round">
        <path d="M60 100 C70 60 110 50 130 104" /><path d="M48 100 C60 40 150 30 158 104" /><path d="M72 100 C100 70 170 60 188 106" />
        <path d="M36 100 C40 20 200 10 214 106" /><path d="M84 112 C110 112 112 126 124 126" />
      </g>
      <Chip x={124} y={96} s={10} fill={C.coral} core={C.amber2} /><Chip x={152} y={96} s={10} fill={C.coral} core={C.amber2} />
      <Chip x={182} y={98} s={10} fill={C.coral} core={C.amber2} /><Chip x={208} y={98} s={10} fill={C.coral} core={C.amber2} />
      <Chip x={104} y={52} s={8} fill={C.coral} core={C.amber2} /><Chip x={150} y={30} s={8} fill={C.coral} core={C.amber2} />
    </End>
  ),
  // Governed expansion: AI grows like a tended garden: chip-flowers of every height inside a neat fence, watered by
  // a gardener, with the town lit up behind.
  'ending-S8': () => (
    <End bg={C.sky}>
      <Town x={190} n={2} gap={24} />
      <ChipFlower x={40} top={78} /><ChipFlower x={66} top={62} /><ChipFlower x={92} top={86} /><ChipFlower x={118} top={70} />
      <g fill={C.card}>{Array.from({ length: 17 }, (_, i) => <path d={`M${12 + i * 13} 142 v-22 l4 -5 l4 5 v22z`} />)}</g>
      <path d="M10 126 H236 M10 136 H236" stroke={C.card} stroke-width="3" />
      <Person x={176} y={142} s={1.6} fill={C.coral} />
      <path d="M170 104 L160 96" stroke={C.coral} stroke-width="5" stroke-linecap="round" />
      <g transform="rotate(-18 150 92)"><path d="M140 84 h22 v16 h-22z" fill={C.ground2} /><path d="M140 88 L124 78" stroke={C.ground2} stroke-width="4" stroke-linecap="round" /><path d="M162 86 q8 0 6 10" fill="none" stroke={C.ground2} stroke-width="3" /></g>
      <g fill={C.sea}><circle cx="124" cy="86" r="2" /><circle cx="120" cy="94" r="2" /><circle cx="127" cy="98" r="2" /><circle cx="122" cy="104" r="2" /></g>
    </End>
  ),
};
