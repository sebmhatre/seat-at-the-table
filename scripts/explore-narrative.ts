// npm run explore:narrative
// The owner's own analysis tool. It is not part of the published game: its pages stay in review/ (not in git) or
// go to a private page for the owner, and nothing in the game links to it.
// Writes review/narrative.html (for another game, review/<game>/narrative.html): an explorer of how the game's
// choices reach forward, in four views. The decision map shows every link from one decision to a later one (second
// looks, story flags, extra lines about an earlier choice, the mood that picks the next debate, conditions and event
// odds); the influence matrix shows what every option does to every category, and what each category feeds later;
// the flows show how 2,000 simulated games per player type travel from round to round to an ending, and which
// choices and outcomes go with which ending; the tracer plays one game step by step with the real engine (bundled
// into the page). Everything is read from the game's files, so run it again after any content change. The page is
// scripts/templates/narrative.html with the data put in.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { ROOT, decisionsOf, loadContent, loadModel } from './lib/content.ts';
import { GAME } from './lib/game.ts';
import { build } from 'vite';
import { makeEngine } from '../src/engine/engine.ts';
import { makePlayers } from '../src/engine/play.ts';
import { mulberry32 } from '../src/engine/rng.ts';

const { files } = loadContent();
const M = loadModel(files), P = M.params as any;
const decisions = decisionsOf(files);
const ids: string[] = M.dials.ids;
const dialsFile = files['dials.yaml'].dials as Record<string, any>;
const cat = (k: number) => ids[k - 1];
const OUTS = ['success', 'partial', 'failure'] as const;

// ---- categories, in screen order, with their group
const groups = (files['clusters.yaml'].clusters ?? []).map((g: any, i: number) => ({ id: g.id, name: g.name, short: files['clusters.yaml'].short?.[i] ?? g.name, cats: (g.dials ?? []).map((n: number) => cat(n)) }));
const categories = ids.map((id, i) => {
  const d = Object.values(dialsFile).find((x) => x.id === id)!;
  return { id, name: d.name, start: M.dials.start[i], weight: M.dials.weights[i], group: groups.find((g: any) => g.cats.includes(id))?.id ?? null };
});

// ---- rounds: each slot is one debate, or a pair picked by the mood (N2* = N2O when cooperative, N2S when tense)
const rounds = Object.entries<string[]>(P.schedule).map(([n, slots]) => ({
  n: Number(n), years: files['eras.yaml'].eras?.[Number(n) - 1]?.years ?? `Round ${n}`,
  slots: slots.map((s) => (s.includes('*') ? { mood: true, ids: [s.replace('*', 'O'), s.replace('*', 'S')] } : { mood: false, ids: [s] })),
}));
const roundOf: Record<string, number> = {};
for (const r of rounds) for (const s of r.slots) for (const id of s.ids) roundOf[id] = r.n;

