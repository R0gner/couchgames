/** @jsxImportSource preact */
/** The phone of somebody in the lobby: who they are, and the library */
import { useEffect, useState } from 'preact/hooks';
import { useAwake } from '../../frame/client/awake';
import { useBack } from '../../frame/client/back';
import { Figure, type FigureId } from '../../frame/client/figures';
import { Button, Message } from '../../frame/client/parts';
import { Choose } from '../../frame/client/phone';
import { save } from '../../frame/client/store';
import { Curtain, nameOf } from '../../frame/client/visit';
import type { ClientMessage, LobbyView } from '../../frame/protocol';
import { text } from '../../frame/texts/index';
import type { Want } from './library/data';
import { PhoneLibrary } from './library/phone';
import { gameOf, messageOf, useLibrary } from './state';

interface LobbyPhoneProps {
  session: LobbyView;
  /** Has just sat down, so they choose who they want to be */
  choose: boolean;
  onChosen(): void;
  onLanguage(): void;
  send(m: ClientMessage): void;
  onLeave(): void;
}
export function LobbyPhone({ session, choose, onChosen, onLanguage, send, onLeave }: LobbyPhoneProps) {
  useAwake(true);
  const state = useLibrary(session), [at, go] = useState<'library' | 'myself' | 'figures'>(choose ? 'figures' : 'library');
  /** Tapped, and the server has not answered yet */
  const [opening, setOpening] = useState(''), [wanted, setWanted] = useState<FigureId | null>(null);
  useBack(at === 'myself' || (at === 'figures' && !choose), () => go('library'));
  useEffect(() => {
    if (!opening) return;
    const timer = window.setTimeout(() => setOpening(''), 8000);
    return () => window.clearTimeout(timer);
  }, [opening]);
  const me = session.players.find((p) => p.id === session.you);
  if (!me) return null;
  if (at === 'figures') return <Choose session={session} me={me} onChoose={(look) => { save('look', look); send({ t: 'look', look }); setWanted(look); go('library'); onChosen(); }} />;
  // Somebody else was quicker
  if (wanted && wanted !== me.look && session.players.some((p) => p.look === wanted)) return (
    <div class="phone centered"><Message picture={<Figure look={me.look} color={me.color} mood="happy" />} title={text.lookTaken}><Button onClick={() => setWanted(null)}>{text.next}</Button></Message></div>
  );
  if (session.visit) {
    const { id, game } = session.visit;
    return (
      <div class="phone centered">
        <Message picture={<Figure look={me.look} color={me.color} mood="wait" />} title={text.othersPlay(nameOf(game))}>
          <Button onClick={() => send({ t: 'in', visit: id })}>{text.playToo}</Button>
        </Message>
      </div>
    );
  }
  if (opening) return <Curtain tv={false} game={opening} />;
  if (at === 'myself') return (
    <div class="phone centered">
      <Message picture={<Figure look={me.look} color={me.color} mood="happy" />} title={me.name}>
        <div class="pair"><Button kind="second" onClick={() => go('figures')}>{text.changeLook}</Button><Button kind="second" onClick={onLeave}>{text.changeName}</Button></div>
        <Button kind="second" onClick={onLanguage}>{text.otherLanguage}</Button>
        <Button kind="quiet" onClick={() => go('library')}>{text.back}</Button>
      </Message>
    </div>
  );
  const wants = (want: Want): void => {
    if (want.t === 'myself') { go('myself'); return; }
    const link = want.t === 'start' && gameOf(want.game)?.link, m = messageOf(want);
    if (link) { location.assign(link); return; }
    if (want.t === 'start') setOpening(want.game);
    if (m) send(m);
  };
  return <PhoneLibrary state={state} you={me.id} send={wants} />;
}
