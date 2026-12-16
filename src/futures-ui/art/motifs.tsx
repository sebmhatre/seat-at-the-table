// Motifs for the AI Futures paper-cut pictures (style A): small groups of flat shapes in a 240 x 150 picture, cut
// from paper and lifted by a soft shadow. Colours come from the CSS variables in art.css.
import type { ComponentChildren, JSX } from 'preact';
import { useId } from 'preact/hooks';

export const C = {
  bg: 'var(--fa-bg)', sky: 'var(--fa-sky)', sky2: 'var(--fa-sky2)', night: 'var(--fa-night)', night2: 'var(--fa-night2)',
  ground: 'var(--fa-ground)', ground2: 'var(--fa-ground2)', sea: 'var(--fa-sea)',
  card: 'var(--fa-card)', card2: 'var(--fa-card2)', mint: 'var(--fa-mint)', line: 'var(--fa-line)',
  ink: 'var(--fa-ink)', ink2: 'var(--fa-ink2)', ink3: 'var(--fa-ink3)',
  dawn: 'var(--fa-dawn)', storm: 'var(--fa-storm)',
  amber: 'var(--fa-amber)', amber2: 'var(--fa-amber2)', coral: 'var(--fa-coral)', coral2: 'var(--fa-coral2)', light: 'var(--fa-light)',
};

// A picture: background, optional rolling ground, and the cut-paper layer with its shadow.
export function Frame({ children, bg = C.sky, ground = true, back }: { children: ComponentChildren; bg?: string; ground?: boolean; back?: ComponentChildren }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <svg viewBox="0 0 240 150" aria-hidden="true" focusable="false">
      <defs><filter id={`f${id}`} x="-10%" y="-10%" width="120%" height="140%"><feDropShadow dx="0" dy="2.5" stdDeviation="2" flood-color="var(--fa-shadow)" flood-opacity="1" /></filter></defs>
      <rect width="240" height="150" fill={bg} />
      {back}
      <g filter={`url(#f${id})`}>
        {ground && <path d="M0 118 Q120 100 240 118 V150 H0Z" fill={C.ground} />}
        {children}
        {ground && <path d="M0 134 Q120 122 240 134 V150 H0Z" fill={C.ground2} />}
      </g>
    </svg>
  );
}

// ── Technology ──────────────────────────────────────────────────────────────────────────────────────────────────
// A chip with its pins; s is its size.
export const Chip = ({ x, y, s = 30, fill = C.amber, core = C.amber2 }: { x: number; y: number; s?: number; fill?: string; core?: string }) => {
  const pins = [0.2, 0.4, 0.6, 0.8].map((f) => f * s);
  return (
    <g>
      <rect x={x} y={y} width={s} height={s} rx={s * 0.12} fill={fill} />
      <rect x={x + s * 0.25} y={y + s * 0.25} width={s * 0.5} height={s * 0.5} rx={s * 0.06} fill={core} />
      <path d={pins.map((p) => `M${x + p} ${y - 4}v4M${x + p} ${y + s}v4M${x - 4} ${y + p}h4M${x + s} ${y + p}h4`).join('')} stroke={fill} stroke-width="2.2" />
    </g>
  );
};
// A data centre: a long low hall with vents and a status light.
export const DataCentre = ({ x, y, w = 60, h = 28, lit = true }: { x: number; y: number; w?: number; h?: number; lit?: boolean }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill={C.card} />
    <path d={Array.from({ length: Math.floor((h - 8) / 6) }, (_, i) => `M${x + 6} ${y + 8 + i * 6}h${w - 16}`).join('')} stroke={C.line} stroke-width="2" />
    <circle cx={x + w - 5} cy={y + 5} r="2" fill={lit ? C.amber : C.line} />
  </g>
);
// A cloud provider: a paper cloud.
export const Cloud = ({ x, y, s = 1, fill = C.card }: { x: number; y: number; s?: number; fill?: string }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M8 24 a10 10 0 0 1 4 -19 a13 13 0 0 1 24 -2 a10 10 0 0 1 12 9 a7 7 0 0 1 -2 12 z" fill={fill} />
);
// A server rack.
export const Rack = ({ x, y, h = 40 }: { x: number; y: number; h?: number }) => (
  <g><rect x={x} y={y} width="16" height={h} fill={C.ink2} />
    {Array.from({ length: Math.floor(h / 8) }, (_, i) => <rect x={x + 3} y={y + 3 + i * 8} width="10" height="4" fill={C.ink3} />)}
    {Array.from({ length: Math.floor(h / 8) }, (_, i) => <circle cx={x + 12} cy={y + 5 + i * 8} r="1" fill={i % 2 ? C.amber : C.light} />)}</g>
);
// A magnifying glass, for testing.
export const Lens = ({ x, y, r = 12 }: { x: number; y: number; r?: number }) => (
  <g><path d={`M${x + r * 0.7} ${y + r * 0.7} l${r * 0.9} ${r * 0.9}`} stroke={C.ink} stroke-width={r * 0.35} stroke-linecap="round" />
    <circle cx={x} cy={y} r={r} fill={C.sky2} stroke={C.ink} stroke-width={r * 0.22} /></g>
);
// A power pylon.
export const Pylon = ({ x, h = 50 }: { x: number; h?: number }) => (
  <g fill="none" stroke={C.ink2} stroke-width="2"><path d={`M${x - 8} 118 L${x} ${118 - h} L${x + 8} 118 M${x - 5} ${118 - h * 0.45} H${x + 5} M${x - 3} ${118 - h * 0.7} H${x + 3} M${x - 12} ${118 - h * 0.82} H${x + 12}`} /></g>
);
// A cable between two points, drooping; dashed when it is a backup.
export const Cable = ({ x1, y1, x2, y2, sag = 10, dash = false, color = C.ink2 }: { x1: number; y1: number; x2: number; y2: number; sag?: number; dash?: boolean; color?: string }) => (
  <path d={`M${x1} ${y1} Q${(x1 + x2) / 2} ${Math.max(y1, y2) + sag} ${x2} ${y2}`} fill="none" stroke={color} stroke-width="2" stroke-dasharray={dash ? '4 3' : undefined} />
);