// ---- every decision and event: its words, options and written effects (numbers, before the rules)
const lineMap = (lines: [number, number][] = []) => { const o: Record<string, number> = {}; for (const [k, v] of lines) o[cat(k)] = Math.round(((o[cat(k)] ?? 0) + v) * 1000) / 1000; return o; };
const items: any[] = Object.entries<any>(decisions).map(([id, d]) => {
  const m: any = d.type === 'event' ? M.events[id] : M.cards[id];
  const options = (m?.options ?? []).map((o: any) => {
    const t = d.options?.[o.label] ?? {};
    return {
      lab: o.label, role: o.role, label: t.label, price: t.price ?? '', chance: o.chance, partialShare: o.partialShare ?? P.partialShare,
      condition: o.cond ? cat(o.cond) : null,
      outcomes: Object.fromEntries(OUTS.filter((out) => o.outcomes?.[out]).map((out) => {
        const w = t.outcomes?.[out] ?? {};
        return [out, { headline: w.headline ?? '', effects: lineMap(o.outcomes[out]), sets: w.sets ?? [], extra: (w.extra ?? []).map((x: any) => ({ when: x.when, text: x.text })) }];
      })),
    };
  });
  const base = { id, type: d.type, round: roundOf[id] ?? null, title: d.type === 'event' ? d.title : d.ask, trend: d.trend ?? null, options };
  if (d.type === 'event') return { ...base, kind: d.kind, shock: lineMap(Object.entries(m.shock).map(([k, v]) => [Number(k), v as number])), resilience: cat(m.resilienceDial),
    likelihood: { base: m.weight.base, terms: m.weight.terms.map((t: any) => ({ cat: cat(t.dial), coef: t.coef, from: t.from, dir: t.dir })) } };
  return { ...base, secondLook: m.secondLook ? { after: m.secondLook.after, rows: Object.entries<any>(m.secondLook.mod).map(([key, [gains, costs, chance]]) => ({ key, gains, costs, chance, context: d.context?.[key] ?? '' })) } : null };
});
const touches = (x: any, c: string) => x.options.some((o: any) => Object.values<any>(o.outcomes).some((t) => (t.effects[c] ?? 0) !== 0));
const touchList = (x: any, cs: string[]) => cs.filter((c) => touches(x, c));
const earlier = (a: any, b: any) => a.type !== 'event' && (b.type === 'event' || (a.round ?? 0) < (b.round ?? 0));

// ---- links from a decision to a later one
type Link = { from: string; to: string; kind: string; detail: string };
const links: Link[] = [];
const name = (c: string) => categories.find((x) => x.id === c)?.name ?? c;
for (const y of items) {
  // Second looks: how an earlier debate turned out changes this one's gains, costs and chance.
  if (y.secondLook) links.push({ from: y.secondLook.after, to: y.id, kind: 'secondLook', detail: y.secondLook.rows.map((r: any) => `${r.key}: bold gains ×${r.gains}, alone costs ×${r.costs}, bold chance ${r.chance >= 0 ? '+' : ''}${r.chance}`).join('; ') });
  for (const o of y.options) for (const [out, t] of Object.entries<any>(o.outcomes)) for (const x of t.extra) {
    const w = x.when ?? {};
    // Story flags: an outcome sets a flag, and this outcome's story adds a line because of it.
    if (w.flag) for (const s of items) for (const so of s.options) for (const [sout, st] of Object.entries<any>(so.outcomes))
      if (st.sets.includes(w.flag) && s.id !== y.id) links.push({ from: s.id, to: y.id, kind: 'flag', detail: `${s.id} option ${so.lab} ${sout} sets "${w.flag}"; ${y.id} option ${o.lab} ${out} adds: ${x.text}` });
    // Extra lines about an earlier choice.
    if (w.earlier) links.push({ from: w.earlier, to: y.id, kind: 'earlier', detail: `If ${w.earlier} was option ${w.option ?? 'any'}${w.outcome ? ` (${w.outcome})` : ''}, ${y.id} option ${o.lab} ${out} adds: ${x.text}` });
  }
}
const moodCats: string[] = (P.roles.mood ?? []).map(cat);
for (const y of items) {
  const slot = rounds.flatMap((r) => r.slots).find((s) => s.ids.includes(y.id));
  for (const x of items) {
    if (!earlier(x, y)) continue;
    // The mood (the average of the mood categories) at the start of a round picks which version of a debate comes up.
    if (slot?.mood) { const t = touchList(x, moodCats); if (t.length) links.push({ from: x.id, to: y.id, kind: 'mood', detail: `${x.id} moves ${t.map(name).join(' and ')}, which set the mood that picks ${slot.ids.join(' or ')}` }); }
    // Conditions: an option's gains shrink when its condition category is low.
    for (const o of y.options) if (o.condition && touches(x, o.condition)) links.push({ from: x.id, to: y.id, kind: 'condition', detail: `${x.id} moves ${name(o.condition)}; ${y.id} option ${o.lab}'s gains shrink when it is below ${P.conditions?.[ids.indexOf(o.condition) + 1]?.below ?? '?'}` });
    // Event odds: an event is more likely when its categories are low (or high).
    if (y.type === 'event') { const t = touchList(x, y.likelihood.terms.map((z: any) => z.cat)); if (t.length) links.push({ from: x.id, to: y.id, kind: 'event', detail: `${x.id} moves ${t.map(name).join(' and ')}, which change how likely ${y.title.toLowerCase()} is` }); }
  }
}
// One link per pair and kind, with its details joined.
const merged = new Map<string, Link>();
for (const l of links) { const k = `${l.from}>${l.to}>${l.kind}`, m = merged.get(k); if (m) { if (!m.detail.includes(l.detail)) m.detail += ` | ${l.detail}`; } else merged.set(k, { ...l }); }

