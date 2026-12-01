// The co-creation templates (docs/engine-architecture.md, stage 8): a game as a workbook of tabs, one CSV file per
// tab. templates:export writes a game's tabs; templates:import reads filled tabs (from one workshop group or many),
// checks them, lists what would change, and writes the game files; templates:cards prints cards for the room.
// Each tab is a pair of maps: rows() lists a game's items as rows, and fields() says where each column of a row
// goes in the game files. Exported and imported again, a game gives no changes.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { Document, isMap, isScalar, parse, parseDocument } from 'yaml';
import { closest } from './content.ts';
import { fmt, parseCsv, plusSigns, toCsvLine } from './csv.ts';

export type Row = Record<string, string>;
type Path = (string | number)[];
export interface Change { file: string; path: Path; value: unknown; say: string; flow?: boolean }

// What a cell holds. text: words (empty = none); lines: one item per line; list: items split by ";"; number;
// chance and effect: a number or a word from the game's scales; cats: category ids split by ";" (written as
// their numbers); cat: one category (written by id, shown by name).
type Kind = 'text' | 'lines' | 'list' | 'number' | 'chance' | 'effect' | 'cats' | 'cat';
interface Field { col?: string; file: string; path: Path; kind?: Kind; what: string; value?: unknown; flow?: boolean }

export const STATUSES = ['draft', 'discussed', 'agreed'];
export const META = ['source', 'status'];
export const RECORD = 'review/sources.yaml';
export const OUTS = ['success', 'partial', 'failure'];

// ---------------------------------------------------------------- the game
// docs: the game's files by path in the game folder (content/dials.yaml, model/rules.yaml, review/sources.yaml).
export interface Cat { key: string; id: string; name: string }
export interface Ctx {
  docs: Record<string, any>;
  cats: Cat[];
  decisions: Set<string>; // ids, after this import
  options: Set<string>; // "N1.a", after this import
  sources: Set<string>;
  scales: { effects: Record<string, number>; chances: Record<string, number> };
  slot: Map<string, string | number>; // where a new category, group or round goes
}

const at = (o: any, p: Path) => p.reduce((v, k) => v?.[k], o);
const byNumber = (a: string, b: string) => Number(a) - Number(b);
export const decisionFile = (id: string) => `content/decisions/${id}.yaml`;
export function decisionIds(docs: Record<string, any>, type?: 'event' | 'debate'): string[] {
  return Object.keys(docs).filter((f) => f.startsWith('content/decisions/')).map((f) => f.slice(18, -5))
    .filter((id) => !type || (docs[decisionFile(id)]?.type === 'event') === (type === 'event'));
}

export function categories(docs: Record<string, any>): Cat[] {
  const d = docs['content/dials.yaml']?.dials ?? {};
  return Object.keys(d).sort(byNumber).map((k) => ({ key: k, id: d[k]?.id ?? k, name: d[k]?.name ?? k }));
}
const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ');
export const findCat = (cats: Cat[], s: unknown) => cats.find((c) => norm(c.id) === norm(String(s)) || norm(c.name) === norm(String(s)) || c.key === String(s));
// The key an effects or targets map already uses for a category (its name or its id), or the given default.
const keyIn = (map: any, c: Cat, fallback: string) => (map && c.id in map ? c.id : map && c.name in map ? c.name : fallback);

export function context(docs: Record<string, any>, rules: any): Ctx {
  const options = new Set<string>();
  for (const id of decisionIds(docs)) for (const lab of Object.keys(docs[decisionFile(id)]?.options ?? {})) options.add(`${id}.${lab}`);
  return {
    docs, cats: categories(docs), decisions: new Set(decisionIds(docs)), options,
    sources: new Set(Object.keys(docs[RECORD]?.sources ?? {})),
    scales: { effects: rules?.scales?.effects ?? {}, chances: rules?.scales?.chances ?? {} }, slot: new Map(),
  };
}

// ---------------------------------------------------------------- cells
const show = (v: unknown): string => (v === undefined || v === null ? '' : Array.isArray(v) ? v.map(show).join('; ') : typeof v === 'number' ? fmt(v) : String(v));
const showLines = (v: unknown) => (Array.isArray(v) ? v.join('\n') : show(v));
const catIds = (ctx: Ctx, v: unknown) => (Array.isArray(v) ? v.map((n) => findCat(ctx.cats, n)?.id ?? String(n)).join('; ') : '');
const wordIn = (words: Record<string, number>, w: string) => Object.keys(words).find((k) => norm(k) === norm(w));

