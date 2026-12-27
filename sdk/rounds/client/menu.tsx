/** The main menu of a game in rounds, what comes after a match, and the ways out */
import { useState } from 'preact/hooks';
import type { GameEntry } from '../../../games/views';
import { Figure } from '../../../frame/client/figures';
import { Button, Message } from '../../../frame/client/parts';
import { Ready, type Picked } from '../../../frame/client/ready';
import { Backdrop, Couch } from '../../../frame/client/tv';
import type { SessionView } from '../../../frame/protocol';
import { text as frame } from '../../../frame/texts/index';
import { text } from '../texts/index';

const hostOf = (session: SessionView): string => session.players.find((p) => p.id === session.host)?.name ?? '';
const tooFew = (entry: GameEntry, session: SessionView): boolean => session.players.length < (entry.min ?? 1);
/** The one thing that everybody should know before they begin */
function noteOf(entry: GameEntry, session: SessionView): string {
  if (tooFew(entry, session)) return text.needs(entry.min!);
  if (session.renewed) return text.renewed;
  return session.otherwise.length ? frame.stillGerman : '';
}

export function PhoneMenu({ entry, session, you, onStart, onOut }: { entry: GameEntry; session: SessionView; you: string; onStart(picked: Picked): void; onOut(): void }) {
  const me = session.players.find((p) => p.id === you)!, note = noteOf(entry, session);
  if (session.host === you) return <Ready game={entry} note={note} back={text.out} few={tooFew(entry, session)} onStart={onStart} onBack={onOut} />;
  return (
    <div class="phone centered">
      <Message picture={<Figure look={me.look} color={me.color} mood="happy" />} title={entry.name}>
        <p>{text.choosing(hostOf(session))}</p>
        <p>{note || text.soon}</p>
        <Button kind="quiet" onClick={onOut}>{text.out}</Button>
      </Message>
    </div>
  );
}

/** On the phone, below the result */
export function After({ session, isHost, onAgain, onMenu, onOut }: { session: SessionView; isHost: boolean; onAgain(): void; onMenu(): void; onOut(): void }) {
  if (!isHost) return <><p>{text.hostDecides(hostOf(session))}</p><Button kind="quiet" onClick={onOut}>{text.out}</Button></>;
  return <><Button onClick={onAgain}>{text.again}</Button><div class="pair"><Button kind="quiet" onClick={onMenu}>{text.settings}</Button><Button kind="quiet" onClick={onOut}>{text.out}</Button></div></>;
}

/** In the middle of a match. A wrong tap costs nothing. */
export const Stop = ({ isHost, onNo, onMenu, onOut }: { isHost: boolean; onNo(): void; onMenu(): void; onOut(): void }) => (
  <div class="phone centered rounds-stop">
    <Message title={text.stop}>
      <Button onClick={onNo}>{text.goOn}</Button>
      {isHost && <Button kind="second" onClick={onMenu}>{text.toMenu}</Button>}
      <Button kind="second" onClick={onOut}>{text.out}</Button>
    </Message>
  </div>
);

export const ScreenMenu = ({ entry, session }: { entry: GameEntry; session: SessionView }) => (
  <div class="screen rounds-menu">
    <Backdrop />
    <h1>{entry.name}</h1>
    <p>{entry.about}</p>
    <Couch session={session} />
    <p class="lobby-next">{noteOf(entry, session) || text.choosing(hostOf(session))}</p>
  </div>
);

/** Only there while somebody moves a mouse. It takes everybody along, so it asks first. */
export function ScreenOut({ onOut }: { onOut(): void }) {
  const [sure, setSure] = useState(false);
  if (!sure) return <div class="extras rounds-out"><Button kind="quiet" onClick={() => setSure(true)}>{text.out}</Button></div>;
  return <div class="extras"><b>{text.everybody}</b><Button kind="quiet" onClick={onOut}>{text.yes}</Button><Button kind="quiet" onClick={() => setSure(false)}>{text.no}</Button></div>;
}
