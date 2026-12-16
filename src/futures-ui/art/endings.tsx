// The AI Futures ending pictures: wide scenes, like the opening, so the ending feels like a world rather than a
// dilemma. Each named ending (content/endings.yaml) has one; the sky sets its mood. Slots and alt text are in
// content/images.yaml, under ending-<id>; ending pictures are only ever shown on the ending.
import type { JSX } from 'preact';
import { C, Cable, Chip, Cloud, Coins, DataCentre, Frame, House, Person, Rack, Shield, Tower } from './motifs.tsx';

// A row of houses, lit or dark.
const Town = ({ x, lit = true, n = 4, gap = 26 }: { x: number; lit?: boolean | boolean[]; n?: number; gap?: number }) => (
  <g>{Array.from({ length: n }, (_, i) => <House x={x + i * gap} lit={Array.isArray(lit) ? lit[i] : lit} roof={[C.coral, C.amber, C.ground2, C.coral2][i % 4]} />)}</g>
);
// A fence of rules: posts and rails.
const Fence = ({ x, w, h = 22 }: { x: number; w: number; h?: number }) => (
  <g><g fill={C.card}>{Array.from({ length: Math.floor(w / 10) + 1 }, (_, i) => <rect x={x + i * 10} y={120 - h} width="5" height={h} rx="2" />)}</g>
    <rect x={x - 2} y={120 - h * 0.7} width={w + 8} height="3" fill={C.card2} /><rect x={x - 2} y={120 - h * 0.3} width={w + 8} height="3" fill={C.card2} /></g>
);
const Sun = ({ x = 196, y = 34, r = 16, fill = C.amber2 }: { x?: number; y?: number; r?: number; fill?: string }) => <circle cx={x} cy={y} r={r} fill={fill} />;