// ── Places and institutions ─────────────────────────────────────────────────────────────────────────────────────
// Westminster's clock tower; base on the ground at y.
export const Westminster = ({ x, y = 120, h = 46 }: { x: number; y?: number; h?: number }) => (
  <g>
    <rect x={x - 7} y={y - h} width="14" height={h} fill={C.ink2} />
    <path d={`M${x - 9} ${y - h} L${x} ${y - h - 16} L${x + 9} ${y - h}Z`} fill={C.ink2} />
    <circle cx={x} cy={y - h + 9} r="4" fill={C.amber2} />
    <path d={`M${x - 4} ${y - h + 20}h8M${x - 4} ${y - h + 28}h8M${x - 4} ${y - h + 36}h8`} stroke={C.ink3} stroke-width="2" />
  </g>
);
// A public institution with columns and a pediment.
export const Institute = ({ x, y = 120, w = 40, h = 28, roof = C.ground2 }: { x: number; y?: number; w?: number; h?: number; roof?: string }) => (
  <g>
    <rect x={x} y={y - h} width={w} height={h} fill={C.card} />
    <path d={`M${x - 4} ${y - h} L${x + w / 2} ${y - h - 14} L${x + w + 4} ${y - h}Z`} fill={roof} />
    <path d={Array.from({ length: 4 }, (_, i) => `M${x + 6 + i * (w - 12) / 3} ${y - h + 5}v${h - 9}`).join('')} stroke={C.line} stroke-width="3" />
  </g>
);
// A hospital: a block with a cross.
export const Hospital = ({ x, y = 120, w = 36, h = 28 }: { x: number; y?: number; w?: number; h?: number }) => (
  <g><rect x={x} y={y - h} width={w} height={h} fill={C.card} />
    <path d={`M${x + w / 2 - 4} ${y - h + 6}h8v6h6v8h-6v6h-8v-6h-6v-8h6z`} fill={C.coral} /></g>
);
// A frontier lab: a factory-like block with chimneys and a glowing window.
export const Lab = ({ x, y = 120, w = 36, h = 26 }: { x: number; y?: number; w?: number; h?: number }) => (
  <g><rect x={x} y={y - h} width={w} height={h} fill={C.ink} /><path d={`M${x + 5} ${y - h}v-10h6v10M${x + 20} ${y - h}v-14h6v14`} fill={C.ink} />
    <circle cx={x + w / 2} cy={y - h / 2} r="5" fill={C.amber} /></g>
);
// A small house, lit or dark.
export const House = ({ x, y = 120, w = 22, h = 18, lit = true, roof = C.coral }: { x: number; y?: number; w?: number; h?: number; lit?: boolean; roof?: string }) => (
  <g><rect x={x} y={y - h} width={w} height={h} fill={C.card} /><path d={`M${x - 3} ${y - h} L${x + w / 2} ${y - h - 10} L${x + w + 3} ${y - h}Z`} fill={roof} />
    <rect x={x + 4} y={y - h + 5} width="5" height="5" fill={lit ? C.light : C.line} /><rect x={x + w - 9} y={y - h + 5} width="5" height="5" fill={lit ? C.light : C.line} /></g>
);
// A shop or small firm, with an awning.
export const Shop = ({ x, y = 120, w = 22, h = 16, awning = C.amber }: { x: number; y?: number; w?: number; h?: number; awning?: string }) => (
  <g><rect x={x} y={y - h} width={w} height={h} fill={C.card} /><path d={`M${x - 2} ${y - h} h${w + 4} l-3 6 h-${w - 2}z`} fill={awning} />
    <rect x={x + w / 2 - 3} y={y - 8} width="6" height="8" fill={C.ink3} /></g>
);
// A power's tower with its flag.
export const Tower = ({ x, y = 118, w = 18, h = 60, fill = C.ink, flag = C.coral }: { x: number; y?: number; w?: number; h?: number; fill?: string; flag?: string }) => (
  <g><rect x={x} y={y - h} width={w} height={h} fill={fill} />
    <path d={`M${x + 4} ${y - h + 8}h${w - 8}M${x + 4} ${y - h + 16}h${w - 8}M${x + 4} ${y - h + 24}h${w - 8}`} stroke={C.ink3} stroke-width="2" />
    <path d={`M${x + w / 2} ${y - h}v-14`} stroke={fill} stroke-width="2" /><path d={`M${x + w / 2} ${y - h - 14}h12l-3 4 3 4h-12z`} fill={flag} /></g>
);
// A flag on a short pole, for a country at the table.
export const Flag = ({ x, y, fill = C.coral }: { x: number; y: number; fill?: string }) => (
  <g><path d={`M${x} ${y}v-18`} stroke={C.ink} stroke-width="1.6" /><path d={`M${x} ${y - 18}h11l-3 3.5 3 3.5h-11z`} fill={fill} /></g>
);

