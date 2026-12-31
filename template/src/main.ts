import { connect, lobbyLink, type Lobby } from 'couchgames-sdk';
import { draw } from './draw';
import { inputsOf } from './input';
import { begin, join, leave, points, step, type Match } from './rules';
import { texts } from './texts';

/** As in public/couchgame.json */
const ID = 'mygame';
const menu = document.getElementById('menu')!;
const make = <K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]>, ...children: (Node | string)[]): HTMLElementTagNameMap[K] => {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...children);
  return e;
};

/** Opened directly. This game needs a group, so it only says where to find one. */
function alone(): void {
  const t = texts(navigator.language.slice(0, 2));
  draw(null, []);
  menu.replaceChildren(make('h1', { textContent: t('title') }), make('p', { textContent: t('alone') }), make('a', { className: 'button', href: lobbyLink(ID), textContent: t('lobby') }));
}

function play(lobby: Lobby): void {
  // Everybody looks at this screen, so it is the language of all
  const t = texts(lobby.start.shared), inputs = inputsOf(lobby), nameOf = (id: string) => lobby.group.people.find((p) => p.id === id)?.name ?? '';
  let match: Match | null = null, id = '', asking = false, over = 0;
  document.documentElement.lang = lobby.start.shared;

  const start = (): void => { if (lobby.group.people.length < 2) return; match = begin(lobby.group.people.map((p) => p.id), Math.random); id = crypto.randomUUID(); asking = false; show(); };
  const stop = (): void => { match = null; asking = false; show(); };
  const ask = (on: boolean): void => { asking = on; show(); };
  const button = (text: string, onclick: () => void, disabled = false): HTMLButtonElement => make('button', { textContent: text, onclick, disabled });

  /** Confirming is the first button, going back the second one. While it asks whether to stop, going back means to keep playing. */
  let choices: (() => void)[] = [];
  const show = (): void => {
    const people = make('div', { className: 'people' }, ...lobby.group.people.map((p) => make('div', { className: p.here ? '' : 'away' }, make('img', { src: p.picture, alt: '' }), p.name)));
    const sheet = (first: [string, () => void, boolean?], second: [string, () => void], ...above: Node[]): void => {
      choices = [first[1], second[1]];
      menu.replaceChildren(...above, button(...first), button(...second));
      menu.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus();
    };
    const line = (text: string): HTMLElement => make('p', { textContent: text }), back: [string, () => void] = [t('back'), () => lobby.leave()], few = lobby.group.people.length < 2;
    if (!match) { sheet([t('go'), start, few], back, make('h1', { textContent: t('title') }), line(t('how')), line(few ? t('few') : t('move')), people); return; }
    if (match.winner) { sheet([t('again'), start, few], back, make('h1', { textContent: t('won', nameOf(match.winner)) }), people); return; }
    if (asking) { sheet([t('goOn'), () => ask(false)], [t('stop'), stop]); return; }
    choices = [];
    menu.replaceChildren();
  };

  // Whoever comes late plays at once, and nobody waits for somebody who has left
  lobby.on('group', ({ group }) => {
    if (match && !match.winner) {
      for (const p of match.players.slice()) if (!group.people.some((q) => q.id === p.id)) leave(match, p.id);
      for (const p of group.people) if (!match.players.some((q) => q.id === p.id)) join(match, p.id, Math.random);
      if (match.players.length < 2) match = null;
    }
    show();
  });
  addEventListener('keydown', (e) => { if (e.code === 'Escape' && match && !match.winner) ask(!asking); });

  let last = performance.now();
  const frame = (now: number): void => {
    // After a pause of the browser not everything at once
    const seconds = Math.min(0.05, (now - last) / 1000), { go, back } = inputs.pressed();
    last = now;
    if (!lobby.paused) {
      over = Math.max(0, over - seconds);
      // Whoever still presses something from the match has not chosen anything
      if (!over && choices.length) { if (go) choices[0]!(); else if (back) choices[asking ? 0 : 1]!(); }
      else if (back && match) ask(true);
      if (match && !match.winner && !asking) {
        step(match, inputs.moves(), seconds, Math.random);
        if (match.winner) {
          lobby.result({ match: id, together: false, rounds: 1, points: points(match), winners: [match.winner] });
          over = 1;
          show();
        }
      }
    }
    draw(match, lobby.group.people);
    requestAnimationFrame(frame);
  };
  // For tests/lobby.spec.ts, which has to find the coins. Not in what is published.
  if (import.meta.env.DEV) Object.assign(window, { match: () => match });
  show();
  requestAnimationFrame(frame);
  lobby.ready();
}

void connect().then((lobby) => { if (lobby) play(lobby); else alone(); });
