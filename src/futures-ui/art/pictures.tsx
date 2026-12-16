// The AI Futures pictures, paper-cut style A (owner's choice, 16 December 2026): the opening and one for each of the
// twelve decisions. Each is a drawing id named by a slot in content/images.yaml, which holds its alt text.
// Surprises, tipping points, elections and endings come next.
import type { JSX } from 'preact';
import { C, Cable, Chip, Cloud, Coins, DataCentre, Flag, Frame, House, Hospital, Institute, Lab, Lens, Lock, Paper, Path, Person, Pylon, Rack, Shield, Shop, Tower, Westminster } from './motifs.tsx';


export const PICTURES: Record<string, () => JSX.Element> = {
  // 2027, the race: a chip rises like a sun over data centres; two rival towers fly their flags.
  opening: () => (
    <Frame>
      <Chip x={98} y={22} s={44} />
      <DataCentre x={14} y={88} w={62} h={30} />
      <DataCentre x={82} y={96} w={44} h={22} />
      <Tower x={170} h={64} flag={C.coral} />
      <Tower x={202} h={50} fill={C.ink2} flag={C.amber} />
    </Frame>
  ),

  // D01 National strategy: three paper paths from Westminster, to the frontier lab, the oversight institute and services.
  D01: () => (
    <Frame bg={C.bg}>
      <Path x1={116} y1={130} x2={42} y2={80} w1={14} w2={8} />
      <Path x1={120} y1={130} x2={120} y2={74} w1={14} w2={10} />
      <Path x1={124} y1={130} x2={198} y2={80} w1={14} w2={8} />
      <Lab x={22} y={80} w={38} h={26} />
      <Institute x={100} y={74} w={40} h={26} />
      <Hospital x={180} y={80} w={38} h={28} />
      <Westminster x={120} y={132} h={34} />
    </Frame>
  ),

  // D02 Safety testing network: the institute examines a chip; threads run to partners' flags.
  D02: () => (
    <Frame bg={C.sky}>
      <Cable x1={120} y1={60} x2={30} y2={46} sag={-6} dash />
      <Cable x1={120} y1={60} x2={210} y2={46} sag={-6} dash />
      <Cable x1={120} y1={60} x2={40} y2={100} sag={0} dash />
      <Cable x1={120} y1={60} x2={202} y2={100} sag={0} dash />
      <Flag x={30} y={48} fill={C.amber} /><Flag x={210} y={48} fill={C.coral} /><Flag x={40} y={102} fill={C.ground2} /><Flag x={202} y={102} fill={C.amber} />
      <Institute x={96} y={118} w={48} h={30} />
      <Chip x={106} y={36} s={24} />
      <Lens x={146} y={54} r={10} />
    </Frame>
  ),

  // D03 Frontier safeguards: a powerful chip behind a fence of rules, with a padlock; the rulebook on the ground.
  D03: () => (
    <Frame bg={C.sky}>
      <Chip x={96} y={36} s={48} fill={C.coral} core={C.coral2} />
      <g fill={C.card}>{Array.from({ length: 9 }, (_, i) => <rect x={62 + i * 14} y={70} width="7" height="48" rx="2" />)}</g>
      <rect x={58} y={80} width="124" height="5" fill={C.card2} /><rect x={58} y={100} width="124" height="5" fill={C.card2} />
      <Lock x={120} y={88} s={1.1} />
      <Paper x={20} y={104} w={30} seal />
      <Person x={208} fill={C.ink2} />
    </Frame>
  ),

  // D04 International safety standards: a round table of flags with a sealed agreement at its centre.
  D04: () => (
    <Frame bg={C.sky2}>
      <ellipse cx="120" cy="100" rx="78" ry="18" fill={C.ink2} />
      <ellipse cx="120" cy="96" rx="78" ry="18" fill={C.ground2} />
      <Paper x={104} y={86} w={32} seal />
      <Flag x={52} y={92} fill={C.amber} /><Flag x={84} y={80} fill={C.coral} /><Flag x={156} y={80} fill={C.ground2} /><Flag x={188} y={92} fill={C.amber2} />
      <Flag x={120} y={76} fill={C.ink2} />
      <Person x={36} y={120} /><Person x={204} y={120} fill={C.ink} />
    </Frame>
  ),

  // D05 Market structure: one giant's tower shades the small firms around it; a sapling of a firm grows in the light.
  D05: () => (
    <Frame bg={C.sky}>
      <path d="M130 114 Q70 112 14 120 L14 128 Q70 124 130 124Z" fill={C.ink} opacity=".28" />
      <Tower x={130} w={34} h={92} fill={C.ink} flag={C.coral} />
      <Shop x={22} awning={C.amber} /><Shop x={50} w={18} h={14} awning={C.coral2} /><Shop x={80} w={20} h={13} awning={C.amber2} />
      <Shop x={180} w={22} awning={C.ground2} />
      <path d="M216 118 v-12" stroke={C.ground2} stroke-width="2.5" /><circle cx="216" cy="102" r="6" fill={C.ground} />
    </Frame>
  ),

  // D06 Alliances and coalitions: two great towers, a ring of linked middle powers, and the UK between them.
  D06: () => (
    <Frame bg={C.sky}>
      <Tower x={14} w={22} h={74} fill={C.ink} flag={C.coral} />
      <Tower x={204} w={22} h={70} fill={C.ink2} flag={C.amber} />
      <path d="M70 96 Q120 74 170 96" fill="none" stroke={C.card} stroke-width="4" />
      <Flag x={72} y={98} fill={C.ground2} /><Flag x={96} y={88} fill={C.amber2} /><Flag x={144} y={88} fill={C.coral2} /><Flag x={168} y={98} fill={C.ground2} />
      <Person x={120} y={118} fill={C.coral} s={1.1} />
      <path d="M108 92 l-30 -24 M132 92 l30 -24" stroke={C.card2} stroke-width="2" stroke-dasharray="3 3" />
    </Frame>
  ),

  // D07 Compute and investment: a crane builds a data hall, fed by pylons and paid for in coins.
  D07: () => (
    <Frame bg={C.sky}>
      <path d="M150 118 V24 M150 28 H222 M150 28 L132 42 M214 28 V60" fill="none" stroke={C.amber} stroke-width="3.5" />
      <rect x="208" y="60" width="12" height="8" fill={C.ink2} />
      <DataCentre x={66} y={84} w={88} h={34} />
      <Rack x={168} y={78} h={40} /><Rack x={186} y={86} h={32} />
      <Pylon x={30} h={60} />
      <Cable x1={34} y1={66} x2={66} y2={88} sag={4} />
      <Coins x={14} n={4} />
    </Frame>
  ),

  // D08 Chips, compute and access: a crate of chips crosses the sea between two shores, past a raised barrier.
  D08: () => (
    <Frame bg={C.sky} ground={false}>
      <rect y="96" width="240" height="54" fill={C.sea} />
      <path d="M0 96 Q30 86 58 96 V150 H0Z" fill={C.ground} /><path d="M182 96 Q210 84 240 96 V150 H182Z" fill={C.ground} />
      <path d="M96 108 h56 l-8 14 h-40z" fill={C.ink} /><rect x="106" y="90" width="30" height="18" fill={C.amber} />
      <Chip x={113} y={93} s={12} fill={C.ink2} core={C.amber2} />
      <path d="M166 96 V60" stroke={C.ink2} stroke-width="3" /><path d="M166 62 L196 40" stroke={C.coral} stroke-width="5" stroke-linecap="round" />
      <Tower x={8} y={94} w={16} h={46} fill={C.ink2} flag={C.amber} />
      <Tower x={210} y={92} w={16} h={52} fill={C.ink} flag={C.coral} />
      <path d="M0 132 Q120 124 240 132" fill="none" stroke={C.sky2} stroke-width="2" opacity=".6" />
    </Frame>
  ),

  // D09 Procurement and resilience: a hospital and the town hall plugged into one cloud, with a backup line.
  D09: () => (
    <Frame bg={C.sky}>
      <Cloud x={92} y={16} s={1.2} />
      <Cable x1={110} y1={46} x2={56} y2={92} sag={-4} />
      <Cable x1={130} y1={46} x2={180} y2={92} sag={-4} />
      <Cable x1={56} y1={92} x2={180} y2={92} sag={16} dash color={C.amber} />
      <Hospital x={34} w={44} h={30} />
      <Institute x={160} w={42} h={26} roof={C.ink2} />
      <Rack x={112} y={84} h={34} />
    </Frame>
  ),

  // D10 Cross-border resilience and provider accountability: several countries' services tied to one provider's cloud,
  // with a shield of shared rules and one line sparking.
  D10: () => (
    <Frame bg={C.sky}>
      <Cloud x={88} y={14} s={1.3} fill={C.ink2} />
      <Cable x1={104} y1={46} x2={34} y2={96} sag={-2} /><Cable x1={120} y1={48} x2={92} y2={98} sag={-2} />
      <Cable x1={136} y1={48} x2={150} y2={98} sag={-2} /><Cable x1={152} y1={46} x2={208} y2={96} sag={-2} />
      <path d="M176 64 l6 -6 l-2 6 l6 -2 l-6 8" fill="none" stroke={C.amber} stroke-width="2" />
      <House x={24} roof={C.amber} /><House x={82} roof={C.coral} /><House x={140} roof={C.ground2} /><House x={198} roof={C.amber2} lit={false} />
      <Shield x={120} y={64} s={1} fill={C.ground2} />
    </Frame>
  ),

  // D11 Institutional renewal: Westminster under scaffolding, people at its foot.
  D11: () => (
    <Frame bg={C.bg}>
      <Institute x={70} w={100} h={46} roof={C.ink2} />
      <g fill="none" stroke={C.amber} stroke-width="2.5"><path d="M64 118 V54 M176 118 V54 M64 96 H176 M64 76 H176 M64 56 H176 M64 96 L92 76 M148 96 L176 76" /></g>
      <Westminster x={196} h={58} />
      <Person x={30} /><Person x={44} fill={C.coral} /><Person x={58} fill={C.ground2} />
    </Frame>
  ),

  // D12 Strategic settlement: dawn over a signed settlement; the rival towers lowered.
  D12: () => (
    <Frame bg={C.sky2} back={<circle cx="120" cy="104" r="40" fill={C.amber2} opacity=".7" />}>
      <Tower x={30} w={20} h={34} fill={C.ink2} flag={C.coral} />
      <Tower x={190} w={20} h={34} fill={C.ink2} flag={C.amber} />
      <rect x="84" y="112" width="72" height="8" rx="4" fill={C.ink} />
      <Paper x={102} y={96} w={36} seal />
    </Frame>
  ),
};
