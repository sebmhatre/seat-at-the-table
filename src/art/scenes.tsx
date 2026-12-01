// Story panels, era cards and ending scenes (docs/picture-briefs.md).
// Story trend panels take w (0 calm .. 1 worse) so the panel can show its trend getting worse.
import { cloneElement, type JSX } from 'preact';
import { model } from '../engine/index.ts';
import { Book, Bubble, Building, C, Chain, Coins, Crack, Fire, Frame, House, Paper, Phone, ServerRack, Silo, Smoke, Sun, Table, Water } from './motifs.tsx';
import { World } from './world.tsx';

export interface SceneProps { w?: number; D?: number[]; done?: number | null }
type Draw = (p: SceneProps) => JSX.Element;

// A round table seen from above, chairs all round; one chair empty (or pulled out, for the handoff).
const TopTable = ({ pulled }: { pulled: boolean }) => (
  <Frame ground={false} back={pulled ? <g><rect width="240" height="150" fill={C.ink} opacity=".35" /><ellipse cx="120" cy="138" rx="34" ry="24" fill={C.light} opacity=".45" /></g> : undefined}>
    <circle cx="120" cy="75" r="40" fill={C.wood} />
    {Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2 - Math.PI / 2, empty = i === 4, r = empty && pulled ? 66 : 54;
      const x = 120 + Math.cos(a) * r, y = 75 + Math.sin(a) * r;
      return <g key={i}><rect x={x - 9} y={y - 9} width="18" height="18" rx="4" fill={empty ? (pulled ? C.amber : C.card2) : C.ink2} transform={`rotate(${(a * 180) / Math.PI + 90} ${x} ${y})`} />{!empty && <circle cx={x} cy={y} r="6" fill={[C.red2, C.blue, C.amber, '#7FB37A'][i % 4]} />}</g>;
    })}
    <rect x="104" y={pulled ? 88 : 96} width="32" height="12" rx="2" fill={C.white} />
    <rect x="110" y={pulled ? 92 : 100} width="20" height="3" fill={C.ink2} />
  </Frame>
);

export const T1: Draw = ({ w = 1 }) => (
  <Frame back={<rect width="240" height="150" fill="#7FE0B0" opacity={w * 0.15} />}>
    {[20, 52, 160, 192].map((x) => <ServerRack key={x} x={x} h={70 + w * 20} glow={0.4 + w * 0.6} />)}
    <Book x={90} y={70} open={1} />
    <circle cx="120" cy="40" r={10 + w * 10} fill="#7FE0B0" opacity={0.25 + w * 0.35} />
  </Frame>
);
export const T2: Draw = ({ w = 1 }) => <Frame><Silo x={14} /><Silo x={180} /><Table x={82} y={94} /><Paper x={103} y={76} torn={w > 0.5} />{w > 0.7 && <Smoke x={210} y={30} n={2} />}</Frame>;
export const T4: Draw = ({ w = 1 }) => (
  <Frame bg={C.bg2} ground={false}>
    <Sun x={196} y={34} r={14 + w * 6} hot={w} />
    <rect y="60" width="240" height="30" fill={C.amber} opacity={w * 0.25} />
    {[16, 62, 108, 154, 196].map((x, i) => <House key={x} x={x} h={30 + (i % 2) * 8} lit={0} />)}
    <Water y={136 - w * 30} />
  </Frame>
);
export const T6: Draw = ({ w = 1 }) => (
  <Frame>
    <Building x={96} w={44} h={60 + w * 50} fill={C.gold} lit={0.8} />
    {[10, 38, 160, 188, 216].map((x) => <House key={x} x={x} w={20} h={18} lit={0} roof={C.wood} />)}
    <Coins x={150} n={3 + Math.round(w * 4)} />
  </Frame>
);
export const T7: Draw = ({ w = 1 }) => (
  <Frame>
    <Phone x={92} y={22} h={100} />
    <Bubble x={30} y={36} w={52} />
    <Bubble x={152} y={52} w={52} blur={w > 0.3} />
    <Bubble x={36} y={76} w={46} blur={w > 0.6} color={w > 0.6 ? C.red2 : C.white} />
    <Bubble x={158} y={96} w={44} blur={w > 0.8} />
  </Frame>
);
// T8: the five other trends, as tiles joined by a chain, darkening together, with a crack running through.
const MINI: Draw[] = [T1, T2, T4, T6, T7];
export const T8: Draw = ({ w = 1 }) => {
  const spots: [number, number][] = [[8, 8], [126, 8], [67, 54], [8, 100], [126, 100]];
  return (
    <svg viewBox="0 0 240 150" aria-hidden="true" focusable="false">
      <rect width="240" height="150" fill={C.ink} />
      {spots.map(([x, y], i) => i < spots.length - 1 && <Chain key={`c${i}`} x1={x + 53} y1={y + 21} x2={spots[i + 1][0] + 53} y2={spots[i + 1][1] + 21} />)}
      {spots.map(([x, y], i) => (
        <g key={i}>
          {cloneElement(MINI[i]({ w }), { x, y, width: 106, height: 42, preserveAspectRatio: 'xMidYMid slice' })}
          <rect x={x} y={y} width="106" height="42" fill="#000" opacity={w * 0.25 + i * w * 0.05} />
          <rect x={x} y={y} width="106" height="42" fill="none" stroke={C.ink2} stroke-width="2" />
        </g>
      ))}
      <g opacity={w}><Crack x={60} y={10} s={1.4} /><Crack x={150} y={58} s={1.2} /><Crack x={60} y={100} s={1} /></g>
      {w > 0.6 && <Fire x={200} y={146} s={0.6} />}
    </svg>
  );
};

