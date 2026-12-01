// Which game the scripts work on, and where its files are (docs/engine-architecture.md). Each game is a folder
// in games/: content/ (words and decisions), model/ (numbers and rules), assets/ (picture files) and review/
// (approved wording and the readability baseline). Pick one with GAME=<folder>; the default is seat-2042.
import { existsSync } from 'node:fs';
import { join, relative } from 'node:path';

export const ROOT = join(import.meta.dirname, '..', '..');
export const GAME = process.env.GAME || 'seat-2042';
export const GAME_DIR = join(ROOT, 'games', GAME);
if (!existsSync(GAME_DIR)) throw new Error(`There is no game "${GAME}". Games are the folders in games/.`);
export const CONTENT_DIR = join(GAME_DIR, 'content');
export const MODEL_DIR = join(GAME_DIR, 'model');
export const ASSETS_DIR = join(GAME_DIR, 'assets');
export const REVIEW_DIR = join(GAME_DIR, 'review');
// Paths as people see them in messages, for example games/seat-2042/content.
export const CONTENT = relative(ROOT, CONTENT_DIR), MODEL = relative(ROOT, MODEL_DIR), REVIEW = relative(ROOT, REVIEW_DIR);
