// Flesch-Kincaid grade for one line of text, using the text-readability package
// (a port of Python's textstat, with syllables from the `syllable` package).
import rs from 'text-readability';

export const PACKAGE = 'text-readability 1.1.1';
export const LIMIT = 7;

// Placeholders such as {name} are filled in by the game; measure them as one short word.
export const grade = (text: string): number =>
  Math.round(rs.fleschKincaidGrade(text.replace(/\{[a-z]+\}/gi, 'it')) * 10) / 10;

import { join, relative } from 'node:path';
import { REVIEW_DIR, ROOT } from './game.ts';
// The game's reading-grade baseline (its review/ folder), relative to the project folder.
export const BASELINE_FILE = relative(ROOT, join(REVIEW_DIR, 'readability-baseline.json'));
export type Baseline = { package: string; measured: string; lines: Record<string, { text: string; grade: number }> };
