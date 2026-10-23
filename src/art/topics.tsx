// Topic pictures for the 21 debates and 16 events (docs/picture-briefs.md). Each shows the topic,
// never a stance. done: 1 success, 0.5 half a win, 0 failure, null no outcome; where it helps, one
// element changes with the outcome (chairs fill, a gate opens, lights come on, a paper is sealed or torn).
import type { JSX } from 'preact';
import {
  Ambulance, Arrow, Ballot, Banknotes, Barrier, Battery, Book, Broadcast, Building, C, Calendar, Chair, Chip, Circuit,
  Coins, Columns, Container, Crack, Crowd, Derrick, Dial, Dome, type Done, Drone, Fire, Flags, Folder, Frame, Gate, Hall, Hospital,
  House, Ice, Island, Laptop, Ledger, Lock, Magnifier, Mansion, Monitor, Ore, Paper, Phone, Pit, Plane, Podium, Pump, Pylon,
  RobotArm, Safe, Satellite, School, Scroll, ServerRack, Ship, Silo, Smoke, Solar, Spark, Suitcase, Table, Tag, Target,
  Thermometer, Trench, Tubes, Turbine, Vial, Village, Virus, Warning, Warship, Water, Bubble,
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
  'debate-C1': ({ done }) => <Frame><Trench y={104} /><rect x="96" y="98" width="48" height="24" fill={C.card2} /><Barrier x={88} y={88} open={full(done)} />{done === 0 && <Smoke x={190} y={84} />}</Frame>,
  'debate-I1': ({ done }) => <Frame back={<path d="M0 70 Q60 30 120 60 T240 70 V150 H0Z" fill={C.ground2} />}><Mansion x={30} /><House x={120} lit={1} /><House x={150} lit={ok(done) ? 1 : 0} /><House x={180} lit={full(done) > 0.5 ? 1 : 0} /><House x={210} w={18} lit={0} /><Paper x={40} y={100} w={44} seal={done === 1} torn={done === 0} /></Frame>,
  'debate-N2O': ({ done }) => <Frame><ServerRack x={40} h={80} /><ServerRack x={72} h={80} /><ServerRack x={136} h={80} /><ServerRack x={168} h={80} />{done === 0 ? <Paper x={100} y={60} torn /> : <Scroll x={92} y={56} w={56} />}{done === 1 && <circle cx="120" cy="62" r="9" fill={C.red} />}</Frame>,
  'debate-N2S': ({ done }) => <Frame bg={C.bg2}><Water y={100} /><Ship x={130} y={92} /><Pit />{[0, 1].map((i) => <Ore key={i} x={40 + i * 30} y={120} />)}<rect x="20" y="70" width="22" height="40" rx="4" fill={C.ink} /><rect x="23" y="75" width="16" height="30" fill={C.bg2} /><rect x="48" y="84" width="18" height="30" rx="3" fill={C.ink} /><rect x="52" y="80" width="10" height="4" fill={C.ink} />{done === 0 && <Barrier x={200} y={80} open={0} w={36} />}</Frame>,
  'debate-C2': ({ done }) => <Frame><Ledger x={40} y={58} chained={done !== 1} /><School x={140} />{done === 1 && <Arrow x={110} y={70} up color={'#7FB37A'} />}</Frame>,
  'debate-I2': ({ done }) => <Frame bg={C.bg2} ground={false}><Water y={110} /><Island x={110} /><Safe x={120} y={74} />{done === 1 ? <rect x="126" y="78" width="28" height="32" fill={C.light} opacity=".85" /> : <Lock x={140} y={66} />}</Frame>,
  'debate-N3O': ({ done }) => <Frame><Derrick x={36} /><Turbine x={190} h={78} /><Calendar x={104} y={66} s={1.1} />{done === 1 && <circle cx="121" cy="90" r="6" fill={C.red} />}{done === 0 && <Smoke x={56} y={40} />}</Frame>,
  'debate-N3S': ({ done }) => <Frame bg={C.ink2} back={<g>{[30, 70, 170, 210].map((x) => <circle key={x} cx={x} cy={20 + (x % 3) * 8} r="1.5" fill={C.white} />)}</g>}><Pylon x={30} h={80} /><path d={`M30 44 Q80 ${done === 0 ? 80 : 54} 120 60`} stroke={C.ink} stroke-width="2" fill="none" /><Village x={100} lit={done === null ? 0.25 : done * 0.9 + 0.1} /></Frame>,
  'debate-C3': ({ done }) => <Frame bg={C.bg2}><Water y={118} waves={false} /><Gate x={24} w={64} open={full(done)} /><Container x={110} y={102} w={50} color={C.blue} /><Container x={110} y={82} w={50} color={C.red} /><Container x={164} y={102} w={50} color={C.amber} /><g transform="translate(176 90)"><rect x="0" y="-6" width="8" height="14" fill={C.ink} /><circle cx="12" cy="-10" r="5" fill={C.smoke} /><circle cx="18" cy="-16" r="6" fill={C.smoke} /></g></Frame>,
  'debate-R3': ({ done }) => <Frame back={<g>{[20, 60, 210].map((x) => <circle key={x} cx={x} cy="20" r="1.4" fill={C.ink2} />)}</g>}><Silo x={18} /><Satellite x={130} y={30} /><Drone x={190} y={56} />{done === 0 ? <Paper x={104} y={92} torn w={40} /> : <Paper x={104} y={92} w={40} seal={done === 1} />}</Frame>,
  'debate-N4O': ({ done }) => <Frame><Flags x={56} n={5} /><Hall x={50} scaffold={done !== 1} />{done === 0 && <Crack x={80} y={70} />}</Frame>,
  'debate-N4S': ({ done }) => <Frame><path d="M120 10 V122" stroke={C.ink2} stroke-width="3" stroke-dasharray="8 6" /><Phone x={36} y={42} /><Phone x={168} y={42} /><Bubble x={60} y={24} w={44} /><Bubble x={124} y={54} w={44} blur={done !== 1} color={done === 0 ? C.red2 : C.white} /><Bubble x={70} y={84} w={40} blur={done === 0} /></Frame>,
  'debate-C4': ({ done }) => <Frame><Tubes x={30} /><Vial x={112} /><Folder x={150} y={74} spill={0} />{done === 1 ? <Lock x={180} y={60} s={0.8} /> : <Lock x={180} y={68} s={1.1} />}</Frame>,
  'debate-R4': ({ done }) => <Frame><RobotArm x={20} /><Dial x={168} y={110} v={done === null ? 0.5 : done === 1 ? 0.2 : done === 0 ? 0.85 : 0.5} /></Frame>,
  'debate-I3': ({ done }) => <Frame back={<path d="M110 122 L240 70 V122Z" fill={C.ground3} opacity=".35" />}><Building x={70} w={50} h={110} fill={C.gold} lit={0.8} />{[130, 160, 190, 214].map((x, i) => <g key={x}><rect x={x} y={96} width={22} height={26} fill={C.card} /><rect x={x} y={92} width={22} height={6} fill={[C.red, C.blue, '#7FB37A', C.amber][i]} /><rect x={x + 6} y={106} width={10} height={16} fill={i < (done === null ? 2 : done * 4) ? C.light : C.ink2} /></g>)}</Frame>,
  'debate-N5O': ({ done }) => <Frame><ServerRack x={30} h={70} /><ServerRack x={62} h={70} /><path d="M96 70 Q140 60 170 90" stroke={C.gold} stroke-width="3" stroke-dasharray="2 6" fill="none" /><Coins x={190} n={done === 0 ? 2 : done === 1 ? 7 : 4} />{done === 1 && <Coins x={160} n={3} />}</Frame>,
  'debate-N5S': ({ done }) => <Frame><Hospital x={20} y={56} w={90} h={66} /><Suitcase x={120} y={104} />{done === 1 && <g><circle cx="150" cy="96" r="6" fill={C.ink2} /><rect x="143" y="102" width="14" height="20" rx="5" fill={C.ink2} /></g>}<Gate x={172} w={56} open={full(done)} /></Frame>,
  'debate-C5': ({ done }) => <Frame><Laptop x={20} y={70} s={1.4} /><Laptop x={180} y={90} s={0.8} /><path d={`M88 112 Q140 ${done === 0 ? 132 : 90} 186 116`} stroke={C.ink} stroke-width="3" fill="none" stroke-dasharray={done === 0 ? '6 8' : ''} />{done === 1 && <Spark x={140} y={96} s={0.6} />}</Frame>,
  'debate-R5': ({ done }) => <Frame><Thermometer x={40} level={done === null ? 0.7 : done === 1 ? 0.5 : done === 0 ? 0.9 : 0.7} /><Target x={150} y={70} r={34} /><path d="M100 30 L144 66" stroke={C.ink} stroke-width="3" /><path d={done === 0 ? 'M110 112 L170 102' : 'M104 100 L150 72'} stroke={C.ink} stroke-width="3" /></Frame>,
  'debate-I4': ({ done }) => <Frame><Ballot x={40} /><Banknotes x={130} y={104} n={done === 1 ? 1 : done === 0 ? 5 : 3} /><Podium x={180} />{done === 1 && <Lock x={145} y={78} s={0.8} />}</Frame>,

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