function parseCell(raw: string, kind: Kind, ctx: Ctx, problem: (m: string) => void): unknown {
  const s = raw.trim();
  if (!s) return undefined;
  const num = (x: string) => { const n = Number(x.replace(/^\+/, '')); return Number.isFinite(n) ? n : undefined; };
  switch (kind) {
    case 'text': return s;
    case 'lines': return s.split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
    case 'list': return s.split(';').map((x) => x.trim()).filter(Boolean);
    case 'number': { const n = num(s); if (n === undefined) problem(`"${s}" is not a number`); return n; }
    case 'chance': case 'effect': {
      const words = kind === 'chance' ? ctx.scales.chances : ctx.scales.effects;
      const parts = s.split(';').map((x) => x.trim()).filter(Boolean).map((x) => {
        const n = num(x);
        if (n !== undefined) return n;
        const w = wordIn(words, x);
        if (!w) problem(`"${x}" is not a number or one of the ${kind} words (${Object.keys(words).join(', ') || 'none in model/rules.yaml'})`);
        return x.replace(/\s+/g, ' ');
      });
      if (kind === 'chance' && parts.length > 1) problem(`a chance is one number or word, not "${s}"`);
      return parts.length === 1 ? parts[0] : parts;
    }
    case 'cats': return s.split(';').map((x) => x.trim()).filter(Boolean).map((x) => {
      const c = findCat(ctx.cats, x);
      if (!c) problem(`there is no category "${x}"${hint(x, ctx.cats.map((k) => k.id))}`);
      return c ? Number(c.key) : x;
    });
    case 'cat': { const c = findCat(ctx.cats, s); if (!c) problem(`there is no category "${s}"${hint(s, ctx.cats.map((k) => k.name))}`); return c ? c.id : s; }
  }
}
const hint = (w: string, options: string[]) => { const c = closest(w, options); return c ? ` (did you mean "${c}"?)` : ''; };

// loose: words from the scales match whatever their case and spacing.
function same(a: unknown, b: unknown, loose = false): boolean {
  if (a === undefined || a === null || b === undefined || b === null) return (a ?? undefined) === (b ?? undefined);
  if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) < 1e-9;
  if (typeof a === 'string' && typeof b === 'string') return a === b || (loose && norm(a) === norm(b));
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => same(x, b[i], loose));
  if (typeof a === 'object' && typeof b === 'object') return JSON.stringify(a) === JSON.stringify(b);
  return false;
}
// Effects show a plus sign on gains, as the files are written.
const brief = (v: unknown, signed = false) => {
  const one = (x: unknown) => (signed && typeof x === 'number' && x > 0 ? `+${fmt(x)}` : show(x));
  return v === undefined ? '(none)' : Array.isArray(v) ? v.map(one).join(signed ? ' and ' : ', ') || '(none)' : one(v);
};
// A field with no "what" (the type of a new decision) goes without saying.
function say(label: string, f: Field, before: unknown, after: unknown): string {
  if (!f.what) return '';
  const brief_ = (v: unknown) => brief(v, f.kind === 'effect');
  const long = [before, after].some((v) => typeof v === 'string' && v.length > 40) || f.kind === 'lines';
  if (f.value !== undefined && before === undefined) return `${label}: ${f.what}`;
  if (after === undefined) return `${label}: removes ${f.what} (was ${long ? `"${show(before)}"` : brief_(before)})`;
  if (before === undefined) return long ? `${label}: adds ${f.what}\n      ${showLines(after).replace(/\n/g, '\n      ')}` : `${label}: adds ${f.what} ${brief_(after)}`;
  if (long) return `${label}: ${f.what} changes\n      from: ${showLines(before).replace(/\n/g, '\n            ')}\n      to:   ${showLines(after).replace(/\n/g, '\n            ')}`;
  return `${label}: ${f.what} ${brief_(before)} → ${brief_(after)}`;
}

// ---------------------------------------------------------------- the tabs
export interface Tab {
  name: string; // the CSV file name, and the tab name in the workbook
  keys: string[];
  columns(ctx: Ctx): string[]; // after the keys; source and status follow
  rows(ctx: Ctx): Row[];
  item(r: Row): string; // its name in the review record
  label(r: Row): string; // its name in messages
  fields(r: Row, ctx: Ctx): Field[];
  catColumns?: boolean; // has one column per category (by name; an id also works)
}
const t = (col: string, file: string, path: Path, what = col, kind: Kind = 'text', flow?: boolean): Field => ({ col, file, path, what, kind, flow });
const fixed = (file: string, path: Path, value: unknown, what: string): Field => ({ file, path, value, what });
const catNames = (ctx: Ctx) => ctx.cats.map((c) => c.name);

