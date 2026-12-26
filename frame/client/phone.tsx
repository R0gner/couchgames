import { useEffect, useRef, useState } from 'preact/hooks';
import { entries } from '../../games/views';
import { CODE_LENGTH, NAME_LENGTH, cleanName, normalizeCode, type ClientMessage, type Seat, type SessionView } from '../protocol';
import { text } from '../texts/de';
import { useGame } from './game';
import { FIGURES, Figure, type FigureId } from './figures';
import { Button, Message, TvIcon } from './parts';
import { load, save } from './store';

interface JoinProps { code: string; wrong: boolean; busy: boolean; onCode(code: string): void; onJoin(code: string, name: string): void; onTv(): void }

/** First the code, unless it came with the QR code, then the name */
export function Join({ code, wrong, busy, onCode, onJoin, onTv }: JoinProps) {
  const [typed, setTyped] = useState('');
  const [name, setName] = useState(() => load<string>('name') ?? '');
  const field = useRef<HTMLInputElement>(null);
  if (!code) {
    const ready = typed.length === CODE_LENGTH;
    return (
      <form class="phone form" onSubmit={(e) => { e.preventDefault(); if (ready) onCode(typed); }}>
        <label for="code">{text.enterCode}</label>
        {wrong && <p class="wrong">{text.errors.notFound}</p>}
        <input id="code" class="code-input" value={typed} placeholder="ABCD" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck={false} enterkeyhint="go"
          onInput={(e) => { const v = normalizeCode(e.currentTarget.value); e.currentTarget.value = v; setTyped(v); }} />
        <Button type="submit" disabled={!ready}>{text.next}</Button>
        {!wrong && <Button kind="quiet" onClick={onTv}>{text.iAmTv}</Button>}
      </form>
    );
  }
  const clean = cleanName(name);
  return (
    <form class="phone form" onSubmit={(e) => { e.preventDefault(); if (clean) { field.current?.blur(); onJoin(code, clean); } }}>
      <label for="name">{text.askName}</label>
      <input id="name" ref={field} value={name} maxLength={NAME_LENGTH} placeholder={text.nameHint} autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck={false} enterkeyhint="go"
        onInput={(e) => setName(e.currentTarget.value)} />
      <Button type="submit" disabled={!clean || busy}>{text.join}</Button>
    </form>
  );
}

/** Keeps the screen on while somebody plays, where the browser can do that */
function useAwake(): void {
  useEffect(() => {
    let lock: { release(): Promise<void> } | null = null, over = false;
    const wake = (navigator as unknown as { wakeLock?: { request(kind: 'screen'): Promise<{ release(): Promise<void> }> } }).wakeLock;
    if (!wake) return;
    const ask = (): void => {
      if (document.visibilityState !== 'visible') return;
      wake.request('screen').then((l) => { if (over) void l.release(); else lock = l; }, () => { /* saving power, or not allowed before a tap */ });
    };
    ask();
    document.addEventListener('visibilitychange', ask);
    document.addEventListener('click', ask, { once: true });
    return () => {
      over = true;
      document.removeEventListener('visibilitychange', ask);
      document.removeEventListener('click', ask);
      void lock?.release();
    };
  }, []);
}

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
  useAwake();
  const game = useGame(session.game);
  const [choosing, setChoosing] = useState(choose);
  const [wanted, setWanted] = useState<FigureId | null>(null);
  const me = session.players.find((p) => p.id === session.you), host = session.players.find((p) => p.id === session.host);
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
  const playable = entries.filter((e) => e.load);
  return (
    <div class="phone centered">
      <Message picture={<Figure look={me.look} color={me.color} mood="happy" />} title={text.hello(me.name)}>
        {taken && <p><b>{text.lookTaken}</b></p>}
        {isHost ? <p>{text.allHere}</p> : <><p>{text.waitFor(host?.name ?? '')}</p><p>{text.nothingToDo}</p></>}
        {isHost && playable.map((e) => (
          <Button key={e.id} onClick={() => send({ t: 'start', game: e.id })}>{playable.length > 1 ? e.name : text.start}</Button>
        ))}
        <div class="pair"><Button kind="quiet" onClick={() => setChoosing(true)}>{text.changeLook}</Button><Button kind="quiet" onClick={onLeave}>{text.changeName}</Button></div>
      </Message>
    </div>
  );
}

export const LookAtTv = ({ title, children }: { title: string; children?: preact.ComponentChildren }) => (
  <div class="phone centered"><Message picture={<TvIcon />} title={title}>{children}</Message></div>
);
