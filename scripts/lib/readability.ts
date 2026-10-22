// Flesch-Kincaid grade for one line of text, using the text-readability package
// (a port of Python's textstat, with syllables from the `syllable` package).
import rs from 'text-readability';

export const PACKAGE = 'text-readability 1.1.1';
export const LIMIT = 7;

// Placeholders such as {name} are filled in by the game; measure them as one short word.
export const grade = (text: string): number =>
  Math.round(rs.fleschKincaidGrade(text.replace(/\{[a-z]+\}/gi, 'it')) * 10) / 10;

export const BASELINE_FILE = 'docs/readability-baseline.json';
export type Baseline = { package: string; measured: string; lines: Record<string, { text: string; grade: number }> };