export const ENDINGS: Record<string, () => JSX.Element> = {
  // Irreversible outcome: under a dark sky, one glowing tower stands over cracked ground and dark homes.
  'ending-irreversible': () => (
    <Frame bg={C.night}>
      <Tower x={110} w={22} h={96} fill={C.ink2} flag={C.coral} />
      <circle cx="121" cy="40" r="9" fill={C.coral} />
      <Town x={20} lit={false} n={3} /><Town x={160} lit={false} n={3} />
      <path d="M60 128 l12 -6 l6 8 l14 -4 M150 130 l10 -8 l8 6" fill="none" stroke={C.night} stroke-width="2.5" />
    </Frame>
  ),
  // Unrestrained future: towers race up past the frame, and the town is tiny beneath them.
  'ending-unrestrained': () => (
    <Frame bg={C.dawn}>
      <Sun x={40} y={30} fill={C.coral2} />
      <Tower x={96} w={24} h={112} fill={C.ink} flag={C.coral} /><Tower x={126} w={24} h={100} fill={C.ink2} flag={C.amber} /><Tower x={156} w={24} h={118} fill={C.ink} flag={C.coral2} />
      <Town x={16} n={3} gap={24} /><House x={196} lit={false} roof={C.amber} />
    </Frame>
  ),
  // Governance gap: the towers race ahead, while a short fence of rules lags far behind them.
  'ending-governance_gap': () => (
    <Frame bg={C.sky}>
      <Tower x={140} w={22} h={96} fill={C.ink} flag={C.coral} /><Tower x={170} w={22} h={84} fill={C.ink2} flag={C.amber} />
      <Fence x={22} w={60} h={18} />
      <Person x={98} fill={C.ground2} />
      <path d="M110 92 h22" stroke={C.ink3} stroke-width="2" stroke-dasharray="3 3" />
    </Frame>
  ),
  // Governed frontier: the frontier tower stands inside a strong fence, and the town is lit.
  'ending-governed_frontier': () => (
    <Frame bg={C.sky2}>
      <Sun />
      <Tower x={100} w={26} h={92} fill={C.ink} flag={C.ground2} />
      <Fence x={80} w={66} h={30} />
      <Town x={16} n={2} /><Town x={170} n={2} />
      <Shield x={113} y={36} s={0.7} fill={C.ground2} />
    </Frame>
  ),
  // Reckoning: idle data centres, a stopped crane and coins spilled on the ground under a grey sky.
  'ending-reckoning': () => (
    <Frame bg={C.storm}>
      <path d="M170 118 V30 M170 34 H226 M170 34 L152 46" fill="none" stroke={C.ink3} stroke-width="3.5" />
      <DataCentre x={24} y={90} w={60} h={28} lit={false} /><DataCentre x={92} y={96} w={46} h={22} lit={false} />
      <g transform="rotate(14 200 112)"><Coins x={196} n={3} /></g>
      <circle cx="150" cy="118" r="5" fill={C.amber} /><circle cx="214" cy="120" r="5" fill={C.amber} />
    </Frame>
  ),
  // Costly pursuit: the race goes on, and coins pour into the data centres faster than they can be earned.
  'ending-costly_pursuit': () => (
    <Frame bg={C.dawn}>
      <DataCentre x={110} y={80} w={100} h={38} />
      {[[60, 20], [78, 40], [96, 60], [70, 64]].map(([x, y]) => <g><circle cx={x} cy={y} r="7" fill={C.amber} /><circle cx={x} cy={y} r="4" fill="none" stroke={C.amber2} stroke-width="1.4" /></g>)}
      <path d="M100 78 q8 -4 10 4" fill="none" stroke={C.ink3} stroke-width="2" />
      <Town x={18} lit={[true, false]} n={2} />
    </Frame>
  ),
  // Managed rivalry: two rival towers, joined by a bridge, under a calm sky.
  'ending-managed_rivalry': () => (
    <Frame bg={C.sky}>
      <Tower x={40} w={26} h={84} fill={C.ink} flag={C.coral} /><Tower x={174} w={26} h={84} fill={C.ink2} flag={C.amber} />
      <path d="M66 60 Q120 44 174 60" fill="none" stroke={C.card} stroke-width="5" />
      <path d="M80 56 v6 M96 52 v8 M112 50 v8 M128 50 v8 M144 52 v8 M160 56 v6" stroke={C.card} stroke-width="2" />
      <Town x={82} n={3} gap={28} />
    </Frame>
  ),
  // Inherited empire: one giant tower holds the town by cables from every home.
  'ending-inherited_empire': () => (
    <Frame bg={C.bg}>
      <Tower x={100} w={40} h={104} fill={C.ink} flag={C.coral} />
      {[30, 60, 180, 210].map((x) => <Cable x1={x + 11} y1={100} x2={x < 120 ? 100 : 140} y2={40} sag={-8} />)}
      <House x={20} /><House x={50} roof={C.amber} /><House x={170} roof={C.ground2} /><House x={200} roof={C.coral2} />
    </Frame>
  ),
  // Platform society: every home is plugged into one cloud above the town.
  'ending-platform_society': () => (
    <Frame bg={C.sky}>
      <Cloud x={84} y={10} s={1.5} fill={C.ink2} />
      {[24, 62, 100, 138, 176, 206].map((x) => <path d={`M${x + 10} 100 L${120 + (x - 120) * 0.25} 46`} stroke={C.ink3} stroke-width="1.6" />)}
      <Town x={14} n={4} gap={38} /><House x={170} roof={C.ground2} /><House x={202} roof={C.amber} />
    </Frame>
  ),
  // Unequal transformation: half the town gleams with new technology, the other half is dark.
  'ending-unequal_transformation': () => (
    <Frame bg={C.sky}>
      <Town x={12} lit={false} n={4} />
      <rect x="0" y="0" width="120" height="150" fill={C.night} opacity=".45" />
      <DataCentre x={128} y={92} w={40} h={26} /><House x={176} /><House x={204} roof={C.amber} />
      <Sun x={196} y={30} r={14} />
      <path d="M120 0 V150" stroke={C.ink3} stroke-width="1.4" stroke-dasharray="4 4" />
    </Frame>
  ),
  // Recovered future: at sunrise, a sapling grows beside rebuilt homes and a small data centre.
  'ending-recovered_future': () => (
    <Frame bg={C.dawn}>
      <Sun x={120} y={70} r={26} fill={C.amber2} />
      <path d="M44 118 v-20" stroke={C.ground2} stroke-width="3" /><circle cx="44" cy="92" r="9" fill={C.ground} /><circle cx="52" cy="98" r="6" fill={C.ground} />
      <Town x={70} n={3} gap={28} /><DataCentre x={166} y={98} w={44} h={20} />
    </Frame>
  ),
  // Governed but fragile: a lit town under a protective shield, with cracks starting to show.
  'ending-governed_but_fragile': () => (
    <Frame bg={C.sky}>
      <path d="M30 118 C30 40 210 40 210 118" fill={C.mint} opacity=".55" />
      <path d="M30 118 C30 40 210 40 210 118" fill="none" stroke={C.ground2} stroke-width="3" />
      <path d="M150 52 l-6 12 l8 6 l-6 10 M76 60 l6 10 l-6 8" fill="none" stroke={C.coral} stroke-width="2" />
      <Town x={60} n={4} gap={30} />
    </Frame>
  ),
  // Shared progress: a lit town of many small data centres and homes, people together in the sun.
  'ending-shared_progress': () => (
    <Frame bg={C.sky2}>
      <Sun x={120} y={30} r={18} />
      <DataCentre x={18} y={98} w={30} h={20} /><House x={56} /><House x={84} roof={C.amber} /><DataCentre x={114} y={98} w={30} h={20} /><House x={152} roof={C.ground2} /><House x={180} roof={C.coral2} /><Rack x={210} y={92} h={26} />
      <Person x={70} y={134} fill={C.coral} s={0.7} /><Person x={86} y={134} fill={C.ground2} s={0.7} /><Person x={150} y={134} fill={C.amber} s={0.7} /><Person x={166} y={134} fill={C.ink2} s={0.7} />
    </Frame>
  ),
  // Pause without a plan: frozen cranes and idle data centres in a cold, still scene.
  'ending-pause_without_plan': () => (
    <Frame bg={C.storm}>
      <path d="M60 118 V36 M60 40 H110 M60 40 L44 52 M176 118 V30 M176 34 H226" fill="none" stroke={C.card2} stroke-width="3" />
      <DataCentre x={84} y={92} w={70} h={26} lit={false} />
      <Town x={18} lit={[false, true]} n={2} /><House x={196} lit={false} roof={C.ink3} />
      {[[30, 20], [90, 30], [150, 16], [210, 40], [120, 60]].map(([x, y]) => <circle cx={x} cy={y} r="1.8" fill={C.card} />)}
    </Frame>
  ),
  // Deliberate pause: by a calm lake, people plan together at a table; the data centres rest.
  'ending-deliberate_pause': () => (
    <Frame bg={C.sky2}>
      <path d="M0 108 Q120 98 240 108 V120 H0Z" fill={C.sea} />
      <DataCentre x={168} y={80} w={56} h={24} lit={false} />
      <rect x="70" y="104" width="70" height="7" rx="3" fill={C.ink} />
      <Person x={66} y={124} fill={C.coral} /><Person x={144} y={124} fill={C.ground2} /><Person x={105} y={100} fill={C.amber} s={0.8} />
      <Chip x={98} y={92} s={12} />
      <Sun x={40} y={30} r={14} />
    </Frame>
  ),
};
