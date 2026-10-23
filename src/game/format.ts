// Display helpers. Thresholds for showing values; all words come from content/.
import { content, fill } from '../content/index.ts';
import { clip, model, type FutureId } from '../engine/index.ts';

const C = content;
export const label = (key: string, values: Record<string, string | number> = {}) => fill(C.ui.labels[key], values);
export const yearsOf = (era: number) => String(C.eras.eras[era - 1].years).replace('-', '–');
export const avg = (D: number[], ids: number[]) => ids.reduce((a, k) => a + D[k - 1], 0) / ids.length;

// Fragile / Mixed / Solid, using the thresholds in content/clusters.yaml.
export const clusterState = (v: number): string =>
  (C.clusters.states as { max: number; label: string }[]).find((s) => v < s.max)?.label ?? C.clusters.states[C.clusters.states.length - 1].label;

export const dialWord = (k: number, v: number) => { const d = C.dials[k]; return v < 2.4 ? d.low : v < 3.6 ? d.mid : d.high; };
export const oddsWord = (p: number): string => (C.ui.oddsWords as { max: number; label: string }[]).find((o) => p <= o.max)!.label;
export const oddsClass = (p: number) => (p > 0.6 ? 'hi' : p > 0.35 ? 'mid' : 'lo');
export const pctMatch = (d: number) => Math.round(clip(100 * (1 - d / 0.55), 0, 100));

export function distances(D: number[]): Record<FutureId, number> {
  const W = model.dials.weights, out = {} as Record<FutureId, number>;
  for (const n of Object.keys(model.dials.scenarios) as FutureId[]) {
    let s = 0, t = 0;
    for (let i = 0; i < model.dials.count; i++) { s += W[i] * Math.abs(D[i] - model.dials.scenarios[n][i]); t += W[i]; }
    out[n] = s / (4 * t);
  }
  return out;
}

export type Trend = { dir: 'up' | 'down' | 'flat'; sym: string; word: string };
export const trendOf = (d: number): Trend =>
  d > 0.12 ? { dir: 'up', sym: '▲', word: label('rose') } : d < -0.12 ? { dir: 'down', sym: '▼', word: label('fell') } : { dir: 'flat', sym: '–', word: label('steady') };

export const trendTitleOf: Record<string, string> = {};
for (const t of C.trends.trends) for (const d of t.debates) trendTitleOf[d] = t.title;

// The trends a player met while holding their seat (through debates, or events tagged to a trend), and the
// line naming any they never met. Autopilot choices after a lost seat do not count.
export function missingTrendsLine(hist: { kind: 'card' | 'event'; id: string; auto: boolean }[]): string | null {
  const met = new Set<string>();
  for (const h of hist) {
    if (h.auto) continue;
    const t = h.kind === 'card' ? C.trends.trends.find((x: any) => x.debates.includes(h.id))?.id : C.events[h.id]?.trend;
    if (t) met.add(t);
  }
  const missing = (C.trends.trends as { id: string; title: string }[]).filter((t) => !met.has(t.id)).map((t) => t.title);
  if (!missing.length) return null;
  const list = missing.length === 1 ? missing[0] : `${missing.slice(0, -1).join(', ')} ${label('listAnd')} ${missing[missing.length - 1]}`;
  return missing.length === 1 ? label('missingOne', { list }) : label('missingMany', { n: missing.length, list });
}

export const reducedMotion = () => {
  try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; }
};
