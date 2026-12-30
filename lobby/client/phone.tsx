/** @jsxImportSource preact */
/** The phone of somebody in the lobby: who they are, and the library */
import type { ComponentChildren } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { useAwake } from '../../frame/client/awake';
import { useBack } from '../../frame/client/back';
import { Connection } from '../../frame/client/connection';
import { Figure, type FigureId } from '../../frame/client/figures';
import { Button, Message } from '../../frame/client/parts';
import { NameForm } from '../../frame/client/join';
import { Choose } from '../../frame/client/choose';
import { iAm, myself } from '../../frame/client/myself';
import { Curtain } from '../../frame/client/visit';
import type { ClientMessage, LobbyView } from '../../frame/protocol';
import { text } from '../../frame/texts/index';
import type { Want } from './library/data';
import { PhoneLibrary } from './library/phone';
import { PadPage } from './controller/page';
import { PhoneOutside } from './elsewhere';
import { AWAY, placeOf } from '../company';
import { gameOf, messageOf, useLibrary } from './state';
import { WhichOne } from './unclaimed';

interface LobbyPhoneProps {
  session: LobbyView;
  /** Has just sat down, so they choose who they want to be */
  choose: boolean;
  onChosen(): void;
  onLanguage(): void;
  send(m: ClientMessage): void;
  onLeave(): void;
  /** Something small beside whatever else is about this person: the way in to sign in. The lobby does not know what it says. */
  account?: ComponentChildren;
  /** From the page of this game */
  opens?: string;
  onOpened(): void;
}
export function LobbyPhone({ session, choose, onChosen, onLanguage, send, onLeave, account, opens, onOpened }: LobbyPhoneProps) {
  useAwake(true);
  const state = useLibrary(session), [at, go] = useState<'library' | 'myself' | 'figures' | 'name' | 'which' | 'leave'>(choose ? 'figures' : 'library');
  /** Tapped, and the server has not answered yet */
  const [opening, setOpening] = useState(''), [wanted, setWanted] = useState<FigureId | null>(null);
  // Alone, and without a screen: nothing is lost, so nobody is asked
  const alone = session.players.length < 2 && !session.screens.length, leave = (): void => { if (alone) onLeave(); else go('leave'); };
  // On the shelf the library looks after it itself
  useBack(at === 'library' ? !!session.visit && !session.visit.pad : !choose, () => { if (at === 'library') leave(); else go('library'); });
  useEffect(() => {
    if (!opening) return;
    const timer = window.setTimeout(() => setOpening(''), 8000);
    return () => window.clearTimeout(timer);
  }, [opening]);
  const me = session.players.find((p) => p.id === session.you), taken = !!wanted && wanted !== me?.look && session.players.some((p) => p.look === wanted);
  // The game is told who cannot do anything yet. The server believes it of everybody who is new.
  const chooses = at === 'figures' || taken, believed = session.choosing.includes(session.you!);
  useEffect(() => { if (chooses !== believed) send({ t: 'choosing', on: chooses }); }, [chooses, believed]);
  if (!me) return null;
  const others = session.players.filter((p) => p.id !== me.id).map((p) => p.look);
  if (at === 'leave') return (
    <div class="phone centered"><Message picture={<Figure look={me.look} color={me.color} mood="happy" />} title={text.leaveAsk}>
      {others.length > 0 && <p>{text.leaveMeans}</p>}
      <Button onClick={() => go('library')}>{text.stay}</Button><Button kind="second" onClick={onLeave}>{text.yesLeave}</Button>
    </Message></div>
  );
  if (at === 'figures') return (
    <Choose mine={me.look} color={me.color} taken={others} onChoose={(look) => {
      // Somebody else has theirs today: another one for this round, and the next time it is theirs again
      const { look: usual } = myself();
      if (!usual || !others.includes(usual)) iAm({ look });
      send({ t: 'look', look });
      setWanted(look);
      go('library');
      onChosen();
    }} />
  );
  // Somebody else was quicker
  if (taken) return (
    <div class="phone centered"><Message picture={<Figure look={me.look} color={me.color} mood="happy" />} title={text.lookTaken}><Button onClick={() => setWanted(null)}>{text.next}</Button></Message></div>
  );
  if (session.visit?.pad) return <PadPage key={session.visit.id} session={session} me={me} send={send} listen={Connection.listen} />;
  if (session.visit) return <PhoneOutside session={session} me={me} send={send} onLeave={leave} />;
  if (opening) return <Curtain tv={false} game={opening} />;
  if (at === 'name') return <NameForm go={text.save} onName={(name) => { send({ t: 'name', name }); go('library'); }}><Button kind="quiet" onClick={() => go('myself')}>{text.back}</Button></NameForm>;
  // Whoever has joined with the phone first and then taken a controller sits there twice
  const myPlace = placeOf(state.company, state.company.people.find((p) => p.id === me.id)!);
  const phoneless = session.players.filter((p) => !(p.id in session.phones) && placeOf(state.company, state.company.people.find((x) => x.id === p.id)!) === myPlace).map((p) => ({ ...p, named: true }));
  if (at === 'which' && phoneless.length) return <WhichOne title={text.whichSeat} people={phoneless} onPick={(p) => { send({ t: 'same', person: p.id }); go('library'); }} other={text.back} onOther={() => go('myself')} />;
  const watches = session.watching.includes(me.id), away = session.phones[me.id] === AWAY;
  const rests = session.resting.includes(me.id);
  if (at === 'myself' || at === 'which') return (
    <div class="phone centered">
      <Message picture={<Figure look={me.look} color={me.color} mood="happy" />} title={me.name}>
        <div class="lb-me">
          <Button kind="second" onClick={() => { send({ t: 'rest', on: !rests }); go('library'); }}>{rests ? text.comeBack : text.rest}</Button>
          <Button kind="second" onClick={() => go('figures')}>{text.changeLook}</Button>
          <Button kind="second" onClick={() => go('name')}>{text.changeName}</Button>
          <Button kind="second" onClick={onLanguage}>{text.otherLanguage}</Button>
          {phoneless.length > 0 && <Button kind="second" onClick={() => go('which')}>{text.haveController}</Button>}
          <Button kind="second" onClick={() => send({ t: 'controller', on: watches })}>{watches ? text.padToo : text.watchOnly}</Button>
          {(away || session.screens.some((s) => !s.far)) && <Button kind="second" onClick={() => send({ t: 'away', on: !away })}>{away ? text.iAmNear : text.iAmAway}</Button>}
          {account}
          <Button kind="second" onClick={leave}>{text.leaveRound}</Button>
          <Button kind="quiet" onClick={() => go('library')}>{text.back}</Button>
        </div>
      </Message>
    </div>
  );
  const wants = (want: Want): void => {
    if (want.t === 'myself') { go('myself'); return; }
    if (want.t === 'leave') { leave(); return; }
    const link = want.t === 'start' && gameOf(want.game)?.link, m = messageOf(want, 'phone');
    if (link) { location.assign(link); return; }
    if (want.t === 'start') setOpening(want.game);
    if (m) send(m);
  };
  return <PhoneLibrary state={state} you={me.id} send={wants} opens={opens} onOpened={onOpened} />;
}
