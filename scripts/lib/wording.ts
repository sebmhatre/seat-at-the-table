// The wording comparison behind npm run check:wording and npm run wording:accept.
// Compares every line of text in content/ with the prototype wording in reference/content6.json
// (and, for interface labels, reference/template.html), allowing what review/approved-wording.yaml (in the game folder) lists.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, loadContent, loadModel, debatesOf, eventsOf, textLines } from './content.ts';
import { legacyPairs, legacyView, setPath } from './decision-text.ts';
import { lineApproved, loadApprovals, optionApproved } from './approvals.ts';

// kind: changed (a prototype line now reads differently), missing (a prototype line is gone),
// new (text that is not in the prototype). file and at say where the line lives in content/.
export type Diff = { kind: 'changed' | 'missing' | 'new'; path: string; old: unknown; new: unknown; status: string; option?: string; file?: string; at?: string };

// A game made after 2042 has no prototype to compare with (prototype: false in its review/approved-wording.yaml): every
// line of its text must be approved as it reads.
export function compareWording() {
  if (loadApprovals().prototype === false) return compareApprovedOnly();
  const content6 = JSON.parse(readFileSync(join(ROOT, 'reference', 'content6.json'), 'utf8'));
  const template = readFileSync(join(ROOT, 'reference', 'template.html'), 'utf8');
  const approvals = loadApprovals();
  const addedOk = (file: string, path: string, text: string) =>
    (approvals.added ?? []).some((a) => a.file === file && a.path === path && a.text === text);

  const { files, errors } = loadContent();
  if (errors.length) throw new Error(errors.join('\n'));
  const model = loadModel(files);

  // ---- rebuild the prototype's shape from content/, recording which content lines were used
  const used = new Set<string>();
  const take = (file: string, path: string) => {
    let v: any = files[file];
    for (const k of path ? path.split('.') : []) v = v?.[k];
    const mark = (x: any, p: string) => {
      if (typeof x === 'string') used.add(`${file}#${p}`);
      else if (Array.isArray(x)) x.forEach((y, i) => mark(y, p ? `${p}.${i}` : String(i)));
      else if (x && typeof x === 'object') for (const [k, y] of Object.entries(x)) mark(y, p ? `${p}.${k}` : k);
    };
    mark(v, path);
    return v;
  };

  // Debates and events in the shape of the prototype (and of the files before session 6).
  const shape = (id: string, d: any) => {
    const out: any = {};
    for (const [old, now] of legacyPairs(d, true)) setPath(out, old, take(`decisions/${id}.yaml`, now));
    if (d.type !== 'event' && !d.context) out.context = null;
    return out;
  };
  const debateFiles = debatesOf(files), eventFiles = eventsOf(files);
  const debates = Object.fromEntries(Object.entries(debateFiles).map(([id, d]) => [id, legacyView(d)]));
  const events = Object.fromEntries(Object.entries(eventFiles).map(([id, d]) => [id, legacyView(d)]));
  const rebuilt: any = {
    title: take('ui.yaml', 'title'),
    subtitle: take('ui.yaml', 'subtitle'),
    intro: [
      { id: 'welcome', heading: take('ui.yaml', 'welcome.heading'), body: take('ui.yaml', 'welcome.body') },
      { id: 'trends', heading: take('trends.yaml', 'heading'), body: take('trends.yaml', 'intro') },
    ],
    trends: take('trends.yaml', 'trends'),
    clusters: take('clusters.yaml', 'clusters'),
    clusterStates: take('clusters.yaml', 'states'),
    dials: take('dials.yaml', 'dials'),
    futures: take('futures.yaml', 'futures'),
    moods: take('eras.yaml', 'moods'),
    eras: take('eras.yaml', 'eras'),
    outcomeHeads: take('ui.yaml', 'outcomeHeads'),
    oddsWords: take('ui.yaml', 'oddsWords'),
    capital: { ...take('capital.yaml', 'capital'), ...model.params.capitalSettings[model.params.capitalSetting] },
    ending: take('ending.yaml', 'ending'),
    debates: Object.fromEntries(Object.entries(debateFiles).map(([id, d]) => [id, shape(id, d)])),
    events: Object.fromEntries(Object.entries(eventFiles).map(([id, d]) => [id, shape(id, d)])),
  };
  // The prototype keyed intro screens and trends by position; match them by id instead.
  const byId = (list: any[]) => Object.fromEntries((list ?? []).map((x: any) => [x.id, x]));
  const ref = { ...content6, intro: byId(content6.intro), trends: byId(content6.trends) };
  rebuilt.intro = byId(rebuilt.intro);
  rebuilt.trends = byId(rebuilt.trends);
  // Lists of ids (which debates a trend feeds, an event's trend, which options earn capital back) are not wording.
  // Category ids, start levels and weights, and the endings' targets and radii, are numbers and settings.
  const notWording = (p: string) => /\.debates\.\d+$/.test(p) || /^events\.[^.]+\.trend$/.test(p) || /^capital\.winFor\./.test(p)
    || /^dials\.\d+\.(id|start|weight)$/.test(p) || /^futures\.[^.]+\.(target|radius)(\.|$)/.test(p);
  // A whole debate or event option approved by fingerprint (review/approved-wording.yaml (in the game folder), options).
  const optionOf = (p: string) => { const m = p.match(/^(debates|events)\.([^.]+)\.options\.([a-z][a-z0-9_]*)\./); return m ? `${m[2]}.${m[3]}` : undefined; };
  // Where a line of text lives in content/ (found by its text; used to record approvals).
  const lines = textLines(files);
  const locate = (text: unknown) => { const l = lines.find((x) => x.text === text); return l ? { file: l.file, at: l.path } : {}; };
  const optionOk = (p: string) => {
    const m = p.match(/^(debates|events)\.([^.]+)\.options\.([a-z][a-z0-9_]*)\./);
    if (!m) return false;
    const item = (m[1] === 'debates' ? debates : events)[m[2]];
    return optionApproved(approvals, `${m[2]}.${m[3]}`, item?.options?.[m[3]]);
  };

  // ---- compare every leaf
  const diffs: Diff[] = [];
  const leaves = (o: any, p = '', acc = new Map<string, unknown>()) => {
    if (o !== null && typeof o === 'object') for (const [k, v] of Object.entries(o)) leaves(v, p ? `${p}.${k}` : k, acc);
    else acc.set(p, o);
    return acc;
  };
  const A = leaves(ref), B = leaves(rebuilt);
  const approved = (path: string, o: unknown, n: unknown) =>
    approvals.edits.some((e) => e.path === path && e.old === o && e.new === n);
  const removed = (path: string) => approvals.removed.find((r) => path === r.path || path.startsWith(r.path + '.'));
  for (const [p, o] of A) {
    const n = B.has(p) ? B.get(p) : undefined;
    if (o === n || notWording(p)) continue;
    if (n === undefined) {
      const r = removed(p);
      diffs.push({ kind: 'missing', option: optionOf(p), path: p, old: o, new: '(not in content/)', status: r ? `allowed: ${r.reason}` : optionOk(p) ? 'allowed: approved option' : 'NOT ALLOWED: text is missing' });
    } else diffs.push({ kind: 'changed', option: optionOf(p), ...locate(n), path: p, old: o, new: n, status: approved(p, o, n) ? 'allowed: approved edit' : optionOk(p) ? 'allowed: approved option' : 'NOT ALLOWED: wording changed' });
  }
  // New lines inside a debate or event (such as intro lines) are approved by place and text.
  const newOk = (n: unknown) => lines.some((l) => l.text === n && addedOk(l.file, l.path, l.text));
  for (const [p, n] of B) if (!A.has(p) && n !== undefined && !notWording(p))
    diffs.push({ kind: 'new', option: optionOf(p), ...locate(n), path: p, old: '(not in reference)', new: n, status: optionOk(p) ? 'allowed: approved option' : newOk(n) ? 'allowed: approved new text' : 'NOT ALLOWED: new text' });

  // ---- interface labels and other text not in content6.json must be found in template.html
  // A label must appear whole in the template: as a quoted string or between tags (or, for a long line,
  // anywhere, since it cannot match by accident). Labels with
  // placeholders ({n}) must have every fixed part present.
  const fromTemplate = (s: string) => /\{[a-z]+\}/i.test(s)
    ? s.split(/\{[a-z]+\}/i).every((seg) => !seg.trim() || template.includes(seg))
    : [`'${s}'`, `"${s}"`, `>${s}<`].some((q) => template.includes(q)) || (s.length >= 25 && template.includes(s));
  for (const line of textLines(files)) {
    const key = `${line.file}#${line.path}`;
    if (used.has(key)) continue;
    if (fromTemplate(line.text)) continue;
    const ok = addedOk(line.file, line.path, line.text);
    diffs.push({ kind: 'new', file: line.file, at: line.path, path: `${line.file} ${line.path}`, old: '(not in reference)', new: line.text, status: ok ? 'allowed: approved new text' : 'NOT ALLOWED: new text' });
  }


  return { diffs, files, debates, events };
}

function compareApprovedOnly() {
  const approvals = loadApprovals();
  const { files, errors } = loadContent();
  if (errors.length) throw new Error(errors.join('\n'));
  const diffs: Diff[] = textLines(files).map((l) => ({
    kind: 'new' as const, file: l.file, at: l.path, path: `${l.file} ${l.path}`, old: '(new game)', new: l.text,
    status: lineApproved(approvals, files, l.file, l.path, l.text) ? 'allowed: approved new text' : 'NOT ALLOWED: new text',
  }));
  return { diffs, files, debates: {} as Record<string, any>, events: {} as Record<string, any> };
}
