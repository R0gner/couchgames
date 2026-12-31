import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import type { ComponentType } from 'preact';
import { account, useAccount, useNamed } from '../../accounts/client/browser';
import { AccountButton, AccountEntry, AccountPage, AccountStart, accountWords, isShown } from '../../accounts/client/view';
import { whatWasSaid } from '../../accounts/client/way';
import { entries } from '../../games/views';
import { ScreenOutside } from '../../lobby/client/elsewhere';
import { LobbyPhone } from '../../lobby/client/phone';
import { gameOf, hasHere, isFar, ownerOf } from '../../lobby/client/state';
import { AWAY } from '../../lobby/company';
import { LobbyTv } from '../../lobby/client/tv';
import { WhichOne } from '../../lobby/client/unclaimed';
import { normalizeCode, type ClientMessage, type ErrorCode, type LobbyView, type Personal, type Unclaimed, type VisitView } from '../protocol';
import { text } from '../texts/index';
import { useAwake } from './awake';
import { Connection, type Hello } from './connection';
import { guardBack, isOurs, setAddress } from './back';
import { isHeld } from './buttons';
import { Button, Cushion, Message } from './parts';
import { change, deviceLanguage, LanguageButton, show } from './language';
import { useFullScreen } from './full';
import { FarWith, JoinName, Near, StartPhone } from './join';
import { useMouse } from './mouse';
import { Phone } from './phone';
import { reloadFor } from './reload';
import { usePads } from './pads';
import { allowSound } from './sound';
import { Sorting } from './sorting';
import { iAmOnly, myself } from './myself';
import { forget, load, save, screenSecret, type SavedSeat } from './store';
import { Backdrop, StartTv, Tv } from './tv';
import { Visit } from './visit';
import { useWarm } from './warm';

type Place = { at: 'start'; /** The game whose page has sent them here */ play?: string } | { at: 'test' } | { at: 'tv'; code: string; far: boolean } | { at: 'phone'; code: string; /** The screen whose code was scanned, if it is not the one for all, or AWAY */ screen?: string; /** Not scanned, so nobody knows where they are */ typed?: boolean; /** They have a laptop and do not see the screen of the others */ apart?: boolean };

