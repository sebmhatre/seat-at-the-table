// The engine's model: the decision files in content/decisions/ (mechanics and words together) plus
// model/dials.json and model/params.json, typed for the engine.
import dials from '../../model/dials.json';
import params from '../../model/params.json';
import { content } from '../content/index.ts';
import { buildModel } from './decisions.ts';
import type { DialsModel, Model, Params } from './types.ts';

export const model: Model = buildModel(content.decisions, content.dials, dials as unknown as DialsModel, params as unknown as Params);
