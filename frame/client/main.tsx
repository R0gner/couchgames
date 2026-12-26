import { render } from 'preact';
import { App } from './app';
import { forget } from './store';
import './style.css';

// For a short time in December 2026 phones have remembered the year of birth. Nothing needs it any more.
forget('born');

render(<App />, document.getElementById('app')!);
