// The model files from model/, typed for the engine.
import dials from '../../model/dials.json';
import cards from '../../model/cards.json';
import events from '../../model/events.json';
import params from '../../model/params.json';
import type { Model } from './types.ts';

export const model = { dials, cards, events, params } as unknown as Model;