const CATEGORIES: Tab = {
  name: 'categories', keys: ['id'],
  columns: () => ['name', 'meaning', 'low', 'mid', 'high', 'start', 'weight'],
  rows: (ctx) => ctx.cats.map((c) => { const d = ctx.docs['content/dials.yaml'].dials[c.key]; return { id: c.id, name: show(d.name), meaning: show(d.text), low: show(d.low), mid: show(d.mid), high: show(d.high), start: show(d.start), weight: show(d.weight) }; }),
  item: (r) => `category ${r.id}`, label: (r) => `Category ${r.id}`,
  fields: (r, ctx) => {
    const old = categories(ctx.docs).find((c) => c.id === r.id), key = old?.key ?? String(ctx.slot.get(`category ${r.id}`));
    const f = 'content/dials.yaml', b = ['dials', key];
    return [...(old ? [] : [fixed(f, [...b, 'id'], r.id, 'a new category')]), t('name', f, [...b, 'name']), t('meaning', f, [...b, 'text'], 'meaning'),
      t('low', f, [...b, 'low'], 'low word'), t('mid', f, [...b, 'mid'], 'mid word'), t('high', f, [...b, 'high'], 'high word'),
      t('start', f, [...b, 'start'], 'start level', 'number'), t('weight', f, [...b, 'weight'], 'weight', 'number')];
  },
};

const GROUPS: Tab = {
  name: 'groups', keys: ['id'],
  columns: () => ['name', 'short name', 'categories'],
  rows: (ctx) => { const c = ctx.docs['content/clusters.yaml'] ?? {}; return (c.clusters ?? []).map((g: any, i: number) => ({ id: g.id, name: show(g.name), 'short name': show(c.short?.[i]), categories: catIds(ctx, g.dials) })); },
  item: (r) => `group ${r.id}`, label: (r) => `Group ${r.id}`,
  fields: (r, ctx) => {
    const list: any[] = ctx.docs['content/clusters.yaml']?.clusters ?? [], old = list.findIndex((g) => g?.id === r.id);
    const i = old >= 0 ? old : Number(ctx.slot.get(`group ${r.id}`)), f = 'content/clusters.yaml';
    return [...(old >= 0 ? [] : [fixed(f, ['clusters', i, 'id'], r.id, 'a new group')]), t('name', f, ['clusters', i, 'name']),
      t('short name', f, ['short', i]), t('categories', f, ['clusters', i, 'dials'], 'categories', 'cats')];
  },
};

const STORY_KINDS = ['clearly', 'leaning', 'between'];
const ENDINGS: Tab = {
  name: 'endings', keys: ['id'], catColumns: true,
  columns: (ctx) => ['name', 'tagline', 'description', 'feel', 'radius', ...STORY_KINDS.flatMap((k) => [`${k}: headline`, `${k}: story`]), ...catNames(ctx)],
  rows: (ctx) => Object.entries<any>(ctx.docs['content/futures.yaml']?.futures ?? {}).map(([id, x]) => {
    const st = ctx.docs['content/ending.yaml']?.ending?.story?.[id] ?? {};
    return {
      id, name: show(x.name), tagline: show(x.tagline), description: show(x.text), feel: showLines(x.feel), radius: show(x.radius),
      ...Object.fromEntries(STORY_KINDS.flatMap((k) => [[`${k}: headline`, show(st[k]?.headline)], [`${k}: story`, show(st[k]?.text)]])),
      ...Object.fromEntries(ctx.cats.map((c) => [c.name, show(x.target?.[keyIn(x.target, c, c.id)])])),
    };
  }),
  item: (r) => `ending ${r.id}`, label: (r) => `Ending ${r.id}`,
  fields: (r, ctx) => {
    const f = 'content/futures.yaml', b = ['futures', r.id], target = at(ctx.docs[f], [...b, 'target']), e = 'content/ending.yaml';
    return [t('name', f, [...b, 'name']), t('tagline', f, [...b, 'tagline']), t('description', f, [...b, 'text'], 'description'), t('feel', f, [...b, 'feel'], 'feel', 'lines'),
      t('radius', f, [...b, 'radius'], 'radius', 'number'),
      ...STORY_KINDS.flatMap((k) => [t(`${k}: headline`, e, ['ending', 'story', r.id, k, 'headline'], `"${k}" headline`), t(`${k}: story`, e, ['ending', 'story', r.id, k, 'text'], `"${k}" story`)]),
      ...ctx.cats.map((c) => t(c.name, f, [...b, 'target', keyIn(target, c, c.id)], `target for ${c.name}`, 'number', true))];
  },
};

const ROUNDS: Tab = {
  name: 'rounds', keys: ['round'],
  columns: () => ['years', 'intro', 'cooperative intro', 'tense intro', 'decisions'],
  rows: (ctx) => (ctx.docs['content/eras.yaml']?.eras ?? []).map((e: any) => ({
    round: show(e.n), years: show(e.years), intro: show(e.intro), 'cooperative intro': show(e.O), 'tense intro': show(e.S),
    decisions: show(ctx.docs['model/rules.yaml']?.rounds?.schedule?.[e.n]),
  })),
  item: (r) => `round ${r.round}`, label: (r) => `Round ${r.round}`,
  fields: (r, ctx) => {
    const list: any[] = ctx.docs['content/eras.yaml']?.eras ?? [], old = list.findIndex((e) => String(e?.n) === r.round);
    const i = old >= 0 ? old : Number(ctx.slot.get(`round ${r.round}`)), f = 'content/eras.yaml', b = ['eras', i];
    return [...(old >= 0 ? [] : [fixed(f, [...b, 'n'], Number(r.round), 'a new round')]), t('years', f, [...b, 'years']), t('intro', f, [...b, 'intro']),
      t('cooperative intro', f, [...b, 'O']), t('tense intro', f, [...b, 'S']),
      t('decisions', 'model/rules.yaml', ['rounds', 'schedule', r.round], 'decisions', 'list', true)];
  },
};

