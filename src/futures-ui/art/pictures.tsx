// The AI Futures pictures, paper-cut style A (owner's choice, 16 December 2026). The opening is a scene; each decision
// is one big close-up metaphor on its theme's colour, with the theme's emblem in the corner (owner's request: make the
// theme of a decision clear at a glance). Slots, themes and alt text are in content/images.yaml.
// Surprises, tipping points, elections and endings come next.
import type { JSX } from 'preact';
import { C, Chip, Closeup, Cloud, Coins, DataCentre, Flag, Frame, Hand, Person, Shield, T, Tower } from './motifs.tsx';
import { UnionJack } from './metaphors.tsx';

const S = T('safety'), A = T('alliances'), P = T('services'), I = T('institutions');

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

  // D01 The UK's AI strategy: a signpost at a crossroads, its three arms marked the big firms (a chip), setting the
  // terms (a shield) and British capability (a Union Jack).
  D01: () => (
    <Closeup theme="institutions">
      <ellipse cx="120" cy="140" rx="46" ry="8" fill={I.ink} opacity=".35" />
      <rect x="114" y="22" width="12" height="120" rx="3" fill={C.ink} />
      <path d="M112 34 H52 L40 46 L52 58 H112Z" fill={C.card} />
      <Chip x={58} y={38} s={16} />
      <path d="M128 52 H190 L202 64 L190 76 H128Z" fill={C.card} />
      <Shield x={170} y={55} s={0.62} fill={S.ink} />
      <path d="M112 82 H62 L50 94 L62 106 H112Z" fill={C.card} />
      <UnionJack x={68} y={87} w={28} />
      <circle cx="120" cy="22" r="6" fill={C.ink} />
    </Closeup>
  ),

  // D02 The G20 presidency: a giant magnifying glass over a chip, threads running out to partners' flags (a shared
  // testing network, the presidency's central choice).
  D02: () => (
    <Closeup theme="safety">
      <path d="M120 72 L30 40 M120 72 L210 36 M120 72 L36 120 M120 72 L212 118" stroke={S.ink} stroke-width="1.6" stroke-dasharray="4 4" />
      <Flag x={30} y={44} fill={C.amber} /><Flag x={210} y={40} fill={C.coral} /><Flag x={36} y={124} fill={A.ink} /><Flag x={212} y={122} fill={C.amber2} />
      <path d="M150 102 L182 134" stroke={C.ink} stroke-width="12" stroke-linecap="round" />
      <circle cx="120" cy="72" r="44" fill={C.card} />
      <circle cx="120" cy="72" r="44" fill="none" stroke={C.ink} stroke-width="8" />
      <Chip x={98} y={50} s={44} fill={C.coral} core={C.coral2} />
      <path d="M112 64 l8 -12 l8 12z" fill={C.ink} /><rect x="119" y="56" width="2" height="5" fill={C.card} /><rect x="119" y="62" width="2" height="1.6" fill={C.card} />
    </Closeup>
  ),

  // D03 Frontier safeguards: a glowing, powerful chip inside a birdcage, its door ajar.
  D03: () => (
    <Closeup theme="safety">
      <circle cx="120" cy="86" r="30" fill={C.amber2} opacity=".55" />
      <Chip x={100} y={66} s={40} fill={C.coral} core={C.amber2} />
      <path d="M120 10 v8" stroke={C.ink} stroke-width="3" /><circle cx="120" cy="8" r="4" fill="none" stroke={C.ink} stroke-width="2.5" />
      <g fill="none" stroke={C.ink} stroke-width="2.6">
        <path d="M70 130 V70 C70 36 170 36 170 70 V130" />
        <path d="M86 130 V64 C86 40 154 40 154 64 V130 M102 130 V58 C102 42 138 42 138 58 V130 M120 130 V44" />
      </g>
      <rect x="62" y="126" width="116" height="10" rx="3" fill={C.ink} />
      <path d="M170 80 L200 72 V122 L170 130Z" fill="none" stroke={C.ink} stroke-width="2.6" />
      <path d="M180 78 V126 M190 75 V124" stroke={C.ink} stroke-width="2" />
    </Closeup>
  ),

  // D04 International safety standards: four countries' hands hold one sealed sheet of common rules.
  D04: () => (
    <Closeup theme="safety">
      <g transform="rotate(-4 120 76)">
        <rect x="70" y="36" width="100" height="80" rx="3" fill={C.card} />
        <path d="M82 52 h76 M82 62 h70 M82 72 h76 M82 82 h60 M82 92 h66" stroke={C.card2} stroke-width="3" />
        <circle cx="152" cy="102" r="10" fill={C.coral} /><circle cx="152" cy="102" r="6" fill="none" stroke={C.card} stroke-width="1.6" />
      </g>
      <Hand x={72} y={42} rot={20} sleeve={C.coral} />
      <Hand x={66} y={108} rot={-18} sleeve={A.ink} />
      <Hand x={168} y={34} rot={160} sleeve={C.amber} />
      <Hand x={174} y={106} rot={200} sleeve={S.ink} />
    </Closeup>
  ),

  // D05 Market structure: one giant hand works the strings of the small firms below, like puppets.
  D05: () => (
    <Closeup theme="markets">
      <path d="M90 62 L58 108 M108 66 L102 108 M126 66 L146 108 M144 62 L188 108" stroke={C.ink} stroke-width="1.2" />
      <rect x="186" y="10" width="48" height="26" rx="4" fill={C.ink2} />
      <path d="M84 14 h104 v26 c0 8 -6 12 -14 12 h-80 c-10 0 -14 -6 -14 -14z" fill={C.ink} />
      <path d="M90 40 v22 M108 44 v22 M126 44 v22 M144 40 v22" stroke={C.ink} stroke-width="11" stroke-linecap="round" />
      <path d="M84 24 c-14 2 -22 12 -20 24" fill="none" stroke={C.ink} stroke-width="11" stroke-linecap="round" />
      {[[44, 108], [88, 110], [132, 110], [176, 108]].map(([x, y], i) => (
        <g><rect x={x} y={y} width="28" height="22" fill={C.card} /><path d={`M${x - 3} ${y} h34 l-4 7 h-26z`} fill={[C.amber, C.coral2, C.amber2, S.ink][i]} />
          <rect x={x + 11} y={y + 12} width="6" height="10" fill={C.ink3} /></g>
      ))}
    </Closeup>
  ),

  // D06 Alliances and coalitions: two great magnets pull at a small UK figure between them; middle powers' flags look on.
  D06: () => (
    <Closeup theme="alliances">
      <path d="M20 46 h34 v14 h-20 v30 h20 v14 h-34z" fill={C.coral} /><path d="M54 46 v14 h-8 v-14z M54 90 v14 h-8 v-14z" fill={C.card} />
      <path d="M220 46 h-34 v14 h20 v30 h-20 v14 h34z" fill={A.ink} /><path d="M186 46 v14 h8 v-14z M186 90 v14 h8 v-14z" fill={C.card} />
      <path d="M66 62 q8 13 0 26 M76 58 q10 17 0 34 M174 62 q-8 13 0 26 M164 58 q-10 17 0 34" fill="none" stroke={C.ink3} stroke-width="1.8" />
      <Person x={120} y={98} fill={C.ink} s={1.5} />
      <path d="M100 66 l-10 -4 M140 66 l10 -4" stroke={C.ink} stroke-width="2" stroke-linecap="round" />
      <Flag x={78} y={140} fill={C.amber} /><Flag x={104} y={136} fill={S.ink} /><Flag x={130} y={136} fill={C.amber2} /><Flag x={156} y={140} fill={C.coral2} />
    </Closeup>
  ),

  // D07 Compute and investment: a giant coin drops into the slot of a server rack, as into a machine.
  D07: () => (
    <Closeup theme="compute">
      <rect x="84" y="40" width="72" height="100" rx="6" fill={C.ink} />
      {[0, 1, 2, 3, 4].map((i) => <g><rect x="94" y={62 + i * 14} width="52" height="8" rx="2" fill={C.ink2} /><circle cx="140" cy={66 + i * 14} r="2" fill={i % 2 ? C.amber : C.light} /></g>)}
      <rect x="104" y="48" width="32" height="5" rx="2.5" fill={C.night} />
      <circle cx="120" cy="24" r="18" fill={C.amber} /><circle cx="120" cy="24" r="12" fill="none" stroke={C.amber2} stroke-width="2.5" />
      <path d="M116 18 h8 M116 24 h8 M116 30 h8 M120 15 v18" stroke={C.amber2} stroke-width="2" />
      <Coins x={32} y={140} n={5} /><Coins x={186} y={140} n={3} />
      <path d="M156 120 Q190 118 200 92" fill="none" stroke={C.ink} stroke-width="3" /><rect x="194" y="80" width="12" height="14" rx="2" fill={C.ink} />
    </Closeup>
  ),

  // D08 Open models from China: across a border, a hand in China's red offers an open box of free chips; the UK's hand
  // holds a magnifying glass over it, checking before it takes it.
  D08: () => (
    <Closeup theme="alliances">
      <path d="M120 0 V150" stroke={C.card} stroke-width="3" stroke-dasharray="6 6" />
      <path d="M44 66 v-36" stroke={C.ink} stroke-width="2" /><rect x="44" y="30" width="26" height="16" fill={C.coral} /><path d="M51 34 l1.4 3 3.2 .3 -2.4 2 .8 3.2 -3 -1.7 -3 1.7 .8 -3.2 -2.4 -2 3.2 -.3z" fill={C.amber2} />
      <path d="M210 142 v-34" stroke={C.ink} stroke-width="2" /><UnionJack x={210} y={108} w={26} />
      <Hand x={64} y={100} rot={-6} s={1.3} sleeve={C.coral} />
      <path d="M80 80 h46 v32 h-46z" fill={C.amber} /><path d="M80 80 l-6 -10 h46 l6 10z" fill={C.amber2} />
      {[[86, 54], [101, 44], [116, 56]].map(([x, y]) => <Chip x={x} y={y} s={12} fill={C.ink} core={C.coral} />)}
      <path d="M150 62 l18 -16" stroke={C.ink} stroke-width="5" stroke-linecap="round" />
      <circle cx="138" cy="72" r="16" fill={C.card} opacity=".55" /><circle cx="138" cy="72" r="16" fill="none" stroke={C.ink} stroke-width="4" />
      <Hand x={186} y={40} rot={150} s={1.15} sleeve={A.ink} />
    </Closeup>
  ),

  // D09 Procurement and resilience: all the eggs in one basket. Public services sit in a single provider's basket.
  D09: () => (
    <Closeup theme="services">
      <ellipse cx="88" cy="70" rx="17" ry="22" fill={C.card} /><path d="M84 64h8v4h4v8h-4v4h-8v-4h-4v-8h4z" fill={C.coral} />
      <ellipse cx="120" cy="64" rx="17" ry="22" fill={C.card} /><path d="M110 66 L120 56 L130 66 v12 h-20z" fill={P.ink} />
      <ellipse cx="152" cy="70" rx="17" ry="22" fill={C.card} /><path d="M143 66 L152 60 L161 66z M145 68h3v10h-3z M150.5 68h3v10h-3z M156 68h3v10h-3z" fill={I.ink} />
      <path d="M52 80 h136 l-14 50 h-108z" fill={C.amber} />
      <path d="M58 92 h124 M62 106 h116 M66 120 h108" stroke={C.amber2} stroke-width="3" />
      <path d="M52 80 C 52 30, 188 30, 188 80" fill="none" stroke={C.amber} stroke-width="5" />
      <Cloud x={98} y={104} s={0.95} fill={C.card} />
    </Closeup>
  ),

  // D10 Cross-border resilience: one provider's failure topples a line of countries' dominoes.
  D10: () => (
    <Closeup theme="services">
      <rect x="0" y="128" width="240" height="22" fill={P.ink} opacity=".25" />
      {[[34, -38], [66, -30], [98, -20], [130, -10], [162, 0], [194, 0]].map(([x, rot], i) => (
        <g transform={`rotate(${rot} ${x + 10} 128)`}>
          <rect x={x} y="62" width="20" height="66" rx="3" fill={i === 0 ? C.ink : C.card} />
          {i === 0 ? <Cloud x={x + 1} y={80} s={0.4} fill={C.card} /> : <Flag x={x + 6} y={104} fill={[C.coral, C.amber, A.ink, S.ink, C.amber2][i - 1]} />}
        </g>
      ))}
      <path d="M28 52 l6 -8 l-1 6 l7 -2 l-7 10" fill="none" stroke={C.amber} stroke-width="2.4" />
    </Closeup>
  ),

  // D11 Institutional renewal: a crane lowers a new block into a cracked classical pillar.
  D11: () => (
    <Closeup theme="institutions">
      <rect x="88" y="126" width="64" height="12" fill={C.card2} /><rect x="96" y="118" width="48" height="8" fill={C.card} />
      <rect x="100" y="84" width="40" height="34" fill={C.card} /><path d="M108 88 V114 M116 88 V114 M124 88 V114 M132 88 V114" stroke={C.card2} stroke-width="2" />
      <path d="M100 84 l10 -6 l8 4 l10 -5 l12 7z" fill={C.card} />
      <rect x="96" y="22" width="48" height="10" fill={C.card} /><rect x="90" y="14" width="60" height="8" fill={C.card2} />
      <path d="M120 0 V40" stroke={C.ink} stroke-width="2" /><path d="M114 40 h12 v4 h-12z" fill={C.ink} />
      <rect x="102" y="46" width="36" height="22" fill={I.ink} /><path d="M110 50 V64 M120 50 V64 M130 50 V64" stroke={C.card} stroke-width="1.6" opacity=".6" />
      <Person x={48} y={138} fill={C.coral} /><Person x={64} y={138} fill={A.ink} /><Person x={186} y={138} fill={S.ink} />
    </Closeup>
  ),

  // D12 Strategic settlement: a pen signs a settlement for the decade ahead, under a rising sun.
  D12: () => (
    <Closeup theme="alliances">
      <circle cx="120" cy="60" r="40" fill={C.amber2} opacity=".8" />
      <path d="M40 72 h160 v58 h-160z" fill={C.card} />
      <path d="M36 72 a8 8 0 0 1 8 -8 h0 v66 a8 8 0 0 1 -8 -8z M204 72 a8 8 0 0 0 -8 -8 v66 a8 8 0 0 0 8 -8z" fill={C.card2} />
      <path d="M56 86 h96 M56 96 h110 M56 106 h80" stroke={C.card2} stroke-width="3" />
      <circle cx="72" cy="120" r="7" fill={C.coral} /><circle cx="168" cy="120" r="7" fill={A.ink} />
      <path d="M96 122 q14 -10 26 -2 t24 -4" fill="none" stroke={C.ink} stroke-width="2" />
      <g transform="rotate(-38 160 110)"><rect x="150" y="70" width="10" height="44" rx="3" fill={C.ink} /><path d="M150 114 h10 l-5 10z" fill={C.amber} /></g>
    </Closeup>
  ),
};
