/** @jsxImportSource preact */
/**
 * A phone that is a controller. Always lying on its side: a phone whose screen does not turn shows it turned by itself. What the
 * fingers do goes past Preact, right from the event to the screen where the game runs.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { useBack } from '../../../frame/client/back';
import { Figure } from '../../../frame/client/figures';
import { PadSender } from '../../../frame/client/padsend';
import { Button, COLORS, Message } from '../../../frame/client/parts';
import { nameOf } from '../../../frame/client/visit';
import type { Listen } from '../../../frame/client/connection';
import type { ClientMessage, LobbyView, Seat } from '../../../frame/protocol';
import { REST } from '../../../frame/remote';
import { text } from '../../../frame/texts/index';
import { language } from '../../../frame/texts/language';
import { pick } from '../../../sdk/contract';
import { gameOf } from '../state';
import { Fingers, REACH } from './fingers';
import { useFullOnTouch } from './full';
import { faceOf, type Box, type Place } from './layout';
import './controller.css';

const useSize = (): { width: number; height: number } => {
  const measure = () => ({ width: window.innerWidth, height: window.innerHeight }), [size, set] = useState(measure);
  useEffect(() => { const changed = () => set((was) => { const now = measure(); return now.width === was.width && now.height === was.height ? was : now; }); window.addEventListener('resize', changed); return () => window.removeEventListener('resize', changed); }, []);
  return size;
};
const at = ({ x, y, width, height }: Box) => ({ left: `${x}px`, top: `${y}px`, width: `${width}px`, height: `${height}px` });
/** Where the thumb may land, as long as it is not there */
const RING = (box: Box) => ({ left: `${box.x + box.width * 0.42}px`, top: `${box.y + box.height * 0.56}px` });

function shake(): void {
  // Before the first touch the browser refuses, and complains
  if ((navigator as unknown as { userActivation?: { hasBeenActive: boolean } }).userActivation?.hasBeenActive) navigator.vibrate?.(12);
}

