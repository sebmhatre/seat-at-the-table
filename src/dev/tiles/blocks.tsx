// Direction C, "Isometric blocks": a small island world built from shaded blocks, like a board game.
// Strong light and shadow; the world changes by blocks rising, sinking and lighting up. Developer page only.
import type { JSX } from 'preact';
import { look, mix, type Outcome } from './common.ts';

type Theme = 'light' | 'dark';
const PAL = {
  light: { skyA: '#FFE6C2', skyB: '#A8DCD6', skyBadA: '#9A8790', skyBadB: '#5A4A56', grass: '#8CCB8F', grassBad: '#8E8B7E', soil: '#B98A5E', bld: '#F7F1E6', bldBad: '#BDB3A6', water: '#4AA3C8', waterBad: '#4E6470', win: '#FFD15C', accent: '#E8684A' },
  dark: { skyA: '#2B3E66', skyB: '#0F1A2E', skyBadA: '#3A2028', skyBadB: '#120A0E', grass: '#3E7B5A', grassBad: '#4A4740', soil: '#6E4F35', bld: '#B9C2CF', bldBad: '#6A645E', water: '#2A6F92', waterBad: '#2A3840', win: '#FFC94A', accent: '#FF8064' },
};

const KX = 12, KY = 6.5;
const proj = (ox: number, oy: number, i: number, j: number, z: number): [number, number] => [ox + (i - j) * KX, oy + (i + j) * KY - z];
const shade = (hex: string, f: number) => mix(hex, f > 0 ? '#ffffff' : '#000000', Math.abs(f));
const pts = (p: [number, number][]) => p.map((q) => q.join(',')).join(' ');

// A box from grid (i, j) of size w x d, from height z0 up by h.
function Box({ o, i, j, w, d, z0 = 0, h, color, windows }: { o: [number, number]; i: number; j: number; w: number; d: number; z0?: number; h: number; color: string; windows?: { color: string; lit: number } }) {
  const P = (a: number, b: number, z: number) => proj(o[0], o[1], a, b, z);
  const top = [P(i, j, z0 + h), P(i + w, j, z0 + h), P(i + w, j + d, z0 + h), P(i, j + d, z0 + h)];
  const right = [P(i + w, j, z0), P(i + w, j + d, z0), P(i + w, j + d, z0 + h), P(i + w, j, z0 + h)];
  const left = [P(i, j + d, z0), P(i + w, j + d, z0), P(i + w, j + d, z0 + h), P(i, j + d, z0 + h)];
  const win: JSX.Element[] = [];
  if (windows) {
    // Lit windows: small panes on the right-hand face, from the bottom up.
    const rows = Math.floor(h / 9);
    for (let r = 0; r < rows; r++) {
      const zz = z0 + 4 + r * 9, lit = (r + 0.5) / Math.max(rows, 1) < windows.lit;
      win.push(<polygon key={r} points={pts([P(i + w, j + d * 0.3, zz), P(i + w, j + d * 0.7, zz), P(i + w, j + d * 0.7, zz + 4), P(i + w, j + d * 0.3, zz + 4)])} fill={windows.color} opacity={lit ? 0.95 : 0} />);
    }
  }
  return (
    <g>
      <polygon points={pts(left)} fill={shade(color, -0.18)} />
      <polygon points={pts(right)} fill={shade(color, -0.34)} />
      <polygon points={pts(top)} fill={shade(color, 0.12)} />
      {win}
    </g>
  );
}