// ---- what each category feeds, later in the game
const feeds = categories.map((c) => {
  const k = ids.indexOf(c.id) + 1, f: string[] = [];
  if (moodCats.includes(c.id)) f.push(`Mood: picks the cooperative or tense version of ${rounds.flatMap((r) => r.slots).filter((s) => s.mood).length} debates, moves every bold option's chance (×${P.optionRoles?.bold?.odds?.mood ?? 0} per point of mood), and scales gains (×${P.moodGain.min} to ×${P.moodGain.max})`);
  if (P.roles.institutions === k) f.push(`Institutions: moves every bold option's chance (×${P.optionRoles?.bold?.odds?.institutions ?? 0} per point)`);
  if (P.roles.trust === k) f.push(`Trust: a failed bold option costs ${P.fail_trust} trust; at or below ${P.lowTrust.atOrBelow}, ${P.lowTrust.caps.map(cat).map(name).join(' and ')} cannot rise above ${P.lowTrust.max}`);
  if (P.trustFeedback.dials.includes(k)) f.push(`Gains here also raise trust (share ${P.trustFeedback.share})`);
  if (P.conditions?.[k]) { const opts = items.flatMap((x) => x.options.filter((o: any) => o.condition === c.id).map((o: any) => `${x.id} ${o.lab}`)); f.push(`Condition: below ${P.conditions[k].below}, gains of ${opts.join(', ') || 'no option'} shrink to ×${P.conditions[k].scale}`); }
  const ev = items.filter((x) => x.type === 'event' && x.likelihood.terms.some((t: any) => t.cat === c.id));
  if (ev.length) f.push(`Event odds: ${ev.map((x) => `${x.id} (more likely ${x.likelihood.terms.find((t: any) => t.cat === c.id).dir === 'down' ? 'when low' : 'when high'})`).join(', ')}`);
  if (P.drift?.[k]) f.push(`Drift: moves by ${P.drift[k] > 0 ? '+' : ''}${P.drift[k]} each round by itself`);
  if (P.feedback.up.includes(k) || P.feedback.down.includes(k)) f.push(`Round feedback: lifted in a calm world${P.feedback.down.includes(k) ? ', dragged down in a tense one' : ''}`);
  return { id: c.id, feeds: f, targets: Object.fromEntries(Object.entries(M.dials.scenarios).map(([e, t]) => [e, (t as number[])[k - 1]])) };
});

// Story flags that an outcome sets but no later line reads.
const used = new Set(items.flatMap((x) => x.options.flatMap((o: any) => Object.values<any>(o.outcomes).flatMap((t) => t.extra.map((e: any) => e.when?.flag).filter(Boolean)))));
const unusedFlags = items.flatMap((x) => x.options.flatMap((o: any) => Object.entries<any>(o.outcomes).flatMap(([out, t]) => t.sets.filter((f: string) => !used.has(f)).map((f: string) => ({ flag: f, by: `${x.id} option ${o.lab} ${out}` })))));
// ---- simulated games: the mood at the start of each round, each choice and how it turned out, and the ending
const GAMES = 2000, FIRST = Object.keys(M.dials.scenarios)[0];
const PLAYER_TYPES: [string, string][] = [['typical', 'Typical player (30% bold, 50% steady, 20% alone)'], ['random', 'Random choices'],
  ['bold', 'Always bold'], ['modest', 'Always steady'], ['expert', `Expert, aiming for ${files['futures.yaml'].futures[FIRST]?.name ?? FIRST}`]];
