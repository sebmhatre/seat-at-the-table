// Types for the model files in model/ and the engine's steps. Odds and effects only, no text.

export type Label = 'a' | 'b' | 'c';
export type Mood = 'O' | 'S';
export type Outcome = 'success' | 'partial' | 'failure';
export type FutureId = 'Steered' | 'Fortress' | 'Hollow' | 'Crisis';
export type Effects = Record<number, number>; // dial number (1-16) -> change

export interface DialsModel {
  count: number;
  start: number[];
  weights: number[];
  scenarios: Record<FutureId, number[]>;
}

export interface CardModel {
  era: number;
  base: number;
  // rollBase: option c rolls with this base chance (otherwise option c is certain).
  options: { label: Label; effects: Effects; cond: 'cap' | 'd1' | null; rollBase?: number }[];
  // "Second look" debates: odds and effects depend on the choice made in an earlier debate.
  secondLook?: { after: string; mod: Record<string, [number, number, number]> };
}

export type CapitalSettingId = 'C' | 'D';
export interface CapitalSetting { start: number; fail: number; partial: number; win: number; era: number }

export type WeightTerm =
  | { dial: number; coef: number; from: number; dir: 'down' | 'up' }
  | { dial: number; below: number; add: number };

export interface EventModel {
  kind: 'surprise' | 'unilateral' | 'luck';
  resilienceDial: number;
  shock: Effects;
  weight: { base: number; terms: WeightTerm[] };
  options: { label: Label; effects: Effects; base: number; rollBase?: number }[];
}

export interface Params {
  drift: Effects;
  fb_up: number;
  fb_dn: number;
  odds_shift: number;
  effect_scale: number;
  shock_scale: number;
  event_extra: number;
  neg_event_bias: number;
  fail_trust: number;
  neg_scale: number;
  oddsMood: number;     // how much the mood moves a bold option's odds
  boldWin: number;      // scales the gains of a bold option that succeeds or half-succeeds
  failBack: number;     // when a bold option fails, the dials it aimed to raise fall back by this share
  luckScale: number;    // scales the positive shocks of events
  eventAScale: number;  // scales the gains of option a on events
  optionC: { gainScale: number; costScale: number; moodFree: boolean }; // option c: a choice made alone
  // Political capital rules. capitalSetting picks one; D is the game's setting, C is an easier one.
  capitalSetting: CapitalSettingId;
  capitalSettings: Record<CapitalSettingId, CapitalSetting>;
  eventsAfterFirstDecision: boolean;
  totalDecisions: number;
  schedule: Record<string, string[]>;
  moodThreshold: number;
  partialShare: number;
  endingRadius: Record<FutureId, number>;
  betweenGap: number;
  luckMargin: number;
}

export interface Model {
  dials: DialsModel;
  cards: Record<string, CardModel>;
  events: Record<string, EventModel>;
  params: Params;
}

export interface Option {
  lab: Label;
  eff: Effects;
  cond: 'cap' | 'd1' | null;
  shift: number;
  rolls: boolean; // false for a certain option c
  p: number; // chance of full success (1 for an option that is not rolled)
}

export type Step =
  | { t: 'idle' }
  | { t: 'end' }
  | { t: 'brief'; era: number; mood: Mood; cards: number }
  | { t: 'card'; id: string; era: number; n: number; options: Option[]; base: number; ctxKey: string | null }
  | { t: 'event'; id: string; kind: EventModel['kind']; era: number; before: number[]; options: Option[] }
  | { t: 'recap'; era: number; start: number[]; before: number[]; refill: number };

export interface ChoiceResult {
  kind: 'card' | 'event';
  id: string;
  lab: Label;
  out: Outcome;
  p: number;
  u: number | null; // the roll, 0..1 (null for option c)
  before: number[];
  after: number[];
  capDelta: number;
  capBefore: number;
  capAfter: number;
  lostNow: boolean;
  auto: boolean;
}

export interface HistoryEntry {
  kind: 'card' | 'event';
  id: string;
  lab: Label;
  out: Outcome;
  p: number;
  rolled: boolean;
  auto: boolean;
  era: number;
}

export interface Ending {
  ds: Record<FutureId, number>;
  order: FutureId[];
  nearest: FutureId;
  second: FutureId;
  kind: 'clearly' | 'between' | 'leaning';
  rolls: number;
  wins: number;
  luckTail: 'low' | 'mid' | 'high';
  D: number[];
}
