// Where each line of a decision's text lived before session 6 (content/debates/ and content/events/), and
// where it lives now (content/decisions/). The wording check compares with the prototype in the old shape,
// and option approvals are fingerprints of the old shape, so existing approvals stay valid.
export const OUTS = ['success', 'partial', 'failure'] as const;

// [old path, new path] for every field the old files had, in the old shape. With withNew, also the text the
// old files did not have (headline, legacy and extra lines), when not empty, under keys starting with "+"
// (for example options.a.+success.headline), so that whole-option approvals cover them too.
export function legacyPairs(d: any, withNew = false): [string, string][] {
  const pairs: [string, string][] = [['id', 'id']];
  const event = d?.type === 'event';
  const top = event ? ['kind', 'trend', 'kindLabel', 'title', 'setup', 'shock'] : ['era', 'ask', 'why'];
  for (const k of top) pairs.push([k, k]);
  if (!event) for (const k of Object.keys(d?.news ?? {})) pairs.push([`hook.${k}`, `news.${k}`]);
  for (const lab of Object.keys(d?.options ?? {})) {
    const o = d.options[lab];
    if (!o) continue;
    for (const k of ['label', 'price', 'backers', 'case']) if (k in o) pairs.push([`options.${lab}.${k}`, `options.${lab}.${k}`]);
    // An option with one story (certain until session 6, or rolling whose half-win and failure stories are not
    // written yet) has the old shape: one "result". Its wording is unchanged, so its approval still holds.
    const one = (o.chance ?? 1) >= 1 || (['partial', 'failure'] as const).every((x) => !o.outcomes?.[x]?.story?.trim?.());
    if (one) pairs.push([`options.${lab}.result`, `options.${lab}.outcomes.success.story`]);
    else for (const out of OUTS) pairs.push([`options.${lab}.${out}`, `options.${lab}.outcomes.${out}.story`]);
    if (withNew) for (const out of OUTS) {
      const t = o.outcomes?.[out];
      for (const k of ['headline', 'legacy']) if (typeof t?.[k] === 'string' && t[k].trim()) pairs.push([`options.${lab}.+${out}.${k}`, `options.${lab}.outcomes.${out}.${k}`]);
      (t?.extra ?? []).forEach((x: any, i: number) => { if (typeof x?.text === 'string' && x.text.trim()) pairs.push([`options.${lab}.+${out}.extra.${i}`, `options.${lab}.outcomes.${out}.extra.${i}.text`]); });
    }
  }
  if (!event) for (const k of Object.keys(d?.context ?? {})) pairs.push([`context.${k}`, `context.${k}`]);
  return pairs;
}

export const getPath = (o: any, p: string) => p.split('.').reduce((v, k) => v?.[k], o);
// Sets a value by path; a segment starting with "+" takes the rest of the path as one key.
export function setPath(o: any, p: string, v: unknown) {
  const i = p.indexOf('.+');
  const ks = i >= 0 ? [...p.slice(0, i).split('.'), p.slice(i + 1)] : p.split('.');
  let x = o;
  for (const k of ks.slice(0, -1)) x = x[k] ??= {};
  x[ks[ks.length - 1]] = v;
}

// A decision in the shape of the old debate or event files.
export function legacyView(d: any): any {
  const out: any = {};
  for (const [old, now] of legacyPairs(d, true)) { const v = getPath(d, now); if (v !== undefined) setPath(out, old, v); }
  if (d?.type !== 'event' && !d?.context) out.context = null;
  return out;
}

// An old text location (debates/N1.yaml + options.a.success) in today's layout, or null.
export function newLocation(file: string, path: string, decisions: Record<string, any>): { file: string; path: string } | null {
  const m = file.match(/^(debates|events)\/(.+)\.yaml$/);
  if (!m) return { file, path };
  const d = decisions[m[2]];
  const pair = d && legacyPairs(d).find(([old]) => old === path);
  return pair ? { file: `decisions/${m[2]}.yaml`, path: pair[1] } : null;
}
