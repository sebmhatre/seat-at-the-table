// Foundation only: shows the title from content/ui.yaml. Game screens are built in session 2.
import { render } from 'preact';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/newsreader';
import './styles/base.css';
import { content } from './content/index.ts';

function App() {
  return (
    <main>
      <h1>{content.ui.title}</h1>
      <p>{content.ui.subtitle}</p>
    </main>
  );
}

document.title = content.ui.title;
render(<App />, document.getElementById('app')!);
