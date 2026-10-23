// The rules behind npm run check:content. Returns plain-English problems (errors stop the check).
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { type Files, ROOT, closest, debatesOf, eventsOf, textLines, where } from './content.ts';
import { LIMIT, grade, type Baseline } from './readability.ts';
import { lineApproved, loadApprovals, type Approvals } from './approvals.ts';
import { DRAW_IDS } from '../../src/art/registry.ts';

export interface Report { errors: string[]; warnings: string[] }

const REQUIRED_FILES = ['ui.yaml', 'story.yaml', 'trends.yaml', 'eras.yaml', 'clusters.yaml', 'dials.yaml',
  'capital.yaml', 'futures.yaml', 'ending.yaml', 'images.yaml'];
const OUTCOME_KEYS = ['success', 'partial', 'failure', 'result'];
// Flesch-Kincaid cannot score short lines fairly, so lines under this many words never fail or warn
// on grade (owner, session 3).
export const GRADE_MIN_WORDS = 12;
const MAX_OUTCOME_WORDS = 36;
// Text in these files is only shown at the ending. Everything else is shown before it.
const ENDING_FILES = new Set(['futures.yaml', 'ending.yaml']);

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
const hint = (id: string, ids: string[]) => { const c = closest(id, ids); return c ? ` Did you mean "${c}"?` : ''; };

