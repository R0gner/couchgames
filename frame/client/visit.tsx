/** A game in a frame that fills the window, and what the lobby lays over it: the curtain, the way out, the code for those who come late. */
import type { ComponentChildren } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { nameOfPad, setRemote, watchPads } from '../../lobby/client/library/pads';
import { PadButton } from '../../lobby/client/library/signs';
import { elsewhere, list, pageOf } from '../../lobby/list';
import { pick, type Group, type Leaving, type Role, type Seat, type Start } from '../../sdk/contract';
import { ALLOW, SANDBOX } from '../../sdk/frame';
import { COLORS } from '../colors';
import type { ClientMessage, LobbyView } from '../protocol';
import { text } from '../texts/index';
import { language } from '../texts/language';
import { REST } from '../remote';
import { seatsInFrame, useRelay } from './relay';
import { useBack } from './back';
import { useButtons } from './buttons';
import { Connection } from './connection';
import { GameFrame } from './gameframe';
import { address } from './join';
import { CodeCard, QuietCode, useCode } from './latecode';
import { useActing } from './acting';
import { sit } from './pads';
import { Sorting, useLetGo } from './sorting';
import { PadTaker } from './padtake';
import { Button, Message } from './parts';
import { pictureOf } from './picture';
import { allowSound, soundReady } from './sound';
import { Backdrop } from './tv';
import { isFar, joinLink } from '../../lobby/client/state';
import './visit.css';

/** tv: a screen for all. far: one that somebody has for themselves. */
export type Kind = 'phone' | 'tv' | 'far';
interface VisitProps { session: LobbyView; kind: Kind; send(m: ClientMessage): void; /** Only this screen goes */ onGone(): void; /** The page is too old to go on with the server: loads it again. The game itself still runs. */ old?(): void }

export const nameOf = (game: string): string => { const found = list.find((g) => g.description.id === game); return found ? pick(found.description.name, language()) : ''; };

const groupOf = ({ players, visit }: LobbyView): Group => ({
  revision: visit!.revision, host: visit!.host,
  people: players.filter((p) => visit!.people.includes(p.id)).map((p) => ({ id: p.id, name: p.name, color: COLORS[p.color]!, figure: p.look, picture: pictureOf(p.look, p.color), here: p.here, ...(visit!.choosing.includes(p.id) ? { choosing: true as const } : {}) })),
});
/** As the server knows it, also while it is unplugged or this page was only just loaded */
const nameOfTheirs = ({ held, screen }: LobbyView, person: string): string => held[person]?.flatMap((h) => (h.with === 'controller' && h.screen === screen ? h.name ?? '' : []))[0] ?? '';
/** With what the browser calls their controller: the frame of a game does not see it before something is pressed there */
const seatsOf = (session: LobbyView): Seat[] => seatsInFrame(session.visit!.seats.map((s) => { const padId = typeof s.pad === 'number' ? nameOfPad(s.pad) || nameOfTheirs(session, s.person) : ''; return padId ? { ...s, padId } : s; }));
/** A picture that everybody looks at, or the whole game for whoever is at this device */
const roleOf = ({ visit, you }: LobbyView): Role => (visit!.mode === 'own' || visit!.own ? 'own' : you ? 'phone' : 'screen');

/** Somebody comes in the middle of the game, with a controller that belongs to nobody yet */
function useNewcomers(session: LobbyView, send: (m: ClientMessage) => void): void {
  const { screen, visit, held } = session, takes = !!screen && !session.asks.length && !!list.find((g) => g.description.id === visit!.game)?.description.modes[visit!.mode]?.inputs.includes('controller');
  const taken = useRef<number[]>([]);
  // Whoever was gone when it began has their controller, but no place in the game yet. Whoever sits out does not come in by a button.
  taken.current = Object.entries(held).filter(([who]) => visit!.people.includes(who) || session.resting.includes(who)).flatMap(([, h]) => h).flatMap((h) => (h.with === 'controller' && h.screen === screen ? h.pad : []));
  useEffect(() => (takes ? watchPads(({ pad }) => { if (!taken.current.includes(pad)) sit(pad, send); }) : undefined), [takes]);
}

/** Until there is something to see of the game */
export const Curtain = ({ tv, game, children }: { tv: boolean; game: string; children?: ComponentChildren }) => (
  <div class={`curtain ${tv ? 'screen' : 'phone centered'}`}>
    {tv && <Backdrop />}
    <Message title={nameOf(game)}>{children ?? <p>{text.opening}</p>}</Message>
  </div>
);

