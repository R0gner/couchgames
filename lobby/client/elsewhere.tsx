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
import { companyOf } from '../company';
import { RULES, entry } from '../fits';
import { reasonText } from './library/texts/index';
import { gameOf, isFar } from './state';

interface OutsideProps { session: LobbyView; send(m: ClientMessage): void }

/** The way in for this person, or why there is none */
function In({ session, person, send }: OutsideProps & { person: Seat }) {
  const { id, game, mode, people } = session.visit!, about = gameOf(game)?.description, can = about ? entry(about, mode, companyOf(session), people, person.id, RULES) : 'yes';
  // They had only wanted to watch. Now they want to play.
  const company = companyOf(session), without = { ...company, people: company.people.map((p) => ({ ...p, watches: false })) };
  if (about && can === 'input' && session.watching.includes(person.id) && entry(about, mode, without, people, person.id, RULES) === 'yes') return (
    <Button onClick={() => { send({ t: 'controller', on: true }); send({ t: 'in', visit: id }); }}>{text.playToo}</Button>
  );
  switch (can) {
    case 'yes': return <Button onClick={() => send({ t: 'in', visit: id })}>{text.playToo}</Button>;
    case 'full': return <p>{text.noRoom}</p>;
    case 'input': return <p>{reasonText.full.input({ why: 'input', people: [person.id], needs: about!.modes[mode]?.inputs ?? [] }, [person.name])}</p>;
  }
}

export function PhoneOutside({ session, me, send }: OutsideProps & { me: Seat }) {
  const { id, game, people } = session.visit!, plays = people.includes(me.id);
  return (
    <div class="phone centered">
      <Message picture={<Figure look={me.look} color={me.color} mood={plays ? 'happy' : 'wait'} />} title={plays ? text.playsThere(nameOf(game)) : text.othersPlay(nameOf(game))}>
        {plays ? <Button kind="second" onClick={() => send({ t: 'out', visit: id, everybody: false })}>{text.playNoMore}</Button> : <In session={session} person={me} send={send} />}
      </Message>
    </div>
  );
}

export function ScreenOutside({ session, send }: OutsideProps) {
  const { id, game, mode, people } = session.visit!, [asking, ask] = useState(false);
  const here = session.players.filter((p) => !people.includes(p.id) && session.held[p.id]?.some((h) => h.screen === session.screen));
  useButtons('.elsewhere', () => ask(false));
  return (
    <div class="screen elsewhere">
      <Backdrop />
      {/* With keys: otherwise the button that was pressed becomes one of the answers and keeps the focus */}
      {asking
        ? <Message key="asks" title={text.stopForAll}><Button onClick={() => ask(false)}>{text.goOn}</Button><Button kind="second" onClick={() => send({ t: 'out', visit: id, everybody: true })}>{text.yesStop}</Button></Message>
        : (
          <Message key="says" title={mode === 'own' ? text.ownDevices(nameOf(game)) : (here.length ? text.othersPlay : text.otherScreen)(nameOf(game))}>
            {here[0] && <In session={session} person={here[0]} send={send} />}
            {!isFar(session) && <Button kind="second" onClick={() => ask(true)}>{text.otherGames}</Button>}
          </Message>
        )}
      <Late code={session.code} />
    </div>
  );
}
