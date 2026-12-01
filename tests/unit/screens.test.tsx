// The outcome screen and the story ending (session 6, D1-D3), rendered to HTML without a browser.
import { describe, expect, it } from 'vitest';
import { render } from 'preact-render-to-string';
import { content, fill } from '../../src/content/index.ts';
import { makeEngine, model, type ChoiceResult, type Engine, type FutureId, type Outcome as Out } from '../../src/engine/index.ts';
import { Ending, Outcome } from '../../src/ui/screens.tsx';
import { biggestChanges, momentum, setsUp, turningPoints, whyLines } from '../../src/game/explain.ts';
import { oddsWord } from '../../src/game/format.ts';
import { forcedEnding, type Kind } from '../../src/dev/forced.ts';

const futureNames = Object.values<any>(content.futures).flatMap((f) => [f.name, f.tagline]);
const strip = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ');

// Play seeds until a choice of option a in debate N1 lands on each outcome; return the engine at that outcome.
function outcomeOf(want: Out): { e: Engine; res: ChoiceResult } {
  for (let seed = 1; seed < 500; seed++) {
    const e = makeEngine(model, seed); e.startEra(1); e.current(); e.advance();
    const res = e.choose('a');
    if (res.out === want) return { e, res };
  }
  throw new Error(`no ${want}`);
}

describe('the outcome screen', () => {
  for (const out of ['success', 'partial', 'failure'] as Out[]) {
    it(`shows the ${out} headline, story, changes, reasons, what it sets up and capital`, () => {
      const { e, res } = outcomeOf(out);
      const told = content.decisions.N1.options.a.outcomes[out];
      const html = render(<Outcome res={res} engine={e} onNext={() => {}} />), text = strip(html);
      expect(html).toContain(`data-outcome="${out}"`);
      expect(text).toContain(told.headline);
      expect(text).toContain(told.story);
      for (const c of biggestChanges(res.before, res.after)) expect(text).toContain(strip(c.line).trim());
      expect(html).toContain('data-block="why"');
      expect(text).toContain(fill(content.ui.outcome.whyOdds, { word: oddsWord(res.p), pct: Math.round(res.p * 100) }));
      expect(html).toContain('data-block="sets"'); // N1 is looked back on by R3
      expect(html.match(/class="cl /g)).toHaveLength(5); // the five cluster bars
      for (const n of futureNames) expect(text).not.toContain(n);
      expect(text.toLowerCase()).not.toContain('certain');
    });
  }
  it('says the earlier result changes the later debate only where a debate looks back', () => {
    expect(setsUp('C1', 'a', 'success')).toBeNull();
    expect(setsUp('N1', 'a', 'success')!.line).toBe(content.ui.outcome.setsUpEasier);
    expect(setsUp('N1', 'a', 'failure')!.line).toBe(content.ui.outcome.setsUpHarder);
    expect(setsUp('N1', 'b', 'success')!.line).toBe(content.ui.outcome.setsUpSame);
  });
  it('names the world conditions that moved the chance', () => {
    const { res } = outcomeOf('failure');
    const tense = { ...res, before: res.before.map((x, i) => (i === 0 || i === 11 ? 1.2 : i === 13 ? 1.5 : x)) };
    const lines = whyLines(tense, oddsWord);
    expect(lines).toContain(content.ui.outcome.moodLow);
    expect(lines).toContain(content.ui.outcome.instLow);
  });
  it('writes each big change as words, from one state to the next', () => {
    const before = model.dials.start.slice(), after = before.slice(); after[0] = 4.5;
    const [c] = biggestChanges(before, after);
    expect(c.line).toMatch(new RegExp(`^${content.dials[1].name}: .+ to ${content.dials[1].high}$`));
  });
});

describe('the story ending', () => {
  for (const f of ['Steered', 'Fortress', 'Hollow', 'Crisis'] as FutureId[]) for (const kind of ['clearly', 'leaning', 'between'] as Kind[]) {
    it(`${f}, ${kind}: story, turning points, momentum, then the closest futures`, () => {
      const e = forcedEnding(f, kind), en = e.ending();
      expect([en.nearest, en.kind]).toEqual([f, kind]);
      const html = render(<Ending engine={e} seed={1} onAgain={() => {}} />), text = strip(html);
      const s = content.ending.story[f][kind], names = { name: content.futures[f].name, other: content.futures[en.second].name };
      expect(text).toContain(fill(s.headline, names));
      expect(html).toContain(`data-ending-kind="${kind}"`);
      const order = ['data-block="turning"', 'data-block="heading"', 'class="matches'].map((k) => html.indexOf(k));
      expect(order.every((x, i) => x > 0 && (i === 0 || x > order[i - 1]))).toBe(true);
      expect(text).toContain(content.ending.story.momentum.note);
      expect(html).not.toContain('data-block="epilogue"');
    });
  }
  it('gives a lost seat an epilogue about the autopilot years', () => {
    let e: Engine | null = null;
    for (let seed = 1; seed < 50 && !e?.st.lost; seed++) e = forcedEnding('Crisis', 'clearly', true, seed);
    expect(e!.st.lost).toBe(true);
    const html = render(<Ending engine={e!} seed={1} onAgain={() => {}} />);
    expect(html).toContain('data-block="epilogue"');
    expect(strip(html)).toContain(content.ending.story.lost.heading);
  });
  it('picks the three choices that moved the world most, with their legacy lines, in order', () => {
    const e = forcedEnding('Steered', 'clearly');
    const t = turningPoints(e.st.hist);
    expect(t).toHaveLength(3);
    for (const x of t) expect(x.legacy).toBeTruthy();
    const idx = t.map((x) => e.st.hist.findIndex((h) => h.id === x.id));
    expect(idx).toEqual([...idx].sort((a, b) => a - b));
  });
  it('says the world stays closest to its future when drift does not change which is nearest', () => {
    const m = momentum(forcedEnding('Steered', 'clearly'));
    expect(m.lines.at(-1)).toBe(fill(content.ending.story.momentum.stay, { name: content.futures.Steered.name }));
    for (const l of m.lines) expect(l[0]).toBe(l[0].toUpperCase());
  });
  it('reports momentum as one more era of drift, toward a named future', () => {
    const e = forcedEnding('Crisis', 'clearly');
    const m = momentum(e);
    expect(m.lines.at(-1)).toContain(content.futures[m.toward].name);
    expect(m.change).toBe(content.ending.story.momentum.changeLow);
  });
});