interface PadPageProps { session: LobbyView; me: Seat; send(m: ClientMessage): void; listen: Listen }
export function PadPage({ session, me, send, listen }: PadPageProps) {
  const { id, game, host, people } = session.visit!, pad = gameOf(game)?.description.pad, page = useRef<HTMLDivElement>(null), inner = useRef<HTMLDivElement>(null);
  const [asking, ask] = useState(false), size = useSize();
  const [box, setBox] = useState<{ width: number; height: number; turned: boolean } | null>(null);
  useBack(true, () => ask((on) => !on));
  useFullOnTouch(page);

  // The notch is not part of it, and only the browser knows where it is
  useLayoutEffect(() => {
    const { width, height } = inner.current!.getBoundingClientRect(), turned = height > width;
    setBox({ width: turned ? height : width, height: turned ? width : height, turned });
  }, [size]);
  const face = useMemo(() => box && faceOf(pad, box.width, box.height), [pad, box]);
  const fingers = useRef<Fingers | null>(null), sender = useRef<PadSender | null>(null);
  const paint = useRef<() => void>(() => undefined);

  useEffect(() => {
    const s = new PadSender({ pad: (packet) => send({ t: 'pad', pad: packet }), wire: (wire) => send({ t: 'wire', wire }) });
    sender.current = s;
    const stop = listen((m) => { if (m.t === 'wire') s.answer(m.wire); });
    const look = (): void => s.sleep(document.visibilityState === 'hidden'), hide = (): void => s.sleep(true);
    document.addEventListener('visibilitychange', look);
    window.addEventListener('pagehide', hide);
    window.addEventListener('pageshow', look);
    look();
    return () => {
      document.removeEventListener('visibilitychange', look);
      window.removeEventListener('pagehide', hide);
      window.removeEventListener('pageshow', look);
      stop();
      s.close();
    };
  }, []);

  useEffect(() => {
    if (!face || !box) return;
    if (fingers.current) fingers.current.turn(face); else fingers.current = new Fingers(face);
    const f = fingers.current, root = page.current!, keys = Array.from(root.querySelectorAll<HTMLElement>('[data-button]'));
    const knobs = (['left', 'right'] as const).flatMap((which) => { const e = root.querySelector<HTMLElement>(`[data-stick=${which}]`); return e ? [{ which, e, thumb: e.firstElementChild as HTMLElement }] : []; });
    let held = 0;
    const tell = (): void => {
      const { state } = f;
      sender.current?.set(state);
      if (state.buttons & ~held) shake();
      held = state.buttons;
      for (const k of keys) k.classList.toggle('on', !!(held & (2 ** Number(k.dataset.button))));
      for (const { which, e, thumb } of knobs) {
        const k = f.knob(which);
        e.classList.toggle('on', !!k);
        e.style.transform = k ? `translate(${k.x - parseFloat(e.style.left)}px, ${k.y - parseFloat(e.style.top)}px)` : '';
        thumb.style.transform = k ? `translate(${k.dx}px, ${k.dy}px)` : '';
      }
    };
    paint.current = tell;
    const point = (e: PointerEvent): [number, number] => {
      const r = inner.current!.getBoundingClientRect(), x = Math.max(0, Math.min(r.width - 1, e.clientX - r.left)), y = Math.max(0, Math.min(r.height - 1, e.clientY - r.top));
      return box.turned ? [y, r.width - 1 - x] : [x, y];
    };
    const down = (e: PointerEvent): void => {
      if ((e.target as Element).closest('.pad-me, .pad-asks')) return;
      e.preventDefault();
      if (f.touch(e.pointerId, ...point(e))) tell();
    };
    const move = (e: PointerEvent): void => { f.move(e.pointerId, ...point(e)); tell(); };
    const up = (e: PointerEvent): void => { f.up(e.pointerId); tell(); };
    const letGo = (): void => { f.letGo(); tell(); };
    const hidden = (): void => { if (document.visibilityState === 'hidden') letGo(); };
    // It comes as soon as the finger has moved, pointermove only once for every picture
    const moves = 'onpointerrawupdate' in window ? 'pointerrawupdate' : 'pointermove';
    root.addEventListener('pointerdown', down);
    root.addEventListener(moves, move as EventListener);
    const ends = ['pointerup', 'pointercancel'] as const;
    ends.forEach((t) => window.addEventListener(t, up));
    document.addEventListener('visibilitychange', hidden);
    window.addEventListener('pagehide', letGo);
    // No zoom, no pull to reload, no menu for a long touch
    const never = (e: Event): void => { if (e.cancelable && !(e.target as Element).closest('.pad-me, .pad-asks')) e.preventDefault(); };
    const refused = ['touchstart', 'touchmove', 'contextmenu', 'gesturestart'] as const;
    refused.forEach((t) => root.addEventListener(t, never, { passive: false }));
    tell();
    return () => {
      root.removeEventListener('pointerdown', down);
      root.removeEventListener(moves, move as EventListener);
      ends.forEach((t) => window.removeEventListener(t, up));
      document.removeEventListener('visibilitychange', hidden);
      window.removeEventListener('pagehide', letGo);
      refused.forEach((t) => root.removeEventListener(t, never));
    };
  }, [face]);
  // Nothing stays pressed behind the question
  useEffect(() => { if (asking) { fingers.current?.letGo(); sender.current?.set(REST); paint.current(); } }, [asking]);

  const names = new Map(pad?.rows.flat().map((b) => [b.button, pick(b.name, language())] as const));
  const aims = typeof pad?.look === 'object' ? pick(pad.look, language()) : text.pad.look;
  const word = (b: number): string => names.get(b) ?? text.pad.buttons[b] ?? '';
  const key = (b: Place, small = '') => <div key={b.button} class={`pad-key ${small} ${b.hold ? 'hold' : ''}`} data-button={b.button} style={at(b)}><span>{small ? text.pad.menus[b.button] : word(b.button)}</span></div>;
  const out = (everybody: boolean): void => send({ t: 'out', visit: id, everybody });
  const decides = host === me.id && people.length > 1;
  return (
    <div ref={page} class="pad-page" role="group" aria-label={text.pad.title(nameOf(game))} style={{ '--mine': COLORS[me.color % COLORS.length] }}>
      <div ref={inner} class="pad-inner">
        {face && box && (
          <div class={`pad-face ${box.turned ? 'turned' : ''}`} style={{ width: `${box.width}px`, height: `${box.height}px` }}>
            <div class="pad-field" style={at(face.stick)}><span>{text.pad.move}</span></div>
            {face.look && <div class="pad-field" style={at(face.look)}><span>{aims}</span></div>}
            <div class="pad-stick" data-stick="left" style={{ ...RING(face.stick), '--reach': `${REACH}px` }}><i /></div>
            {face.look && <div class="pad-stick" data-stick="right" style={{ ...RING(face.look), '--reach': `${REACH}px` }}><i /></div>}
            {face.buttons.map((b) => key(b))}
            <button type="button" class="pad-me" onClick={() => ask(true)}><Figure look={me.look} color={me.color} mood="happy" /><b>{text.pad.stop}</b></button>
            {face.small.map((b) => key(b, 'small'))}
            {asking && (
              <div class="pad-asks">
                <Message title={decides ? text.whoStops : text.stop}>
                  <Button onClick={() => ask(false)}>{text.goOn}</Button>
                  <div class="pair">
                    {decides && <Button kind="second" onClick={() => out(true)}>{text.everybody}</Button>}
                    <Button kind="second" onClick={() => out(false)}>{decides ? text.onlyMe : text.playNoMore}</Button>
                  </div>
                </Message>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
