import { render } from 'preact';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/newsreader';
import './styles/base.css';
import './styles/game.css';
import './art/art.css';
import { content } from './content/index.ts';
import { App } from './ui/App.tsx';

document.title = content.ui.title;
render(<App />, document.getElementById('app')!);
