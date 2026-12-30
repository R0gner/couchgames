/** What is said about the data as a page of its own (privacy.html), for whoever wants an address for it: Google asks for one */
import { render } from 'preact';
import { useState } from 'preact/hooks';
import { LanguageButton, change, deviceLanguage, show } from '../../frame/client/language';
import '../../frame/client/style.css';
import { text } from '../texts/index';
import { useAccount } from './browser';
import { DataPages } from './view';

function Privacy() {
  const me = useAccount(), [, speak] = useState(deviceLanguage), out = (): void => location.replace('/');
  return <div class="account-alone"><DataPages contact={me.contact} back={text.toStart} onBack={out} /><LanguageButton onChange={() => { const next = change(); show(next); speak(next); }} /></div>;
}
show(deviceLanguage());
render(<Privacy />, document.getElementById('app')!);