// Seasons for the era cards: winter dawn, spring, high summer, autumn, and winter dusk with lights.
function Season({ era }: { era: number }) {
  const dots = (n: number, f: (i: number) => JSX.Element) => Array.from({ length: n }, (_, i) => f(i));
  if (era === 1) return <g>{dots(40, (i) => <circle key={i} cx={(i * 97) % 400} cy={(i * 53) % 190} r={1 + (i % 3) * 0.6} fill="#fff" opacity=".85" />)}<path d="M0 116 Q70 82 150 102 T300 98 T400 106 V112 Q300 104 230 108 T150 108 Q70 90 0 122Z" fill="#fff" opacity=".75" /></g>;
  if (era === 2) return <g>{[[34, 132], [60, 128], [118, 136], [338, 130], [372, 136]].map(([x, y], i) => <g key={i}><rect x={x - 1.5} y={y} width="3" height="12" fill={C.wood} />{dots(6, (k) => <circle key={k} cx={x + Math.cos(k) * 7} cy={y - 2 + Math.sin(k) * 5} r="4" fill="#F4B6C8" />)}</g>)}{dots(3, (i) => <path key={i} d={`M${90 + i * 26} ${40 + i * 8} q5 -5 10 0 q5 -5 10 0`} stroke={C.ink} stroke-width="1.5" fill="none" />)}</g>;
  if (era === 3) return <g><rect y="0" width="400" height="225" fill="#FFD27A" opacity=".12" /><path d="M0 146 Q70 128 150 142 L150 162 H0Z" fill="#E9C65A" opacity=".9" />{dots(12, (i) => <circle key={i} cx={8 + i * 12} cy={146 - (i % 3) * 3} r="3" fill="#F2B33D" />)}{dots(3, (i) => <path key={i} d={`M${120 + i * 30} ${30 + i * 6} q5 -5 10 0 q5 -5 10 0`} stroke={C.ink} stroke-width="1.5" fill="none" />)}</g>;
  if (era === 4) return <g>{[[34, 132], [60, 128], [118, 136], [338, 130], [372, 136]].map(([x, y], i) => <g key={i}><rect x={x - 1.5} y={y} width="3" height="12" fill={C.wood} />{dots(6, (k) => <circle key={k} cx={x + Math.cos(k) * 7} cy={y - 2 + Math.sin(k) * 5} r="4" fill={k % 2 ? '#D9772E' : '#C9452E'} />)}</g>)}{dots(14, (i) => <ellipse key={i} cx={(i * 71) % 400} cy={30 + ((i * 37) % 120)} rx="2.5" ry="1.4" fill="#D9772E" transform={`rotate(${i * 40} ${(i * 71) % 400} ${30 + ((i * 37) % 120)})`} />)}</g>;
  return <g>{dots(24, (i) => <circle key={i} cx={(i * 89) % 400} cy={(i * 41) % 70} r="1.2" fill="#fff" />)}<path d="M120 150 Q200 136 300 150" stroke={C.ink} stroke-width="1" fill="none" />{dots(9, (i) => <circle key={i} cx={124 + i * 22} cy={150 - Math.sin((i / 8) * Math.PI) * 12} r="2.5" fill={C.light} />)}</g>;
}

const scenario = (id: string) => model.dials.scenarios[id]; // 2042's endings (these scenes are drawn for 2042)

export const SCENES: Record<string, Draw> = {
  'story-p01': () => <TopTable pulled={false} />,
  'story-T1': T1, 'story-T2': T2, 'story-T4': T4, 'story-T6': T6, 'story-T7': T7, 'story-T8': T8,
  'story-p08': () => <TopTable pulled />,
  // Era cards: the live world at the start of the era; light moves from dawn (era 1) to dusk (era 5).
  // Each era also has its own season, so the five cards look different whatever the world's state.
  ...Object.fromEntries([1, 2, 3, 4, 5].map((e) => [`era-${e}`, ({ D }: SceneProps) => (
    <svg viewBox="0 0 400 225" aria-hidden="true" focusable="false"><World D={D ?? model.dials.start} time={(e - 1) / 4} /><Season era={e} /></svg>
  )])),
  // Ending scenes: the world at each future's profile, in late light, with the future's character.
  'ending-Steered': () => <World D={scenario('Steered')} time={0.8} />,
  'ending-Fortress': () => <World D={scenario('Fortress')} time={0.8} />,
  'ending-Hollow': () => (
    <svg viewBox="0 0 400 225" aria-hidden="true" focusable="false">
      <World D={scenario('Hollow')} time={0.8} />
      {[[190, 40], [214, 60], [176, 78], [230, 30]].map(([x, y], i) => <path key={i} d={`M${x} ${y - 6} l2 5 l5 1 l-5 1 l-2 5 l-2 -5 l-5 -1 l5 -1Z`} fill={C.light} />)}
    </svg>
  ),
  'ending-Crisis': () => (
    <svg viewBox="0 0 400 225" aria-hidden="true" focusable="false">
      <World D={scenario('Crisis')} time={0.8} />
      <Smoke x={120} y={120} n={4} /><Fire x={120} y={150} s={0.8} /><Smoke x={270} y={110} n={4} /><Fire x={270} y={140} s={0.8} />
    </svg>
  ),
};

