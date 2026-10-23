// Direction B, "Ink line": monoline drawings with hatching and one accent colour, like an editorial
// illustration. The accent moves from blue (calm) to red (crisis). Developer page only.
import { look, mix, type Outcome } from './common.ts';

type Theme = 'light' | 'dark';
const PAL = {
  light: { bg: '#F6F1E7', ink: '#1D1B19', soft: '#8C857A', good: '#2F6FDB', bad: '#C8442F', win: '#F2B33D' },
  dark: { bg: '#15171A', ink: '#ECE6D9', soft: '#7F7A70', good: '#7FA8FF', bad: '#FF7A61', win: '#F2C25A' },
};

const hatch = (uid: string, color: string, gap = 4, angle = 45) => (
  <pattern id={uid} width={gap} height={gap} patternUnits="userSpaceOnUse" patternTransform={`rotate(${angle})`}>
    <line x1="0" y1="0" x2="0" y2={gap} stroke={color} stroke-width="1" />
  </pattern>
);

export function InkWorld({ D, theme, uid }: { D: number[]; theme: Theme; uid: string }) {
  const L = look(D), P = PAL[theme], c = L.calm;
  const accent = mix(P.bad, P.good, c);
  const water = 194 - L.flood * 48;
  const gap = (1 - L.bridge) * 70;
  const towerH = 40 + L.tall * 90;
  const builds = [[96, 30, 52], [130, 26, 40], [160, 34, 66], [236, 28, 46], [268, 32, 58], [304, 24, 38]];
  const s = { stroke: P.ink, 'stroke-width': 2, fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' } as const;
  return (
    <svg viewBox="0 0 400 225" class="tile-svg">
      <defs>{hatch(`${uid}h`, P.ink, 4)}{hatch(`${uid}w`, accent, 9, 0)}{hatch(`${uid}g`, P.soft, 7, -30)}</defs>
      <rect width="400" height="225" fill={P.bg} />
      {/* sky: a sun with rays when calm, scribbled clouds when not */}
      <g opacity={c}>
        <circle cx="318" cy="58" r="18" {...s} stroke={accent} />
        {Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5; return <line key={i} x1={318 + Math.cos(a) * 24} y1={58 + Math.sin(a) * 24} x2={318 + Math.cos(a) * 32} y2={58 + Math.sin(a) * 32} stroke={accent} stroke-width="2" stroke-linecap="round" />; })}
      </g>
      <g opacity={1 - c}>
        <path d="M190 64 q10 -18 28 -8 q12 -16 30 -2 q20 -4 22 14 q-4 14 -22 10 h-48 q-18 0 -10 -14Z" {...s} fill={`url(#${uid}g)`} />
        <path d="M120 40 q8 -14 22 -6 q10 -12 24 0 q14 0 12 12 h-46 q-14 0 -12 -6Z" {...s} fill={`url(#${uid}g)`} />
      </g>
      {/* smoke squiggles */}
      <g opacity={(1 - L.clean) * 0.9}>
        <path d="M44 120 V100 M54 120 V96" {...s} />
        <path d="M44 96 q-6 -8 0 -14 q6 -6 0 -14 M54 92 q6 -8 0 -14 q-6 -6 0 -14" {...s} stroke={P.soft} />
      </g>
      <path d="M0 132 Q70 98 150 118 T300 112 T400 120" {...s} />
      {[30, 70, 362].map((x, i) => (
        <g key={x} opacity={L.clean > 0.25 + i * 0.25 ? 1 : 0}>
          <line x1={x} y1={118} x2={x} y2={80} {...s} />
          <path d={`M${x} 80 l-12 -6 M${x} 80 l11 -7 M${x} 80 l1 13`} {...s} stroke={accent} />
        </g>
      ))}
      <path d="M0 158 Q90 132 190 150 T400 144" {...s} stroke={P.soft} />
      {builds.map(([x, w, h]) => (
        <g key={x}>
          <rect x={x} y={170 - h} width={w} height={h} {...s} fill={P.bg} />
          <rect x={x + w - 8} y={170 - h} width="8" height={h} fill={`url(#${uid}h)`} />
          {[0, 1, 2].map((r) => <rect key={r} x={x + 6} y={176 - h + r * 14} width="6" height="6" fill={P.win} stroke={P.ink} stroke-width="1" opacity={r / 3 < L.power ? 1 : 0} />)}
        </g>
      ))}
      <rect x="196" y={170 - towerH} width="30" height={towerH} {...s} fill={P.bg} />
      <rect x="216" y={170 - towerH} width="10" height={towerH} fill={`url(#${uid}h)`} />
      <line x1="211" y1={170 - towerH} x2="211" y2={158 - towerH} {...s} />
      <line x1="0" y1="170" x2="400" y2="170" {...s} />
      <rect y={water} width="400" height={225 - water} fill={`url(#${uid}w)`} opacity=".55" />
      {[[142, 118], [282, 126]].map(([x, y], i) => (
        <g key={i} opacity={L.danger > 0.4 + i * 0.25 ? 1 : 0}>
          <path d={`M${x - 8} ${y} q-2 -14 8 -24 q2 10 8 13 q3 -6 2 -11 q9 9 3 22Z`} {...s} stroke={P.bad} fill={P.bg} />
          <path d={`M${x + 2} ${y - 30} q-6 -8 0 -14 q6 -6 0 -14`} {...s} stroke={P.soft} />
        </g>
      ))}
      <path d={`M0 ${water} q25 -5 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0`} {...s} stroke={accent} />
      {[[-10 - gap / 2, 200 - gap / 2], [200 + gap / 2, 410 + gap / 2]].map(([a, b], i) => (
        <g key={i} transform={`rotate(${(i ? -1 : 1) * L.danger * 6} ${i ? a : b} 186)`}>
          <line x1={a} y1="186" x2={b} y2="186" {...s} />
          {Array.from({ length: 7 }, (_, k) => <line key={k} x1={a + k * 30} y1="186" x2={a + k * 30 + 15} y2="176" {...s} stroke-width="1.5" />)}
          <line x1={a} y1="176" x2={b} y2="176" {...s} stroke-width="1.5" />
        </g>
      ))}
    </svg>
  );
}