const DECISIONS: Tab = {
  name: 'decisions', keys: ['id'],
  columns: () => ['round', 'trend', 'question', 'why', 'news', 'news source', 'news as of'],
  rows: (ctx) => decisionIds(ctx.docs, 'debate').map((id) => {
    const d = ctx.docs[decisionFile(id)];
    return { id, round: show(d.era), trend: show(d.trend), question: show(d.ask), why: show(d.why), news: show(d.news?.text), 'news source': show(d.news?.source), 'news as of': show(d.news?.asOf) };
  }),
  item: (r) => `decision ${r.id}`, label: (r) => `Decision ${r.id}`,
  fields: (r, ctx) => {
    const f = decisionFile(r.id), isNew = !ctx.docs[f];
    return [...(isNew ? [fixed(f, ['id'], r.id, 'a new decision'), fixed(f, ['type'], 'debate', '')] : []),
      t('trend', f, ['trend']), t('round', f, ['era'], 'round', 'number'), t('question', f, ['ask']), t('why', f, ['why']),
      t('news', f, ['news', 'text']), t('news source', f, ['news', 'source']), t('news as of', f, ['news', 'asOf'])];
  },
};

const EVENTS: Tab = {
  name: 'events', keys: ['id'], catColumns: true,
  columns: (ctx) => ['trend', 'kind', 'kind label', 'title', 'setup', 'shock', 'resilience', 'likelihood', ...catNames(ctx)],
  rows: (ctx) => decisionIds(ctx.docs, 'event').map((id) => {
    const d = ctx.docs[decisionFile(id)];
    return {
      id, trend: show(d.trend), kind: show(d.kind), 'kind label': show(d.kindLabel), title: show(d.title), setup: show(d.setup), shock: show(d.shock),
      resilience: show(findCat(ctx.cats, d.resilience_dial)?.name ?? d.resilience_dial), likelihood: show(d.likelihood?.base),
      ...Object.fromEntries(ctx.cats.map((c) => [c.name, show(d.shock_effects?.[keyIn(d.shock_effects, c, c.name)])])),
    };
  }),
  item: (r) => `event ${r.id}`, label: (r) => `Event ${r.id}`,
  fields: (r, ctx) => {
    const f = decisionFile(r.id), d = ctx.docs[f];
    return [...(!d ? [fixed(f, ['id'], r.id, 'a new event'), fixed(f, ['type'], 'event', '')] : []),
      t('trend', f, ['trend']), t('kind', f, ['kind']), t('kind label', f, ['kindLabel'], 'kind label'), t('title', f, ['title']), t('setup', f, ['setup']), t('shock', f, ['shock']),
      ...ctx.cats.map((c) => t(c.name, f, ['shock_effects', keyIn(d?.shock_effects, c, c.id)], `shock to ${c.name}`, 'effect')),
      t('resilience', f, ['resilience_dial'], 'resilience category', 'cat'), t('likelihood', f, ['likelihood', 'base'], 'likelihood', 'number')];
  },
};

const OPTIONS: Tab = {
  name: 'options', keys: ['decision', 'option'],
  columns: () => ['role', 'label', 'backers', 'case', 'price', 'chance', 'partial share', 'cost', 'condition'],
  rows: (ctx) => decisionIds(ctx.docs).flatMap((id) => Object.entries<any>(ctx.docs[decisionFile(id)].options ?? {}).map(([lab, o]) => ({
    decision: id, option: lab, role: show(o?.role), label: show(o?.label), backers: show(o?.backers), case: show(o?.case), price: show(o?.price),
    chance: show(o?.chance), 'partial share': show(o?.partial_share), cost: show(o?.cost), condition: show(o?.condition === undefined ? undefined : findCat(ctx.cats, o.condition)?.name ?? o.condition),
  }))),
  item: (r) => `option ${r.decision}.${r.option}`, label: (r) => `${r.decision} option ${r.option}`,
  fields: (r) => {
    const f = decisionFile(r.decision), b = ['options', r.option];
    return [t('label', f, [...b, 'label']), t('role', f, [...b, 'role']), t('price', f, [...b, 'price']), t('backers', f, [...b, 'backers']), t('case', f, [...b, 'case']),
      t('chance', f, [...b, 'chance'], 'chance', 'chance'), t('partial share', f, [...b, 'partial_share'], 'partial share', 'number'),
      t('cost', f, [...b, 'cost'], 'cost', 'number'), t('condition', f, [...b, 'condition'], 'condition', 'cat')];
  },
};

