// The map of futures (specification 6.2, first version), as paper tiles in the paper-cut style: limits on AI progress
// across, the pull of the race up, and in each quarter its two scenarios, weakly governed above and well governed
// (tinted teal) below. The dot is where the
// world is, the faint line where it has been, and the arrow where its last stage's movement would take it next.
import { useId } from 'preact/hooks';
import type { FuturesModel } from '../futures/model.ts';
import type { Place } from '../futures/state.ts';

const W = 320, H = 300, PAD = 28;
const X = (c: number) => PAD + ((c - 1) / 4) * (W - PAD - 8);
const Y = (f: number) => 8 + (1 - (f - 1) / 4) * (H - PAD - 8);

// A scenario's name in up to two lines that fit half a quarter.
function Label({ x, y, text }: { x: number; y: number; text: string }) {
  const lines: string[] = [''];
  for (const w of text.split(' ')) { const l = lines[lines.length - 1]; if (l && (l + ' ' + w).length > 20 && lines.length < 2) lines.push(w); else lines[lines.length - 1] = l ? `${l} ${w}` : w; }
  return <text class="fx-map-label" x={x} y={y}>{lines.map((l, i) => <tspan x={x} dy={i ? 12 : 0}>{l}</tspan>)}</text>;
}

export function FuturesMap({ m, places, labels }: { m: FuturesModel; places: Place[]; labels: Record<string, string> }) {
  // Each map has its own ids: a hidden copy's shadow would otherwise hide the visible map's tiles.
  const id = useId().replace(/[^a-zA-Z0-9]/g, ''), shadow = `fx-map-shadow-${id}`, arrow = `fx-arrow-${id}`;
  const p = places[places.length - 1], q = places[places.length - 2];
  const cell = (c: 'low' | 'high', f: 'low' | 'high') => {
    const x0 = c === 'low' ? X(1) : X(3), x1 = c === 'low' ? X(3) : X(5), y0 = f === 'high' ? Y(5) : Y(3), y1 = f === 'high' ? Y(3) : Y(1);
    const find = (g: 'low' | 'high') => Object.entries<any>(m.scenarios).find(([, s]) => s.states.C === c && s.states.F === f && s.states.G === g)?.[0];
    const lo = find('low'), hi = find('high'), mid = (y0 + y1) / 2;
    const on = (id?: string) => (id === p.scenario ? ' on' : id === p.between ? ' near' : '');
    return (
      <g>
        <rect class={`fx-map-cell${on(lo)}`} x={x0 + 2} y={y0 + 2} width={x1 - x0 - 4} height={mid - y0 - 3} rx="5" />
        <rect class={`fx-map-cell gov${on(hi)}`} x={x0 + 2} y={mid + 1} width={x1 - x0 - 4} height={y1 - mid - 3} rx="5" />
        {lo && <Label x={x0 + 6} y={y0 + 15} text={m.scenarios[lo].name} />}
        {hi && <Label x={x0 + 6} y={mid + 15} text={m.scenarios[hi].name} />}
      </g>
    );
  };
  const nx = q ? p.C + (p.C - q.C) : p.C, ny = q ? p.F + (p.F - q.F) : p.F, clip = (x: number) => Math.min(5, Math.max(1, x));
  return (
    <svg class="fx-map" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${labels.mapTitle}: ${m.scenarios[p.scenario].name}`}>
      <defs><filter id={shadow} x="-10%" y="-10%" width="120%" height="140%"><feDropShadow dx="0" dy="2" stdDeviation="1.6" flood-color="var(--fa-shadow)" flood-opacity="1" /></filter><marker id={arrow} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fx-map-arrowhead" /></marker></defs>
      <rect class="fx-map-bg" x="0" y="0" width={W} height={H} rx="12" />
      <g filter={`url(#${shadow})`}>{cell('low', 'high')}{cell('high', 'high')}{cell('low', 'low')}{cell('high', 'low')}</g>
      <polyline class="fx-map-trail" points={places.map((x) => `${X(x.C)},${Y(x.F)}`).join(' ')} />
      {q && (Math.abs(nx - p.C) + Math.abs(ny - p.F) > 0.05) && <line class="fx-map-arrow" x1={X(p.C)} y1={Y(p.F)} x2={X(clip(nx))} y2={Y(clip(ny))} marker-end={`url(#${arrow})`} />}
      <circle class={`fx-map-dot${p.G >= m.bands.high ? ' gov' : ''}`} cx={X(p.C)} cy={Y(p.F)} r="7" filter={`url(#${shadow})`} />
      <text class="fx-map-axis" x={W / 2} y={H - 6} text-anchor="middle">{labels.limits}</text>
      <text class="fx-map-axis" x={12} y={H / 2 - 10} text-anchor="middle" transform={`rotate(-90 12 ${H / 2 - 10})`}>{labels.pull}</text>
    </svg>
  );
}