/** A page that was hidden for a while, or that nobody has touched yet, may be kept silent by the browser. Any touch helps. */
function SoundOffer() {
  const [silent, setSilent] = useState(0);
  useEffect(() => {
    allowSound();
    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') { setSilent(0); return; }
      if (soundReady()) { setSilent(0); return; }
      allowSound();
      setSilent((n) => n + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);
  // A picture that nobody can touch does not ask for ever
  return silent > 2 && silent < 60 ? <button type="button" class="sound-offer" onClick={() => { allowSound(); setSilent(0); }}>{text.soundOffer}</button> : null;
}

export function Visit({ session, kind, send, onGone, old }: VisitProps) {
  const visit = session.visit!, now = useRef(session), frame = useRef<HTMLIFrameElement>(null), talk = useRef<GameFrame | null>(null);
  const [ready, setReady] = useState(false), [stuck, setStuck] = useState(false), [asking, setAsking] = useState(false), [turn, setTurn] = useState(0);
  now.current = session;
  const phone = kind === 'phone', mine = visit.seats.map((s) => s.person);
  // Whoever has a device for themselves leaves alone, the picture for all takes everybody along
  const single = phone || visit.own || (kind === 'far' && mine.length > 0), decides = single && mine.includes(visit.host) && visit.people.length > mine.length;
  // A laptop far away that one person uses alone has nobody else looking at it
  const atHere = new Set([
    ...mine,
    ...Object.entries(session.held).filter(([, h]) => h.some((x) => x.screen === session.screen)).map(([id]) => id),
    ...Object.entries(session.phones).filter(([, s]) => s === session.screen).map(([id]) => id),
  ]);
  const padsHere = Object.values(session.held).flatMap((h) => h.flatMap((x) => (x.with === 'controller' && x.screen === session.screen ? x.pad : []))), pads = padsHere.length, firstPad = Math.min(...padsHere);
  const alone = kind === 'far' && mine.length === 1 && atHere.size === 1;
  // On a device of their own, or alone at a laptop, nobody comes in by looking at this screen
  const shows = !phone && !visit.own && !alone, { hidden, toggle } = useCode(shows), flip = useRef(toggle);
  flip.current = toggle;
  useNewcomers(session, send);

  const act = useActing(send);

  const out = (everybody: boolean): void => {
    if (old) { old(); return; }
    if (kind === 'far' && !single) { onGone(); return; }
    setAsking(false);
    send({ t: 'out', visit: visit.id, everybody: everybody || !single });
  };
  /** A match is running. The game says so, until then it may be. */
  const running = useRef(true), renew = useRef(old);
  renew.current = old;
  // Nothing is lost between two matches
  useEffect(() => { if (old && !running.current) old(); }, [!!old]);
  const leave = useRef<(who?: Leaving) => void>(() => undefined);
  // Nobody is asked twice: what a game has asked in the middle of a match it says with `who`
  leave.current = (who) => {
    if (who || (single && !decides)) { out(who === 'everybody'); return; }
    // In the menu of a game and after a match nothing is lost. Then another game is meant, and that is always for all.
    if (running.current || (kind === 'far' && !single)) setAsking(true); else out(true);
  };
  useBack(true, () => { if (asking || running.current) setAsking(!asking); else leave.current(); });

  /**
   * Keys belong to the game, unless something lies over it. A page from another address may only choose what has the focus in it
   * while the frame has it, so the frame gets it before the game is told anything, and not after the next picture.
   */
  const covered = useRef(false), asked = useRef(false);
  const hold = (): void => { if (!asked.current) frame.current?.focus({ preventScroll: true }); };

  // Before the browser does anything else: a game says hello only once, and may be there very quickly
  useLayoutEffect(() => {
    const start = (): Start => {
      const s = now.current, v = s.visit!;
      return { t: 'start', visit: v.id, enter: 'menu', mode: v.mode, role: roleOf(s), group: groupOf(s), seats: seatsOf(s), language: roleOf(s) === 'screen' ? v.shared : language(), shared: v.shared };
    };
    const t = new GameFrame(() => frame.current?.contentWindow ?? null, new URL(pageOf(visit.game), location.href).origin, {
      start: () => { hold(); return start(); }, ready: setReady, stuck: setStuck, leave: (who) => leave.current(who), playing: (on) => { running.current = on; if (!on) renew.current?.(); },
      result: ({ match, together, rounds, points, winners }) => send({ t: 'result', visit: visit.id, result: { match, together, rounds, points, winners } }),
      code: () => flip.current(),
    });
    talk.current = t;
    return () => t.close();
  }, []);
  useEffect(() => { talk.current?.group(groupOf(now.current), seatsOf(now.current)); }, [visit.revision, JSON.stringify(seatsOf(session))]);

  // Phones that are controllers here
  const remote = visit.seats.flatMap((s) => (s.pad === null ? s.person : [])).join(), taker = useRef<PadTaker | null>(null);
  useEffect(() => {
    if (kind === 'phone') return;
    const t = new PadTaker((person, state) => {
      setRemote(person, state);
      // On the direct way the server does not see it
      if (state.buttons || state.axes.some((a) => a)) act();
      // What is pressed for a question of the lobby is not for the game
      talk.current?.pad(person, covered.current ? REST : state);
    }, (person, wire) => send({ t: 'wire', person, wire }));
    taker.current = t;
    const stop = Connection.listen((m) => { if (m.person) { if (m.t === 'pad') t.take(m.person, m.pad); else t.wire(m.person, m.wire); } });
    return () => { stop(); t.close(); taker.current = null; };
  }, []);
  useEffect(() => {
    const people = remote.split(',').filter(Boolean);
    taker.current?.only(people);
    return () => people.forEach((p) => setRemote(p, null));
  }, [remote]);

  useRelay(visit.seats, (person, state) => talk.current?.pad(person, state && covered.current ? REST : state));

  const sorting = useLetGo(session.asks.length > 0), over = asking || stuck || sorting;
  const sorts = !phone && pads > 0 && asking ? () => { setAsking(false); send({ t: 'sort' }); } : undefined;
  useButtons(sorting ? null : asking ? '.asking' : stuck ? '.curtain' : null, () => setAsking(false), undefined, sorts);
  useEffect(() => {
    talk.current?.pause(asking || sorting);
    covered.current = over;
    // Whose controller it is, is asked without the keys: the game draws its menu anew meanwhile, and chooses something in it
    asked.current = asking || stuck;
    if (ready) hold();
  }, [asking, sorting, ready, over]);

  return (
    <>
      <iframe key={turn} ref={frame} class="visit" title={nameOf(visit.game)} src={pageOf(visit.game)} allow={ALLOW} sandbox={SANDBOX} />
      {!ready && !over && <Curtain tv={!phone} game={visit.game} />}
      {shows && !hidden && <QuietCode code={session.code} onHide={() => { toggle(); hold(); }} />}
      {!phone && ready && <SoundOffer />}
      {old && !over && <button type="button" class="newer" onClick={old}>{text.newer}</button>}
      {sorting && <Sorting session={session} send={send} />}
      {stuck && !asking && !sorting && (
        <Curtain tv={!phone} game={visit.game}>
          <p>{text.slow}</p>
          <Button onClick={() => { talk.current?.again(); setTurn((n) => n + 1); }}>{text.tryAgain}</Button>
          <Button kind="second" onClick={() => leave.current()}>{text.otherGames}</Button>
        </Curtain>
      )}
      {asking && !sorting && (
        <div class={`asking ${phone ? 'phone centered' : 'screen with-code'}`}>
          <Message title={kind === 'far' && !single ? text.pictureOff : decides ? text.whoStops : single ? text.stop : text.stopForAll}>
            <Button onClick={() => setAsking(false)}>{text.goOn}</Button>
            {decides && <Button kind="second" onClick={() => out(true)}>{text.everybody}</Button>}
            <Button kind="second" onClick={() => out(!single)}>{decides ? (mine.length > 1 ? text.onlyUs : text.onlyMe) : single ? text.otherGames : text.yesStop}</Button>
            {sorts && <Button kind="second" class="aside" tabIndex={-1} onClick={sorts}><PadButton pad={nameOfPad(firstPad)} does="special" /> {text.sort.open}</Button>}
          </Message>
          {!phone && <CodeCard code={session.code} address={address()} link={joinLink(session.code, isFar(session) ? session.screen! : undefined)} hidden={hidden} byKey={!elsewhere.includes(visit.game)} onToggle={shows ? toggle : undefined} />}
        </div>
      )}
    </>
  );
}