const OUTCOMES: Tab = {
  name: 'outcomes', keys: ['decision', 'option', 'outcome'], catColumns: true,
  columns: (ctx) => ['headline', 'story', 'legacy', 'sets', ...catNames(ctx)],
  rows: (ctx) => decisionIds(ctx.docs).flatMap((id) => Object.entries<any>(ctx.docs[decisionFile(id)].options ?? {}).flatMap(([lab, o]) =>
    OUTS.filter((out) => o?.outcomes?.[out]).map((out) => {
      const x = o.outcomes[out];
      return {
        decision: id, option: lab, outcome: out, headline: show(x.headline), story: show(x.story), legacy: show(x.legacy), sets: show(x.sets),
        ...Object.fromEntries(ctx.cats.map((c) => [c.name, show(x.effects?.[keyIn(x.effects, c, c.name)])])),
      };
    }))),
  item: (r) => `outcome ${r.decision}.${r.option}.${r.outcome}`, label: (r) => `${r.decision} option ${r.option}, ${r.outcome}`,
  fields: (r, ctx) => {
    const f = decisionFile(r.decision), b = ['options', r.option, 'outcomes', r.outcome], now = at(ctx.docs[f], b);
    // A new outcome: its words first, then its effects (an empty map when it changes nothing).
    return [...(now ? [] : [fixed(f, b, {}, `adds the ${r.outcome} outcome`)]),
      t('headline', f, [...b, 'headline']), t('story', f, [...b, 'story']), t('legacy', f, [...b, 'legacy']),
      ...(now ? [] : [fixed(f, [...b, 'effects'], {}, '')]),
      ...ctx.cats.map((c) => t(c.name, f, [...b, 'effects', keyIn(now?.effects, c, c.id)], c.name, 'effect')),
      t('sets', f, [...b, 'sets'], 'flags set', 'list', true)];
  },
};

// The game's own words: its title, welcome, opening story and so on (the rest of the screen words come from the
// starter, content/ui.yaml). One row per field.
const lastPanel = (ctx: Ctx) => Math.max(0, (ctx.docs['content/story.yaml']?.panels ?? []).length - 1);
export const GAME_FIELDS: Record<string, { file: string; path: (ctx: Ctx) => Path; kind?: Kind }> = {
  title: { file: 'content/ui.yaml', path: () => ['title'] },
  subtitle: { file: 'content/ui.yaml', path: () => ['subtitle'] },
  'welcome heading': { file: 'content/ui.yaml', path: () => ['welcome', 'heading'] },
  'welcome text': { file: 'content/ui.yaml', path: () => ['welcome', 'body'], kind: 'lines' },
  'about time': { file: 'content/ui.yaml', path: () => ['labels', 'aboutTime'] },
  'opening story': { file: 'content/story.yaml', path: () => ['panels', 0, 'text'] },
  'closing line': { file: 'content/story.yaml', path: (ctx) => ['panels', lastPanel(ctx), 'text'] },
  'first round heading': { file: 'content/ui.yaml', path: () => ['labels', 'firstEraHeading'] },
  'end heading': { file: 'content/ui.yaml', path: () => ['labels', 'endTag'] },
  'share line': { file: 'content/ending.yaml', path: () => ['ending', 'share'] },
};
const GAME_TAB: Tab = {
  name: 'game', keys: ['field'],
  columns: () => ['text'],
  rows: (ctx) => Object.entries(GAME_FIELDS).map(([field, f]) => ({ field, text: (f.kind === 'lines' ? showLines : show)(at(ctx.docs[f.file], f.path(ctx))) })),
  item: (r) => `game ${r.field}`, label: (r) => `Game ${r.field}`,
  fields: (r, ctx) => { const f = GAME_FIELDS[r.field]; return f ? [t('text', f.file, f.path(ctx), r.field, f.kind ?? 'text')] : []; },
};

const SOURCES: Tab = {
  name: 'sources', keys: ['source'],
  columns: () => ['session', 'date', 'group', 'notes'],
  rows: (ctx) => Object.entries<any>(ctx.docs[RECORD]?.sources ?? {}).map(([id, s]) => ({ source: id, session: show(s?.session), date: show(s?.date), group: show(s?.group), notes: show(s?.notes) })),
  item: (r) => `source ${r.source}`, label: (r) => `Source ${r.source}`,
  fields: (r) => ['session', 'date', 'group', 'notes'].map((k) => t(k, RECORD, ['sources', r.source, k])),
};

export const TABS: Tab[] = [GAME_TAB, CATEGORIES, GROUPS, ENDINGS, ROUNDS, DECISIONS, EVENTS, OPTIONS, OUTCOMES, SOURCES];
const hasMeta = (tab: Tab) => tab !== SOURCES;
export const headerOf = (tab: Tab, ctx: Ctx) => [...tab.keys, ...tab.columns(ctx), ...(hasMeta(tab) ? META : [])];

