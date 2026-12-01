// Types for the engine's model and steps. The model is built from content/decisions/ and model/ JSON by
// decisions.ts. Odds and effects only, no text.

// An option's id within its decision (2042: a, b, c), and its role, which carries the rules (params.optionRoles).
export type Label = string;
export type OptionRole = string; // 2042: bold, steady, alone
export type Mood = 'O' | 'S';
export type Outcome = 'success' | 'partial' | 'failure';
// An ending's id, as listed in the game's content/futures.yaml (2042: Steered, Fortress, Hollow, Crisis).
export type FutureId = string;
export type Effects = Record<number, number>; // dial number (1-16) -> change
// One effect of an outcome: [dial number (1-16), change]. A dial can appear twice: a gain and a fixed cost.
export type Line = [number, number];

// The categories (dials) and endings, from content/dials.yaml and content/futures.yaml. Arrays are in category
// order; the engine numbers categories 1..count in that order.
export interface DialsModel {
  count: number;
  ids: string[];                         // category ids, in order (calm, trade, ...)
  start: number[];
  weights: number[];
  scenarios: Record<FutureId, number[]>; // each ending's target level per category; the key order is the endings' order
  radius: Record<FutureId, number>;      // how close (0..1) counts as clearly there
}

// Which categories the rules use (params.roles). A rule whose role is missing does nothing.
export interface Roles {
  mood: number[];             // averaged into the mood gauge (2042: calm and trust)
  institutions: number | null; // moves bold odds (2042: institutions able to act)
  trust: number | null;        // takes trust feedback, the failure penalty and the low-trust caps (2042: trust)
  tension: number[];           // set low or high for the review page's tense and cooperative worlds
}

export interface OptionModel {
  label: Label;
  role: OptionRole;
  chance: number;        // base chance of full success; 1 means certain (no roll)
  partialShare?: number; // share of the rest of the chance that is a half win (default params.partialShare)
  cost?: number;         // capital charged when it is chosen, whatever happens (optional; any mode)
  cond: number | null;   // a dial whose low level weakens the gains (params.conditions)
  // Explicit effects of each outcome. success always; partial and failure when the option rolls.
  outcomes: Partial<Record<Outcome, Line[]>>;
}

export interface CardModel {
  era: number;
  options: OptionModel[];
  // "Second look" debates: odds and effects depend on the choice made in an earlier debate.
  // mod: [option a gains x, option c costs x, option a chance +]
  secondLook?: { after: string; mod: Record<string, [number, number, number]> };
}

export type CapitalSettingId = 'C' | 'D';
// winFor: the option roles whose full success earns `win` back.
export interface CapitalSetting { start: number; fail: number; partial: number; win: number; era: number; winFor?: OptionRole[] }

export type WeightTerm =
  | { dial: number; coef: number; from: number; dir: 'down' | 'up' }
  | { dial: number; below: number; add: number };

export interface EventModel {
  kind: 'surprise' | 'unilateral' | 'luck';
  resilienceDial: number;
  shock: Effects;
  weight: { base: number; terms: WeightTerm[] };
  options: OptionModel[];
}

// How an option's chance moves with the world: chance + mood x (gauge - 2.5) + institutions x (dial 14 - 2.5)
// + bonus, kept between min and max.
export interface OddsRule { mood: number; institutions: number; bonus: number; min: number; max: number }
export interface RoleRules {
  odds?: OddsRule;
  moodFree?: boolean;         // gains ignore the mood
  failPenalty?: boolean;      // a failure costs params.fail_trust of the trust role
  secondLook?: 'gains' | 'costs'; // a second look multiplies this option's gains (and moves its chance) or its costs
  autopilot?: boolean;        // the option the autopilot takes after a lost seat
}

export interface Params {
  drift: Effects;
  fb_up: number;
  fb_dn: number;
  effect_scale: number;
  shock_scale: number;
  event_extra: number;
  neg_event_bias: number;
  fail_trust: number;   // trust lost when option a fails (a rule on top of the explicit failure effects)
  luckScale: number;    // scales the positive shocks of events
  // The rules each option role carries: how its chance moves, whether its gains ignore the mood, whether a failure
  // costs trust, what a second look changes, and which option the autopilot takes. A role not listed plays plain.
  optionRoles: Record<OptionRole, RoleRules>;
  // Gains (positive effects) are multiplied by perGauge x the mood gauge, kept between min and max.
  moodGain: { perGauge: number; min: number; max: number };
  // Gains shrink to scale when the named dial is below `below` (an option's condition).
  conditions: Record<string, { below: number; scale: number }>;
  // Gains to these dials also raise trust by share x the gain (after scaling).
  trustFeedback: { dials: number[]; share: number };
  // When trust is at or below atOrBelow, these dials cannot go above max.
  lowTrust: { atOrBelow: number; caps: number[]; max: number };
  // Round end: a calm world lifts the `up` categories by fb_up, a tense one drops the `down` ones by fb_dn.
  feedback: { up: number[]; down: number[] };
  feedbackCalm?: number;  // round feedback lifts at a gauge at or above this (default 3.0)
  feedbackTense?: number; // and drops below this (default 2.0)
  roles: Roles;
  // Rules switched off in the game's rules file (model/rules.yaml). Missing means on.
  capitalOn?: boolean;
  certain?: boolean; // uncertainty: certain. No dice: every option turns out as its success outcome.
  checks?: { trends: boolean; pictures: boolean; story: boolean }; // checks only some games need (check:content); all on unless switched off
  // Words files may use in place of numbers (rules.yaml scales), turned into numbers when the game loads.
  scales?: { effects: Record<string, number>; chances: Record<string, number> };
  secondLooks?: boolean;
  eventsOn?: boolean;
  // Political capital rules. capitalSetting picks one; D is the game's setting, C is an easier one.
  capitalSetting: CapitalSettingId;
  capitalSettings: Record<CapitalSettingId, CapitalSetting>;
  eventsAfterFirstDecision: boolean;
  totalDecisions: number;
  schedule: Record<string, string[]>;
  eventPool: string[]; // every event, in draw order (the order changes which event a roll picks)
  moodThreshold: number;
  partialShare: number;
  // Second looks read the earlier option alone, or the option and how it turned out (default: option).
  secondLookBy?: 'option' | 'outcome';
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
  role: OptionRole;
  outcomes: Partial<Record<Outcome, Line[]>>;
  cond: number | null;
  shift: number;
  rolls: boolean; // false for a certain option
  p: number;      // chance of full success (1 for an option that is not rolled)
  ps: number;     // share of the rest that is a half win
  cost: number;   // capital charged when chosen
}

export type Step =
  | { t: 'idle' }
  | { t: 'end' }
  | { t: 'brief'; era: number; mood: Mood; cards: number }
  | { t: 'card'; id: string; era: number; n: number; options: Option[]; ctxKey: string | null }
  | { t: 'event'; id: string; kind: EventModel['kind']; era: number; before: number[]; options: Option[] }
  | { t: 'recap'; era: number; start: number[]; before: number[]; refill: number };

export interface ChoiceResult {
  kind: 'card' | 'event';
  id: string;
  lab: Label;
  role: OptionRole;
  out: Outcome;
  p: number;
  ps: number;
  u: number | null; // the roll, 0..1 (null for a certain option)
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
  moved?: number; // how far the choice moved the world (weighted distance, as for the futures)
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