// ── People and papers ───────────────────────────────────────────────────────────────────────────────────────────
// A person: a head and a rounded body, standing on y.
export const Person = ({ x, y = 120, fill = C.ink2, s = 1 }: { x: number; y?: number; fill?: string; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><circle cx="0" cy="-22" r="5" fill={fill} /><path d="M-7 0 v-9 a7 7 0 0 1 14 0 v9z" fill={fill} /></g>
);
// A sheet of paper, with an optional red seal.
export const Paper = ({ x, y, w = 30, seal = false }: { x: number; y: number; w?: number; seal?: boolean }) => (
  <g><rect x={x} y={y} width={w} height={w * 0.62} rx="2" fill={C.card} />
    <path d={`M${x + 4} ${y + 5}h${w - 8}M${x + 4} ${y + 9}h${w - 12}M${x + 4} ${y + 13}h${w - 10}`} stroke={C.card2} stroke-width="1.4" />
    {seal && <circle cx={x + w - 6} cy={y + w * 0.62 - 4} r="5" fill={C.coral} />}</g>
);
// A shield.
export const Shield = ({ x, y, s = 1, fill = C.ground2 }: { x: number; y: number; s?: number; fill?: string }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 0 l14 6 v10 c0 9 -7 14 -14 17 c-7 -3 -14 -8 -14 -17 v-10z" fill={fill} />
);
// A padlock.
export const Lock = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-6 0 v-6 a6 6 0 0 1 12 0 v6" fill="none" stroke={C.ink} stroke-width="2.6" /><rect x="-9" y="0" width="18" height="14" rx="2" fill={C.amber} /><circle cx="0" cy="6" r="2" fill={C.ink} /></g>
);
// A coin stack.
export const Coins = ({ x, y = 120, n = 3 }: { x: number; y?: number; n?: number }) => (
  <g>{Array.from({ length: n }, (_, i) => <rect x={x} y={y - 5 - i * 5} width="16" height="4.5" rx="2" fill={i % 2 ? C.amber2 : C.amber} />)}</g>
);
// A paper path from one point to another, broad at the near end.
export const Path = ({ x1, y1, x2, y2, w1 = 12, w2 = 6, fill = C.card }: { x1: number; y1: number; x2: number; y2: number; w1?: number; w2?: number; fill?: string }) => (
  <path d={`M${x1 - w1 / 2} ${y1} L${x2 - w2 / 2} ${y2} L${x2 + w2 / 2} ${y2} L${x1 + w1 / 2} ${y1}Z`} fill={fill} />
);

// ── Close-up metaphors (owner's request: one big metaphor per decision, on its theme's colour) ───────────────────
export const THEMES = ['safety', 'markets', 'compute', 'alliances', 'services', 'institutions', 'tipping', 'politics'] as const;
export type Theme = typeof THEMES[number];
export const T = (theme: Theme) => ({ bg: `var(--fa-${theme})`, ink: `var(--fa-${theme}-ink)` });

