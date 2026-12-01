// Developer page: any outcome of any decision, exactly as a player sees it (session 6, Stage A4). Pick a
// decision, an option, an outcome and a world; the world scene then moves from the world before the choice
// to the world after it, beside the real outcome screen. Developer-only text, exempt from the rule that words
// live in content/.
import { render } from 'preact';
import { useEffect, useMemo, useState } from 'preact/hooks';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/newsreader';
import '../styles/base.css';
import '../styles/game.css';
import '../art/art.css';
import './dev.css';
import { content } from '../content/index.ts';
import { makeEngine, model, type ChoiceResult, type Label, type Option, type Outcome } from '../engine/index.ts';
import { reviewWorlds, type WorldId } from '../engine/worlds.ts';
import { Hud, StatusStrip } from '../ui/parts.tsx';
import { WorldView } from '../ui/visuals.tsx';
import { biggestChanges } from '../game/explain.ts';
import { Outcome as OutcomeScreen } from '../ui/screens.tsx';

const D = content.decisions as Record<string, any>;
const IDS = [...Object.values(D).filter((d) => d.type !== 'event').sort((a, b) => a.era - b.era || a.id.localeCompare(b.id)),
  ...Object.values(D).filter((d) => d.type === 'event').sort((a, b) => a.id.localeCompare(b.id))].map((d) => d.id as string);
const WORLDS = reviewWorlds(model);
const WORLD_NAMES: Record<WorldId, string> = {
  start: 'Start of 2027', tense: 'Tense', cooperative: 'Cooperative',
  Steered: 'Profile: Steered', Fortress: 'Profile: Fortress', Hollow: 'Profile: Hollow', Crisis: 'Profile: Crisis',
};
const CAP = model.params.capitalSettings[model.params.capitalSetting];
const CAP_BEFORE = 6; // so a bold success shows a gain and a failure a loss
const q = new URLSearchParams(location.search);

// The options as the engine offers them, in this world (with a second look's earlier choice).
function offer(id: string, world: number[], earlier: string) {
  const e = makeEngine(model, 1), d = D[id];
  e.st.D = world.slice();
  if (d.type === 'event') {
    const ev = model.events[id];
    const before = e.applyShock(world, ev);
    const certain = model.params.certain === true;
    const options: Option[] = ev.options.map((o) => ({ lab: o.label, role: o.role, outcomes: o.outcomes, cond: o.cond, shift: 0, rolls: !certain && o.chance < 1, ps: o.partialShare ?? model.params.partialShare, cost: o.cost ?? 0, p: certain ? 1 : e.oddsFor(before, o.chance, o.role) }));
    return { e, before, options, era: 2 };
  }
  const look = model.cards[id].secondLook;
  if (look && earlier !== 'none') e.st.prior[look.after] = earlier;
  e.startEra(d.era);
  e.st.eraCards = [id]; e.st.steps = [{ t: 'card', i: 0 }]; e.st.si = 0;
  const step = e.current();
  return { e, before: world.slice(), options: step.t === 'card' ? step.options : [], era: d.era };
}

