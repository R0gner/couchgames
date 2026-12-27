import { render } from 'preact';
import { App } from './app';
import { deviceLanguage, show } from './language';
import { forget } from './store';
import './style.css';

// For a short time in December 2026 phones have remembered the year of birth. Nothing needs it any more.
forget('born');

show(deviceLanguage());
render(<App />, document.getElementById('app')!);