// The theme's emblem, a small badge in the top-left corner.
export function Emblem({ theme }: { theme: Theme }) {
  const ink = T(theme).ink, c = C.card;
  const icon: Record<Theme, JSX.Element> = {
    safety: <path d="M0 -6 l6 2.5 v4 c0 4 -3 6 -6 7.5 c-3 -1.5 -6 -3.5 -6 -7.5 v-4z" fill={c} />,
    markets: <g fill="none" stroke={c} stroke-width="1.6"><path d="M0 -6 v12 M-6 -3 h12 M-6 -3 l-2.5 5 h5z M6 -3 l-2.5 5 h5z M-3 6 h6" /></g>,
    compute: <g><rect x="-4.5" y="-4.5" width="9" height="9" rx="1.5" fill={c} /><path d="M-2 -7v2.5M2 -7v2.5M-2 4.5v2.5M2 4.5v2.5M-7 -2h2.5M-7 2h2.5M4.5 -2h2.5M4.5 2h2.5" stroke={c} stroke-width="1.4" /></g>,
    alliances: <g fill="none" stroke={c} stroke-width="1.8"><circle cx="-2.5" cy="0" r="4" /><circle cx="2.5" cy="0" r="4" /></g>,
    services: <path d="M-2 -6h4v4h4v4h-4v4h-4v-4h-4v-4h4z" fill={c} />,
    tipping: <g fill={c}><path d="M-8 3 L8 -3" stroke={c} stroke-width="2.2" /><path d="M-2.5 6 L0 1 L2.5 6z" /></g>,
    politics: <g fill={c}><rect x="-6" y="-1" width="12" height="8" rx="1" /><rect x="-3" y="-7" width="6" height="7" fill={ink} stroke={c} stroke-width="1.4" /></g>,
    institutions: <g fill={c}><path d="M-7 -3 L0 -7 L7 -3z" /><rect x="-5.5" y="-2" width="2" height="7" /><rect x="-1" y="-2" width="2" height="7" /><rect x="3.5" y="-2" width="2" height="7" /><rect x="-7" y="5" width="14" height="1.8" /></g>,
  };
  return <g transform="translate(17 17)"><circle r="11" fill={ink} />{icon[theme]}</g>;
}

// A close-up picture: the theme's colour, a soft light behind the subject, the cut-paper layer and the emblem.
// jolt: a surprise, marked by a lightning badge beside the theme's emblem.
// bg: a mood colour in place of the theme's (the endings); emblem: false leaves the corner badge off.
export function Closeup({ theme, children, glow = true, jolt = false, bg, emblem = true }: { theme: Theme; children: ComponentChildren; glow?: boolean; jolt?: boolean; bg?: string; emblem?: boolean }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <svg viewBox="0 0 240 150" aria-hidden="true" focusable="false">
      <defs>
        <filter id={`f${id}`} x="-10%" y="-10%" width="120%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="2.4" flood-color="var(--fa-shadow)" flood-opacity="1" /></filter>
        <radialGradient id={`g${id}`} cx="50%" cy="48%" r="55%"><stop offset="0" stop-color="var(--fa-card)" stop-opacity=".55" /><stop offset="1" stop-color="var(--fa-card)" stop-opacity="0" /></radialGradient>
      </defs>
      <rect width="240" height="150" fill={bg ?? T(theme).bg} />
      {glow && <rect width="240" height="150" fill={`url(#g${id})`} />}
      <g filter={`url(#f${id})`}>{children}</g>
      {emblem && <Emblem theme={theme} />}
      {jolt && <g transform="translate(41 17)"><circle r="11" fill={C.amber} /><path d="M2 -7 L-4 1 h4 l-2 7 l6 -9 h-4z" fill={C.card} /></g>}
    </svg>
  );
}

// A paper hand reaching in from its sleeve, pointing right; rotate and place it with x, y and rot.
export const Hand = ({ x, y, rot = 0, s = 1, sleeve = C.ink2, skin = C.card }: { x: number; y: number; rot?: number; s?: number; sleeve?: string; skin?: string }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x="-40" y="-8" width="30" height="16" rx="3" fill={sleeve} />
    <rect x="-14" y="-7" width="20" height="14" rx="6" fill={skin} />
    <path d="M-6 -7 q4 -7 9 -4" fill="none" stroke={skin} stroke-width="4" stroke-linecap="round" />
    <path d="M-12 -2 h-2 M-12 2 h-2" stroke={C.card2} stroke-width="1" />
  </g>
);
