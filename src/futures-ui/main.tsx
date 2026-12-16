// AI Futures in the browser (build plan step 6): the page at /futures/. Phone first; on wider screens the map and
// the UK's state sit in a side column (specification 6.1).
import { render } from 'preact';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/newsreader';
import '../styles/base.css';
import './art/art.css';
import './futures.css';
import { loadModel } from './load.ts';
import { App } from './App.tsx';

const m = loadModel();
document.title = m.ui.title;
render(<App m={m} />, document.getElementById('app')!);