const placeOf = (address: string): Place => {
  if (/^#\/?test\/?$/i.test(address)) return { at: 'test' };
  const play = /^#play=([a-z0-9-]+)$/.exec(address)?.[1];
  if (play) return { at: 'start', play: gameOf(play) && play };
  const scanned = /^#([a-z]{4})\.(s\d+|away)$/i.exec(address);
  if (scanned && scanned[2]!.toLowerCase() === AWAY && !isHeld()) return { at: 'phone', code: normalizeCode(scanned[1]!), apart: true };
  if (scanned) return { at: 'phone', code: normalizeCode(scanned[1]!), screen: scanned[2]!.toLowerCase() };
  const kind = /^#(tv|far)-/i.exec(address)?.[1]?.toLowerCase(), code = normalizeCode(address.replace(/^#((tv|far)-)?/i, ''));
  if (code.length !== 4) return { at: 'start' };
  return kind ? { at: 'tv', code, far: kind === 'far' } : { at: 'phone', code };
};
/** What a device shows is said to the page of a game only once */
const visitKey = ({ id, own }: VisitView): string => `${id}${own}`;

/** A phone or a tablet that is held, no TV and no laptop */
const isPhone = () => Math.min(screen.width, screen.height) < 700 && isHeld();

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
  /** Everybody who sits there without a phone. null: not known yet. */
  const [unclaimed, setUnclaimed] = useState<Unclaimed[] | null>(null);
  /** There is a screen for all in this round */
  const [looked, setLooked] = useState(false);
  /** The one of them that it is */
  const [mine, setMine] = useState<Unclaimed | null>(null);
  /** How often this page has come in: after every time the server knows nothing about it any more */
  const [entered, setEntered] = useState(0);
  const [device, setDevice] = useState(deviceLanguage);
  const connection = useRef<Connection | null>(null);
  /** The version of the server, if that is newer than this page */
  const [newer, setNewer] = useState<string | null>(null);
  /** The two cannot talk to each other any more. What runs in its frame does not need them to. */
  const [apartNow, setApart] = useState(false);
  /** In a game, and whether it is on this device */
  const inside = useRef({ any: false, here: false });
  inside.current = { any: !!session?.visit, here: !!session?.visit?.shown };
  // Nobody loses a round because of a new version. Once they are back in the lobby it is loaded.
  useEffect(() => { if (newer !== null && !apartNow && !session?.visit) reloadFor(newer, () => !inside.current.any); }, [newer, apartNow, !session?.visit]);
  /** Only this page knows whether somebody is signed in. The lobby and the games are not told. */
  const me = useAccount(), named = useNamed(me), [said, setSaid] = useState(whatWasSaid), [atAccount, openAccount] = useState(!!said), cameIn = useRef(said === 'in' && place.at !== 'start');
  /** From the page of a game: it is looked at as soon as this device is in a round */
  const wanted = useRef<string | undefined>(undefined);
  /** The same, until the phone of the host shows it */
  const [opens, setOpens] = useState<string | undefined>(undefined);
  const plays = !!(session?.visit || session?.game);
  // Whoever comes back from Google in the middle of a game is in the game, and stays in the lobby after it
  useEffect(() => { if (plays) { setSaid(null); openAccount(false); } }, [plays]);
  /** Who this phone was, to be that again after somebody has taken it out of the round */
  const was = useRef<{ code: string; name: string; look: string; at?: string } | null>(null);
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

  /** lost: this phone had a seat there */
  const connect = useCallback((hello: Hello, lost = false): void => {
    connection.current?.close();
    setError(null);
    setBusy(true);
    const coming = hello.t === 'resume';
    let sits = false;
    if (coming) setFresh(false);
    connection.current = new Connection(hello, {
      joined: (code, token) => {
        setBusy(false);
        // Who sat there before is asked again the next time
        setUnclaimed(null);
        setMine(null);
        setEntered((n) => n + 1);
        if (token) { save('seat', { code, token, at: Date.now() } satisfies SavedSeat); setAddress(`#${code}`); setPlace({ at: 'phone', code }); }
        else { const far = hello.t === 'watch' && !!hello.far; setAddress(`#${far ? 'far' : 'tv'}-${code}`); setPlace({ at: 'tv', code, far }); }
        // The server listens to a TV and to the host
        if (wanted.current) connection.current?.send({ t: 'focus', game: wanted.current });
        setOpens(wanted.current);
        wanted.current = undefined;
        guardBack();
      },
      state: (s, v) => {
        const me = s.players.find((p) => p.id === s.you);
        // Signed in, and the figure of their account was free: there is nothing to choose
        if (me && !sits && account.me.in && me.look === myself().look) setFresh(false);
        sits ||= !!me;
        if (me) was.current = { code: s.code, name: me.name, look: me.look, at: s.phones[me.id] ?? undefined };
        setSession(s); setView(v);
      },
      who: (people, screen) => {
        setBusy(false); setLooked(screen); setUnclaimed(people);
        // Nobody can see a screen that is not there
        if (!screen && !isPhone()) setPlace((p) => (p.at === 'phone' && p.typed ? { ...p, apart: true } : p));
      },
      online: setOnline,
      newer: setNewer,
      error: (code, build) => {
        setBusy(false);
        if (code === 'version' && inside.current.here) { setNewer(build ?? ''); setApart(true); return; }
        if (code === 'version' && reloadFor(build)) { setOnline(false); return; }
        // Only the button brings them back, and not a page that is loaded again
        if (code === 'removed') { forget('seat'); setSession(null); setAddress(''); }
        if (code === 'lost') {
          forget('seat');
          setSession(null);
          // The round may still be there, only this seat is not: then they are asked again who they are
          const to = placeOf(location.hash);
          if (coming && to.at === 'phone') { setUnclaimed(null); setMine(null); connect({ t: 'who', code: to.code, at: to.screen }, true); return; }
          setError(coming ? 'gone' : 'lost');
          return;
        }
        setError(lost && code === 'notFound' ? 'gone' : code);
      },
    });
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('tv', onTv);
  }, [onTv]);

  useMouse(onTv);
  useFullScreen();
  useWarm(session && !session.visit ? session.framed.join() : '');

  const ask = useCallback((code: string, at?: string): void => { setUnclaimed(null); setMine(null); connect({ t: 'who', code, at }); }, [connect]);
  usePads(onTv && !!session, entered, connection);

  /** game: open on the shelf from the start */
  const begin = (game?: string): void => { wanted.current = game; connect({ t: 'create', screen: screenSecret(), language: device, old: /[?&]old\b/.test(location.search) }); };
  useEffect(() => {
    const go = (): void => {
      const to = placeOf(location.hash);
      // From one round into another: nothing of the one before can be tapped any more
      setSession(null);
      setPlace(to);
      const seat = load<SavedSeat>('seat');
      wanted.current = to.at === 'start' ? to.play : undefined;
      switch (to.at) {
        case 'tv': connect({ t: 'watch', code: to.code, far: to.far, screen: screenSecret() }); return;
        case 'phone': if (to.apart) return; if (seat && seat.code === to.code) connect({ t: 'resume', token: seat.token }); else ask(to.code, to.screen); return;
        // Opened the page again without the code: back to the seat of this evening
        case 'start':
          if (to.play && !isPhone()) { begin(to.play); return; }
          if (isPhone() && seat && Date.now() - seat.at < 6 * 3600_000) connect({ t: 'resume', token: seat.token });
      }
    };
    go();
    // Another address in the same tab: nothing of what was there before stays on top
    const changed = (): void => { if (!isOurs()) { setSaid(null); openAccount(false); go(); } };
    window.addEventListener('hashchange', changed);
    return () => window.removeEventListener('hashchange', changed);
  }, [connect]);

  const reset = (): void => {
    connection.current?.close();
    connection.current = null;
    setSession(null);
    setError(null);
    setBusy(false);
    setUnclaimed(null);
    setAddress('');
    setPhone(isPhone());
    setPlace({ at: 'start' });
  };
  /** Out of the round and back to the start page. A screen only turns its picture off, the phones stay together. */
  const leaveRound = (): void => { if (session?.you) { connection.current?.send({ t: 'leave' }); forget('seat'); } reset(); };

  const code = place.at === 'phone' && error !== 'notFound' ? place.code : '', apart = place.at === 'phone' && !!place.apart;
  const enter = (code: string, name: string, seat?: string): void => {
    if (!seat) setFresh(true);
    connect({ t: 'join', code, name, seat, at: place.at === 'phone' ? place.screen : undefined, look: myself().look, language: device });
  };
  /** Only their name is missing: first whether they see the screen, and whether they are one of those who sit there already */
  const nameless = !!code && !!unclaimed && !session && !error && !busy && !(place.at === 'phone' && place.typed && looked) && !apart && (!unclaimed.length || !!mine);
  useEffect(() => { if (nameless && named) enter(code, named, mine?.id); }, [nameless, named]);

  /** Who sits in the round with this browser */
  const owner = session?.players.find((p) => p.id === ownerOf(session)), others = session?.players.filter((p) => p !== owner) ?? [];
  const tell = (say: Personal): void => { if (session?.you) connection.current?.send(say); else if (owner) connection.current?.send({ t: 'for', person: owner.id, say }); };
  // Just signed in from their seat: the round calls them what their account does
  useEffect(() => {
    if (!cameIn.current || !me.in || !session) return;
    // Also if nobody has the keyboard: whoever takes it later has not signed in
    cameIn.current = false;
    if (!owner) return;
    const { name, look } = myself();
    if (name && name !== owner.name) tell({ t: 'name', name });
    if (look && look !== owner.look && !others.some((p) => p.look === look)) tell({ t: 'look', look });
  }, [me.in, !!session, owner?.id]);

  if (place.at === 'test') return <TrialPage />;
  if (error && !(error === 'notFound' && !onTv) && !(error === 'gone' && place.at === 'start')) {
    const code = error === 'lost' || error === 'notFound' ? 'gone' : error;
    const retry = (): void => {
      const seat = load<SavedSeat>('seat');
      if (error === 'version') { location.reload(); return; }
      if (error === 'removed') {
        const me = was.current, code = me?.code ?? (place.at === 'phone' ? place.code : ''), name = me?.name || myself().name;
        if (code && name) connect({ t: 'join', code, name, look: me?.look ?? myself().look, at: me?.at, language: device }); else if (code) ask(code); else reset();
        return;
      }
      if (error === 'elsewhere' && seat) { connect({ t: 'resume', token: seat.token }); return; }
      reset();
    };
    return (
      <div class="phone centered">
        <Message picture={<Cushion color={0} mood="sleep" />} title={text.errors[code]}>
          <Button onClick={retry}>{{ version: text.reload, elsewhere: text.here, removed: text.comeBack }[error as string] ?? text.again}</Button>
        </Message>
      </div>
    );
  }

  if (atAccount && isShown(me) && !plays) {
    return <AccountPage me={me} said={said} color={owner?.color} taken={owner && others.map((p) => p.look)} onBack={() => { setSaid(null); openAccount(false); }}
      onChange={({ name, look }) => { if (name) tell({ t: 'name', name }); if (look) tell({ t: 'look', look }); }}
      // A new account takes what this browser knows. A phone knows it already, at a screen it is what they are called in their seat.
      onSignIn={() => { if (onTv && session && owner) iAmOnly({ name: session.unnamed.includes(owner.id) ? '' : owner.name, look: owner.look }); }}
      // The controllers of the others are not theirs. Far away nobody else could help.
      may={(pad) => !session || !onTv || (owner ? hasHere(session, owner.id, 'controller', pad) : isFar(session))} />;
  }
  const entry = (Kind: typeof AccountEntry) => isShown(me) && <Kind me={me} onOpen={() => openAccount(true)} />;

  const lost = !online && <div class="offline" role="status">{text.reconnecting}</div>;
  const c = connection.current, old = apartNow ? () => { if (!reloadFor(newer ?? undefined)) location.reload(); } : undefined;
  if (onTv) {
    if (place.at === 'start' && place.play) return <><div class="screen"><Backdrop /></div>{lost}</>;
    if (place.at === 'start') return <StartTv account={entry(AccountStart)} busy={busy} onLanguage={changeLanguage} onNew={begin} onJoin={() => setPhone(true)} />;
    if (session?.visit && c) return session.visit.shown ? <Visit key={visitKey(session.visit)} session={session} kind={isFar(session) ? 'far' : 'tv'} send={(m) => c.send(m)} onGone={reset} old={old} /> : <><ScreenOutside session={session} send={(m) => c.send(m)} />{lost}</>;
    if (session?.asks.length && c) return <><Sorting session={session} send={(m) => c.send(m)} />{lost}</>;
    if (session?.framed.length && c) return <><LobbyTv session={session} sleepy={sleepy} onLanguage={changeLanguage} onLeave={leaveRound}
      account={isShown(me) ? { name: accountWords(me), does: () => openAccount(true) } : undefined} usual={me.in ? myself() : undefined} send={(m) => c.send(m)} />{lost}</>;
    return <>{session && <Tv onLanguage={changeLanguage} sleepy={sleepy} session={session} view={view} />}{lost}</>;
  }
  if (session?.you && c) {
    if (session.visit?.shown) return <Visit key={visitKey(session.visit)} session={session} kind="phone" send={(m) => c.send(m)} onGone={reset} old={old} />;
    const all = {
      session, choose: fresh, onChosen: () => setFresh(false), onLanguage: changeLanguage, send: (m: ClientMessage) => c.send(m),
      onLeave: leaveRound,
    };
    return <>{session.framed.length ? <LobbyPhone {...all} account={entry(AccountButton)} opens={opens} onOpened={() => setOpens(undefined)} /> : <Phone {...all} view={view} />}{lost}</>;
  }
  if (code && !unclaimed && !apart) return <div class="phone">{lost}</div>;
  const watch = (name?: string): void => connect({ t: 'watch', code, far: true, screen: screenSecret(), name, look: myself().look });
  if (code && apart) return <><FarWith busy={busy} named={named ?? ''} onOnly={watch} onPhoneToo={() => watch()} onBack={reset} />{lost}</>;
  if (code && place.at === 'phone' && place.typed && looked) return <><Near onBack={reset} onNear={(near) => {
    if (!near && !isPhone()) { setPlace({ at: 'phone', code, apart: true }); return; }
    const screen = near ? undefined : AWAY;
    setPlace({ at: 'phone', code, screen });
    ask(code, screen);
  }} />{lost}</>;
  if (code && unclaimed!.length && !mine) return (
    <><WhichOne title={text.whichOne} hint={text.whichHint} people={unclaimed!} onPick={(p) => { setMine(p); if (p.named) enter(code, named || p.name, p.id); }} other={text.iAmNew} onOther={() => setUnclaimed([])} />{lost}</>
  );
  // Signed in, or not known yet: they are about to sit down without a question
  if (code) return named !== '' ? <div class="phone">{lost}</div> : <><JoinName busy={busy} onLanguage={changeLanguage} onName={(name) => enter(code, name, mine?.id)} onBack={reset} />{lost}</>;
  return (
    <>
      <StartPhone
        onLanguage={changeLanguage} account={entry(AccountEntry)} wrong={error === 'notFound'} busy={busy} named={named ?? ''} held={isPhone()}
        onCode={(code) => { setAddress(`#${code}`); setPlace({ at: 'phone', code, typed: true }); ask(code, AWAY); }}
        onNew={(name) => { setFresh(true); connect({ t: 'create', name, look: myself().look, language: device }); }}
        onPicture={() => { allowSound(); begin(); }}
        onBack={isPhone() ? undefined : reset}
      />
      {lost}
    </>
  );
}
