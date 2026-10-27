// Changing a line of text in a content fixture changes what a component shows.
import { describe, expect, it, vi } from 'vitest';
import { render } from 'preact-render-to-string';
import { parse } from 'yaml';

const NEW_TITLE = 'Your seat has gone to someone else';
const NEW_ASK = 'Should the nuclear powers sign a fresh deal on their weapons?';

// The fixture: the real content files, with one line of capital.yaml and one of decisions/N1.yaml changed.
vi.mock('../../src/content/index.ts', async (importOriginal) => {
  const actual: any = await importOriginal();
  const capitalYaml = actual.rawContent['capital.yaml'].replace(/^(\s*lost_title:).*$/m, `$1 ${NEW_TITLE}`);
  const n1Yaml = actual.rawContent['decisions/N1.yaml'].replace(/^ask:.*$/m, `ask: ${NEW_ASK}`);
  return {
    ...actual,
    content: { ...actual.content, capital: parse(capitalYaml).capital, decisions: { ...actual.content.decisions, N1: parse(n1Yaml) } },
  };
});

const { Lost, Debate } = await import('../../src/ui/screens.tsx');
const { makeEngine, model } = await import('../../src/engine/index.ts');
const real: any = (await vi.importActual('../../src/content/index.ts')).content;

describe('components read their words from content', () => {
  it('the lost-seat screen shows the changed title', () => {
    const html = render(<Lost onSee={() => {}} />);
    expect(html).toContain(NEW_TITLE);
    expect(html).not.toContain(real.capital.lost_title);
    expect(html).toContain(real.capital.lost_text); // unchanged lines still show
  });
  it('the debate screen shows the changed question', () => {
    const e = makeEngine(model, 1); e.startEra(1);
    e.current(); e.advance(); // show the era brief, then move on to debate N1
    const step = e.current();
    expect(step.t === 'card' && step.id).toBe('N1');
    const html = render(<Debate step={step as any} onDecide={() => {}} />);
    expect(html).toContain(NEW_ASK);
    expect(html).not.toContain(real.decisions.N1.ask);
  });
});