export function InkNuclear({ theme, outcome, uid }: { theme: Theme; outcome: Outcome; uid: string }) {
  const P = PAL[theme];
  const accent = outcome === 'failure' ? P.bad : P.good;
  const s = { stroke: P.ink, 'stroke-width': 2, fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' } as const;
  const chairs = outcome === 'success' ? 2 : outcome === 'partial' ? 1 : 0;
  return (
    <svg viewBox="0 0 240 150" class="tile-svg">
      <defs>{hatch(`${uid}h`, P.ink, 4)}</defs>
      <rect width="240" height="150" fill={P.bg} />
      <line x1="0" y1="122" x2="240" y2="122" {...s} />
      {[24, 186].map((x) => (
        <g key={x}>
          <rect x={x} y="58" width="30" height="64" rx="15" {...s} fill={P.bg} />
          <rect x={x + 20} y="62" width="10" height="56" fill={`url(#${uid}h)`} />
          <path d={`M${x + 4} 62 L${x + 15} 30 L${x + 26} 62`} {...s} />
        </g>
      ))}
      <line x1="82" y1="94" x2="158" y2="94" {...s} stroke-width="3" />
      <path d="M92 94 V122 M148 94 V122" {...s} />
      {chairs >= 1 && <path d="M66 122 V100 H76 V122 M66 110 H78" {...s} />}
      {chairs >= 2 && <path d="M174 122 V100 H164 V122 M174 110 H162" {...s} />}
      {outcome === 'failure'
        ? <><path d="M98 80 h20 l-4 12 h-16Z" {...s} transform="rotate(-8 106 86)" /><path d="M124 80 h18 v12 h-16Z" {...s} transform="rotate(10 132 86)" /></>
        : <rect x="104" y="78" width="32" height="14" {...s} fill={P.bg} />}
      {outcome === 'success' && <circle cx="130" cy="88" r="5" fill={accent} />}
    </svg>
  );
}

export function InkPandemic({ theme, uid }: { theme: Theme; uid: string }) {
  const P = PAL[theme];
  const s = { stroke: P.ink, 'stroke-width': 2, fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' } as const;
  const virus = (x: number, y: number, r: number, k: number) => (
    <g key={k} transform={`translate(${x} ${y})`}>
      <circle r={r} {...s} stroke={P.bad} />
      {Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return <circle key={i} cx={Math.cos(a) * (r + 4)} cy={Math.sin(a) * (r + 4)} r="1.8" fill={P.bad} />; })}
    </g>
  );
  return (
    <svg viewBox="0 0 240 150" class="tile-svg">
      <defs>{hatch(`${uid}h`, P.ink, 4)}</defs>
      <rect width="240" height="150" fill={P.bg} />
      <line x1="0" y1="126" x2="240" y2="126" {...s} />
      <rect x="70" y="52" width="100" height="74" {...s} fill={P.bg} />
      <rect x="150" y="52" width="20" height="74" fill={`url(#${uid}h)`} />
      <path d="M112 66 h16 v14 h14 v16 h-14 v14 h-16 v-14 h-14 v-16 h14Z" {...s} stroke={P.bad} />
      <path d="M22 126 v-22 h36 v-8 h14 v30" {...s} />
      <circle cx="34" cy="128" r="6" {...s} fill={P.bg} /><circle cx="62" cy="128" r="6" {...s} fill={P.bg} />
      {virus(196, 40, 10, 1)}{virus(52, 34, 7, 2)}{virus(206, 96, 6, 3)}
    </svg>
  );
}
