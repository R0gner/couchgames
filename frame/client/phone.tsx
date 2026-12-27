import { useEffect, useState } from 'preact/hooks';
import { entries, type GameEntry } from '../../games/views';
import type { ClientMessage, LobbyView, Seat } from '../protocol';
import { text } from '../texts/index';
import { useGame } from './game';
import { useAwake } from './awake';
import { FIGURES, Figure, type FigureId } from './figures';
import { LanguageButton } from './language';
import { Button, Message, TvIcon } from './parts';
import { Ready } from './ready';
import { save } from './store';
import { Curtain, nameOf } from './visit';

interface PhoneProps { onLanguage(): void; choose: boolean; onChosen(): void; session: LobbyView; view: unknown; send(m: ClientMessage): void; onLeave(): void }

/** Twelve large figures, one tap and it goes on. What somebody else has leaves a gap, so that nothing moves under a finger. */
function Choose({ session, me, onChoose }: { session: LobbyView; me: Seat; onChoose(look: FigureId): void }) {
  return (
    <div class="phone choose">
      <h1>{text.whoAreYou}</h1>
      <div class="figures">
        {FIGURES.map((f) => session.players.some((p) => p.id !== me.id && p.look === f)
          ? <span key={f} />
          : <button key={f} type="button" class={f === me.look ? 'mine' : ''} aria-label={text.figures[f]} aria-pressed={f === me.look} onClick={() => onChoose(f)}><Figure look={f} color={me.color} mood={f === me.look ? 'happy' : 'wait'} /></button>)}
      </div>
    </div>
  );
}

export function Phone({ onLanguage, choose, onChosen, session, view, send, onLeave }: PhoneProps) {
  useAwake(true);
  const game = useGame(session.game);
  const [choosing, setChoosing] = useState(choose);
  const [starting, setStarting] = useState<GameEntry | null>(null);
  /** Tapped, and the server has not answered yet */
  const [opening, setOpening] = useState('');
  const [wanted, setWanted] = useState<FigureId | null>(null);
  const me = session.players.find((p) => p.id === session.you), host = session.players.find((p) => p.id === session.host);
  // What will be played is shown again before the next start
  useEffect(() => setStarting(null), [session.game]);
  useEffect(() => {
    if (!opening) return;
    const timer = window.setTimeout(() => setOpening(''), 8000);
    return () => window.clearTimeout(timer);
  }, [opening]);
  if (!me) return null;
  const isHost = host?.id === me.id;
  if (session.game) {
    if (!game || !view) return <div class="phone" />;
    return (
      <game.Phone session={session} view={view} you={me.id} isHost={isHost} move={(move) => send({ t: 'move', move })}
        again={() => send({ t: 'start', game: session.game! })} lobby={() => send({ t: 'lobby' })} />
    );
  }
  if (choosing) return <Choose session={session} me={me} onChoose={(look) => { save('look', look); send({ t: 'look', look }); setWanted(look); setChoosing(false); onChosen(); }} />;
  if (session.visit) {
    const { id, game: playing } = session.visit;
    return (
      <div class="phone centered">
        <Message picture={<Figure look={me.look} color={me.color} mood="wait" />} title={text.othersPlay(nameOf(playing))}>
          <Button onClick={() => send({ t: 'in', visit: id })}>{text.playToo}</Button>
        </Message>
      </div>
    );
  }
  if (opening) return <Curtain tv={false} game={opening} />;
  // Somebody else was quicker
  const taken = !!wanted && wanted !== me.look && session.players.some((p) => p.look === wanted);
  if (starting && isHost) return <Ready game={starting} note={session.otherwise.includes(starting.id) && text.stillGerman} onStart={(option) => send({ t: 'start', game: starting.id, option })} onBack={() => setStarting(null)} />;
  const playable = entries.filter((e) => e.load);
  return (
    <div class={`phone centered ${isHost ? 'choosing-game' : ''}`}>
      <Message picture={<Figure look={me.look} color={me.color} mood="happy" />} title={text.hello(me.name)}>
        {taken && <p><b>{text.lookTaken}</b></p>}
        {isHost ? <p>{session.renewed ? text.renewed : text.allHere}</p> : <><p>{text.waitFor(host?.name ?? '')}</p><p>{session.renewed ? text.renewed : text.nothingToDo}</p></>}
        {isHost && <div class="playable">{playable.map((e) => (
          <Button key={e.id} disabled={session.players.length < (e.min ?? 1)} onClick={() => { if (session.framed.includes(e.id)) { setOpening(e.id); send({ t: 'start', game: e.id }); } else setStarting(e); }}>{e.name}{session.players.length < (e.min ?? 1) && <small>{text.needs(e.min!)}</small>}</Button>
        ))}</div>}
        <div class="pair with-language"><Button kind="quiet" onClick={() => setChoosing(true)}>{text.changeLook}</Button><Button kind="quiet" onClick={onLeave}>{text.changeName}</Button><LanguageButton onChange={onLanguage} /></div>
      </Message>
    </div>
  );
}

export const LookAtTv = ({ title, children }: { title: string; children?: preact.ComponentChildren }) => (
  <div class="phone centered"><Message picture={<TvIcon />} title={title}>{children}</Message></div>
);
