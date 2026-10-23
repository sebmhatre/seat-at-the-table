// Direction A, "Paper cut": flat layered shapes with soft shadows, like cut card. Developer page only.
import { look, mix, type Outcome } from './common.ts';

type Theme = 'light' | 'dark';
const PAL = {
  light: { skyTopGood: '#8FC7E3', skyLowGood: '#FCE6C4', skyTopBad: '#6E6873', skyLowBad: '#B89C86', hill: ['#7FB69B', '#5E9C82', '#3F7F69'], hillBad: ['#8A8679', '#6F6B60', '#545048'], bld: '#F4EFE6', bldBad: '#B7AFA4', ink: '#2D3A40', water: '#4F9CC4', waterBad: '#5C6F7A', win: '#FFD36B', sun: '#FFD98A' },
  dark: { skyTopGood: '#16243C', skyLowGood: '#3D5C7E', skyTopBad: '#120E12', skyLowBad: '#4A3330', hill: ['#2E5A4D', '#24493F', '#1A3831'], hillBad: ['#3A3733', '#2E2B28', '#23211F'], bld: '#C9C2B6', bldBad: '#6D665E', ink: '#0D1218', water: '#2D6A8C', waterBad: '#2C3A42', win: '#FFC94F', sun: '#F3D79A' },
};

