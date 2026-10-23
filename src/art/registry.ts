// Every built-in drawing, by the id that content/images.yaml names in "draw:".
// This plain list lets npm run check:content check draw ids without loading the drawings.
const DEBATES = ['N1', 'C1', 'I1', 'N2O', 'N2S', 'C2', 'I2', 'N3O', 'N3S', 'C3', 'R3', 'N4O', 'N4S', 'C4', 'R4', 'I3', 'N5O', 'N5S', 'C5', 'R5', 'I4'];
const EVENTS = ['pandemic', 'crash', 'aiincident', 'climatedisaster', 'energyspike', 'flareup', 'leak', 'tariffs', 'exportban', 'ailawdelay', 'mediapurchase', 'rejoin', 'cleanbreakthrough', 'audittools', 'reformwave', 'thaw'];

export const DRAW_IDS: string[] = [
  'world',
  'story-p01', 'story-T1', 'story-T2', 'story-T4', 'story-T6', 'story-T7', 'story-T8', 'story-p08',
  'era-1', 'era-2', 'era-3', 'era-4', 'era-5',
  ...DEBATES.map((d) => `debate-${d}`), ...EVENTS.map((e) => `event-${e}`),
  'ending-Steered', 'ending-Fortress', 'ending-Hollow', 'ending-Crisis',
];
