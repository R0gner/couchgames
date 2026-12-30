/** @jsxImportSource preact */
/** While the group is in a game that this device does not show: what they do, and how somebody comes in or out */
import { useState } from 'preact/hooks';
import { useButtons } from '../../frame/client/buttons';
import { Figure } from '../../frame/client/figures';
import { Button, Message } from '../../frame/client/parts';
import { Backdrop, Late } from '../../frame/client/tv';
import { nameOf } from '../../frame/client/visit';
import type { ClientMessage, LobbyView, Seat } from '../../frame/protocol';
import { text } from '../../frame/texts/index';
import { AWAY, companyOf } from '../company';
import { RULES, entry, fit } from '../fits';
import { LeaveBar } from './library/parts';
import { reasonText, text as words } from './library/texts/index';
import { gameOf, isFar } from './state';

interface OutsideProps { session: LobbyView; send(m: ClientMessage): void }

/** The way in for this person, or why there is none */
function In({ session, person, send }: OutsideProps & { person: Seat }) {
  const { id, game, mode, people } = session.visit!, about = gameOf(game)?.description, rests = session.resting.includes(person.id), can = about ? entry(about, mode, companyOf(session), people, person.id, RULES) : 'yes';
  // They had only wanted to watch. Now they want to play.
  const company = companyOf(session), without = { ...company, people: company.people.map((p) => ({ ...p, watches: false })) };
  if (about && can === 'input' && session.watching.includes(person.id) && entry(about, mode, without, people, person.id, RULES) === 'yes') return (
    <Button onClick={() => { send({ t: 'controller', on: true }); send({ t: 'in', visit: id }); }}>{text.playToo}</Button>
  );
  // No room at the moment, but they can say that they want to be in the next one
  if (rests && can !== 'yes') return <Button onClick={() => send({ t: 'rest', on: false })}>{text.comeBackNext}</Button>;
  switch (can) {
    case 'yes': return <Button onClick={() => send({ t: 'in', visit: id })}>{rests ? text.comeBack : text.playToo}</Button>;
    case 'full': return <p>{text.noRoom}</p>;
    // Another device would not help them
    case 'input': if (session.phones[person.id] === AWAY && !about!.modes[mode]?.inputs.includes('phone')) return <p>{words.onlyThere}</p>;
      return <p>{reasonText.full.input({ why: 'input', people: [person.id], needs: about!.modes[mode]?.inputs ?? [] }, [person.name])}</p>;
  }
}

export function PhoneOutside({ session, me, send, onLeave }: OutsideProps & { me: Seat; /** Out of the round */ onLeave(): void }) {
  const { id, game, people } = session.visit!, plays = people.includes(me.id), rests = session.resting.includes(me.id);
  return (
    <div class={`phone centered lb-barred ${rests ? 'lb-resting' : ''}`}>
      <LeaveBar code={session.code} onLeave={onLeave} />
      <Message picture={<Figure look={me.look} color={me.color} mood={plays ? 'happy' : 'wait'} />} title={rests ? text.youRest : (plays ? text.playsThere : text.othersPlay)(nameOf(game))}>
        {rests && <p>{text.othersPlay(nameOf(game))}</p>}
        {plays ? <Button kind="second" onClick={() => send({ t: 'out', visit: id, everybody: false })}>{text.playNoMore}</Button> : <In session={session} person={me} send={send} />}
      </Message>
    </div>
  );
}

/** Why this screen shows nothing although people sit in front of it. Null if nobody far away is the reason. */
function because({ players, visit, ...session }: LobbyView): string | null {
  const about = gameOf(visit!.game)?.description, company = companyOf({ ...session, players: players.filter((p) => visit!.people.includes(p.id)) });
  const far = about && visit!.mode === 'own' ? fit(about, company).apart : [];
  return far.length ? words.modes.because(players.filter((p) => far.includes(p.id)).map((p) => p.name)) : null;
}

export function ScreenOutside({ session, send }: OutsideProps) {
  const { id, game, mode, people } = session.visit!, [asking, ask] = useState(false), why = because(session);
  // In front of the screen for all nobody is brought back from sitting out by a button, at their own one they are
  const all = session.players.filter((p) => !people.includes(p.id) && session.held[p.id]?.some((h) => h.screen === session.screen)), awake = all.filter((p) => !session.resting.includes(p.id));
  const here = awake.length || !isFar(session) ? awake : all;
  useButtons('.elsewhere', () => ask(false));
  return (
    <div class="screen elsewhere">
      <Backdrop />
      {/* With keys: otherwise the button that was pressed becomes one of the answers and keeps the focus */}
      {asking
        ? <Message key="asks" title={text.stopForAll}><Button onClick={() => ask(false)}>{text.goOn}</Button><Button kind="second" onClick={() => send({ t: 'out', visit: id, everybody: true })}>{text.yesStop}</Button></Message>
        : (
          <Message key="says" title={mode === 'own' ? text.ownDevices(nameOf(game)) : (here.length ? text.othersPlay : text.otherScreen)(nameOf(game))}>
            {why && <p>{why}.</p>}
            {here[0] && <In session={session} person={here[0]} send={send} />}
            {!isFar(session) && <Button kind="second" onClick={() => ask(true)}>{text.otherGames}</Button>}
          </Message>
        )}
      <Late code={session.code} />
    </div>
  );
}
