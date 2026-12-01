// npm run review:sheet
// Writes review/decisions.html (for another game, review/<game>/decisions.html): every debate and event on one
// readable page, for the owner and for workshops. At the top: the balance warnings (scripts/lib/balance.ts) and how
// far the review has got (review/sources.yaml). For each decision: prompts for discussion
// (scripts/templates/prompts.yaml), its review status and sources, and for each option its chance in the start, a
// tense and a cooperative world, which ending it is the best choice for, its stories, its consequences in plain words,
// and warnings. A review tool for the owner, so its own words live here, not in content/.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { parse } from 'yaml';
import { ROOT, decisionsOf, loadContent, loadModel } from './lib/content.ts';
import { GAME, GAME_DIR } from './lib/game.ts';
import { balance } from './lib/balance.ts';
import { makeEngine } from '../src/engine/engine.ts';
import type { Label, Outcome } from '../src/engine/types.ts';
import { linesOf, dialLookup } from '../src/engine/decisions.ts';
import { reviewWorlds } from '../src/engine/worlds.ts';
import { fmt, OUTS } from './lib/sheet.ts';

const GAMES = 1000; // random games used to find options that are best in nearly every world
const { files, errors } = loadContent();
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
const M = loadModel(files);
const decisions = decisionsOf(files);
const dials = files['dials.yaml'].dials as Record<string, { name: string }>;
const dial = dialLookup(dials);
const oddsWords = files['ui.yaml'].oddsWords as { max: number; label: string }[];
const trends = Object.fromEntries(((files['trends.yaml']?.trends ?? []) as any[]).map((t) => [t.id, t.title]));
const futureNames = Object.fromEntries(Object.entries<any>(files['futures.yaml'].futures).map(([k, v]) => [k, v?.name ?? k]));
const record = existsSync(join(GAME_DIR, 'review', 'sources.yaml')) ? parse(readFileSync(join(GAME_DIR, 'review', 'sources.yaml'), 'utf8')) ?? {} : {};
const PROMPTS = parse(readFileSync(join(ROOT, 'scripts', 'templates', 'prompts.yaml'), 'utf8'));
const W = reviewWorlds(M);
const E = makeEngine(M, 1);

// ---- balance: which option is best for reaching each ending, in the world states random games meet
// Test players aim for the first ending; the page warns when one option is best for reaching it in nearly every world.
const GOAL = Object.keys(M.dials.scenarios)[0], goalName = futureNames[GOAL];
const B = balance(M, GAMES, { endings: futureNames });

// ---- the review record: each item's status and sources
const STATUS = ['draft', 'discussed', 'agreed'];
const rec = (item: string) => record.items?.[item] as { status?: string; sources?: string[] } | undefined;
const badge = (item: string) => {
  const x = rec(item);
  const src = (x?.sources ?? []).map((k) => [record.sources?.[k]?.group, record.sources?.[k]?.session].filter(Boolean).join(', ') || k);
  return `<span class="badge st-${x?.status ?? 'none'}">${esc(x?.status ?? 'no status')}</span>${src.length ? ` <span class="small">from ${esc(src.join('; '))}</span>` : ''}`;
};
const recordCounts = (prefix: string, ids: string[]) => {
  const n: Record<string, number> = {};
  for (const id of ids) { const s = rec(`${prefix} ${id}`)?.status ?? 'no status'; n[s] = (n[s] ?? 0) + 1; }
  return [...STATUS, 'no status'].filter((s) => n[s]).map((s) => `${n[s]} ${s}`).join(', ');
};

// ---- helpers
const esc = (s: unknown) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pct = (p: number) => `${Math.round(p * 100)}%`;
const word = (p: number) => (p >= 1 ? 'certain, no roll' : oddsWords.find((o) => p <= o.max)!.label);
const CERTAIN = M.params.certain === true; // certain mode: no chances to show or warn about
const size = (x: number) => (Math.abs(x) < 0.25 ? ' a little' : Math.abs(x) >= 0.75 ? ' a lot' : '');
const said = (k: number, v: number) => `${dials[k].name} ${v > 0 ? 'rises' : 'falls'}${size(v)} (${v > 0 ? '+' : ''}${fmt(Math.round(v * 100) / 100)})`;
const missing = (what: string) => `<span class="miss">No ${what} yet</span>`;

