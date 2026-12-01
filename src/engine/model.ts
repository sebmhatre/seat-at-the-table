// The engine's model, built from the chosen game's files (@game: see vite.config.ts): its categories
// (content/dials.yaml), endings (content/futures.yaml), rules (model/rules.yaml) and decisions
// (content/decisions/).
import { parse } from 'yaml';
import rulesText from '@game/model/rules.yaml?raw';
import { content } from '../content/index.ts';
import { buildModel } from './decisions.ts';
import { futuresOf, moodGauge } from './engine.ts';
import type { Model } from './types.ts';

export const model: Model = buildModel(content.decisions, content.dials, content.futures, parse(rulesText));
// The rules file as written, for tools that show it.
export const rulesFile = parse(rulesText);
// The game's endings in file order, and its mood gauge.
export const FUTURES = futuresOf(model);
export const gauge = (D: number[]) => moodGauge(model, D);
// The game's rounds (2042: five eras), one for each entry of the schedule.
export const ROUNDS = Object.keys(model.params.schedule).length;