export function PaperWorld({ D, theme, uid }: { D: number[]; theme: Theme; uid: string }) {
  const L = look(D), P = PAL[theme], c = L.calm;
  const hills = P.hill.map((h, i) => mix(P.hillBad[i], h, c));
  const bld = mix(P.bldBad, P.bld, c);
  const water = 196 - L.flood * 46;
  const gap = (1 - L.bridge) * 70;
  const towerH = 40 + L.tall * 90;
  const builds = [[96, 30, 52], [130, 26, 40], [160, 34, 66], [236, 28, 46], [268, 32, 58], [304, 24, 38]];
  return (
    <svg viewBox="0 0 400 225" class="tile-svg">
      <defs>
        <linearGradient id={`${uid}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color={mix(P.skyTopBad, P.skyTopGood, c)} />
          <stop offset="1" stop-color={mix(P.skyLowBad, P.skyLowGood, c)} />
        </linearGradient>
        <filter id={`${uid}d`} x="-10%" y="-10%" width="120%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-color="#000" flood-opacity=".28" /></filter>
      </defs>
      <rect width="400" height="225" fill={`url(#${uid}s)`} />
      <circle cx="318" cy="62" r={22} fill={P.sun} opacity={0.25 + c * 0.75} />
      <circle cx="318" cy="62" r={40} fill={P.sun} opacity={0.12 * c} />
      {/* smoke when emissions are not being cut */}
      {[0, 1, 2].map((i) => <circle key={i} cx={52 + i * 9} cy={96 - i * 12} r={9 + i * 3} fill={mix('#6F6A66', '#9A948F', c)} opacity={(1 - L.clean) * 0.75} />)}
      <path d="M0 132 Q70 96 150 118 T300 112 T400 120 V225 H0Z" fill={hills[0]} filter={`url(#${uid}d)`} />
      {[30, 64, 360].map((x, i) => (
        <g key={x} opacity={L.clean > 0.25 + i * 0.25 ? 1 : 0}>
          <line x1={x} y1={112 - (i === 2 ? 4 : 0)} x2={x} y2={80} stroke={bld} stroke-width="2.5" />
          <path d={`M${x} 80 l-12 -6 M${x} 80 l11 -7 M${x} 80 l1 13`} stroke={bld} stroke-width="2.5" stroke-linecap="round" />
        </g>
      ))}
      <path d="M0 156 Q90 128 190 148 T400 142 V225 H0Z" fill={hills[1]} filter={`url(#${uid}d)`} />
      <g filter={`url(#${uid}d)`}>
        {builds.map(([x, w, h]) => <rect key={x} x={x} y={170 - h} width={w} height={h + 10} rx="6" fill={bld} />)}
        <rect x="196" y={170 - towerH} width="30" height={towerH + 10} rx="6" fill={mix(bld, '#E7C66A', L.tall * 0.6)} />
      </g>
      {builds.map(([x, w, h]) => [0, 1, 2].map((r) => [0, 1].map((k) => (
        <rect key={`${x}-${r}-${k}`} x={x + 6 + k * (w - 18)} y={176 - h + r * 14} width="6" height="7" rx="1.5" fill={P.win} opacity={(r + k) / 3 < L.power ? 0.95 : 0} />
      ))))}
      <path d="M0 184 Q110 168 210 180 T400 176 V225 H0Z" fill={hills[2]} filter={`url(#${uid}d)`} />
      <rect y={water} width="400" height={225 - water} fill={mix(P.waterBad, P.water, c)} opacity=".92" />
      <path d={`M0 ${water} q25 -5 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0`} stroke="#fff" stroke-opacity=".35" fill="none" />
      <g fill={P.ink} filter={`url(#${uid}d)`}>
        <rect x={-10 - gap / 2} y="186" width="210" height="6" rx="3" transform={`rotate(${L.danger * 6} ${200 - gap / 2} 189)`} />
        <rect x={200 + gap / 2} y="186" width="210" height="6" rx="3" transform={`rotate(${-L.danger * 6} ${200 + gap / 2} 189)`} />
      </g>
      {/* fires when the world is in danger */}
      {[[142, 118], [282, 126]].map(([x, y], i) => (
        <g key={i} opacity={L.danger > 0.4 + i * 0.25 ? 1 : 0}>
          <circle cx={x} cy={y - 16} r="16" fill="#FF8A3D" opacity=".25" />
          <path d={`M${x - 7} ${y} q-2 -12 7 -22 q2 9 7 12 q3 -6 2 -10 q8 8 3 20Z`} fill="#F26B2C" />
          <path d={`M${x - 2} ${y} q-1 -7 3 -12 q3 6 3 12Z`} fill="#FFD36B" />
          <circle cx={x + 4} cy={y - 34} r="10" fill="#4A4542" opacity=".55" /><circle cx={x + 12} cy={y - 50} r="13" fill="#4A4542" opacity=".4" />
        </g>
      ))}
    </svg>
  );
}

// Outcome motif for the nuclear arms picture: chairs at the table and the paper.
export function PaperNuclear({ theme, outcome, uid }: { theme: Theme; outcome: Outcome; uid: string }) {
  const P = PAL[theme];
  const chairs = outcome === 'success' ? 2 : outcome === 'partial' ? 1 : outcome === 'failure' ? 0 : 0;
  return (
    <svg viewBox="0 0 240 150" class="tile-svg">
      <defs><filter id={`${uid}d`} x="-10%" y="-10%" width="120%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="2" flood-color="#000" flood-opacity=".3" /></filter></defs>
      <rect width="240" height="150" fill={theme === 'light' ? '#E9E2D4' : '#1C2430'} />
      <path d="M0 118 Q120 100 240 118 V150 H0Z" fill={P.hill[1]} />
      <g filter={`url(#${uid}d)`}>
        {[16, 178].map((x) => (
          <g key={x}>
            {/* a missile rising out of a silo hatch */}
            <rect x={x + 13} y="44" width="20" height="62" rx="4" fill={P.bld} />
            <path d={`M${x + 13} 46 Q${x + 23} 18 ${x + 33} 46Z`} fill="#C8553D" />
            <rect x={x + 13} y="62" width="20" height="4" fill="#C8553D" />
            <path d={`M${x} 118 L${x + 6} 104 H${x + 40} L${x + 46} 118Z`} fill={P.ink} />
            <rect x={x + 4} y="100" width="16" height="5" rx="2" fill={P.ink} transform={`rotate(-28 ${x + 6} 104)`} />
          </g>
        ))}
        <rect x="82" y="92" width="76" height="8" rx="4" fill={P.ink} />
        <rect x="90" y="100" width="5" height="22" fill={P.ink} />
        <rect x="145" y="100" width="5" height="22" fill={P.ink} />
        {chairs >= 1 && <path d="M64 84 h6 v18 h12 v20 h-4 v-14 h-10 v14 h-4Z" fill="#8B5E3C" />}
        {chairs >= 2 && <path d="M176 84 h-6 v18 h-12 v20 h4 v-14 h10 v14 h4Z" fill="#8B5E3C" />}
        {outcome === 'failure' ? (
          <g fill="#FBF7EE"><path d="M96 78 h22 l-4 12 h-18Z" transform="rotate(-8 106 84)" /><path d="M122 78 h22 v12 h-18Z" transform="rotate(10 132 84)" /></g>
        ) : (
          <rect x="104" y="76" width="32" height="16" rx="2" fill="#FBF7EE" />
        )}
        {outcome === 'success' && <circle cx="130" cy="88" r="5" fill="#C8553D" />}
      </g>
    </svg>
  );
}

export function PaperPandemic({ theme, uid }: { theme: Theme; uid: string }) {
  const P = PAL[theme];
  const virus = (x: number, y: number, r: number, k: number) => (
    <g key={k} transform={`translate(${x} ${y})`}>
      {Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return <line key={i} x1={Math.cos(a) * r} y1={Math.sin(a) * r} x2={Math.cos(a) * (r + 5)} y2={Math.sin(a) * (r + 5)} stroke="#C8553D" stroke-width="2.5" stroke-linecap="round" />; })}
      <circle r={r} fill="#E07A5F" />
    </g>
  );
  return (
    <svg viewBox="0 0 240 150" class="tile-svg">
      <defs><filter id={`${uid}d`} x="-10%" y="-10%" width="120%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="2" flood-color="#000" flood-opacity=".3" /></filter></defs>
      <rect width="240" height="150" fill={theme === 'light' ? '#E2E9EC' : '#18222C'} />
      <g filter={`url(#${uid}d)`}>
        <rect x="70" y="52" width="100" height="74" rx="6" fill={P.bld} />
        <rect x="112" y="66" width="16" height="44" fill="#C8553D" /><rect x="98" y="80" width="44" height="16" fill="#C8553D" />
        <rect x="22" y="104" width="50" height="22" rx="5" fill="#FBF7EE" />
        <rect x="58" y="96" width="14" height="12" rx="3" fill="#FBF7EE" />
        <circle cx="34" cy="128" r="6" fill={P.ink} /><circle cx="62" cy="128" r="6" fill={P.ink} />
        <rect x="40" y="110" width="10" height="4" fill="#C8553D" />
      </g>
      {virus(196, 40, 11, 1)}{virus(52, 34, 8, 2)}{virus(206, 96, 7, 3)}
    </svg>
  );
}