export function validate(files: Files, model: any, baseline: Baseline | null, assetsDir = join(ROOT, 'assets'), approvals: Approvals = loadApprovals()): Report {
  const errors: string[] = [], warnings: string[] = [];
  for (const f of REQUIRED_FILES) if (!files[f]) errors.push(`content/${f} is missing.`);
  if (errors.length) return { errors, warnings };

  const debates = debatesOf(files), events = eventsOf(files);
  const debateIds = Object.keys(debates), eventIds = Object.keys(events);
  const cardIds = Object.keys(model.cards), modelEventIds = Object.keys(model.events);

  // ---- ids: files, model and content must agree
  for (const [id, d] of Object.entries<any>(debates)) {
    if (d?.id !== id) errors.push(`content/debates/${id}.yaml says its id is "${d?.id}". The id must match the file name, ${id}.`);
    if (!model.cards[id]) errors.push(`content/debates/${id}.yaml has no matching debate in model/cards.json.${hint(id, cardIds)}`);
    else if (d.era !== model.cards[id].era) errors.push(`Debate ${id} is in era ${d.era} in content/ but era ${model.cards[id].era} in model/cards.json.`);
  }
  for (const id of cardIds) if (!debates[id]) errors.push(`model/cards.json has a debate ${id}, but there is no content/debates/${id}.yaml.${hint(id, debateIds)}`);
  for (const [id, e] of Object.entries<any>(events)) {
    if (e?.id !== id) errors.push(`content/events/${id}.yaml says its id is "${e?.id}". The id must match the file name, ${id}.`);
    if (!model.events[id]) errors.push(`content/events/${id}.yaml has no matching event in model/events.json.${hint(id, modelEventIds)}`);
    else if (e.kind !== model.events[id].kind) errors.push(`Event ${id} is a "${e.kind}" in content/ but a "${model.events[id].kind}" in model/events.json.`);
  }
  for (const id of modelEventIds) if (!events[id]) errors.push(`model/events.json has an event ${id}, but there is no content/events/${id}.yaml.${hint(id, eventIds)}`);
  for (const [era, list] of Object.entries<string[]>(model.params.schedule))
    for (const slot of list)
      for (const id of slot.includes('*') ? [slot.replace('*', 'O'), slot.replace('*', 'S')] : [slot])
        if (!model.cards[id]) errors.push(`model/params.json schedules debate ${id} in era ${era}, but no such debate exists.${hint(id, cardIds)}`);

  // ---- trends
  const trends: any[] = files['trends.yaml'].trends ?? [];
  const fed = new Set<string>(trends.flatMap((t) => t.debates ?? []));
  // Suggest debates that no trend lists yet first: a typo usually means one of those.
  const suggestions = [...debateIds.filter((id) => !fed.has(id)), ...debateIds.filter((id) => fed.has(id))];
  for (const t of trends) {
    const list: string[] = t.debates ?? [];
    if (!list.length) errors.push(`Trend ${t.id} (${t.title}) feeds no debate. Every trend needs at least one debate in content/trends.yaml.`);
    for (const id of list) if (!debates[id]) errors.push(`Trend ${t.id} lists a debate "${id}", but there is no debate with that id.${hint(id, suggestions)}`);
  }
  for (const id of debateIds) if (!fed.has(id)) errors.push(`Debate ${id} is not listed under any trend in content/trends.yaml.`);

  // ---- options and outcome text
  const checkOptions = (kind: string, id: string, item: any, m: any) => {
    const opts = item?.options ?? {};
    for (const lab of ['a', 'b', 'c']) {
      const o = opts[lab];
      if (!o) { errors.push(`${kind} ${id} has no option "${lab}". Every ${kind.toLowerCase()} needs options a, b and c.`); continue; }
      if (!o.label?.trim()) errors.push(`${kind} ${id}, option ${lab}, has no label.`);
      if (!o.backers?.trim?.()) errors.push(`${kind} ${id}, option ${lab}, has no "backers" (who supports it).`);
      if (!o.case?.trim?.()) errors.push(`${kind} ${id}, option ${lab}, has no "case" (their best argument).`);
      // Options a and b always roll. Option c rolls only if the model gives it a rollBase.
      const rolls = lab !== 'c' || m?.options?.find((x: any) => x.label === 'c')?.rollBase !== undefined;
      const need = rolls ? ['success', 'partial', 'failure'] : ['result'];
      for (const k of need) if (!o[k]?.trim?.()) errors.push(`${kind} ${id}, option ${lab}, has no "${k}" outcome text.`);
      const extra = rolls ? ['result'] : ['success', 'partial', 'failure'];
      for (const k of extra) if (o[k]) errors.push(`${kind} ${id}, option ${lab}, has "${k}" text, but it ${rolls ? 'rolls, so it needs success, partial and failure instead' : 'is certain, so it needs only "result"'}.`);
    }
    for (const lab of Object.keys(opts)) if (!['a', 'b', 'c'].includes(lab)) errors.push(`${kind} ${id} has an unknown option "${lab}". Options must be a, b and c.`);
  };
  for (const [id, d] of Object.entries<any>(debates)) checkOptions('Debate', id, d, model.cards[id]);
  for (const [id, e] of Object.entries<any>(events)) checkOptions('Event', id, e, model.events[id]);
  // Events are tagged to a trend, so a trend can reach the table through an event too.
  const trendIdsAll = (files['trends.yaml'].trends ?? []).map((t: any) => t.id);
  for (const [id, e] of Object.entries<any>(events)) {
    if (!e?.trend) errors.push(`Event ${id} has no trend. Add "trend:" with one of ${trendIdsAll.join(', ')}.`);
    else if (!trendIdsAll.includes(e.trend)) errors.push(`Event ${id} is tagged to trend "${e.trend}", which is not in content/trends.yaml.${hint(e.trend, trendIdsAll)}`);
  }
  for (const id of ['R3', 'R4', 'R5']) {
    const look = model.cards[id]?.secondLook;
    if (look) for (const k of Object.keys(look.mod)) if (!debates[id]?.context?.[k]) errors.push(`Debate ${id} has no context text for an earlier choice of "${k}".`);
  }

  // ---- clusters, dials, futures
  const dialIds = Object.keys(files['dials.yaml'].dials ?? {});
  if (dialIds.length !== model.dials.count) errors.push(`content/dials.yaml has ${dialIds.length} dials, but the model has ${model.dials.count}.`);
  for (const c of files['clusters.yaml'].clusters ?? [])
    for (const k of c.dials ?? []) if (!files['dials.yaml'].dials?.[k]) errors.push(`Cluster "${c.id}" uses dial ${k}, which does not exist in content/dials.yaml.`);
  const futures = files['futures.yaml'].futures ?? {};
  for (const id of Object.keys(model.dials.scenarios)) if (!futures[id]) errors.push(`The model scores a future "${id}", but content/futures.yaml has no text for it.${hint(id, Object.keys(futures))}`);
  for (const id of Object.keys(futures)) if (!model.dials.scenarios[id]) errors.push(`content/futures.yaml has a future "${id}" that the model does not score.${hint(id, Object.keys(model.dials.scenarios))}`);
  if (files['ui.yaml'].settings?.showFuturesGauge !== false) errors.push('content/ui.yaml must set settings.showFuturesGauge to false. The futures are not shown before the ending.');

  // ---- images
  const slots = files['images.yaml'].slots ?? {};
  for (const [id, s] of Object.entries<any>(slots)) {
    if (!s?.alt?.trim()) errors.push(`Picture slot "${id}" in content/images.yaml has no alt text.`);
    if (s?.caption === undefined) errors.push(`Picture slot "${id}" in content/images.yaml has no caption.`);
    if (s?.file?.trim()) {
      // A file the owner supplies, for example assets/art/n1.svg.
      if (!existsSync(join(assetsDir, '..', s.file))) errors.push(`Picture slot "${id}" points to ${s.file}, but that file does not exist.`);
    } else if (s?.draw) {
      if (!DRAW_IDS.includes(s.draw)) errors.push(`Picture slot "${id}" draws "${s.draw}", which is not a built-in drawing.${hint(s.draw, DRAW_IDS)}`);
    } else errors.push(`Picture slot "${id}" in content/images.yaml has no file and no drawing. Add "file: assets/art/<name>" or "draw: <id>".`);
  }
  // Every debate, event, era and ending has its picture.
  const need = [
    ...debateIds.map((id) => `debate-${id}`), ...eventIds.map((id) => `event-${id}`),
    ...(files['eras.yaml'].eras ?? []).map((e: any) => `era-${e.n}`), ...Object.keys(model.dials.scenarios).map((f) => `ending-${f}`),
  ];
  for (const id of need) if (!slots[id]) errors.push(`content/images.yaml has no picture slot "${id}".${hint(id, Object.keys(slots))}`);
  const panelIds = new Set<string>();
  const panels: any[] = files['story.yaml'].panels ?? [];
  const trendIds = trends.map((t) => t.id);
  for (const p of panels) {
    if (panelIds.has(p.id)) errors.push(`Story panel id "${p.id}" is used twice in content/story.yaml.`);
    panelIds.add(p.id);
    if (!p.image) errors.push(`Story panel ${p.id} has no picture slot.`);
    else if (!slots[p.image]) errors.push(`Story panel ${p.id} uses picture slot "${p.image}", which is not in content/images.yaml.${hint(p.image, Object.keys(slots))}`);
    else if (p.image.startsWith('ending-')) errors.push(`Story panel ${p.id} uses the ending picture "${p.image}". Ending pictures can only be shown at the ending.`);
    if (p.trend && !trendIds.includes(p.trend)) errors.push(`Story panel ${p.id} shows trend "${p.trend}", which is not in content/trends.yaml.${hint(p.trend, trendIds)}`);
    if (p.trend && p.text) errors.push(`Story panel ${p.id} has both a trend and its own text. A trend panel takes its words from content/trends.yaml.`);
    if (!p.trend && !p.text?.trim()) errors.push(`Story panel ${p.id} has no text and no trend.`);
  }
  // The story ends on T8 (shocks that compound), then a one-line handoff.
  const trendPanels = panels.filter((p) => p.trend);
  if (trendPanels.length) {
    const shown = new Set(trendPanels.map((p) => p.trend));
    for (const id of trendIds) if (!shown.has(id)) errors.push(`The story in content/story.yaml never shows trend ${id}.`);
    if (panels.indexOf(trendPanels[trendPanels.length - 1]) !== panels.length - 2 || trendPanels[trendPanels.length - 1].trend !== 'T8')
      errors.push('In content/story.yaml, trend T8 must be the last trend panel, just before the final handoff panel.');
  }

  // ---- text lines
  const byText = new Map<string, { text: string; grade: number }>();
  for (const [k, v] of Object.entries(baseline?.lines ?? {})) byText.set(`${k.split('#')[0]}#${v.text}`, v);
  const names: string[] = [], taglines: string[] = [];
  for (const f of Object.values<any>(futures)) { if (f?.name) names.push(f.name); if (f?.tagline) taglines.push(f.tagline); }
  for (const line of textLines(files)) {
    if (OUTCOME_KEYS.includes(line.key) && words(line.text) > MAX_OUTCOME_WORDS)
      errors.push(`${where(line)} is ${words(line.text)} words long. Outcome lines can be at most ${MAX_OUTCOME_WORDS} words.`);
    if (!ENDING_FILES.has(line.file)) {
      for (const n of names) if (line.text.toLowerCase().includes(n.toLowerCase()))
        errors.push(`${where(line)} names the future "${n}". Futures can only be named at the ending.`);
      for (const t of taglines) if (line.text.includes(t))
        errors.push(`${where(line)} uses a future's description ("${t}"). Futures can only be described at the ending.`);
    }
    // reading grade
    if (words(line.text) < GRADE_MIN_WORDS) continue;
    const g = grade(line.text), key = `${line.file}#${line.path}`;
    // Unchanged wording is found by its text, so moving a line (for example, removing a trend) is not an edit.
    const same = baseline ? (baseline.lines[key]?.text === line.text ? baseline.lines[key] : byText.get(`${line.file}#${line.text}`)) : undefined;
    const base = baseline?.lines[key];
    if (same) {
      if (g > same.grade + 0.05) errors.push(`${where(line)} now reads at grade ${g}, worse than its baseline of ${same.grade}.`);
      else if (g > LIMIT) warnings.push(`grade ${g.toFixed(1)}: ${where(line)} (existing wording)`);
    } else if (lineApproved(approvals, files, line.file, line.path, line.text)) {
      // Wording the owner approved is never blocked; above the limit it is a warning.
      if (g > LIMIT) warnings.push(`grade ${g.toFixed(1)}: ${where(line)} (approved by the owner)`);
    } else if (!base) {
      if (g > LIMIT) errors.push(`${where(line)} is new and reads at grade ${g}. New lines must be grade ${LIMIT} or below. Text: "${line.text}"`);
    } else {
      if (g > LIMIT) errors.push(`${where(line)} was edited and reads at grade ${g}. Edited lines must be grade ${LIMIT} or below. Text: "${line.text}"`);
      else if (g > base.grade + 0.05) errors.push(`${where(line)} was edited and reads at grade ${g}, worse than its baseline of ${base.grade}.`);
    }
  }
  return { errors, warnings };
}