const P_ = makePlayers(M);
const sim = PLAYER_TYPES.map(([kind, label]) => {
  const paths: Record<string, number> = {}, choice: Record<string, Record<string, number[]>> = {}, endIdx = Object.keys(M.dials.scenarios);
  let lost = 0;
  for (let i = 0; i < GAMES; i++) {
    const e = makeEngine(M, i + 1), pl = P_[kind](mulberry32(1_000_000 + i)), moods: string[] = [], made: [string, string][] = [];
    e.startEra(1);
    for (let g = 0; g < 400; g++) {
      const c = e.current();
      if (c.t === 'end') break;
      if (c.t === 'brief') { moods[c.era - 1] = c.mood; e.advance(); continue; }
      if (c.t === 'card' || c.t === 'event') {
        const r = e.choose(pl(c, e)); e.advance();
        made.push([r.id, `${r.lab}.${r.out}`]);
        if (r.lostNow) { e.autoFinish(); break; }
      } else e.advance();
    }
    const end = e.ending(), k = endIdx.indexOf(end.nearest);
    if (e.st.lost) lost++;
    // Rounds after a lost seat are played by the autopilot (A).
    const key = [...Array.from({ length: rounds.length }, (_, r) => moods[r] ?? 'A'), end.nearest].join('|');
    paths[key] = (paths[key] ?? 0) + 1;
    // Per decision and option.outcome: how many games, then how many ended at each ending.
    for (const [id, lo] of made) { const row = ((choice[id] ??= {})[lo] ??= Array(endIdx.length + 1).fill(0)); row[0]++; row[k + 1]++; }
  }
  return { id: kind, label, n: GAMES, lost, paths, choice };
});

// ---- the engine, bundled for the page's tracer (it needs only the model below)
const bundle: any = await build({ configFile: false, logLevel: 'silent', root: ROOT,
  build: { write: false, minify: true, lib: { entry: join(ROOT, 'src', 'engine', 'engine.ts'), formats: ['iife'], name: 'Engine' } } });
const engineCode: string = (Array.isArray(bundle) ? bundle[0] : bundle).output[0].code;

const endings = Object.keys(M.dials.scenarios).map((e) => ({ id: e, name: files['futures.yaml'].futures[e]?.name ?? e }));
const data = { game: GAME, title: files['ui.yaml'].title, made: new Date().toISOString().slice(0, 10), categories, groups, rounds, items, links: [...merged.values()], feeds, endings, moodCats, unusedFlags, sim, model: M, moods: files['eras.yaml'].moods ?? {}, capitalOn: P.capitalOn !== false, certain: P.certain === true };

const page = readFileSync(join(ROOT, 'scripts', 'templates', 'narrative.html'), 'utf8').replace('/*DATA*/null', JSON.stringify(data))
  .replace('/*TITLE*/', `${String(data.title).split(' - ')[0]} Narrative Map`)
  .replace('/*ENGINE*/', () => engineCode.replace(/<\/script/gi, '<\\/script'));
// Two copies: narrative.html opens on its own in a browser; narrative.page.html is the same page without the document
// wrapper, for publishing as a shared page (the publisher adds the wrapper).
const out = join(ROOT, 'review', ...(GAME === 'seat-2042' ? [] : [GAME]), 'narrative.html');
mkdirSync(join(out, '..'), { recursive: true });
writeFileSync(out, `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"></head><body>\n${page}\n</body></html>\n`);
writeFileSync(out.replace(/\.html$/, '.page.html'), page);
const count = (k: string) => [...merged.values()].filter((l) => l.kind === k).length;
console.log(`Wrote ${relative(ROOT, out)}: ${items.length} decisions and events, ${merged.size} links (second looks ${count('secondLook')}, flags ${count('flag')}, earlier choices ${count('earlier')}, mood ${count('mood')}, conditions ${count('condition')}, event odds ${count('event')}).`);
