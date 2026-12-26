import { useEffect, useState } from 'preact/hooks';
import { entries, type GameEntry } from '../../games/views';
import type { ClientMessage, Seat, SessionView } from '../protocol';
import { text } from '../texts/de';
import { useGame } from './game';
import { useAwake } from './awake';
import { FIGURES, Figure, type FigureId } from './figures';
import { Button, Message, TvIcon } from './parts';
import { save } from './store';

interface PhoneProps { choose: boolean; session: SessionView; view: unknown; send(m: ClientMessage): void; onLeave(): void }

/** Twelve large figures, one tap and it goes on. What somebody else has leaves a gap, so that nothing moves under a finger. */
function Choose({ session, me, onChoose }: { session: SessionView; me: Seat; onChoose(look: FigureId): void }) {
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

export function Phone({ choose, session, view, send, onLeave }: PhoneProps) {
  useAwake(true);
  const game = useGame(session.game);
  const [choosing, setChoosing] = useState(choose);
  const [starting, setStarting] = useState<GameEntry | null>(null);
  /** What was chosen so far for the game that is about to start */
  const [picked, setPicked] = useState<Record<string, string | number>>({});
  const [wanted, setWanted] = useState<FigureId | null>(null);
  const me = session.players.find((p) => p.id === session.you), host = session.players.find((p) => p.id === session.host);
  // The question how long comes again before the next start
  useEffect(() => setStarting(null), [session.game]);
  if (!me) return null;
  const isHost = host?.id === me.id;
  if (session.game) {
    if (!game || !view) return <div class="phone" />;
    return (
      <game.Phone session={session} view={view} you={me.id} isHost={isHost} move={(move) => send({ t: 'move', move })}
        again={() => send({ t: 'start', game: session.game! })} lobby={() => send({ t: 'lobby' })} />
    );
  }
  if (choosing) return <Choose session={session} me={me} onChoose={(look) => { save('look', look); send({ t: 'look', look }); setWanted(look); setChoosing(false); }} />;
  // Somebody else was quicker
  const taken = !!wanted && wanted !== me.look && session.players.some((p) => p.look === wanted);
  const step = starting?.choices?.find((c) => !(c.key in picked));
  if (starting && step && isHost) {
    const choose = (value: string | number) => {
      const all = { ...picked, [step.key]: value };
      setPicked(all);
      if (starting.choices!.every((c) => c.key in all)) send({ t: 'start', game: starting.id, option: all as never });
    };
    return (
      <div class="phone centered">
        <Message title={step.title}><div class="playable">{step.options.map((o) => <Button key={`${step.key}${o.value}`} kind={o.usual ? 'main' : 'second'} onClick={() => choose(o.value)}>{o.name}</Button>)}</div></Message>
      </div>
    );
  }
  if (starting?.choice && isHost) {
    return (
      <div class="phone centered">
        <Message title={starting.choice.title}>
          {starting.choice.options.map((o) => <Button key={o.value} kind={o.usual ? 'main' : 'second'} onClick={() => send({ t: 'start', game: starting.id, option: o.value })}>{o.name}</Button>)}
        </Message>
      </div>
    );
  }
  const playable = entries.filter((e) => e.load);
  return (
    <div class={`phone centered ${isHost ? 'choosing-game' : ''}`}>
      <Message picture={<Figure look={me.look} color={me.color} mood="happy" />} title={text.hello(me.name)}>
        {taken && <p><b>{text.lookTaken}</b></p>}
        {isHost ? <p>{text.allHere}</p> : <><p>{text.waitFor(host?.name ?? '')}</p><p>{text.nothingToDo}</p></>}
        {isHost && <div class="playable">{playable.map((e) => (
          <Button key={e.id} disabled={session.players.length < (e.min ?? 1)} onClick={() => (e.choice || e.choices ? (setPicked({}), setStarting(e)) : send({ t: 'start', game: e.id }))}>{playable.length > 1 ? e.name : text.start}{session.players.length < (e.min ?? 1) && <small>{text.needs(e.min!)}</small>}</Button>
        ))}</div>}
        <div class="pair"><Button kind="quiet" onClick={() => setChoosing(true)}>{text.changeLook}</Button><Button kind="quiet" onClick={onLeave}>{text.changeName}</Button></div>
      </Message>
    </div>
  );
}

export const LookAtTv = ({ title, children }: { title: string; children?: preact.ComponentChildren }) => (
  <div class="phone centered"><Message picture={<TvIcon />} title={title}>{children}</Message></div>
);