// ---------------------------------------------------------------- export
export function exportTabs(ctx: Ctx, blank = false): Record<string, string> {
  const items = ctx.docs[RECORD]?.items ?? {};
  const out: Record<string, string> = {};
  for (const tab of TABS) {
    const head = headerOf(tab, ctx);
    // Each row's source and status come from the review record (the sources tab has its own source column).
    const rows = blank ? [] : tab.rows(ctx).map((r) => {
      if (!hasMeta(tab)) return r;
      const rec = items[tab.item(r)];
      return { ...r, source: show(rec?.sources), status: show(rec?.status) };
    });
    out[tab.name] = [head, ...rows.map((r) => head.map((h) => (r as Row)[h] ?? ''))].map(toCsvLine).join('\n') + '\n';
  }
  return out;
}

// ---------------------------------------------------------------- import
export interface Input { file: string; text: string }
interface Got { tab: Tab; row: Row; where: string } // where: file and row number, for messages

// The tab a CSV file holds, from its name: "outcomes.csv", or "Workshop 3 - Outcomes.csv" as Google Sheets names a
// downloaded tab.
export function tabOf(file: string): Tab | undefined {
  const base = file.split('/').pop()!.replace(/\.csv$/i, '');
  const name = norm(base.split(' - ').pop()!);
  return TABS.find((t) => t.name === name);
}

// names: the category names and ids after the import (for the plus signs on gains in decision files).
export interface Plan { changes: Change[]; problems: string[]; notes: string[]; counts: Record<string, number>; names: string[] }

