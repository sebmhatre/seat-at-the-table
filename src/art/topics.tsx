// Topic pictures for the 21 debates and 16 events (docs/picture-briefs.md). Each shows the topic,
// never a stance. done: 1 success, 0.5 half a win, 0 failure, null no outcome; where it helps, one
// element changes with the outcome (chairs fill, a gate opens, lights come on, a paper is sealed or torn).
import type { JSX } from 'preact';
import {
  Ambulance, Arrow, Barrier, Battery, Book, Broadcast, Building, C, Calendar, Chair, Chip, Circuit,
  Coins, Columns, Container, Crack, Crowd, Derrick, Dial, Dome, type Done, Drone, Fire, Flags, Folder, Frame, Gate, Hall, Hospital,
  House, Ice, Island, Laptop, Ledger, Lock, Magnifier, Mansion, Monitor, Ore, Paper, Phone, Plane, Pump,
  RobotArm, Safe, Satellite, School, Scroll, ServerRack, Silo, Smoke, Solar, Spark, Suitcase, Table, Tag, Target,
  Thermometer, Tubes, Turbine, Vial, Virus, Warning, Warship, Water, Bubble,
} from './motifs.tsx';

type Pic = (p: { done: Done }) => JSX.Element;
const ok = (d: Done) => d === null || d > 0;      // not failed
const full = (d: Done) => d === null ? 0.5 : d;   // how complete the topic's "open" element is

// The negotiating table: chairs fill with success, a paper is sealed or torn.
const TableScene = ({ done, x = 82 }: { done: Done; x?: number }) => (
  <g>
    <Table x={x} y={94} />
    {done !== null && done >= 0.5 && <Chair x={x - 18} />}
    {done !== null && done >= 1 && <Chair x={x + 94} flip />}
    {done === 0 && <Chair x={x - 18} fallen />}
    <Paper x={x + 21} y={76} torn={done === 0} seal={done === 1} />
  </g>
);

