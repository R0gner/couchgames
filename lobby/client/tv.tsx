/** @jsxImportSource preact */
/** The library on the TV of an evening */
import { useEffect, useRef } from 'preact/hooks';
import { useCast, useFull } from '../../frame/client/cast';
import { sit } from '../../frame/client/pads';
import { play } from '../../frame/client/sound';
import type { ClientMessage, LobbyView } from '../../frame/protocol';
import { text } from '../../frame/texts/index';
import { BigLibrary, type Extra } from './library/big';
import type { Want } from './library/data';
import { gameOf, messageOf, useLibrary } from './state';

/** sleepy: the browser does not keep the screen on. */
interface LobbyTvProps { session: LobbyView; sleepy: boolean; onLanguage(): void; send(m: ClientMessage): void }
export function LobbyTv({ session, sleepy, onLanguage, send }: LobbyTvProps) {
  const state = useLibrary(session), cast = useCast(session.code), full = useFull(), count = useRef(session.players.length);
  useEffect(() => {
    if (session.players.length > count.current) play('join');
    count.current = session.players.length;
  }, [session.players.length]);
  const wants = (want: Want): void => {
    const link = want.t === 'start' && gameOf(want.game)?.link, m = messageOf(want, 'screen');
    if (link) { location.assign(link); return; }
    if (want.t === 'join' && want.with === 'controller') { sit(want.pad, send); return; }
    if (m) send(m);
  };
  const extras: Extra[] = [{ name: text.otherLanguage, does: onLanguage }, ...(full ? [{ name: text.fullscreen, does: full }] : []), ...(cast ? [{ name: text.cast, does: cast }] : [])];
  return <BigLibrary state={state} device={session.screen ?? ''} send={wants} notice={sleepy && text.plug} extras={extras} />;
}
