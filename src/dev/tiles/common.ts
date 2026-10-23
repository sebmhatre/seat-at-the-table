// Shared helpers for the style tiles (session 3, B2). Developer page only.
import { clip } from '../../engine/index.ts';

// What a picture of the world needs from the 16 dials, each 0 (bad) to 1 (good) unless named otherwise.
export interface Look {
  calm: number;   // calm, wars contained, trust, institutions
  flood: number;  // 0 dry .. 1 flooded (climate stability falling)
  clean: number;  // cutting emissions: turbines instead of smoke
  power: number;  // access to energy: lit windows
  tall: number;   // 0 spread out .. 1 one tower dominates (power concentrated)
  bridge: number; // open trade and calm: the bridge is whole
  danger: number; // 0 safe .. 1 wars, distrust and brittle systems: fires, cracks, a broken bridge
}

export function look(D: number[]): Look {
  return {
    // Spread out the low end, where most games are, so today and a crisis look clearly different.
    calm: Math.pow(clip(((D[0] + D[2] + D[11] + D[13]) / 4 - 1) / 4, 0, 1), 0.6),
    flood: clip((5 - D[7]) / 4, 0, 1),
    clean: clip((D[6] - 1) / 4, 0, 1),
    power: clip((D[5] - 1) / 4, 0, 1),
    tall: clip((5 - D[15]) / 4, 0, 1),
    bridge: clip(((D[0] + D[1]) / 2 - 1) / 4, 0, 1),
    danger: clip((2.3 - (D[0] + D[2] + D[11] + D[13] + D[14]) / 5) / 1.2, 0, 1),
  };
}

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a: string, b: string, t: number) => {
  const x = hex(a), y = hex(b);
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * clip(t, 0, 1)).toString(16).padStart(2, '0')).join('');
};

export type Outcome = 'none' | 'success' | 'partial' | 'failure';
