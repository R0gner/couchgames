import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import type { ComponentType } from 'preact';
import { entries } from '../../games/views';
import { normalizeCode, type ErrorCode, type SessionView } from '../protocol';
import { text } from '../texts/index';
import { useAwake } from './awake';
import { BUILD, Connection, type Hello } from './connection';
import { Button, Cushion, Message } from './parts';
import { change, deviceLanguage, LanguageButton, show } from './language';
import { Join } from './join';
import { Phone } from './phone';
import { forget, load, save, type SavedSeat } from './store';
import { StartTv, Tv } from './tv';

type Place = { at: 'start' } | { at: 'test' } | { at: 'tv'; code: string } | { at: 'phone'; code: string };

const placeOf = (address: string): Place => {
  if (/^#\/?test\/?$/i.test(address)) return { at: 'test' };
  const tv = /^#tv-/i.test(address), code = normalizeCode(address.replace(/^#(tv-)?/i, ''));
  if (code.length !== 4) return { at: 'start' };
  return { at: tv ? 'tv' : 'phone', code };
};
const setAddress = (hash: string) => history.replaceState(null, '', `${location.pathname}${location.search}${hash}`);

/** A phone or a tablet that is held, no TV and no laptop */
const isPhone = () => Math.min(screen.width, screen.height) < 700 && !!window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

/**
 * A page older than the server loads itself again, but only once for each version. The new server is there some seconds before
 * the new pages are, so it waits for them: otherwise it would get the old one again.
 */
function reloadFor(build: string | undefined): boolean {
  try {
    const key = `${BUILD}-${build ?? ''}`;
    if (sessionStorage.getItem('couch.reloaded') === key) return false;
    sessionStorage.setItem('couch.reloaded', key);
  } catch { return false; }
  const until = Date.now() + 40_000;
  const look = async (): Promise<void> => {
    const there = await fetch('version.json', { cache: 'no-store' }).then((r) => r.json() as Promise<{ build: string }>).then((v) => v.build !== BUILD, () => false);
    // index.html is replaced last, right after version.json
    window.setTimeout(() => { if (there || Date.now() > until) location.reload(); else void look(); }, 1000);
  };
  void look();
  return true;
}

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
  const [session, setSession] = useState<SessionView | null>(null);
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
        else { setAddress(`#tv-${code}`); setPlace({ at: 'tv', code }); }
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

  // On the TV nothing keeps the focus after a click, and the mouse pointer disappears once it rests
  useEffect(() => {
    if (!onTv) return;
    const root = document.documentElement;
    let timer = 0;
    const rest = (): void => {
      root.classList.remove('still');
      window.clearTimeout(timer);
      timer = window.setTimeout(() => root.classList.add('still'), 3000);
    };
    // detail is 0 for a click that was made with a key, that one needs the focus
    const drop = (e: MouseEvent): void => {
      if (e.detail && document.activeElement instanceof HTMLElement) document.activeElement.blur();
      window.getSelection()?.removeAllRanges();
    };
    rest();
    document.addEventListener('mousemove', rest);
    document.addEventListener('click', drop);
    return () => {
      window.clearTimeout(timer);
      root.classList.remove('still');
      document.removeEventListener('mousemove', rest);
      document.removeEventListener('click', drop);
    };
  }, [onTv]);

  useEffect(() => {
    const go = (): void => {
      const to = placeOf(location.hash);
      setPlace(to);
      const seat = load<SavedSeat>('seat');
      switch (to.at) {
        case 'tv': connect({ t: 'watch', code: to.code }); return;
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
  if (onTv) {
    if (place.at === 'start') return <StartTv busy={busy} onLanguage={changeLanguage} onNew={() => connect({ t: 'create', seen: load<string[]>('seen') ?? [], language: device })} onPhone={() => setPhone(true)} />;
    return <>{session && <Tv onLanguage={changeLanguage} sleepy={sleepy} session={session} view={view} />}{lost}</>;
  }
  const c = connection.current;
  if (session?.you && c) {
    return (
      <>
        <Phone onLanguage={changeLanguage} choose={fresh} session={session} view={view} send={(m) => c.send(m)} onLeave={() => { c.send({ t: 'leave' }); forget('seat'); c.close(); setSession(null); }} />
        {lost}
      </>
    );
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
