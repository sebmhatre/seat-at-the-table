// The error screen (shown instead of a blank page when something breaks).
import { describe, expect, it } from 'vitest';
import { render } from 'preact-render-to-string';
import { content } from '../../src/content/index.ts';
import { ErrorScreen, Failed } from '../../src/ui/error.tsx';

const strip = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

describe('the error screen', () => {
  it('says what happened and offers to try again or start a new game', () => {
    const text = strip(render(<Failed />));
    for (const line of [content.ui.error.heading, content.ui.error.text, content.ui.error.retry, content.ui.labels.newGame]) expect(text).toContain(line);
  });
  it('shows the game when nothing breaks', () => {
    expect(render(<ErrorScreen><p>the game</p></ErrorScreen>)).toBe('<p>the game</p>');
  });
});