const summary: string[] = [];
let warnCount = 0;
const sections: string[] = [];
const order = [...Object.values(decisions).filter((d) => d.type !== 'event').sort((a, b) => a.era - b.era || a.id.localeCompare(b.id)),
  ...Object.values(decisions).filter((d) => d.type === 'event').sort((a, b) => a.id.localeCompare(b.id))];

for (const d of order) {
  const id = d.id, isEvent = d.type === 'event';
  const warns: string[] = [];
  const labs = Object.keys(d.options), bestBy = B.best[id] ?? null;
  const share = bestBy ? bestBy[GOAL] : null;
  for (const w of B.warnings) if (w.startsWith(`${id} `)) warns.push(w);
  if (share) for (const l of labs) if (share[l] >= 0.8) warns.push(`Option ${l} is the best choice for reaching ${goalName} in ${pct(share[l])} of the world states where this ${isEvent ? 'event' : 'debate'} comes up.`);
  let missingLines = 0;
  const opts = (labs as Label[]).map((lab) => {
    const o = d.options[lab];
    const chances = (['start', 'tense', 'cooperative'] as const).map((w) => [w, E.oddsFor(W[w], o.chance, o.role)] as const);
    if (!CERTAIN) for (const [w, p] of chances) {
      if (p >= 1) { warns.push(`Option ${lab} is certain (no roll).`); break; }
      if (p < 0.1 || p > 0.9) warns.push(`Option ${lab} has a ${pct(p)} chance in the ${w} world.`);
    }
    const outs = (OUTS as readonly Outcome[]).filter((out) => o.outcomes?.[out]).map((out) => {
      const t = o.outcomes[out];
      for (const k of ['headline', 'story', 'legacy']) if (!t[k]?.trim?.()) missingLines++;
      const lines = linesOf(t.effects, dial, `${id} ${lab} ${out}`, M.params.scales?.effects);
      const cond = o.condition ? dial(o.condition, id) : null;
      const after = E.applyEffects(W.start, lines, cond, o.role, out);
      const applied = after.map((x, i) => [i + 1, x - W.start[i]] as [number, number]).filter(([, v]) => Math.abs(v) >= 0.005);
      return `<div class="out out-${out}">
        <p class="kind">${out === 'success' && o.chance >= 1 ? 'Result' : out[0].toUpperCase() + out.slice(1)}</p>
        <p class="head">${t.headline ? esc(t.headline) : missing('headline')}</p>
        <p>${t.story ? esc(t.story) : missing('story')}</p>
        <p class="legacy">${t.legacy ? esc(t.legacy) : missing('legacy line')}</p>
        ${t.sets?.length ? `<p class="small">Sets: ${t.sets.map(esc).join(', ')}</p>` : ''}
        ${(t.extra ?? []).map((x: any) => `<p class="small">Extra line when ${esc(JSON.stringify(x.when))}: ${esc(x.text)}</p>`).join('')}
        <p class="small strong">Written effects</p>
        <ul>${lines.length ? lines.map(([k, v]) => `<li>${esc(said(k, v))}</li>`).join('') : '<li>Nothing changes</li>'}</ul>
        <p class="small strong">In the start world, after the rules</p>
        <ul>${applied.length ? applied.map(([k, v]) => `<li>${esc(said(k, v))}</li>`).join('') : '<li>Nothing changes</li>'}</ul>
      </div>`;
    }).join('');
    return `<div class="opt">
      <h3><span class="lab">${esc(lab)}</span> ${esc(o.label)}</h3>
      <p class="small">Backed by ${esc(o.backers)}. ${esc(o.case)}${o.price ? ` <em>Price: ${esc(o.price)}</em>` : ''}</p>
      <p class="chances">${CERTAIN ? '<span>Certain mode: no dice; it turns out as its success.</span>' : chances.map(([w, p]) => `<span><b>${w}</b> ${pct(p)} · ${word(p)}</span>`).join('')}
        <span class="small">written chance ${fmt(o.chance)}, half win share ${fmt(o.partial_share ?? 0.4)}${o.condition ? `, gains weaker when ${esc(o.condition)} is low` : ''}</span></p>
      ${bestBy ? `<p class="small">Best choice for reaching: ${Object.keys(bestBy).map((f) => `${esc(futureNames[f])} ${pct(bestBy[f][lab] ?? 0)}`).join(' · ')} (of the world states where it comes up).</p>` : ''}
      <p class="small">Review: ${badge(`option ${id}.${lab}`)}</p>
      <div class="outs">${outs}</div>
    </div>`;
  }).join('');
  if (missingLines) warns.push(`${missingLines} line(s) missing (headlines, stories or legacy lines).`);
  const uniq = [...new Set(warns)];
  warnCount += uniq.length;
  if (uniq.some((w) => w.includes('best choice'))) summary.push(`<a href="#${id}">${id}</a>`);
  const look = d.second_look;
  sections.push(`<section id="${id}" class="dec">
    <p class="meta">${id} · ${isEvent ? `Event (${esc(d.kindLabel)})` : `Debate, round ${d.era}`}${d.trend ? ` · ${esc(trends[d.trend] ?? d.trend)}` : ''} · <code>content/decisions/${id}.yaml</code> · ${badge(`${isEvent ? 'event' : 'decision'} ${id}`)}</p>
    <h2>${esc(isEvent ? d.title : d.ask)}</h2>
    <p>${esc(isEvent ? d.setup : d.why)}</p>
    ${isEvent ? `<p class="small">${esc(d.shock)}</p>` : d.news?.text ? `<p class="small">In the news: ${esc(d.news.text)} (${esc(d.news.source)}${d.news.thin ? ', thin evidence' : ''})</p>` : ''}
    <details class="prompts"><summary>To discuss</summary><ul>${(PROMPTS[CERTAIN ? 'certain' : 'dice'] ?? []).concat(PROMPTS.always ?? []).map((q: string) => `<li>${esc(q)}</li>`).join('')}</ul></details>
    ${look ? `<p class="small">Second look after ${look.after} (a half win counts as b, a failure as c): ${Object.entries<any>(look.earlier_choice).map(([k, m]) => `earlier ${k}: option a effects ×${m.option_a_gains}, chance ${m.option_a_chance >= 0 ? '+' : ''}${m.option_a_chance}; option c costs ×${m.option_c_costs}`).join(' · ')}. Chances below are before this.</p>` : ''}
    ${uniq.length ? `<ul class="warn">${uniq.map((w) => `<li>${esc(w)}</li>`).join('')}</ul>` : ''}
    ${opts}
  </section>`);
}