export function planImport(docs: Record<string, any>, rules: any, inputs: Input[]): Plan {
  const ctx = context(docs, rules);
  const problems: string[] = [], notes: string[] = [], counts: Record<string, number> = {};
  const got = new Map<string, Got>(); // tab + keys -> the row, merged across inputs

  // 1. New categories first, so that the other tabs can have columns for them.
  let next = Math.max(0, ...Object.keys(docs['content/dials.yaml']?.dials ?? {}).map(Number)) + 1;
  for (const input of inputs) if (tabOf(input.file) === CATEGORIES) {
    const [head = [], ...rows] = parseCsv(input.text);
    const id = head.map((h) => h.trim()).indexOf('id'), name = head.map((h) => h.trim()).indexOf('name');
    for (const r of rows) {
      const k = (r[id] ?? '').trim();
      if (id < 0 || !k || ctx.cats.some((c) => c.id === k)) continue;
      ctx.slot.set(`category ${k}`, next);
      ctx.cats.push({ key: String(next++), id: k, name: (r[name] ?? '').trim() || k });
    }
  }

  // 2. Read every file; rows with the same keys from different groups merge, or clash if they differ.
  for (const input of inputs) {
    const tab = tabOf(input.file);
    if (!tab) { if (/\.csv$/i.test(input.file)) notes.push(`${input.file} is not a template tab, so it is skipped. Tabs: ${TABS.map((x) => x.name).join(', ')}.`); continue; }
    const rows = parseCsv(input.text);
    const head = (rows.shift() ?? []).map((h) => h.trim());
    // Category columns may be headed by a category's id or name.
    const known = headerOf(tab, ctx);
    const header = head.map((h) => { const c = tab.catColumns ? findCat(ctx.cats, h) : undefined; return c && !known.includes(h) ? c.name : h; });
    const missing = tab.keys.filter((k) => !header.includes(k));
    if (missing.length) { problems.push(`${input.file}: there is no "${missing.join('", "')}" column. Every ${tab.name} row needs ${tab.keys.join(' and ')}.`); continue; }
    for (const h of header) if (h && !known.includes(h)) notes.push(`${input.file}: the column "${h}" is not used${hint(h, known)}.`);
    rows.forEach((cells, i) => {
      const row: Row = {};
      header.forEach((h, j) => { if (h && known.includes(h)) row[h] = cells[j] ?? ''; });
      for (const k of tab.keys) row[k] = row[k].trim();
      const where = `${input.file} row ${i + 2}`;
      if (tab.keys.some((k) => !row[k])) return problems.push(`${where}: ${tab.keys.filter((k) => !row[k]).join(' and ')} is empty.`);
      const key = `${tab.name}|${tab.keys.map((k) => row[k]).join('|')}`;
      const prev = got.get(key);
      if (!prev) { got.set(key, { tab, row, where }); return; }
      const differ = Object.keys(row).filter((c) => c in prev.row && !META.includes(c) && prev.row[c].trim() !== row[c].trim());
      if (differ.length) return problems.push(`${tab.label(row)} is in two places that disagree on ${differ.join(', ')}: ${prev.where} and ${where}. Keep one, then import again.`);
      for (const c of Object.keys(row)) if (!(c in prev.row)) prev.row[c] = row[c];
      if ('source' in row) prev.row.source = [...new Set([prev.row.source, row.source].flatMap((s) => (s ?? '').split(';').map((x) => x.trim())).filter(Boolean))].join('; ');
      // The status the two agree on is the earlier one (draft before discussed before agreed).
      const rank = (s?: string) => { const i = STATUSES.indexOf((s ?? '').trim().toLowerCase()); return i < 0 ? 99 : i; };
      if ('status' in row && rank(row.status) < rank(prev.row.status)) prev.row.status = row.status;
      prev.where += ` and ${where}`;
    });
  }
  const all = [...got.values()].sort((x, y) => TABS.indexOf(x.tab) - TABS.indexOf(y.tab));
  const of = (tab: Tab) => all.filter((g) => g.tab === tab);

  // 3. What else will exist after the import: new groups, rounds, decisions, options and sources.
  for (const [tab, list, by] of [[GROUPS, docs['content/clusters.yaml']?.clusters, 'id'], [ROUNDS, docs['content/eras.yaml']?.eras, 'n']] as const) {
    let n = (list ?? []).length;
    for (const { row } of of(tab)) if (!(list ?? []).some((x: any) => String(x?.[by]) === row[tab.keys[0]])) ctx.slot.set(tab.item(row), n++);
  }
  for (const { row } of [...of(DECISIONS), ...of(EVENTS)]) ctx.decisions.add(row.id);
  for (const { row } of of(OPTIONS)) ctx.options.add(`${row.decision}.${row.option}`);
  for (const { row } of of(SOURCES)) ctx.sources.add(row.source);
  for (const { row, where } of of(ROUNDS)) if (!/^\d+$/.test(row.round)) problems.push(`${where}: a round is a whole number, not "${row.round}".`);

  // 4. Each row as changes to the files.
  const changes: Change[] = [];
  for (const g of all) {
    const { tab, row, where } = g;
    counts[tab.name] = (counts[tab.name] ?? 0) + 1;
    const bad = (m: string) => problems.push(`${where} (${tab.label(row)}): ${m}.`);
    if ((tab === OPTIONS || tab === OUTCOMES) && !ctx.decisions.has(row.decision)) { bad(`there is no decision "${row.decision}"${hint(row.decision, [...ctx.decisions])}. Add it in the decisions or events tab`); continue; }
    if (tab === OUTCOMES && !ctx.options.has(`${row.decision}.${row.option}`)) { bad(`${row.decision} has no option "${row.option}". Add it in the options tab`); continue; }
    if (tab === OUTCOMES && !OUTS.includes(row.outcome)) { bad(`the outcome must be ${OUTS.join(', ')}, not "${row.outcome}"`); continue; }
    if ((tab === DECISIONS || tab === EVENTS) && docs[decisionFile(row.id)] && (docs[decisionFile(row.id)].type === 'event') !== (tab === EVENTS)) { bad(`"${row.id}" is already ${tab === EVENTS ? 'a decision' : 'an event'}`); continue; }
    if (tab === GAME_TAB) { if (!GAME_FIELDS[row.field]) { bad(`the field must be one of ${Object.keys(GAME_FIELDS).join(', ')}, not "${row.field}"`); continue; } }
    else if (!/^[A-Za-z0-9_*-]+$/.test(tab.keys.map((k) => row[k]).join(''))) { bad(`ids may use only letters, numbers, - and _`); continue; }
    for (const f of tab.fields(row, ctx)) {
      let value: unknown;
      if (f.value !== undefined) value = f.value;
      else if (f.col && f.col in row) value = parseCell(row[f.col], f.kind!, ctx, (m) => bad(`${f.col}: ${m}`));
      else continue;
      const before = at(docs[f.file], f.path);
      if (f.value !== undefined && before !== undefined) continue;
      if (same(before, value, f.kind === 'chance' || f.kind === 'effect')) continue;
      changes.push({ file: f.file, path: f.path, value, flow: f.flow, say: say(tab.label(row), f, before, value) });
    }
    // Where it came from and how far its review has got (review/sources.yaml).
    if (hasMeta(tab)) {
      const b = ['items', tab.item(row)];
      if ('status' in row) {
        const s = row.status.trim().toLowerCase();
        if (s && !STATUSES.includes(s)) bad(`status must be ${STATUSES.join(', ')} or empty, not "${row.status}"`);
        const before = at(docs[RECORD], [...b, 'status']);
        if (!same(before, s || undefined)) changes.push({ file: RECORD, path: [...b, 'status'], value: s || undefined, say: say(tab.label(row), { file: RECORD, path: b, what: 'status' }, before, s || undefined) });
      }
      if ('source' in row) {
        const s = row.source.split(';').map((x) => x.trim()).filter(Boolean);
        for (const x of s) if (!ctx.sources.has(x)) bad(`source "${x}" is not in the sources tab`);
        const before = at(docs[RECORD], [...b, 'sources']);
        if (!same(before, s.length ? s : undefined)) changes.push({ file: RECORD, path: [...b, 'sources'], value: s.length ? s : undefined, flow: true, say: say(tab.label(row), { file: RECORD, path: b, what: 'sources' }, before, s.length ? s : undefined) });
      }
    }
  }

  // 5. The number of decisions a player makes follows the rounds, when the rules file gives it.
  const R = docs['model/rules.yaml'];
  if (R?.rounds?.decisions !== undefined && changes.some((c) => c.file === 'model/rules.yaml')) {
    const schedule = structuredClone(R.rounds.schedule ?? {});
    for (const c of changes) if (c.file === 'model/rules.yaml' && c.path[1] === 'schedule') { if (c.value === undefined) delete schedule[c.path[2]]; else schedule[c.path[2]] = c.value; }
    const n = Object.values<string[]>(schedule).reduce((s, l) => s + l.length, 0);
    if (n !== R.rounds.decisions) changes.push({ file: 'model/rules.yaml', path: ['rounds', 'decisions'], value: n, say: `Rounds: decisions per game ${R.rounds.decisions} → ${n}` });
  }
  return { changes, problems, notes, counts, names: ctx.cats.flatMap((c) => [c.name, c.id]) };
}