export const TOPICS: Record<string, Pic> = {
  // ---------------------------------------------------------------- debates
  'debate-N1': ({ done }) => <Frame><Silo x={14} /><Silo x={180} /><TableScene done={done} /></Frame>,
  'debate-C1': ({ done }) => (
    // A road running into the distance through two trench lines with wire, and a barrier across it.
    <Frame ground={false} back={<path d="M0 60 Q120 48 240 60 V150 H0Z" fill={C.ground} />}>
      <path d="M108 60 L132 60 L178 150 L62 150Z" fill={C.card2} />
      <path d="M120 64 V74 M120 86 V100 M120 114 V132" stroke={C.white} stroke-width="3" />
      {[[76, 3], [118, 5]].map(([y, h], k) => <g key={k}><path d={`M0 ${y} H${k ? 92 : 104} M${k ? 148 : 136} ${y} H240`} stroke="#6E4A2E" stroke-width={h * 2} />{Array.from({ length: 12 }, (_, i) => { const x = i * 21 + 4; return x > (k ? 82 : 96) && x < (k ? 150 : 138) ? null : <rect key={i} x={x} y={y - h * 2.2} width={k ? 18 : 12} height={h * 1.6} rx={h * 0.7} fill={C.card} />; })}<path d={Array.from({ length: 24 }, (_, i) => `M${i * 10} ${y - h * 3.4} l5 -4 l5 4`).join(' ')} stroke={C.ink2} stroke-width="1.2" fill="none" /></g>)}
      <Barrier x={84} y={104} open={full(done)} w={72} />
      {done === 0 && <><Smoke x={40} y={60} /><Smoke x={196} y={56} /></>}
    </Frame>
  ),
  'debate-I1': ({ done }) => <Frame back={<path d="M0 70 Q60 30 120 60 T240 70 V150 H0Z" fill={C.ground2} />}><Mansion x={30} /><House x={120} lit={1} /><House x={150} lit={ok(done) ? 1 : 0} /><House x={180} lit={full(done) > 0.5 ? 1 : 0} /><House x={210} w={18} lit={0} /><Paper x={40} y={100} w={44} seal={done === 1} torn={done === 0} /></Frame>,
  'debate-N2O': ({ done }) => <Frame><ServerRack x={40} h={80} /><ServerRack x={72} h={80} /><ServerRack x={136} h={80} /><ServerRack x={168} h={80} />{done === 0 ? <Paper x={100} y={60} torn /> : <Scroll x={92} y={56} w={56} />}{done === 1 && <circle cx="120" cy="62" r="9" fill={C.red} />}</Frame>,
  'debate-N2S': ({ done }) => (
    // A big stepped mine pit with a truck, a cargo ship waiting at the shore, and a phone and battery up front.
    <Frame bg={C.bg2} ground={false} back={<g><path d="M0 74 L30 30 L56 52 L92 14 L128 50 L150 36 L170 58 V74Z" fill={C.ground3} /><path d="M80 26 L92 14 L104 28 L96 24 L92 30 L88 24Z" fill={C.white} opacity=".8" /><rect x="150" y="70" width="90" height="80" fill={C.blue} /></g>}>
      <path d="M0 72 H150 V150 H0Z" fill={C.ground} />
      <path d="M10 76 H140 L130 88 H20Z M20 88 H130 L120 102 H30Z M30 102 H120 L110 118 H40Z" fill="#B07A4E" />
      <path d="M20 88 H130 M30 102 H120" stroke="#8A5A36" stroke-width="3" />
      <path d="M40 118 H110 L104 128 H46Z" fill="#6E4A2E" />
      <g transform="translate(50 84)"><rect x="0" y="0" width="30" height="12" rx="2" fill={C.amber} /><path d="M0 0 l8 -8 h18 l4 8Z" fill={C.amber} /><circle cx="6" cy="14" r="4" fill={C.ink} /><circle cx="24" cy="14" r="4" fill={C.ink} /></g>
      <g transform="translate(150 72)"><path d="M6 30 h76 l-10 12 h-58Z" fill={C.ink2} /><rect x="12" y="16" width="20" height="14" fill={C.red} /><rect x="34" y="16" width="20" height="14" fill={C.blue2} /><rect x="58" y="6" width="12" height="24" fill={C.card} /></g>
      <rect x="150" y="112" width="90" height="38" fill={C.blue} />
      {done === 0 && <Barrier x={150} y={104} open={0} w={72} />}
      <g transform="translate(16 92)"><rect x="0" y="0" width="34" height="56" rx="6" fill={C.ink} /><rect x="4" y="7" width="26" height="42" rx="2" fill={C.bg2} /></g>
      <g transform="translate(160 104)"><rect x="0" y="6" width="30" height="40" rx="5" fill={C.ink} /><rect x="10" y="0" width="10" height="7" fill={C.ink} /><rect x="5" y={10 + 32 * (done === 0 ? 0.75 : done === 1 ? 0 : 0.35)} width="20" height={32 * (done === 0 ? 0.25 : done === 1 ? 1 : 0.65)} rx="2" fill="#7FD08A" /></g>
    </Frame>
  ),
  'debate-C2': ({ done }) => <Frame><Ledger x={40} y={58} chained={done !== 1} /><School x={140} />{done === 1 && <Arrow x={110} y={70} up color={'#7FB37A'} />}</Frame>,
  'debate-I2': ({ done }) => <Frame bg={C.bg2} ground={false}><Water y={110} /><Island x={110} /><Safe x={120} y={74} />{done === 1 ? <rect x="126" y="78" width="28" height="32" fill={C.light} opacity=".85" /> : <Lock x={140} y={66} />}</Frame>,
  'debate-N3O': ({ done }) => <Frame><Derrick x={36} /><Turbine x={190} h={78} /><Calendar x={104} y={66} s={1.1} />{done === 1 && <circle cx="121" cy="90" r="6" fill={C.red} />}{done === 0 && <Smoke x={56} y={40} />}</Frame>,
  'debate-N3S': ({ done }) => {
    // A village at night; one power line arrives from a tall pylon. Lit windows follow the outcome.
    const lit = done === null ? 1 : done === 1 ? 4 : done === 0.5 ? 2 : 0;
    return (
      <Frame bg="#26324A" ground={false} back={<g><circle cx="200" cy="28" r="12" fill={C.light} opacity=".9" /><circle cx="205" cy="24" r="11" fill="#26324A" />{[[30, 22], [70, 40], [120, 18], [160, 44], [228, 60]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.6" fill={C.white} />)}</g>}>
        <path d="M0 116 Q120 100 240 116 V150 H0Z" fill="#2F4A3E" />
        <g stroke="#9AA8B4" stroke-width="3" fill="none"><path d="M14 132 L30 30 L46 132 M18 112 h24 M22 86 h16 M26 58 h8" /><path d="M12 44 h36" /></g>
        {done === 0 ? <path d="M48 44 Q70 70 80 104" stroke="#9AA8B4" stroke-width="2.5" fill="none" /> : <path d="M48 44 Q100 70 150 82" stroke="#9AA8B4" stroke-width="2.5" fill="none" />}
        {[0, 1, 2, 3].map((i) => {
          const x = 72 + i * 42, on = i < lit;
          return <g key={i}>{on && <circle cx={x + 16} cy="112" r="22" fill={C.light} opacity=".18" />}<rect x={x} y="94" width="32" height="34" fill={C.card2} /><path d={`M${x - 4} 94 L${x + 16} 78 L${x + 36} 94Z`} fill={C.wood} /><rect x={x + 6} y="102" width="9" height="9" fill={on ? C.light : '#3A4656'} /><rect x={x + 19} y="110" width="8" height="18" fill="#3A4656" /></g>;
        })}
      </Frame>
    );
  },
  'debate-C3': ({ done }) => (
    // A port: a crane lifts a container marked with a smoking chimney over the stacks, and a gate barrier.
    <Frame bg={C.bg2} ground={false}>
      <rect x="0" y="118" width="240" height="32" fill={C.blue} />
      <rect x="0" y="112" width="240" height="8" fill={C.card2} />
      <g stroke={C.red} stroke-width="5" fill="none"><path d="M24 112 V24 M56 112 V24 M18 24 H176" /><path d="M24 70 h32" /></g>
      <path d="M128 24 v20" stroke={C.ink} stroke-width="2" />
      <g transform={`translate(104 ${done === 1 ? 58 : 44})`}><Container x={0} y={0} w={50} color={C.amber} /><rect x="18" y="4" width="6" height="10" fill={C.ink} /><circle cx="28" cy="2" r="4" fill={C.smoke} /><circle cx="33" cy="-3" r="5" fill={C.smoke} /></g>
      <Container x={70} y={92} w={52} color={C.blue2} /><Container x={124} y={92} w={52} color={C.red} /><Container x={96} y={72} w={52} color="#7FB37A" />
      <Barrier x={186} y={84} open={full(done)} w={50} />
    </Frame>
  ),
  'debate-R3': ({ done }) => <Frame back={<g>{[20, 60, 210].map((x) => <circle key={x} cx={x} cy="20" r="1.4" fill={C.ink2} />)}</g>}><Silo x={18} /><Satellite x={130} y={30} /><Drone x={190} y={56} />{done === 0 ? <Paper x={104} y={92} torn w={40} /> : <Paper x={104} y={92} w={40} seal={done === 1} />}</Frame>,
  'debate-N4O': ({ done }) => <Frame><Flags x={56} n={5} /><Hall x={50} scaffold={done !== 1} />{done === 0 && <Crack x={80} y={70} />}</Frame>,
  'debate-N4S': ({ done }) => <Frame><path d="M120 10 V122" stroke={C.ink2} stroke-width="3" stroke-dasharray="8 6" /><Phone x={36} y={42} /><Phone x={168} y={42} /><Bubble x={60} y={24} w={44} /><Bubble x={124} y={54} w={44} blur={done !== 1} color={done === 0 ? C.red2 : C.white} /><Bubble x={70} y={84} w={40} blur={done === 0} /></Frame>,
  'debate-C4': ({ done }) => <Frame><Tubes x={30} /><Vial x={112} /><Folder x={150} y={74} spill={0} />{done === 1 ? <Lock x={180} y={60} s={0.8} /> : <Lock x={180} y={68} s={1.1} />}</Frame>,
  'debate-R4': ({ done }) => <Frame><RobotArm x={20} /><Dial x={168} y={110} v={done === null ? 0.5 : done === 1 ? 0.2 : done === 0 ? 0.85 : 0.5} /></Frame>,
  'debate-I3': ({ done }) => <Frame back={<path d="M110 122 L240 70 V122Z" fill={C.ground3} opacity=".35" />}><Building x={70} w={50} h={110} fill={C.gold} lit={0.8} />{[130, 160, 190, 214].map((x, i) => <g key={x}><rect x={x} y={96} width={22} height={26} fill={C.card} /><rect x={x} y={92} width={22} height={6} fill={[C.red, C.blue, '#7FB37A', C.amber][i]} /><rect x={x + 6} y={106} width={10} height={16} fill={i < (done === null ? 2 : done * 4) ? C.light : C.ink2} /></g>)}</Frame>,
  'debate-N5O': ({ done }) => (
    // A data centre with a stream of coins flowing out to one side, into one stack or many.
    <Frame>
      <rect x="14" y="40" width="96" height="82" rx="6" fill={C.ink2} />
      {[0, 1, 2, 3, 4].map((r) => <g key={r}><rect x="24" y={50 + r * 14} width="76" height="8" rx="2" fill={C.ink} /><circle cx="92" cy={54 + r * 14} r="2" fill="#7FE0B0" /></g>)}
      {[0, 1, 2, 3, 4].map((i) => <g key={i}><ellipse cx={118 + i * 16} cy={58 + i * i * 3} rx="8" ry="3.5" fill={C.amber} /><ellipse cx={118 + i * 16} cy={56 + i * i * 3} rx="8" ry="3.5" fill={C.gold} /></g>)}
      {done === 1 ? [168, 196, 222].map((x) => <Coins key={x} x={x} n={3} />) : <Coins x={196} n={done === 0 ? 9 : 6} />}
    </Frame>
  ),
  'debate-N5S': ({ done }) => <Frame><Hospital x={20} y={56} w={90} h={66} /><Suitcase x={120} y={104} />{done === 1 && <g><circle cx="150" cy="96" r="6" fill={C.ink2} /><rect x="143" y="102" width="14" height="20" rx="5" fill={C.ink2} /></g>}<Gate x={172} w={56} open={full(done)} /></Frame>,
  'debate-C5': ({ done }) => <Frame><Laptop x={20} y={70} s={1.4} /><Laptop x={180} y={90} s={0.8} /><path d={`M88 112 Q140 ${done === 0 ? 132 : 90} 186 116`} stroke={C.ink} stroke-width="3" fill="none" stroke-dasharray={done === 0 ? '6 8' : ''} />{done === 1 && <Spark x={140} y={96} s={0.6} />}</Frame>,
  'debate-R5': ({ done }) => <Frame><Thermometer x={40} level={done === null ? 0.7 : done === 1 ? 0.5 : done === 0 ? 0.9 : 0.7} /><Target x={150} y={70} r={34} /><path d="M100 30 L144 66" stroke={C.ink} stroke-width="3" /><path d={done === 0 ? 'M110 112 L170 102' : 'M104 100 L150 72'} stroke={C.ink} stroke-width="3" /></Frame>,
  'debate-I4': ({ done }) => (
    // A speaker's stand, a ballot box and a pile of banknotes. Success puts the money behind a lock.
    <Frame>
      <g transform="translate(14 0)"><path d="M0 72 h48 l-8 50 h-32Z" fill={C.wood} /><rect x="22" y="48" width="4" height="24" fill={C.ink} /><circle cx="24" cy="46" r="5" fill={C.ink} /></g>
      <g transform="translate(84 0)"><rect x="0" y="64" width="72" height="58" rx="3" fill={C.white} /><rect x="18" y="58" width="36" height="7" fill={C.ink} /><rect x="24" y="36" width="24" height="24" fill={C.card} transform="rotate(-6 36 48)" /><path d="M29 48 l5 5 l10 -11" stroke={C.blue} stroke-width="3" fill="none" transform="rotate(-6 36 48)" /></g>
      <g transform="translate(168 0)">{Array.from({ length: done === 1 ? 2 : done === 0 ? 6 : 4 }, (_, i) => <g key={i}><rect x={i % 2 ? 4 : 0} y={108 - i * 10} width="56" height="12" rx="2" fill="#7DB37A" /><circle cx={(i % 2 ? 4 : 0) + 28} cy={114 - i * 10} r="4" fill="#5E9659" /></g>)}{done === 1 && <><rect x="-4" y="70" width="66" height="54" rx="4" fill="none" stroke={C.steel} stroke-width="3" /><Lock x={30} y={66} s={1} /></>}</g>
      {done === 0 && <path d="M168 70 Q140 40 122 58" stroke="#5E9659" stroke-width="3" stroke-dasharray="4 4" fill="none" />}
    </Frame>
  ),

  // ---------------------------------------------------------------- events
  'event-pandemic': ({ done }) => <Frame bg={C.bg2}><Hospital x={70} /><Ambulance x={18} /><Virus x={196} y={40} r={done === 1 ? 6 : 11} /><Virus x={52} y={34} r={done === 1 ? 4 : 8} />{done !== 1 && <Virus x={206} y={96} r={7} />}</Frame>,
  'event-crash': ({ done }) => <Frame><Columns x={70} w={100} crack={done === 1 ? 0 : 1} /><path d={`M10 40 L50 54 L80 46 L120 80 L150 ${done === 1 ? 60 : 100} L200 ${done === 1 ? 44 : 118}`} stroke={C.red} stroke-width="5" fill="none" stroke-linejoin="round" /></Frame>,
  'event-aiincident': ({ done }) => <Frame bg={C.bg2}><Monitor x={80} y={40} />{done !== 1 && <Warning x={176} y={50} s={1.4} />}<path d="M30 60 h20 M24 72 h30 M34 84 h14" stroke={C.red} stroke-width="4" stroke-linecap="round" opacity={done === 1 ? 0 : 1} /></Frame>,
  'event-climatedisaster': ({ done }) => <Frame bg={C.bg2} ground={false} back={<path d="M150 112 L240 104 V150 H150Z" fill="#C9A46A" />}><House x={30} h={34} /><House x={70} h={26} /><House x={110} h={30} /><Water y={done === 1 ? 116 : 100} /><path d="M170 120 l8 -6 l6 8 l10 -4 M200 126 l6 -8 l8 4" stroke={C.wood} stroke-width="2" fill="none" /><g>{done === 1 && <rect x="20" y="118" width="120" height="6" fill={C.card2} />}</g></Frame>,
  'event-energyspike': ({ done }) => <Frame><Pump x={40} /><Tag x={110} y={56} w={44} /><Arrow x={170} y={done === 1 ? 50 : 60} up={done !== 1} /></Frame>,
  'event-flareup': ({ done }) => <Frame bg={C.bg2} ground={false}><Water y={96} /><Warship x={done === 1 ? 64 : 90} y={100} s={1.45} /><Warship x={done === 1 ? 176 : 150} y={118} s={1.45} flip /><Plane x={80} y={36} /><Plane x={170} y={30} s={0.9} />{done === 0 && <Fire x={120} y={100} s={0.7} />}</Frame>,
  'event-leak': ({ done }) => <Frame><g transform="translate(-58 -62) scale(1.55)"><Folder x={70} y={90} spill={done === 1 ? 1 : 0.75} /></g></Frame>,
  'event-tariffs': ({ done }) => <Frame bg={C.bg2}><Water y={118} waves={false} /><Barrier x={150} y={84} open={full(done)} /><Container x={70} y={100} w={60} color={C.blue} /><Tag x={76} y={74} w={36} color={C.amber} /></Frame>,
  'event-exportban': ({ done }) => <Frame><Chip x={60} y={80} /><Ore x={110} y={118} /><Gate x={150} w={70} open={full(done)} /></Frame>,
  'event-ailawdelay': ({ done }) => <Frame><g transform="translate(-72 -66) scale(1.6)"><Book x={60} y={110} /><g transform={`rotate(${done === 1 ? 0 : -14} 90 84)`}><Calendar x={74} y={60} s={1.1} /></g></g></Frame>,
  'event-mediapurchase': ({ done }) => <Frame><Broadcast x={90} /><path d="M100 60 L150 72" stroke={C.ink} stroke-width="2" /><g transform={`rotate(${done === 1 ? 0 : 8} 150 72)`}><path d="M144 66 h46 l12 14 l-12 14 h-46Z" fill={C.red} /><circle cx="152" cy="80" r="3.5" fill={C.white} /></g></Frame>,
  'event-rejoin': ({ done }) => <Frame><Table x={30} y={94} w={180} />{[44, 92, 140, 188].map((x, i) => <Chair key={x} x={x} flip={i % 2 === 1} />)}{done !== 0 && <g transform={`translate(${done === 1 ? 0 : 12} 0)`}><path d="M214 84 h-7 v18 h-14 v20 h5 v-14 h11 v14 h5Z" fill={C.amber} /></g>}{done === 0 && <path d="M224 84 h-7 v18 h-14 v20 h5 v-14 h11 v14 h5Z" fill={C.amber} transform="rotate(90 214 122)" />}</Frame>,
  'event-cleanbreakthrough': ({ done }) => <Frame><Solar x={24} y={60} w={80} /><Battery x={170} y={70} level={done === 0 ? 0.3 : 0.9} /><Spark x={146} y={84} s={done === 0 ? 0.6 : 1.1} /></Frame>,
  'event-audittools': ({ done }) => <Frame bg={C.bg2}><Circuit x={30} y={62} w={160} h={56} /><Magnifier x={done === 1 ? 140 : 120} y={60} r={24} /></Frame>,
  'event-reformwave': ({ done }) => <Frame><Dome x={120} w={110} /><Crowd x={18} n={done === 0 ? 4 : 6} /></Frame>,
  'event-thaw': ({ done }) => <Frame bg={C.bg2} ground={false}><Water y={110} /><Ice melt={done === 1 ? 1 : done === 0 ? 0 : 0.5} /><Chair x={74} /><Chair x={170} flip /></Frame>,
};

