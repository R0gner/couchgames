import { connect, lobbyLink, type Lobby, type Person } from 'couchgames-sdk';
import { Choosing } from './choosing';
import { draw } from './draw';
import { inputsOf } from './input';
import { begin, join, leave, points, step, type Match } from './rules';
import { texts } from './texts';

/** As in public/couchgame.json */
const ID = 'mygame';
/** Seconds: the end comes by itself while everybody still presses something, so its buttons take nothing before that */
const LATE = 0.8;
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
  const t = texts(lobby.start.shared), inputs = inputsOf(lobby), choosing = new Choosing(), nameOf = (id: string) => lobby.group.people.find((p) => p.id === id)?.name ?? '';
  let match: Match | null = null, id = '', asking = false, over = 0, shown = 0;
  document.documentElement.lang = lobby.start.shared;

  const start = (): void => { if (lobby.group.people.length < 2) return; match = begin(lobby.group.people.map((p) => p.id), Math.random); id = crypto.randomUUID(); asking = false; show(); };
  /** To the page before a match: everybody finds their colour there, and nobody is ready */
  const open = (): void => { match = null; asking = false; choosing.open(); shown = performance.now(); show(); };
  const ask = (on: boolean): void => { asking = on; show(); };
  const button = (text: string, onclick: () => void, disabled = false): HTMLButtonElement => make('button', { textContent: text, onclick, disabled });
  const line = (text: string): HTMLElement => make('p', { textContent: text });

  const person = (p: Person, ...more: Node[]): HTMLElement => make('div', { className: p.here ? '' : 'away' }, make('img', { src: p.picture, alt: '' }), make('span', { textContent: p.name }), ...more);
  /** Everybody has a card of their own. Nothing on it changes its size when they are ready. */
  const card = (p: Person): HTMLElement => {
    const ready = choosing.isReady(p.id), color = make('i', { className: 'color' }), kind = ({ controller: 'Controller', keyboard: 'Keyboard', phone: 'Phone' } as const)[inputs.kindOf(p.id)];
    color.style.background = choosing.colorOf(p.id);
    const e = person(p, color, make('b', { textContent: t('ready') }), make('small', { textContent: t(`take${kind}`) }), make('small', { textContent: t(`change${kind}`), className: 'change' }));
    e.classList.toggle('ready', ready);
    return e;
  };
  /** By name as long as those are few */
  const names = (ids: readonly string[]): string => { if (ids.length > 2) return `${ids.length}`; return ids.length > 1 ? t('and', nameOf(ids[0]!)) + nameOf(ids[1]!) : nameOf(ids[0]!); };

  /** Confirming is the first button, going back the second one. While it asks whether to stop, going back means to keep playing. */
  let choices: (() => void)[] = [];
  const show = (): void => {
    const sheet = (first: [string, () => void, boolean?], second: [string, () => void], ...above: Node[]): void => {
      choices = [first[1], second[1]];
      menu.replaceChildren(...above, make('div', { className: 'buttons' }, button(...first), button(...second)));
      // Pale until they count, see style.css
      if (over) for (const b of menu.querySelectorAll('button')) b.setAttribute('aria-disabled', 'true');
      menu.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus();
    };
    const { people } = lobby.group, few = people.length < 2, { missing } = choosing;
    if (!match) {
      let says = few ? t('few') : t('allReady');
      if (!few && missing.length) says = t('waits', names(missing));
      // A click is enough, but not one that was meant for the page before
      const click = (): void => { if (performance.now() - shown > 500) start(); };
      sheet([t(missing.length ? 'anyway' : 'hold'), click, few], [t('back'), () => lobby.leave()], make('h1', { textContent: t('title'), className: 'name' }), line(t('how')), make('p', {}, t('move'), make('span', { className: 'of-color', textContent: ` ${t('color')}` })), make('div', { className: 'people cards' }, ...people.map(card)), line(says));
      return;
    }
    // Nobody is choosing anything here, so one press is enough, whatever it comes from
    const late = (does: () => void) => (): void => { if (!over) does(); };
    if (match.winner) { sheet([t('again'), late(open)], [t('back'), late(() => lobby.leave())], make('h1', { textContent: t('won', nameOf(match.winner)) }), make('div', { className: 'people' }, ...people.map((p) => person(p)))); return; }
    if (asking) { sheet([t('goOn'), () => ask(false)], [t('stop'), open]); return; }
    choices = [];
    menu.replaceChildren();
  };

  // Whoever comes late plays at once, and nobody waits for somebody who has left
  lobby.on('group', ({ group }) => {
    choosing.group(group.people);
    if (match && !match.winner) {
      for (const p of match.players.slice()) if (!group.people.some((q) => q.id === p.id)) leave(match, p.id);
      for (const p of group.people) if (!match.players.some((q) => q.id === p.id)) join(match, p.id, Math.random);
      if (match.players.length < 2) { open(); return; }
    }
    show();
  });
  // On the page before a match these belong to whoever sits at the keyboard, see src/choosing.ts. Everywhere else to the button that is marked, and only a new press counts.
  for (const way of ['keydown', 'keyup'] as const) addEventListener(way, (e) => { if ((!match || e.repeat) && ['Enter', 'NumpadEnter', 'Space'].includes(e.code)) e.preventDefault(); });

  let last = performance.now();
  const frame = (now: number): void => {
    // After a pause of the browser not everything at once
    const seconds = Math.min(0.05, (now - last) / 1000), presses = inputs.menu(), back = presses.some((p) => p.back);
    last = now;
    if (!lobby.paused) {
      if (over) {
        over = Math.max(0, over - seconds);
        if (!over) for (const b of menu.querySelectorAll('button')) b.removeAttribute('aria-disabled');
      }
      if (!match) {
        const then = choosing.step(presses, seconds, lobby.group.host);
        if (then === 'begin') start();
        else if (then === 'leave') lobby.leave();
        if (presses.some((p) => p.go || p.back || p.turn)) show();
        menu.style.setProperty('--held', `${match ? 0 : choosing.held}`);
      } else if (choices.length) {
        // With keys the browser presses the button that is marked
        if (presses.some((p) => p.go && p.kind !== 'keyboard')) choices[0]!(); else if (back) choices[asking ? 0 : 1]!();
      } else if (back) ask(true);
      if (match && !match.winner && !asking) {
        step(match, inputs.moves(), seconds, Math.random);
        if (match.winner) {
          lobby.result({ match: id, together: false, rounds: 1, points: points(match), winners: [match.winner] });
          over = LATE;
          show();
        }
      }
    }
    draw(match, lobby.group.people, (id) => choosing.colorOf(id));
    requestAnimationFrame(frame);
  };
  // For tests/lobby.spec.ts, which has to find the coins. Not in what is published.
  if (import.meta.env.DEV) Object.assign(window, { match: () => match });
  choosing.group(lobby.group.people);
  open();
  requestAnimationFrame(frame);
  lobby.ready();
}

void connect().then((lobby) => { if (lobby) play(lobby); else alone(); });
