/** The page of a game in rounds: connects lobby, server and the views of the game. */
import { render } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { GameEntry, PhoneProps } from '../../../games/views';
import { bar } from '../../../frame/client/bar';
import { useGame } from '../../../frame/client/game';
import { show } from '../../../frame/client/language';
import { Line } from '../../../frame/client/line';
import { known, pieces, remember } from '../../../frame/client/known';
import { useMouse } from '../../../frame/client/mouse';
import { Button, Cushion, Message } from '../../../frame/client/parts';
import { reloadFor } from '../../../frame/client/reload';
import { keepSound } from '../../../frame/client/sound';
import type { Language } from '../../../frame/content';
import { text as frame } from '../../../frame/texts/index';
import { isLanguage } from '../../../frame/texts/language';
import { connect, type Lobby } from '../../connect';
import type { FromPage, RoundsError, ToPage } from '../protocol';
import { text } from '../texts/index';
import { After, PhoneMenu, ScreenMenu, ScreenOut, Stop } from './menu';
import '../../../frame/client/style.css';
import './rounds.css';

type State = Extract<ToPage, { t: 'state' }>;
const languageOf = (wanted: string): Language => (isLanguage(wanted) ? wanted : 'en');
/** The server draws nothing, and the figures are pictures of some size */
const plain = <G extends { people: { picture: string }[] }>(group: G): G => ({ ...group, people: group.people.map((p) => ({ ...p, picture: 'data:image/none' })) });

/** A strip for the way out, where the phone is larger than what every game fits on: 360 x 560, or 640 wide */
const BAR = 48, SIDE = 64;
const placeOfBar = (): '' | 'top' | 'side' => {
  if (innerWidth > innerHeight) return innerWidth - SIDE >= 640 ? 'side' : '';
  return innerHeight - BAR >= 560 ? 'top' : '';
};
function useBar(): '' | 'top' | 'side' {
  const [place, setPlace] = useState(placeOfBar);
  useEffect(() => {
    // The keyboard makes the page lower, that is no reason for the strip to jump away
    const resized = (): void => { if (!(document.activeElement instanceof HTMLInputElement)) setPlace(placeOfBar()); };
    window.addEventListener('resize', resized);
    return () => window.removeEventListener('resize', resized);
  }, []);
  return place;
}

/** The views are large, on a slow line they would hold up the menus of the other devices. So they wait a moment. In the middle of a match they are wanted at once. */
function useViews(id: string, { game }: State['session']) {
  const [drawn, setDrawn] = useState(false);
  useEffect(() => { const timer = window.setTimeout(() => setDrawn(true), 1500); return () => window.clearTimeout(timer); }, []);
  return useGame(game || drawn ? id : null);
}

function Phone({ lobby, entry, state, send }: { lobby: Lobby; entry: GameEntry; state: State; send(m: FromPage): void }) {
  const { session } = state, views = useViews(entry.id, session), place = useBar(), [stopping, setStopping] = useState(false);
  const you = lobby.seats[0]?.person ?? '', view = state.phones[you], isHost = session.host === you;
  const ended = !session.game || session.over, inside = useRef<HTMLDivElement>(null), strip = ended ? '' : place;
  useLayoutEffect(() => { bar.height = strip === 'top' ? BAR : 0; }, [strip]);
  useEffect(() => { if (ended) setStopping(false); }, [ended]);
  // Nobody else makes the sounds for somebody who has everything on one page
  useEffect(() => (lobby.start.role === 'own' ? keepSound() : undefined), []);
  const out = (): void => lobby.leave(), menu = (): void => send({ t: 'menu' }), again = (): void => send({ t: 'start' });
  // Not in the list any more: the lobby is about to take this page away
  if (!session.players.some((p) => p.id === you)) return <div class="phone" />;
  if (!session.game) return <PhoneMenu entry={entry} session={session} you={you} onStart={(option) => send({ t: 'start', option })} onOut={out} />;
  if (!views || !view) return <div class="phone" />;
  const all: PhoneProps = {
    session: { ...session, you }, view, you, isHost, move: (move) => send({ t: 'move', person: you, move }), again, lobby: menu,
    after: <After session={session} isHost={isHost} onAgain={again} onMenu={menu} onOut={out} />,
  };
  return (
    <>
      {strip && !stopping && <button type="button" class={`rounds-bar ${strip}`} onClick={() => setStopping(true)}><i aria-hidden="true" /><span>{text.out}</span></button>}
      <div ref={inside} class={`rounds-inside ${strip}`}>
        {views.Own && lobby.start.role === 'own' ? <views.Own {...all} picture={state.screen} /> : <views.Phone {...all} />}
      </div>
      {stopping && <Stop isHost={isHost} alone={session.players.length < 2} onNo={() => setStopping(false)} onMenu={menu} onOut={(who) => { setStopping(false); lobby.leave(who); }} />}
    </>
  );
}

