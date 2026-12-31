/** After the page was loaded again, or because somebody wants it: one person after the other presses a button, and has their own controller. */
import { useEffect, useRef, useState } from 'preact/hooks';
import { connected, nameOfPad, pressOfKey, watchPads } from '../../lobby/client/library/pads';
import { PadButton } from '../../lobby/client/library/signs';
import { LOST, type ClientMessage, type LobbyView } from '../protocol';
import { text } from '../texts/index';
import { Figure } from './figures';
import { sit } from './pads';
import { Button, Message } from './parts';
import { Backdrop } from './tv';
import './sorting.css';

/** Whoever has pressed something a moment ago has not read yet who is meant. The first time they were still playing. */
const FIRST_MS = 1500, NEXT_MS = 700;

const LET_GO_MS = 3000;
/** Stays true until all buttons are let go: the press that has answered here is none for the game. A button that is stuck does not stop it for ever. */
export function useLetGo(on: boolean): boolean {
  const [still, setStill] = useState(on);
  useEffect(() => {
    if (on) { setStill(true); return; }
    const until = performance.now() + LET_GO_MS;
    let frame = 0;
    const look = (now: number): void => {
      if (now < until && connected().some((p) => p?.buttons.some((b) => b.pressed))) { frame = requestAnimationFrame(look); return; }
      setStill(false);
    };
    look(performance.now());
    return () => cancelAnimationFrame(frame);
  }, [on]);
  return on || still;
}

/** A click does not take the focus out of the frame of the game */
const quiet = (does: () => void) => ({ onMouseDown: (e: MouseEvent) => e.preventDefault(), onClick: (e: MouseEvent) => { e.stopPropagation(); does(); } });

export function Sorting({ session, send }: { session: LobbyView; send(m: ClientMessage): void }) {
  const { asks, held, players, screen } = session, now = players.find((p) => p.id === asks[0]), from = useRef(performance.now() + FIRST_MS), before = useRef(asks[0]);
  if (before.current !== asks[0]) { before.current = asks[0]; from.current = performance.now() + NEXT_MS; }
  const known = players.flatMap((p) => (held[p.id] ?? []).flatMap((h) => (h.with === 'controller' && h.screen === screen && h.pad < LOST ? { p, pad: h.pad } : [])));
  const latest = useRef(known);
  latest.current = known;
  const skip = (): void => send({ t: 'skip' }), again = (): void => send({ t: 'sort' });

  useEffect(() => {
    const does: Readonly<Record<string, () => void>> = { wish: skip, back: () => { if (latest.current.length) again(); } };
    // Only in the lobby: over a game the keys stay in its frame, and whoever has a keyboard has a mouse
    const key = (e: KeyboardEvent): void => { if (!e.repeat && performance.now() >= from.current) does[pressOfKey(e.code) ?? '']?.(); };
    window.addEventListener('keydown', key);
    const stop = watchPads(({ pad, press }) => {
      if (performance.now() < from.current || ['up', 'down', 'left', 'right'].includes(press)) return;
      const theirs = latest.current.some((k) => k.pad === pad);
      // Whoever has theirs, or a phone, helps the others
      if (press === 'wish' || theirs || pad >= LOST) { does[press]?.(); return; }
      sit(pad, send);
    }, true);
    return () => { window.removeEventListener('keydown', key); stop(); };
  }, []);

  if (!now) return null;
  const sign = known[0] ? nameOfPad(known[0].pad) : '';
  return (
    <div class="sorting screen">
      <Backdrop />
      <Message picture={<Figure look={now.look} color={now.color} mood="happy" />} title={text.sort.who(now.name)}>
        <p>{text.sort.press}</p>
        {known.length > 0 && <div class="sorting-done">{known.map(({ p }) => <span key={p.id}><Figure look={p.look} color={p.color} /><b>{p.name}</b></span>)}</div>}
        <Button kind="second" tabIndex={-1} {...quiet(skip)}><PadButton pad={sign} does="special" /> {text.sort.notHere(now.name)}</Button>
        {known.length > 0 && <Button kind="second" tabIndex={-1} {...quiet(again)}><PadButton pad={sign} does="back" /> {text.sort.again}</Button>}
      </Message>
    </div>
  );
}