function Page() {
  const [id, setId] = useState(q.get('id') ?? 'N1');
  const [lab, setLab] = useState<Label>((q.get('option') as Label) ?? 'a');
  const [out, setOut] = useState<Outcome>((q.get('outcome') as Outcome) ?? 'success');
  const [world, setWorld] = useState<WorldId>((q.get('world') as WorldId) ?? 'start');
  const [earlier, setEarlier] = useState(q.get('earlier') ?? 'a_success');
  const [run, setRun] = useState(0);
  const d = D[id], o = d.options[lab];
  const outs = (['success', 'partial', 'failure'] as Outcome[]).filter((x) => o.outcomes[x]);
  const outNow = outs.includes(out) ? out : 'success';
  const look = model.cards[id]?.secondLook;

  const { e, res, opt } = useMemo(() => {
    const { e, before, options, era } = offer(id, WORLDS[world], earlier);
    const opt = options.find((x) => x.lab === lab)!;
    const after = e.applyEffects(before, opt.outcomes[outNow]!, opt.cond, opt.role, outNow);
    const capDelta = outNow === 'failure' ? -CAP.fail : outNow === 'partial' ? -CAP.partial : (CAP.winFor ?? []).includes(opt.role) ? Math.min(CAP.start, CAP_BEFORE + CAP.win) - CAP_BEFORE : 0;
    const u = !opt.rolls ? null : outNow === 'success' ? opt.p / 2 : outNow === 'partial' ? opt.p + (1 - opt.p) * opt.ps / 2 : (1 + opt.p + (1 - opt.p) * opt.ps) / 2;
    e.st.era = era; e.st.steps = []; e.st.D = after; e.st.eraStartD = before; e.st.cap = CAP_BEFORE + capDelta;
    if (look && earlier !== 'none') e.st.hist.push({ kind: 'card', id: look.after, lab: earlier[0] as Label, out: (earlier.split('_')[1] ?? 'success') as Outcome, p: 1, rolled: false, auto: false, era: 1 });
    e.st.hist.push({ kind: d.type === 'event' ? 'event' : 'card', id, lab, out: outNow, p: opt.p, rolled: opt.rolls, auto: false, era });
    const res: ChoiceResult = {
      kind: d.type === 'event' ? 'event' : 'card', id, lab, role: opt.role, out: outNow, p: opt.p, ps: opt.ps, u, before, after,
      capDelta, capBefore: CAP_BEFORE, capAfter: CAP_BEFORE + capDelta, lostNow: false, auto: false,
    };
    return { e, res, opt };
  }, [id, lab, outNow, world, earlier, run]);

  // The world first shows the world before the choice, then moves to the world after it, as in the game.
  const [shown, setShown] = useState(res.before);
  useEffect(() => { setShown(res.before); const t = setTimeout(() => setShown(res.after), 500); return () => clearTimeout(t); }, [res]);

  const sel = (v: string, set: (x: any) => void, opts: [string, string][], name: string) => (
    <label class="dev-sel">{name}
      <select value={v} onChange={(ev) => set((ev.target as HTMLSelectElement).value)} data-sel={name.toLowerCase()}>
        {opts.map(([k, t]) => <option key={k} value={k}>{t}</option>)}
      </select>
    </label>
  );
  return (
    <>
      <div class="dev-bar">
        {sel(id, setId, IDS.map((x) => [x, `${x}: ${D[x].type === 'event' ? D[x].title : D[x].ask}`]), 'Decision')}
        {sel(lab, setLab, (['a', 'b', 'c'] as Label[]).map((l) => [l, `${l}: ${d.options[l].label}`]), 'Option')}
        {sel(outNow, setOut, outs.map((x) => [x, x]), 'Outcome')}
        {sel(world, setWorld, Object.entries(WORLD_NAMES), 'World')}
        {look && sel(earlier, setEarlier, Object.keys(d.context).map((k) => [k, `${look.after}: ${k === 'none' ? 'not met' : `option ${k.replace('_', ', ')}`}`]), 'Earlier choice')}
        <button type="button" onClick={() => setRun(run + 1)}>Play the change again</button>
        {/* Written in Stage C; the game's own screens show these from Stage D. */}
        <span class="dev-note" data-dev-text>Headline: {o.outcomes[outNow].headline || 'none yet'} · Legacy: {o.outcomes[outNow].legacy || 'none yet'}{o.outcomes[outNow].sets?.length ? ` · Sets: ${o.outcomes[outNow].sets.join(', ')}` : ''}</span>
        <span class="dev-note">Chance {Math.round(res.p * 100)}%{res.u === null ? ' (certain)' : ''} · capital {res.capBefore} → {res.capAfter}</span>
      </div>
      <div id="layout" data-phase="outcome">
        <header id="left">
          <Hud engine={e} />
          <WorldView D={shown} alt={content.images['world-scene'].alt} focus={biggestChanges(res.before, res.after, 2).map((c) => c.k)} />
          <StatusStrip D={shown} refD={res.before} era={e.st.era} />
        </header>
        <main id="stage"><OutcomeScreen key={`${id}${lab}${outNow}${world}${earlier}${run}`} res={res} engine={e} opt={opt} onNext={() => setRun(run + 1)} /></main>
      </div>
    </>
  );
}

render(<Page />, document.getElementById('app')!);