function Screen({ lobby, entry, state }: { lobby: Lobby; entry: GameEntry; state: State }) {
  const { session, screen } = state, views = useViews(entry.id, session);
  useMouse(true);
  useEffect(keepSound, []);
  return (
    <>
      {session.game ? views && !!screen && <views.Screen session={session} view={screen} /> : <ScreenMenu entry={entry} session={session} />}
      <ScreenOut onOut={() => lobby.leave()} />
    </>
  );
}

function Rounds({ lobby, entry }: { lobby: Lobby; entry: GameEntry }) {
  const [state, setState] = useState<State | null>(null), [online, setOnline] = useState(true), [error, setError] = useState<RoundsError | null>(null);
  const [, draw] = useState(0), line = useRef<Line<FromPage, ToPage> | null>(null), told = useRef('');
  /** On this connection the server has not heard yet what this device has seen */
  const brings = useRef(false);
  const { role } = lobby.start;

  useEffect(() => {
    const l = new Line<FromPage, ToPage>('/ws?rounds', {
      hello: () => { brings.current = true; return { t: 'enter', game: entry.id, start: { ...lobby.start, group: plain(lobby.group), seats: lobby.seats } }; },
      lost: () => setOnline(false),
      message: (m) => {
        switch (m.t) {
          case 'state':
            setOnline(true);
            setState(m);
            if (brings.current) for (const days of pieces(known())) l.send({ t: 'known', days });
            brings.current = false;
            return;
          case 'seen': remember(m.names, m.day); return;
          case 'error':
            l.close();
            if (m.code === 'version' && reloadFor(m.build)) { setOnline(false); return; }
            setError(m.code);
            return;
          case 'beat': return;
        }
      },
    });
    line.current = l;
    const off = lobby.on('group', ({ group, seats }) => { l.send({ t: 'group', group: plain(group), seats }); draw((n) => n + 1); });
    return () => { off(); l.close(); };
  }, []);

  const there = !!state || !!error;
  useEffect(() => { if (there) lobby.ready(); }, [there]);
  // In the menu and after a match nobody is asked whether they really want to stop. Without a line nobody here knows what the others do.
  const playing = state ? !online || (!!state.session.game && !state.session.over) : null;
  // Before anybody can see it: whoever goes back right then would stop the round for everybody
  useLayoutEffect(() => { if (playing !== null) lobby.playing(playing); }, [playing]);
  // Every device says it, after a reload once more. The lobby counts the first one.
  useEffect(() => {
    const result = state?.result;
    if (!result || told.current === result.match) return;
    told.current = result.match;
    lobby.result(result);
  }, [state]);

  if (error) {
    return (
      <div class="phone centered"><Message picture={<Cushion color={0} mood="sleep" />} title={error === 'version' ? frame.errors.version : text.errors[error]}>
        {error === 'version' ? <Button onClick={() => location.reload()}>{frame.reload}</Button> : <Button onClick={() => lobby.leave()}>{text.out}</Button>}
      </Message></div>
    );
  }
  return (
    <>
      {state && (role === 'screen' ? <Screen lobby={lobby} entry={entry} state={state} /> : <Phone lobby={lobby} entry={entry} state={state} send={(m) => line.current?.send(m)} />)}
      {!online && <div class="offline" role="status">{frame.reconnecting}</div>}
    </>
  );
}

/** Opened without a lobby. A game in rounds needs a group. */
const Alone = () => (
  <div class="phone centered"><Message picture={<Cushion color={1} mood="happy" />} title={text.onlyLobby}><Button onClick={() => location.replace('/')}>{text.toStart}</Button></Message></div>
);

/** The whole page of a game */
export async function run(entry: GameEntry): Promise<void> {
  const lobby = await connect(), root = document.getElementById('app')!;
  if (!lobby) { show(languageOf((navigator.language ?? '').slice(0, 2))); render(<Alone />, root); return; }
  const { role, language, shared } = lobby.start;
  // Everybody reads a screen, so it speaks like the group
  show(languageOf(role === 'screen' ? shared : language));
  document.documentElement.classList.toggle('tv', role === 'screen');
  render(<Rounds lobby={lobby} entry={entry} />, root);
}
