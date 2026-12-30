/** @jsxImportSource preact */
/** The library on the TV of an evening */
import { useEffect, useRef } from 'preact/hooks';
import { useCast, useFull } from '../../frame/client/cast';
import { sit } from '../../frame/client/pads';
import { play } from '../../frame/client/sound';
import type { ClientMessage, LobbyView } from '../../frame/protocol';
import type { Who } from '../../frame/who';
import { iAm } from '../../frame/client/myself';
import { text } from '../../frame/texts/index';
import { BigLibrary, type Extra } from './library/big';
import type { Want } from './library/data';
import { gameOf, isFar, messageOf, ownerOf, useLibrary } from './state';

/** sleepy: the browser does not keep the screen on. */
interface LobbyTvProps { session: LobbyView; sleepy: boolean; onLanguage(): void; /** Back to the start page */ onLeave(): void;
  /** The way in to sign in, and who has done so with this browser: they are at the keyboard. The lobby does not know what it says. */
  account?: Pick<Extra, 'name' | 'does'>; usual?: Who; send(m: ClientMessage): void }
export function LobbyTv({ session, sleepy, onLanguage, onLeave, account, usual, send }: LobbyTvProps) {
  const state = useLibrary(session), cast = useCast(session.code), full = useFull(), count = useRef(session.players.length);
  useEffect(() => {
    if (session.players.length > count.current) play('join');
    count.current = session.players.length;
  }, [session.players.length]);
  const wants = (want: Want): void => {
    const link = want.t === 'start' && gameOf(want.game)?.link, m = messageOf(want, 'screen');
    if (link) { location.assign(link); return; }
    if (want.t === 'join' && want.with === 'controller') { sit(want.pad, send); return; }
    // As on a phone: what somebody types is known here the next time. Once they are signed in it only counts for this round, a friend may be at the keyboard.
    if (want.t === 'name' && !usual && want.person === ownerOf(session)) iAm({ name: want.name });
    if (m) send(m.t === 'sit' ? { ...m, ...usual } : m);
  };
  /** Whoever has this screen for themselves goes with it. Whoever has a phone stays in the round. */
  const leave = (): void => {
    if (isFar(session)) for (const [person, held] of Object.entries(session.held)) if (held.some((h) => h.screen === session.screen)) send({ t: 'for', person, say: { t: 'leave' } });
    onLeave();
  };
  const extras: Extra[] = [{ name: text.otherLanguage, forAll: true, does: onLanguage }, ...(full ? [{ name: text.fullscreen, does: full }] : []), ...(cast ? [{ name: text.cast, does: cast }] : []), ...(account ? [{ ...account, ofKeyboard: true }] : [])];
  return <BigLibrary state={state} device={session.screen ?? ''} send={wants} notice={sleepy && text.plug} extras={extras} onLeave={leave} />;
}
