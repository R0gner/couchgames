/** The page that Google sends people back to (signin.html). It takes the token out of the address, hands it to our server and goes on. */
import { deviceLanguage, show } from '../../frame/client/language';
import '../../frame/client/style.css';
import { text } from '../texts/index';
import { account } from './browser';
import { comeBack } from './way';

const back = new URLSearchParams(location.hash.slice(1));
// Before anything else, so that nobody copies it with the address or comes back to it. Chrome still writes it into its history: docs/accounts.md.
history.replaceState(null, '', location.pathname);

// Usually it is gone before anybody could read it
show(deviceLanguage());
window.setTimeout(() => { const title = document.createElement('h1'), page = document.getElementById('app')!; title.textContent = text.moment; page.className = 'phone centered'; page.append(title); }, 800);

const token = back.get('id_token'), state = back.get('state') ?? '', error = back.get('error');
if (token) account.comeIn({ token, state }).then(() => comeBack('in'), () => comeBack('failed'));
else comeBack(error ? (error === 'access_denied' ? 'cancelled' : 'failed') : null);
