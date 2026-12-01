// The rules behind npm run check:content. Returns plain-English problems (errors stop the check).
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { ASSETS_DIR, CONTENT, MODEL } from './game.ts';
import { type Files, closest, debatesOf, decisionsOf, eventsOf, textLines, where } from './content.ts';
import { LIMIT, grade, type Baseline } from './readability.ts';
import { lineApproved, loadApprovals, type Approvals } from './approvals.ts';
import { DRAW_IDS } from '../../src/art/registry.ts';
import { lookKey } from '../../src/engine/engine.ts';
import { fromScale } from '../../src/engine/decisions.ts';

export interface Report { errors: string[]; warnings: string[] }

const REQUIRED_FILES = ['ui.yaml', 'story.yaml', 'trends.yaml', 'eras.yaml', 'clusters.yaml', 'dials.yaml',
  'capital.yaml', 'futures.yaml', 'ending.yaml', 'images.yaml'];
// Word limits by key: outcome stories, and (session 6) headlines and legacy lines.
const MAX_WORDS: Record<string, number> = { story: 60, headline: 8, legacy: 20 };
// Flesch-Kincaid cannot score short lines fairly, so lines under this many words never fail or warn
// on grade (owner, session 3).
export const GRADE_MIN_WORDS = 12;
// Text in these files is only shown at the ending. Everything else is shown before it.
const ENDING_FILES = new Set(['futures.yaml', 'ending.yaml']);

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
const hint = (id: string, ids: string[]) => { const c = closest(id, ids); return c ? ` Did you mean "${c}"?` : ''; };

