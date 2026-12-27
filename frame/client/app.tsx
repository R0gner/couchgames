import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import type { ComponentType } from 'preact';
import { entries } from '../../games/views';
import { LobbyPhone } from '../../lobby/client/phone';
import { LobbyTv } from '../../lobby/client/tv';
import { normalizeCode, type ClientMessage, type ErrorCode, type LobbyView } from '../protocol';
import { text } from '../texts/index';
import { useAwake } from './awake';
import { Connection, type Hello } from './connection';
import { guardBack, useBack } from './back';
import { Button, Cushion, Message } from './parts';
import { change, deviceLanguage, LanguageButton, show } from './language';
import { useFullScreen } from './full';
import { Join } from './join';
import { useMouse } from './mouse';
import { Phone } from './phone';
import { reloadFor } from './reload';
import { forget, load, save, type SavedSeat } from './store';
import { StartTv, Tv } from './tv';
import { Visit } from './visit';
import { useWarm } from './warm';

type Place = { at: 'start' } | { at: 'test' } | { at: 'tv'; code: string; far: boolean } | { at: 'phone'; code: string };

const placeOf = (address: string): Place => {
  if (/^#\/?test\/?$/i.test(address)) return { at: 'test' };
  const kind = /^#(tv|far)-/i.exec(address)?.[1]?.toLowerCase(), code = normalizeCode(address.replace(/^#((tv|far)-)?/i, ''));
  if (code.length !== 4) return { at: 'start' };
  return kind ? { at: 'tv', code, far: kind === 'far' } : { at: 'phone', code };
};
const setAddress = (hash: string) => history.replaceState(history.state, '', `${location.pathname}${location.search}${hash}`);

/** A phone or a tablet that is held, no TV and no laptop */
const isPhone = () => Math.min(screen.width, screen.height) < 700 && !!window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

/** Trying out what games are made of, without a session. Nothing links here. */
function TrialPage() {
  const [trial, setTrial] = useState<{ Page: ComponentType } | null>(null);
  useEffect(() => { void entries.find((e) => e.trial)?.trial!().then((Page) => setTrial({ Page })); }, []);
  // The words of the page change, and what is being tried begins anew
  const [language, setLanguage] = useState(deviceLanguage);
  return trial && <><trial.Page key={language} /><LanguageButton onChange={() => { const next = change(); show(next); setLanguage(next); }} /></>;
}

export function App() {
  const [place, setPlace] = useState<Place>(() => placeOf(location.hash));
  const [phone, setPhone] = useState(isPhone);
  const [session, setSession] = useState<LobbyView | null>(null);
  const [view, setView] = useState<unknown>(null);
  const [online, setOnline] = useState(true);
  const [error, setError] = useState<ErrorCode | 'gone' | null>(null);
  const [busy, setBusy] = useState(false);
  /** Has just sat down, so they choose who they want to be */
  const [fresh, setFresh] = useState(false);
  const [device, setDevice] = useState(deviceLanguage);
  const connection = useRef<Connection | null>(null);
  const onTv = place.at === 'tv' || (place.at === 'start' && !phone);

  // Everybody reads the TV, so it speaks like the group and not like the laptop below it
  show(place.at === 'tv' && session ? session.language : device);
  const changeLanguage = (): void => {
    const next = change();
    setDevice(next);
    // The server only listens to the host and to a TV
    connection.current?.send({ t: 'language', language: next });
  };

  // From the first screen on until the page is closed, otherwise the laptop goes to sleep in the middle of a game
  const sleepy = useAwake(onTv);

  const connect = useCallback((hello: Hello): void => {
    connection.current?.close();
    setError(null);
    setBusy(true);
    const coming = hello.t === 'resume';
    if (coming) setFresh(false);
    connection.current = new Connection(hello, {
      joined: (code, token) => {
        setBusy(false);
        if (token) { save('seat', { code, token, at: Date.now() } satisfies SavedSeat); setAddress(`#${code}`); setPlace({ at: 'phone', code }); }
        else { const far = hello.t === 'watch' && !!hello.far; setAddress(`#${far ? 'far' : 'tv'}-${code}`); setPlace({ at: 'tv', code, far }); }
        guardBack();
      },
      state: (s, v) => { setSession(s); setView(v); },
      seen: (ids) => save('seen', ids),
      online: setOnline,
      error: (code, build) => {
        setBusy(false);
        if (code === 'version' && reloadFor(build)) { setOnline(false); return; }
        if (code === 'lost') {
          forget('seat');
          // The round may still be there, only this seat is not: then the name is asked again
          setSession(null);
          setError(coming ? 'gone' : 'lost');
          return;
        }
        setError(code);
      },
    });
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('tv', onTv);
  }, [onTv]);

  useMouse(onTv);
  useBack(false, () => undefined);
  useFullScreen();
  useWarm(session && !session.visit ? session.framed.join() : '');

  useEffect(() => {
    const go = (): void => {
      const to = placeOf(location.hash);
      setPlace(to);
      const seat = load<SavedSeat>('seat');
      switch (to.at) {
        case 'tv': connect({ t: 'watch', code: to.code, far: to.far }); return;
        case 'phone': if (seat && seat.code === to.code) connect({ t: 'resume', token: seat.token }); return;
        // Opened the page again without the code: back to the seat of this evening
        case 'start': if (isPhone() && seat && Date.now() - seat.at < 6 * 3600_000) connect({ t: 'resume', token: seat.token });
      }
    };
    go();
    window.addEventListener('hashchange', go);
    return () => window.removeEventListener('hashchange', go);
  }, [connect]);

  const reset = (): void => {
    connection.current?.close();
    connection.current = null;
    setSession(null);
    setError(null);
    setAddress('');
    setPlace({ at: 'start' });
  };

  if (place.at === 'test') return <TrialPage />;
  if (error && !(error === 'notFound' && !onTv) && !(error === 'gone' && place.at === 'start')) {
    const code = error === 'gone' || error === 'lost' || error === 'notFound' ? (onTv ? 'goneTv' : 'gone') : error;
    const retry = (): void => {
      const seat = load<SavedSeat>('seat');
      if (error === 'version') { location.reload(); return; }
      if (error === 'elsewhere' && seat) { connect({ t: 'resume', token: seat.token }); return; }
      reset();
    };
    return (
      <div class="phone centered">
        <Message picture={<Cushion color={0} mood="sleep" />} title={text.errors[code]}>
          <Button onClick={retry}>{{ version: text.reload, elsewhere: text.here }[error as string] ?? text.again}</Button>
        </Message>
      </div>
    );
  }

  const lost = !online && <div class="offline" role="status">{text.reconnecting}</div>;
  const c = connection.current;
  if (onTv) {
    if (place.at === 'start') return <StartTv busy={busy} onLanguage={changeLanguage} onNew={() => connect({ t: 'create', seen: load<string[]>('seen') ?? [], language: device, old: /[?&]old\b/.test(location.search) })}
      onFar={(code) => connect({ t: 'watch', code, far: true })} onPhone={() => setPhone(true)} />;
    if (session?.visit && c) return <Visit key={session.visit.id} session={session} kind={place.at === 'tv' && place.far ? 'far' : 'tv'} send={(m) => c.send(m)} onGone={reset} />;
    if (session?.framed.length && c) return <><LobbyTv session={session} far={place.at === 'tv' && place.far} sleepy={sleepy} onLanguage={changeLanguage} send={(m) => c.send(m)} />{lost}</>;
    return <>{session && <Tv onLanguage={changeLanguage} sleepy={sleepy} session={session} view={view} />}{lost}</>;
  }
  if (session?.you && c) {
    if (session.visit?.key) return <Visit key={session.visit.id} session={session} kind="phone" send={(m) => c.send(m)} onGone={reset} />;
    const all = {
      session, choose: fresh, onChosen: () => setFresh(false), onLanguage: changeLanguage, send: (m: ClientMessage) => c.send(m),
      onLeave: () => { c.send({ t: 'leave' }); forget('seat'); c.close(); setSession(null); },
    };
    return <>{session.framed.length ? <LobbyPhone {...all} /> : <Phone {...all} view={view} />}{lost}</>;
  }
  return (
    <>
      <Join
        onLanguage={changeLanguage}
        code={place.at === 'phone' && error !== 'notFound' ? place.code : ''} wrong={error === 'notFound'} busy={busy}
        onCode={(code) => { setError(null); setAddress(`#${code}`); setPlace(placeOf(`#${code}`)); }}
        onJoin={(code, name) => { save('name', name); setFresh(true); connect({ t: 'join', code, name, look: load<string>('look') ?? undefined, language: device }); }}
        onTv={() => { setPhone(false); setAddress(''); setPlace({ at: 'start' }); }}
      />
      {lost}
    </>
  );
}