const nav = order.map((d) => `<a href="#${d.id}">${d.id}</a>`).join(' ');
const html = `<!doctype html>
<html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Decision review</title>
<style>
:root { --bg: #F4F6F8; --card: #FFFFFF; --ink: #13202D; --ink2: #475A6D; --line: #D3DCE5; --good: #16704A; --warn: #8F540A; --bad: #A82E2E; --tint: #FFF4E0; }
@media (prefers-color-scheme: dark) { :root { --bg: #0D1520; --card: #162331; --ink: #E8EEF4; --ink2: #9DADBE; --line: #2B3C4F; --good: #4CC795; --warn: #E8AA4E; --bad: #F28080; --tint: #2A2416; } }
* { box-sizing: border-box; } body { margin: 0; background: var(--bg); color: var(--ink); font: 15px/1.5 system-ui, sans-serif; }
main { max-width: 1100px; margin: 0 auto; padding: 16px; } h1 { font-size: 24px; } h2 { font-size: 19px; margin: 4px 0 8px; } h3 { font-size: 16px; margin: 0 0 4px; }
.dec { background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 16px; margin: 16px 0; }
.meta, .small { color: var(--ink2); font-size: 13px; } .strong { font-weight: 600; margin-bottom: 0; } code { font-size: 12px; }
.opt { border-top: 1px solid var(--line); padding-top: 12px; margin-top: 12px; } .lab { display: inline-block; width: 22px; text-align: center; border-radius: 6px; background: var(--ink); color: var(--card); margin-right: 6px; }
.chances { display: flex; flex-wrap: wrap; gap: 6px 14px; align-items: baseline; } .chances span b { text-transform: capitalize; }
.outs { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 10px; }
.out { border: 1px solid var(--line); border-radius: 10px; padding: 10px; } .out p { margin: 4px 0; } .out ul { margin: 2px 0 6px; padding-left: 18px; font-size: 13px; }
.out-success { border-left: 4px solid var(--good); } .out-partial { border-left: 4px solid var(--warn); } .out-failure { border-left: 4px solid var(--bad); }
.kind { font-size: 12px; text-transform: uppercase; letter-spacing: .04em; color: var(--ink2); } .head { font-weight: 650; } .legacy { font-style: italic; }
.badge { font-size: 12px; border-radius: 6px; padding: 0 6px; border: 1px solid var(--line); } .st-agreed { color: var(--good); } .st-discussed { color: var(--warn); } .st-draft, .st-none { color: var(--ink2); }
.prompts { margin: 8px 0; font-size: 14px; } .prompts summary { cursor: pointer; color: var(--ink2); }
.miss { color: var(--warn); font-style: normal; font-weight: 400; font-size: 13px; } .warn { background: var(--tint); border-radius: 8px; padding: 8px 8px 8px 28px; margin: 8px 0; font-size: 14px; }
nav { line-height: 2; word-spacing: 4px; } a { color: inherit; }
</style></head><body><main>
<h1>Decision review</h1>
<p class="small">Made by <code>npm run review:sheet</code> from <code>content/decisions/</code> and <code>model/rules.yaml</code>. Worlds: the start; a tense world and a cooperative world (the start with the tension categories at 1.6 or at 3.6). "Best choice" comes from ${GAMES} random games: at each debate or event met, which option most improves the chance of reaching ${esc(goalName)}.</p>
<p class="small">How written effects become changes (the rules in model/rules.yaml): gains are multiplied by the world's mood, from ×${M.params.moodGain.min} to ×${M.params.moodGain.max}${(() => { const f = Object.entries(M.params.optionRoles).filter(([, r]) => r.moodFree).map(([k]) => k); return f.length ? ` (not for options with the role ${f.join(' or ')})` : ''; })()}; costs apply as written; gains to the trust-feedback categories also raise trust; a failure of an option with the role ${Object.entries(M.params.optionRoles).filter(([, r]) => r.failPenalty).map(([k]) => k).join(' or ') || '(none)'} also costs ${M.params.fail_trust} trust; a condition weakens gains when its category is low.</p>
<p><b>${warnCount}</b> warning(s). Best choice in nearly every world: ${summary.join(', ') || 'none'}.</p>
<section class="dec"><h2>The whole game</h2>
<p class="small strong">Balance (${GAMES} games with random choices, and games aiming for each ending; <code>npm run check:balance</code>)</p>
<ul>${B.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>
${B.warnings.filter((w) => !order.some((d) => w.startsWith(`${d.id} `))).map((w) => `<p class="warn">${esc(w)}</p>`).join('')}
<p class="small strong">Review status (<code>review/sources.yaml</code>, from the templates)</p>
<ul><li>Decisions: ${recordCounts('decision', order.filter((d) => d.type !== 'event').map((d) => d.id))}</li>
${order.some((d) => d.type === 'event') ? `<li>Events: ${recordCounts('event', order.filter((d) => d.type === 'event').map((d) => d.id))}</li>` : ''}
<li>Options: ${recordCounts('option', order.flatMap((d) => Object.keys(d.options).map((l) => `${d.id}.${l}`)))}</li>
<li>Endings: ${recordCounts('ending', Object.keys(futureNames))}</li></ul>
</section>
<nav>${nav}</nav>
${sections.join('\n')}
</main></body></html>
`;
// 2042's page stays at review/decisions.html; another game's goes in review/<game>/.
const out = join(ROOT, 'review', ...(GAME === 'seat-2042' ? [] : [GAME]), 'decisions.html');
mkdirSync(join(out, '..'), { recursive: true });
writeFileSync(out, html);
console.log(`Wrote ${relative(ROOT, out)}: ${order.length} decisions, ${warnCount} warning(s). Best choice in nearly every world: ${summary.length ? summary.map((s) => s.replace(/<[^>]+>/g, '')).join(', ') : 'none'}.`);
