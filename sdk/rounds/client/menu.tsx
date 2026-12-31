/** The main menu of a game in rounds, what comes after a match, and the ways out */
import type { GameEntry } from '../../../games/views';
import { Figure } from '../../../frame/client/figures';
import { ForAll } from '../../../frame/client/hold';
import { Button, Message } from '../../../frame/client/parts';
import type { Picked } from '../../../frame/client/chosen';
import { Ready } from '../../../frame/client/ready';
import { Backdrop, Couch } from '../../../frame/client/tv';
import type { Leaving } from '../../contract';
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
  return <><ForAll onBegin={onAgain}>{text.again}</ForAll><div class="pair"><Button kind="quiet" onClick={onMenu}>{text.settings}</Button><Button kind="quiet" onClick={onOut}>{text.out}</Button></div></>;
}

/** In the middle of a match. A wrong tap costs nothing, and it is the only question: the lobby does not ask the host once more who else goes. alone: nobody else is in the game. */
export const Stop = ({ isHost, alone, onNo, onMenu, onOut }: { isHost: boolean; alone: boolean; onNo(): void; onMenu(): void; onOut(who: Leaving): void }) => (
  <div class="phone centered rounds-stop">
    <Message title={text.stop}>
      <Button onClick={onNo}>{text.goOn}</Button>
      {isHost && <Button kind="second" onClick={onMenu}>{text.toMenu}</Button>}
      {isHost && !alone
        ? <div class="pair"><Button kind="second" onClick={() => onOut('everybody')}>{text.allStop}</Button><Button kind="second" onClick={() => onOut('me')}>{text.onlyMe}</Button></div>
        : <Button kind="second" onClick={() => onOut('me')}>{text.out}</Button>}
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

/** Only there while somebody moves a mouse. The lobby asks whether they really all want to go. */
export const ScreenOut = ({ onOut }: { onOut(): void }) => <div class="extras rounds-out"><Button kind="quiet" onClick={onOut}>{text.out}</Button></div>;
