// When something breaks, a plain screen instead of a blank page: what happened, and two ways on. "Try again"
// reloads the page, which resumes the saved game; "Start a new game" clears the save first, in case the save is
// what broke. Its words are in content/ui.yaml (error, and labels.newGame).
import { Component, type ComponentChildren } from 'preact';
import { content } from '../content/index.ts';
import { clearSave } from '../game/session.ts';
import { label } from '../game/format.ts';
import { Btn, Dock } from './parts.tsx';

const restart = () => {
  clearSave();
  history.replaceState(null, '', location.pathname + location.search);
  location.reload();
};

export function Failed() {
  const E = content.ui.error;
  return (
    <div id="layout" data-phase="error" class="no-world">
      <main id="stage">
        <section class="card" data-screen="error" role="alert">
          <h2>{E.heading}</h2>
          <p class="lede">{E.text}</p>
          <Dock>
            <Btn id="retry" onClick={() => location.reload()}>{E.retry}</Btn>
            <Btn id="restart" ghost onClick={restart}>{label('newGame')}</Btn>
          </Dock>
        </section>
      </main>
    </div>
  );
}

// Shows Failed when anything below it throws while drawing the screen.
export class ErrorScreen extends Component<{ children: ComponentChildren }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: unknown) { console.error(error); }
  render() { return this.state.failed ? <Failed /> : this.props.children; }
}