export function BlocksWorld({ D, theme, uid }: { D: number[]; theme: Theme; uid: string }) {
  const L = look(D), P = PAL[theme], c = L.calm;
  const o: [number, number] = [178, 92];
  const grass = mix(P.grassBad, P.grass, c), bld = mix(P.bldBad, P.bld, c), water = mix(P.waterBad, P.water, c);
  const wz = -6 + L.flood * 12;
  const gap = (1 - L.bridge) * 3.5;
  const towers = [[2, 2, 2, 2, 22], [5, 1.5, 2, 2, 30], [2, 5.5, 2, 2, 18], [8.5, 2, 2, 2, 26], [6, 6, 2, 2, 20]];
  const P2 = (i: number, j: number, z: number) => proj(o[0], o[1], i, j, z);
  const sea = [P2(-2, -2, -14), P2(19.5, -2, -14), P2(19.5, 13, -14), P2(-2, 13, -14)];
  const flood = [P2(-0.5, -0.5, wz), P2(11.5, -0.5, wz), P2(11.5, 11.5, wz), P2(-0.5, 11.5, wz)];
  return (
    <svg viewBox="0 0 400 225" class="tile-svg">
      <defs>
        <linearGradient id={`${uid}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color={mix(P.skyBadA, P.skyA, c)} /><stop offset="1" stop-color={mix(P.skyBadB, P.skyB, c)} />
        </linearGradient>
      </defs>
      <rect width="400" height="225" fill={`url(#${uid}s)`} />
      <polygon points={pts(sea)} fill={water} opacity=".85" />
      <Box o={o} i={0} j={0} w={11} d={11} z0={-14} h={14} color={P.soil} />
      <polygon points={pts([P2(0, 0, 0), P2(11, 0, 0), P2(11, 11, 0), P2(0, 11, 0)])} fill={grass} />
      {/* second island and the bridge */}
      <Box o={o} i={14} j={3} w={4} d={4} z0={-14} h={14} color={P.soil} />
      <polygon points={pts([P2(14, 3, 0), P2(18, 3, 0), P2(18, 7, 0), P2(14, 7, 0)])} fill={grass} />
      <Box o={o} i={11} j={4.5} w={1.5 - gap / 2} d={1} h={2} color="#5A4A3C" />
      <Box o={o} i={12.5 + gap / 2} j={4.5} w={1.5 - gap / 2} d={1} h={2} color="#5A4A3C" />
      {/* smoke stacks or turbines */}
      {(1 - L.clean) > 0.2 && <Box o={o} i={9} j={8.5} w={1} d={1} h={20} color="#5C5650" />}
      {(1 - L.clean) > 0.2 && [0, 1, 2].map((k) => { const [x, y] = P2(9.5, 9, 26 + k * 7); return <circle key={k} cx={x + k * 3} cy={y} r={4 + k * 2} fill="#8A847E" opacity={(1 - L.clean) * 0.7} />; })}
      {[[15, 4], [16.5, 5.5], [0.8, 9.5]].map(([i, j], k) => {
        if (L.clean < 0.25 + k * 0.25) return null;
        const [x, y] = P2(i, j, 0), [tx, ty] = P2(i, j, 34);
        return <g key={k}><line x1={x} y1={y} x2={tx} y2={ty} stroke={bld} stroke-width="2" /><path d={`M${tx} ${ty} l-9 -5 M${tx} ${ty} l9 -5 M${tx} ${ty} l0 10`} stroke={bld} stroke-width="2" stroke-linecap="round" /></g>;
      })}
      {towers.map(([i, j, w, d, h], k) => <Box key={k} o={o} i={i} j={j} w={w} d={d} h={h} color={bld} windows={{ color: P.win, lit: L.power }} />)}
      <Box o={o} i={4.5} j={8} w={2.4} d={2.4} h={24 + L.tall * 70} color={mix(bld, '#E8C25A', L.tall * 0.7)} windows={{ color: P.win, lit: L.power }} />
      <polygon points={pts(flood)} fill={water} opacity={L.flood * 0.45} />
      {[[2.5, 2.5, 26], [8.5, 2.5, 30]].map(([i, j, z], k) => {
        if (L.danger < 0.4 + k * 0.25) return null;
        const [x, y] = P2(i, j, z);
        return <g key={k}><circle cx={x} cy={y - 8} r="12" fill="#FF8A3D" opacity=".3" /><path d={`M${x - 6} ${y} q-2 -12 6 -20 q2 8 6 10 q3 -5 2 -9 q7 7 2 19Z`} fill="#F26B2C" /><circle cx={x + 6} cy={y - 30} r="9" fill="#4A4542" opacity=".5" /></g>;
      })}
    </svg>
  );
}

function Silo({ o, i, j, color, accent }: { o: [number, number]; i: number; j: number; color: string; accent: string }) {
  const [x, y] = proj(o[0], o[1], i, j, 0);
  return (
    <g>
      <rect x={x - 11} y={y - 52} width="22" height="52" fill={shade(color, -0.2)} />
      <ellipse cx={x} cy={y} rx="11" ry="5" fill={shade(color, -0.3)} />
      <path d={`M${x - 11} ${y - 52} L${x} ${y - 76} L${x + 11} ${y - 52}Z`} fill={accent} />
      <ellipse cx={x} cy={y - 52} rx="11" ry="5" fill={shade(color, 0.1)} />
    </g>
  );
}

export function BlocksNuclear({ theme, outcome }: { theme: Theme; outcome: Outcome }) {
  const P = PAL[theme];
  const o: [number, number] = [120, 62];
  const chairs = outcome === 'success' ? 2 : outcome === 'partial' ? 1 : 0;
  return (
    <svg viewBox="0 0 240 150" class="tile-svg">
      <rect width="240" height="150" fill={theme === 'light' ? '#E8E1D2' : '#1A2230'} />
      <Box o={o} i={0} j={0} w={8} d={8} z0={-8} h={8} color={P.soil} />
      <polygon points={pts([proj(o[0], o[1], 0, 0, 0), proj(o[0], o[1], 8, 0, 0), proj(o[0], o[1], 8, 8, 0), proj(o[0], o[1], 0, 8, 0)])} fill={P.grass} />
      <Silo o={o} i={1.5} j={6.5} color={P.bld} accent={P.accent} />
      <Silo o={o} i={6.5} j={1.5} color={P.bld} accent={P.accent} />
      <Box o={o} i={3.4} j={3.4} w={1.4} d={1.4} h={8} color="#4A3B30" />
      {chairs >= 1 && <Box o={o} i={2.6} j={3.6} w={0.6} d={0.8} h={6} color="#8B5E3C" />}
      {chairs >= 2 && <Box o={o} i={5} j={3.6} w={0.6} d={0.8} h={6} color="#8B5E3C" />}
      {outcome === 'failure'
        ? <g>{[[3.4, 3.4], [4.2, 4]].map(([i, j], k) => { const [x, y] = proj(o[0], o[1], i, j, 9); return <rect key={k} x={x - 5} y={y - 3} width="9" height="5" fill="#FBF7EE" transform={`rotate(${k ? 14 : -10} ${x} ${y})`} />; })}</g>
        : (() => { const [x, y] = proj(o[0], o[1], 4.1, 4.1, 8.5); return <g><rect x={x - 8} y={y - 4} width="16" height="7" fill="#FBF7EE" />{outcome === 'success' && <circle cx={x + 5} cy={y} r="2.5" fill={P.accent} />}</g>; })()}
    </svg>
  );
}

export function BlocksPandemic({ theme }: { theme: Theme }) {
  const P = PAL[theme];
  const o: [number, number] = [120, 56];
  const top = (i: number, j: number, z: number) => proj(o[0], o[1], i, j, z);
  const [cx, cy] = top(4, 4, 30);
  const virus = (x: number, y: number, r: number, k: number) => (
    <g key={k}>
      {Array.from({ length: 8 }, (_, n) => { const a = (n * Math.PI) / 4; return <circle key={n} cx={x + Math.cos(a) * (r + 3)} cy={y + Math.sin(a) * (r + 3)} r="2" fill={P.accent} />; })}
      <circle cx={x} cy={y} r={r} fill={shade(P.accent, 0.15)} />
    </g>
  );
  return (
    <svg viewBox="0 0 240 150" class="tile-svg">
      <rect width="240" height="150" fill={theme === 'light' ? '#E0E8EA' : '#16202A'} />
      <Box o={o} i={0} j={0} w={8} d={8} z0={-8} h={8} color={P.soil} />
      <polygon points={pts([top(0, 0, 0), top(8, 0, 0), top(8, 8, 0), top(0, 8, 0)])} fill={P.grass} />
      <Box o={o} i={2} j={2} w={4} d={4} h={30} color={P.bld} windows={{ color: P.win, lit: 0.7 }} />
      <polygon points={pts([top(3.6, 3.2, 30.2), top(4.4, 3.2, 30.2), top(4.4, 4.8, 30.2), top(3.6, 4.8, 30.2)])} fill={P.accent} />
      <polygon points={pts([top(3.2, 3.6, 30.3), top(4.8, 3.6, 30.3), top(4.8, 4.4, 30.3), top(3.2, 4.4, 30.3)])} fill={P.accent} />
      <Box o={o} i={6.3} j={1} w={1.2} d={2.4} h={6} color="#FBF7EE" />
      {virus(cx + 64, cy - 6, 8, 1)}{virus(cx - 70, cy + 4, 6, 2)}{virus(cx + 40, cy + 54, 5, 3)}
    </svg>
  );
}
