// The engine's model: the game's decision files (content/decisions/, mechanics and words together) plus its
// model/dials.json and model/params.json (@game: see vite.config.ts), typed for the engine.
import dials from '@game/model/dials.json';
import params from '@game/model/params.json';
import { content } from '../content/index.ts';
import { buildModel } from './decisions.ts';
import type { DialsModel, Model, Params } from './types.ts';

export const model: Model = buildModel(content.decisions, content.dials, dials as unknown as DialsModel, params as unknown as Params);