// model: the categories, endings and resolved rules ({ dials, params }, from buildWorld); the decisions come from files.
export function validate(files: Files, model: any, baseline: Baseline | null, assetsDir = ASSETS_DIR, approvals: Approvals = loadApprovals()): Report {
  const errors: string[] = [], warnings: string[] = [];
  for (const f of REQUIRED_FILES) if (!files[f]) errors.push(`${CONTENT}/${f} is missing.`);
  if (errors.length) return { errors, warnings };

  const decisions = decisionsOf(files), debates = debatesOf(files), events = eventsOf(files);
  const debateIds = Object.keys(debates), eventIds = Object.keys(events), allIds = Object.keys(decisions);
  const P = model.params;
  const dialNames = Object.values<any>(files['dials.yaml'].dials ?? {}).map((d) => d?.name);
  const dialIdsAll = Object.values<any>(files['dials.yaml'].dials ?? {}).map((d) => d?.id);
  // Decision files name categories by id (calm), so a category can be renamed without touching them.
  const dialOk = (where: string, name: unknown) => {
    if (dialIdsAll.includes(name)) return true;
    const i = dialNames.indexOf(name);
    if (i >= 0) errors.push(`${where} names the category "${name}" by its name. Use its id, ${dialIdsAll[i]}, so that renaming the category is safe.`);
    else {
      // A near miss of an id or a name: suggest the id.
      const c = closest(String(name), [...dialIdsAll, ...dialNames]), j = c === null ? -1 : Math.max(dialIdsAll.indexOf(c), dialNames.indexOf(c));
      errors.push(`${where} names a category "${name}", which is not in ${CONTENT}/dials.yaml.${j >= 0 ? ` Did you mean "${dialIdsAll[j]}" (${dialNames[j]})?` : ''}`);
    }
    return false;
  };
  const trendIds: string[] = (files['trends.yaml'].trends ?? []).map((t: any) => t.id);

  // ---- ids, types and the schedule
  for (const [id, d] of Object.entries<any>(decisions)) {
    if (d?.id !== id) errors.push(`${CONTENT}/decisions/${id}.yaml says its id is "${d?.id}". The id must match the file name, ${id}.`);
    if (d?.type !== 'debate' && d?.type !== 'event') errors.push(`${CONTENT}/decisions/${id}.yaml needs "type: debate" or "type: event".`);
    if (!d?.trend) { if (P.checks?.trends !== false) errors.push(`Decision ${id} has no trend. Add "trend:" with one of ${trendIds.join(', ')}.`); }
    else if (!trendIds.includes(d.trend)) errors.push(`Decision ${id} is tagged to trend "${d.trend}", which is not in content/trends.yaml.${hint(d.trend, trendIds)}`);
  }
  const scheduled = new Set<string>();
  for (const [era, list] of Object.entries<string[]>(P.schedule))
    for (const slot of list)
      for (const id of slot.includes('*') ? [slot.replace('*', 'O'), slot.replace('*', 'S')] : [slot]) {
        scheduled.add(id);
        if (!debates[id]) errors.push(`${MODEL}/rules.yaml schedules debate ${id} in era ${era}, but there is no debate with that id in content/decisions/.${hint(id, debateIds)}`);
        else if (debates[id].era !== Number(era)) errors.push(`Debate ${id} says era ${debates[id].era}, but model/rules.yaml schedules it in era ${era}.`);
      }
  for (const id of debateIds) if (!scheduled.has(id)) errors.push(`Debate ${id} is never scheduled. Add it to its round: "schedule" in model/rules.yaml, or the decisions column of the rounds tab in the templates.`);
  if (P.eventsOn === false && eventIds.length) warnings.push(`Events are switched off in model/rules.yaml, so the ${eventIds.length} event file(s) in ${CONTENT}/decisions/ are not used.`);
  for (const id of P.eventPool ?? []) if (!events[id]) errors.push(`${MODEL}/rules.yaml lists event ${id} in "eventPool", but there is no event with that id in content/decisions/.${hint(id, eventIds)}`);
  if (P.eventsOn !== false) for (const id of eventIds) if (!(P.eventPool ?? []).includes(id)) errors.push(`Event ${id} is not in "eventPool" in model/rules.yaml, so it can never happen.`);

  // ---- trends: every trend reaches the table through at least one debate
  if (P.checks?.trends !== false) for (const t of files['trends.yaml'].trends ?? [])
    if (!debateIds.some((id) => debates[id].trend === t.id)) errors.push(`Trend ${t.id} (${t.title}) feeds no debate. At least one debate in content/decisions/ needs "trend: ${t.id}".`);

  // ---- events
  for (const [id, e] of Object.entries<any>(events)) {
    if (!['surprise', 'unilateral', 'luck'].includes(e.kind)) errors.push(`Event ${id} has kind "${e.kind}". It must be surprise, unilateral or luck.`);
    for (const k of ['kindLabel', 'title', 'setup', 'shock']) if (!e[k]?.trim?.()) errors.push(`Event ${id} has no "${k}" text.`);
    for (const n of Object.keys(e.shock_effects ?? {})) dialOk(`Event ${id}, shock_effects,`, n);
    dialOk(`Event ${id}, resilience_dial,`, e.resilience_dial);
    for (const t of e.likelihood?.terms ?? []) dialOk(`Event ${id}, likelihood,`, t.dial);
  }

  // ---- options and outcomes
  const FLAG = /^[a-z][a-z0-9_]*$/;
  const whenOk = (where: string, w: any) => {
    if (!w || typeof w !== 'object') return errors.push(`${where} has an extra line with no "when" rule.`);
    if (w.mood) { if (!['tense', 'cooperative'].includes(w.mood)) errors.push(`${where}: "mood" must be tense or cooperative.`); }
    else if (w.dial) { dialOk(where, w.dial); if (typeof w.below !== 'number' && typeof w.above !== 'number') errors.push(`${where}: a dial rule needs "below" or "above" with a number.`); }
    else if (w.flag) { if (!FLAG.test(w.flag)) errors.push(`${where}: the flag "${w.flag}" must be lowercase words joined by _.`); }
    else if (w.earlier) {
      if (!decisions[w.earlier]) errors.push(`${where}: "earlier: ${w.earlier}" names no decision.${hint(w.earlier, allIds)}`);
      for (const o of [w.option ?? []].flat()) if (decisions[w.earlier] && !decisions[w.earlier].options?.[o]) errors.push(`${where}: "option" must be one of ${w.earlier}'s options (${Object.keys(decisions[w.earlier].options ?? {}).join(', ')}).`);
      for (const o of [w.outcome ?? []].flat()) if (!['success', 'partial', 'failure'].includes(o)) errors.push(`${where}: "outcome" must be success, partial or failure.`);
    } else errors.push(`${where} has a "when" rule it does not understand. Use mood, dial, flag or earlier (docs/how-to-edit.md).`);
  };
  for (const [id, d] of Object.entries<any>(decisions)) {
    const kind = d?.type === 'event' ? 'Event' : 'Debate';
    const opts = d?.options ?? {}, labs = Object.keys(opts);
    // Two to four options, each with a short id (2042: a, b, c) and a role (params.optionRoles).
    if (labs.length < 2 || labs.length > 4) errors.push(`${kind} ${id} has ${labs.length} option(s). A ${kind.toLowerCase()} needs two to four.`);
    for (const lab of labs) {
      const o = opts[lab], at = `${kind} ${id}, option ${lab}`;
      if (!/^[a-z][a-z0-9_]*$/.test(lab)) errors.push(`${kind} ${id} has an option called "${lab}". Option ids are lowercase letters, numbers and _.`);
      if (!o || typeof o !== 'object') { errors.push(`${at}, is empty.`); continue; }
      if (!o.role) errors.push(`${at}, has no "role". Roles are ${Object.keys(P.optionRoles ?? {}).join(', ')}.`);
      else if (!P.optionRoles?.[o.role]) warnings.push(`${at}, has the role "${o.role}", which has no rules in model/rules.yaml (optionRoles), so it plays plain.`);
      if (!o.label?.trim?.()) errors.push(`${at}, has no label.`);
      if (!o.backers?.trim?.()) errors.push(`${at}, has no "backers" (who supports it).`);
      if (!o.case?.trim?.()) errors.push(`${at}, has no "case" (their best argument).`);
      // With dice, nothing is certain (session 6): every option rolls, with a chance above 5% and below 95%.
      // In certain mode (uncertainty: certain) there are no chances.
      // A chance can be a number or a chance word (rules.yaml scales.chances).
      let chance: number | null = null;
      try { chance = o.chance === undefined ? null : fromScale(o.chance, P.scales?.chances, 'chance', `${at}, chance`); } catch (e) { errors.push((e as Error).message); }
      if (!P.certain && o.chance !== undefined && chance === null) { /* reported above */ }
      else if (!P.certain && (chance === null || !(chance > 0.05 && chance < 0.95))) errors.push(`${at}, needs a "chance" above 0.05 and below 0.95. Every option rolls; none is certain.`);
      if (o.cost !== undefined) {
        if (typeof o.cost !== 'number' || o.cost < 0) errors.push(`${at}, has a "cost" that is not a number of 0 or more.`);
        else if (o.cost > 0 && P.capitalOn === false) warnings.push(`${at}, has a capital cost, but capital is switched off in model/rules.yaml, so it is not charged.`);
        else if (o.cost > 0 && !files['ui.yaml'].labels?.costsCapital) errors.push(`${at}, has a capital cost, so ${CONTENT}/ui.yaml needs a label "costsCapital" (for example "Costs {n} capital").`);
      }
      if (o.partial_share !== undefined && (typeof o.partial_share !== 'number' || o.partial_share < 0 || o.partial_share > 1)) errors.push(`${at}, has a "partial_share" that is not between 0 and 1.`);
      if (o.condition !== undefined && dialOk(`${at}, condition,`, o.condition)) {
        const k = dialIdsAll.indexOf(o.condition) + 1;
        if (!P.conditions?.[k]) errors.push(`${at}, has the condition "${o.condition}", but model/rules.yaml has no rule for it under "conditions".`);
      }
      // Every option needs success, partial and failure (in certain mode, only success).
      const outs = o.outcomes ?? {};
      for (const out of P.certain ? ['success'] : ['success', 'partial', 'failure']) if (!outs[out]) errors.push(`${at}, has no "${out}" outcome.`);
      if (P.certain) for (const out of ['partial', 'failure']) if (outs[out]) warnings.push(`${at}, has a "${out}" outcome, which certain mode never uses.`);
      for (const k of Object.keys(outs)) if (!['success', 'partial', 'failure'].includes(k)) errors.push(`${at}, has an unknown outcome "${k}". Outcomes are success, partial and failure.`);
      for (const [out, t] of Object.entries<any>(outs)) {
        const w = `${at}, ${out}`;
        // Stories for the outcomes added in session 6 are written in Stage C; until then a missing one is a warning.
        if (!t?.story?.trim?.()) warnings.push(`${w}, has no story yet.`);
        for (const n of Object.keys(t?.effects ?? {})) {
          if (!dialOk(`${w}, effects,`, n)) continue;
          // A change can be a number or an effect word (rules.yaml scales.effects).
          for (const x of Array.isArray(t.effects[n]) ? t.effects[n] : [t.effects[n]]) {
            try { fromScale(x, P.scales?.effects, 'effect', `${w}, effects, ${n}`); } catch (e) { errors.push((e as Error).message); }
          }
        }
        for (const f of t?.sets ?? []) if (!FLAG.test(f)) errors.push(`${w}, sets a flag "${f}". Flags are lowercase words joined by _.`);
        for (const x of t?.extra ?? []) { if (x?.when !== undefined) whenOk(`${w}`, x.when); if (!x?.text?.trim?.()) errors.push(`${w}, has an extra line with no text.`); }
      }
    }
  }
  // Remembered lines in briefings, recaps and cards (src/game/story.ts): each has text, and its rule (if any) is valid.
  const ruleLines = (where: string, list: any) => { for (const [i, x] of (Array.isArray(list) ? list : []).entries()) {
    if (!x?.text?.trim?.()) errors.push(`${where}, line ${i + 1}, has no text.`);
    if (x?.when !== undefined) whenOk(`${where}, line ${i + 1}`, x.when);
  } };
  for (const e of files['eras.yaml'].eras ?? []) {
    for (const [i, g] of (e.brief ?? []).entries()) ruleLines(`${CONTENT}/eras.yaml, round ${e.n} briefing, group ${i + 1}`, g?.lines);
    ruleLines(`${CONTENT}/eras.yaml, round ${e.n} recap`, e.recap);
  }
  for (const [id, d] of Object.entries<any>(decisions)) ruleLines(`${id}, cardLines`, d?.cardLines);

  // Second looks: the earlier debate exists, and there is context text for each earlier choice.
  for (const [id, d] of Object.entries<any>(debates)) {
    const look = d.second_look;
    if (!look) continue;
    if (!debates[look.after]) errors.push(`Debate ${id} takes a second look after "${look.after}", which is not a debate.${hint(String(look.after), debateIds)}`);
    const earlier = debates[look.after]?.options ?? {};
    for (const k of Object.keys(look.earlier_choice ?? {})) {
      if (k !== 'none' && !earlier[k]) errors.push(`Debate ${id}, second_look: "${k}" is not an option of ${look.after}. Use ${[...Object.keys(earlier), 'none'].join(', ')}.`);
    }
    // One intro line for each way the earlier debate can turn out (by the earlier option's role: lookKey).
    const keys = Object.entries<any>(earlier).flatMap(([l, o]) => (['success', 'partial', 'failure'] as const).map((out) => lookKey(l, out, o?.role ?? '')));
    for (const k of [...new Set(keys), ...(look.earlier_choice?.none ? ['none'] : [])])
      if (!d.context?.[k]) errors.push(`Debate ${id} has no context text for an earlier result of "${k}".`);
  }

  // ---- categories: ids (used in files) are unique and simple
  const seen = new Set<string>();
  for (const [k, d] of Object.entries<any>(files['dials.yaml'].dials ?? {})) {
    if (!/^[a-z][a-z0-9_]*$/.test(d?.id ?? '')) errors.push(`${CONTENT}/dials.yaml: category ${k} needs an id of lowercase letters, numbers and _, such as "calm".`);
    else if (seen.has(d.id)) errors.push(`${CONTENT}/dials.yaml: the id "${d.id}" is used twice. Each category needs its own id.`);
    seen.add(d?.id);
    if (!(d?.start >= 1 && d?.start <= 5)) errors.push(`${CONTENT}/dials.yaml: category "${d?.id ?? k}" needs a start level from 1 to 5.`);
    if (!(d?.weight > 0)) errors.push(`${CONTENT}/dials.yaml: category "${d?.id ?? k}" needs a weight above 0.`);
  }
  if (Object.keys(model.dials.scenarios).length < 2) errors.push(`${CONTENT}/futures.yaml needs at least two endings.`);

  // ---- clusters, dials, futures
  const dialIds = Object.keys(files['dials.yaml'].dials ?? {});
  if (dialIds.length !== model.dials.count) errors.push(`${CONTENT}/dials.yaml has ${dialIds.length} dials, but the model has ${model.dials.count}.`);
  for (const c of files['clusters.yaml'].clusters ?? [])
    for (const k of c.dials ?? []) if (!files['dials.yaml'].dials?.[k]) errors.push(`Cluster "${c.id}" uses dial ${k}, which does not exist in content/dials.yaml.`);
  const futures = files['futures.yaml'].futures ?? {};
  for (const id of Object.keys(model.dials.scenarios)) if (!futures[id]) errors.push(`The model scores a future "${id}", but content/futures.yaml has no text for it.${hint(id, Object.keys(futures))}`);
  for (const id of Object.keys(futures)) if (!model.dials.scenarios[id]) errors.push(`${CONTENT}/futures.yaml has a future "${id}" that the model does not score.${hint(id, Object.keys(model.dials.scenarios))}`);
  if (files['ui.yaml'].settings?.showFuturesGauge !== false) errors.push(`${CONTENT}/ui.yaml must set settings.showFuturesGauge to false. The futures are not shown before the ending.`);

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
  // Every debate, event, era and ending has its picture (a check a game can switch off: checks.pictures).
  const need = P.checks?.pictures === false ? [] : [
    ...debateIds.map((id) => `debate-${id}`), ...eventIds.map((id) => `event-${id}`),
    ...(files['eras.yaml'].eras ?? []).map((e: any) => `era-${e.n}`), ...Object.keys(model.dials.scenarios).map((f) => `ending-${f}`),
  ];
  for (const id of need) if (!slots[id]) errors.push(`${CONTENT}/images.yaml has no picture slot "${id}".${hint(id, Object.keys(slots))}`);
  const panelIds = new Set<string>();
  const panels: any[] = files['story.yaml'].panels ?? [];
  for (const p of panels) {
    if (panelIds.has(p.id)) errors.push(`Story panel id "${p.id}" is used twice in content/story.yaml.`);
    panelIds.add(p.id);
    if (!p.image) { if (P.checks?.pictures !== false) errors.push(`Story panel ${p.id} has no picture slot.`); }
    else if (!slots[p.image]) errors.push(`Story panel ${p.id} uses picture slot "${p.image}", which is not in content/images.yaml.${hint(p.image, Object.keys(slots))}`);
    else if (p.image.startsWith('ending-')) errors.push(`Story panel ${p.id} uses the ending picture "${p.image}". Ending pictures can only be shown at the ending.`);
    if (p.trend && !trendIds.includes(p.trend)) errors.push(`Story panel ${p.id} shows trend "${p.trend}", which is not in content/trends.yaml.${hint(p.trend, trendIds)}`);
    if (p.trend && p.text) errors.push(`Story panel ${p.id} has both a trend and its own text. A trend panel takes its words from content/trends.yaml.`);
    if (!p.trend && !p.text?.trim()) errors.push(`Story panel ${p.id} has no text and no trend.`);
  }
  // The story shows every trend and ends on the last one (2042: T8, shocks that compound), then a one-line handoff
  // (a check a game can switch off: checks.story).
  const trendPanels = panels.filter((p) => p.trend), lastTrend = trendIds[trendIds.length - 1];
  if (trendPanels.length && P.checks?.story !== false) {
    const shown = new Set(trendPanels.map((p) => p.trend));
    for (const id of trendIds) if (!shown.has(id)) errors.push(`The story in content/story.yaml never shows trend ${id}.`);
    if (panels.indexOf(trendPanels[trendPanels.length - 1]) !== panels.length - 2 || trendPanels[trendPanels.length - 1].trend !== lastTrend)
      errors.push(`In content/story.yaml, trend ${lastTrend} (the last in content/trends.yaml) must be the last trend panel, just before the final handoff panel.`);
  }

  // ---- text lines
  const byText = new Map<string, { text: string; grade: number }>();
  for (const [k, v] of Object.entries(baseline?.lines ?? {})) byText.set(`${k.split('#')[0]}#${v.text}`, v);
  const names: string[] = [], taglines: string[] = [];
  for (const f of Object.values<any>(futures)) { if (f?.name) names.push(f.name); if (f?.tagline) taglines.push(f.tagline); }
  for (const line of textLines(files)) {
    const max = line.file.startsWith('decisions/') ? MAX_WORDS[line.key] : undefined;
    if (max && words(line.text) > max) errors.push(`${where(line)} is ${words(line.text)} words long. A ${line.key} can be at most ${max} words.`);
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
