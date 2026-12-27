/** One device of the test lobby: the game in a frame that fills the window, and what the lobby lays over it. Everything is decided by the server. */
import type { DeviceView } from '../wire';
import { button, el, line } from './dom';

const id = decodeURIComponent(location.pathname.split('/').pop()!), place = document.getElementById('game')!, over = document.getElementById('over')!;
let frame: HTMLIFrameElement | null = null, shown = '', drawn = '', view: DeviceView | null = null;
const send = line(`?device=${encodeURIComponent(id)}`, (m) => {
  switch (m.t) {
    case 'device': show(m.view); break;
    case 'say': frame?.contentWindow?.postMessage({ couchgames: 1, ...m.message }, view!.game!.origin); break;
    case 'elsewhere': view = null; frame?.remove(); frame = null; document.title = 'Elsewhere'; over.replaceChildren(sheet('This device is open in another window', '', button('Show it here', () => location.reload()))); break;
    case 'refused': over.append(sheet('That does not work', m.text, button('Close', () => { drawn = ''; if (view) cover(view); }))); break;
    case 'desk': break;
  }
});

const sheet = (title: string, text: string, ...buttons: HTMLElement[]): HTMLElement => el('div', { class: 'sheet' }, el('h1', {}, title), text !== '' && el('p', {}, text), ...buttons);

function show(next: DeviceView): void {
  view = next;
  document.title = `${next.name}: test lobby`;
  const game = next.game, key = game ? `${game.visit} ${game.turn}` : '';
  if (key !== shown) {
    shown = key;
    frame?.remove();
    frame = null;
    if (game) {
      const { allow, sandbox } = document.body.dataset;
      frame = el('iframe', { title: 'The game', allow, sandbox, src: game.src, onload: () => send({ t: 'loaded' }) });
      send({ t: 'opens' });
      place.append(frame);
    }
  }
  if (next.pads) frame?.contentWindow?.postMessage({ couchgamesTestPads: next.pads }, '*');
  cover(next);
}

/** The curtain, the questions and the code for those who come late */
function cover(v: DeviceView): void {
  const now = JSON.stringify([v.game === null, v.name, v.role, v.ready, v.stuck, v.asking]);
  if (now === drawn) return;
  drawn = now;
  const choose = (what: 'stay' | 'me' | 'everybody') => () => send({ t: 'choose', what }), again = button('Try again', () => send({ t: 'again' }));
  const top = (): HTMLElement | null => {
    if (!v.game) return sheet(v.role === 'screen' ? 'In the lobby' : `${v.name} is in the lobby`, '', button('Into the game', () => send({ t: 'enter' })));
    if (v.asking === 'who') return sheet('Who stops?', '', button('Keep playing', choose('stay')), button('Everybody', choose('everybody')), button('Only me', choose('me')));
    if (v.asking === 'everybody') return sheet('Stop for everybody?', '', button('Keep playing', choose('stay')), button('Yes, stop', choose('everybody')));
    if (v.stuck) return sheet('This takes longer than usual', 'The game has said nothing for a while.', again, button('Back to the lobby', choose(v.role === 'screen' ? 'everybody' : 'me')));
    return v.ready ? null : sheet('Opening the game', '');
  };
  const sheetNow = top();
  over.replaceChildren(...[sheetNow, v.game && v.role === 'screen' ? el('div', { class: 'late' }, 'Join: CODE') : null].filter((e): e is HTMLElement => e !== null));
  // Keys belong to the game, unless something lies over it. At the desk there are many games, a click decides there.
  if (!sheetNow && window.top === window) frame?.focus({ preventScroll: true });
}

addEventListener('message', (e: MessageEvent) => {
  if (!frame || e.source !== frame.contentWindow || !view?.game) return;
  const ours = typeof e.data === 'object' && e.data !== null && 'couchgames' in e.data;
  if (e.origin !== view.game.origin) { if (ours) send({ t: 'problem', text: `the game speaks from ${e.origin}, but its address is ${view.game.origin}: the real lobby would not listen` }); return; }
  if (ours) send({ t: 'said', data: e.data });
});
