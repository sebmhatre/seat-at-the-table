import { render } from 'preact';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/newsreader';
import './styles/base.css';
import './styles/game.css';
import './art/art.css';
import { content } from './content/index.ts';
import { App } from './ui/App.tsx';
import { ErrorScreen, Failed } from './ui/error.tsx';

document.title = content.ui.title;
const root = document.getElementById('app')!;
render(<ErrorScreen><App /></ErrorScreen>, root);
// An error outside drawing (in a button's handler or a timer) also shows the error screen. A ResizeObserver
// notice is harmless and ignored.
const fail = () => render(<Failed />, root);
window.addEventListener('error', (e) => { if (!String(e.message).startsWith('ResizeObserver')) fail(); });
window.addEventListener('unhandledrejection', fail);
