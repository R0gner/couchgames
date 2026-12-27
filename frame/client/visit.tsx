/** A game in a frame that fills the window, and what the lobby lays over it: the curtain, the way out, the code for those who come late. */
import type { ComponentChildren } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { entries } from '../../games/views';
import type { Group, Leaving, Seat, Start } from '../../sdk/contract';
import { COLORS } from '../colors';
import type { ClientMessage, LobbyView } from '../protocol';
import { text } from '../texts/index';
import { language } from '../texts/language';
import { useBack } from './back';
import { GameFrame } from './gameframe';
import { Button, Message } from './parts';
import { pictureOf } from './picture';
import { allowSound, soundReady } from './sound';
import { Backdrop, Late } from './tv';
import './visit.css';

/** tv: the picture for all. far: the same, but somebody has it for themselves. */
export type Kind = 'phone' | 'tv' | 'far';
interface VisitProps { session: LobbyView; kind: Kind; send(m: ClientMessage): void; /** Only this screen goes */ onGone(): void }

export const nameOf = (game: string): string => entries.find((e) => e.id === game)?.name ?? '';

const groupOf = ({ players, visit }: LobbyView): Group => ({
  revision: visit!.revision, host: visit!.host,
  people: players.filter((p) => visit!.people.includes(p.id)).map((p) => ({ id: p.id, name: p.name, color: COLORS[p.color]!, figure: p.look, picture: pictureOf(p.look, p.color), here: p.here })),
});
const seatsOf = ({ you, visit }: LobbyView): Seat[] => (you && visit!.key ? [{ person: you, key: visit!.key, input: 'phone' }] : []);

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

export function Visit({ session, kind, send, onGone }: VisitProps) {
  const visit = session.visit!, now = useRef(session), frame = useRef<HTMLIFrameElement>(null), talk = useRef<GameFrame | null>(null);
  const [ready, setReady] = useState(false), [stuck, setStuck] = useState(false), [asking, setAsking] = useState(false), [turn, setTurn] = useState(0);
  now.current = session;
  const phone = kind === 'phone', decides = phone && visit.host === session.you && visit.people.length > 1;

  const out = (everybody: boolean): void => {
    if (kind === 'far') { onGone(); return; }
    setAsking(false);
    send({ t: 'out', visit: visit.id, everybody: everybody || kind === 'tv' });
  };
  const leave = useRef<(who?: Leaving) => void>(() => undefined);
  // Nobody is asked twice: what a game has asked in the middle of a match it says with `who`
  leave.current = (who) => { if (who || (phone && !decides)) out(who === 'everybody'); else setAsking(true); };
  useBack(true, () => setAsking((on) => !on));

  // Before the browser does anything else: a game says hello only once, and may be there very quickly
  useLayoutEffect(() => {
    const start = (): Start => {
      const s = now.current, v = s.visit!;
      return { t: 'start', visit: v.id, enter: 'menu', mode: 'couch', role: phone ? 'phone' : 'screen', group: groupOf(s), seats: seatsOf(s), language: phone ? language() : v.shared, shared: v.shared };
    };
    const t = new GameFrame(() => frame.current?.contentWindow ?? null, location.origin, {
      start, ready: setReady, stuck: setStuck, leave: (who) => leave.current(who),
      result: ({ match, together, rounds, points, winners }) => send({ t: 'result', visit: visit.id, result: { match, together, rounds, points, winners } }),
    });
    talk.current = t;
    return () => t.close();
  }, []);
  useEffect(() => { talk.current?.group(groupOf(now.current), seatsOf(now.current)); }, [visit.revision, visit.key]);

  const over = asking || stuck;
  useEffect(() => {
    talk.current?.pause(asking);
    // Keys belong to the game, unless something lies over it
    if (ready && !over) frame.current?.focus({ preventScroll: true });
  }, [asking, ready, over]);

  return (
    <>
      <iframe key={turn} ref={frame} class="visit" title={nameOf(visit.game)} src={`/games/${visit.game}/`} allow="autoplay; gamepad" sandbox="allow-scripts allow-same-origin allow-forms allow-pointer-lock" />
      {!ready && !over && <Curtain tv={!phone} game={visit.game} />}
      {!phone && <Late code={session.code} />}
      {!phone && ready && <SoundOffer />}
      {stuck && !asking && (
        <Curtain tv={!phone} game={visit.game}>
          <p>{text.slow}</p>
          <Button onClick={() => { talk.current?.again(); setTurn((n) => n + 1); }}>{text.tryAgain}</Button>
          <Button kind="second" onClick={() => leave.current()}>{text.otherGames}</Button>
        </Curtain>
      )}
      {asking && (
        <div class={`asking ${phone ? 'phone centered' : 'screen'}`}>
          <Message title={kind === 'far' ? text.pictureOff : decides ? text.whoStops : phone ? text.stop : text.stopForAll}>
            <Button ref={(e: HTMLButtonElement | null) => { if (!phone) e?.focus(); }} onClick={() => setAsking(false)}>{text.goOn}</Button>
            {decides && <Button kind="second" onClick={() => out(true)}>{text.everybody}</Button>}
            <Button kind="second" onClick={() => out(!phone)}>{decides ? text.onlyMe : phone ? text.otherGames : text.yesStop}</Button>
          </Message>
        </div>
      )}
    </>
  );
}
