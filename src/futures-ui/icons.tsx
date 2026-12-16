// Small icons for the stage briefing's tiles (owner's playtest note: make the briefing visual): one for each force and
// each of the UK's measures, drawn in the current text colour so they follow light and dark modes.
import type { JSX } from 'preact';

const I = ({ children }: { children: JSX.Element | JSX.Element[] }) => (
  <svg class="fx-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">{children}</svg>
);

export const ICONS: Record<string, () => JSX.Element> = {
  // Limits on AI progress: a brick wall.
  C: () => <I><rect x="3" y="5" width="18" height="14" rx="1" /><path d="M3 9.7h18M3 14.3h18M9 5v4.7M15 5v4.7M6 9.7v4.6M12 9.7v4.6M18 9.7v4.6M9 14.3V19M15 14.3V19" /></I>,
  // The pull of the race: a rocket.
  F: () => <I><path d="M12 3c3 2 4.5 5.5 4 10l-4 3-4-3c-.5-4.5 1-8 4-10z" /><circle cx="12" cy="9" r="1.6" /><path d="M8 13l-3 3 3 .5M16 13l3 3-3 .5M10.5 18.5L12 21l1.5-2.5" /></I>,
  // The world's ability to steer: a steering wheel.
  G: () => <I><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="2.2" /><path d="M12 14.2v6.3M9.9 11.3L4 9.5M14.1 11.3L20 9.5" /></I>,
  // Safety: a shield.
  S: () => <I><path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6z" /><path d="M9 12l2 2 4-4" /></I>,
  // Public welfare: people.
  W: () => <I><circle cx="9" cy="8" r="3" /><circle cx="17" cy="9.5" r="2.4" /><path d="M3.5 20c0-3.5 2.5-6 5.5-6s5.5 2.5 5.5 6M14.5 14.5c3 0 5.5 2 5.5 5.5" /></I>,
  // Resilience: a plug with a spare line.
  R: () => <I><path d="M8 3v5M16 3v5M5.5 8h13v3a6.5 6.5 0 0 1-13 0z" /><path d="M12 17.5V21" /></I>,
  // Financial health: a coin.
  E: () => <I><circle cx="12" cy="12" r="8.5" /><path d="M14.5 8.5c-.6-.9-1.6-1.4-2.6-1.4-1.6 0-2.6.9-2.6 2.1 0 2.8 5.4 1.6 5.4 4.6 0 1.3-1.1 2.2-2.8 2.2-1.1 0-2.2-.5-2.8-1.4M12 5.5v1.6M12 16.9v1.6" /></I>,
  // Society's ability to choose: a signpost.
  V: () => <I><path d="M12 3v18M12 5h6l2 2.5-2 2.5h-6M12 12H6l-2 2.5L6 17h6" /></I>,
  // A feedback loop.
  loop: () => <I><path d="M20 12a8 8 0 1 1-2.4-5.7" /><path d="M20 4v4.5h-4.5" /></I>,
};