// ---------------------------------------------------------------- write
// The new text of every file the changes touch (keeping comments and layout), by path in the game folder.
// texts: the current text of each file, or undefined for a file that does not exist yet.
export function applyChanges(texts: Record<string, string | undefined>, changes: Change[], dialNames: string[]): Record<string, string> {
  const byFile = new Map<string, Change[]>();
  for (const c of changes) byFile.set(c.file, [...(byFile.get(c.file) ?? []), c]);
  const out: Record<string, string> = {};
  for (const [file, cs] of byFile) {
    const text = texts[file];
    const doc: Document = text === undefined ? new Document(file === RECORD ? { sources: {}, items: {} } : {}) : parseDocument(text);
    if (text === undefined && file === RECORD) doc.commentBefore = ' Where each item came from (sources) and how far its review has got (draft, discussed or agreed).\n Written by npm run templates:import.';
    for (const c of cs) {
      if (c.value === undefined) { doc.deleteIn(c.path); continue; }
      const node = doc.createNode(c.value) as any;
      if (c.flow && Array.isArray(c.value)) node.flow = true;
      // An empty map written {} becomes a block map once it has an entry.
      const parent = doc.getIn(c.path.slice(0, -1), true);
      if (isMap(parent) && parent.flow && !parent.items.length) parent.flow = false;
      if (isScalar(parent) && parent.value === null) doc.setIn(c.path.slice(0, -1), doc.createNode({}));
      doc.setIn(c.path, node);
    }
    if (text === undefined && file.startsWith('content/decisions/')) {
      const d = doc.toJS();
      doc.commentBefore = ` ${d.type === 'event' ? 'Event' : 'Debate'} ${d.id}: its words and its mechanics in one file. How to edit: docs/how-to-edit.md`;
    }
    const s = doc.toString({ lineWidth: 0 });
    out[file] = file.startsWith('content/decisions/') ? plusSigns(s, dialNames) : s;
  }
  return out;
}

// ---------------------------------------------------------------- files on disk
// A game's files as text and as data, by path in the game folder: content/ (YAML), model/rules.yaml and the
// review record.
export function gameTexts(dir: string): Record<string, string> {
  const out: Record<string, string> = {};
  const walk = (rel: string) => {
    for (const e of readdirSync(join(dir, rel), { withFileTypes: true })) {
      const p = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith('.yaml')) out[p] = readFileSync(join(dir, p), 'utf8');
    }
  };
  if (existsSync(join(dir, 'content'))) walk('content');
  for (const f of ['model/rules.yaml', RECORD]) if (existsSync(join(dir, f))) out[f] = readFileSync(join(dir, f), 'utf8');
  return out;
}
export const parsed = (texts: Record<string, string>) => Object.fromEntries(Object.entries(texts).map(([k, v]) => [k, parse(v)]));
// The content files keyed as the content tools key them (dials.yaml, decisions/N1.yaml).
export const contentOf = (docs: Record<string, any>) => Object.fromEntries(Object.entries(docs).filter(([k]) => k.startsWith('content/')).map(([k, v]) => [k.slice(8), v]));

// The template files to read: each CSV file named, and the CSV files in each folder named.
export function readInputs(paths: string[]): Input[] {
  const out: Input[] = [];
  for (const p of paths) {
    if (statSync(p).isDirectory()) { for (const f of readdirSync(p).sort()) if (f.toLowerCase().endsWith('.csv')) out.push({ file: join(p, f), text: readFileSync(join(p, f), 'utf8') }); }
    else out.push({ file: p, text: readFileSync(p, 'utf8') });
  }
  return out;
}
