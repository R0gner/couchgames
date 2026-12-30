/**
 * The paper under somebody's finger, for every game that is played with a pen. Nothing that was drawn gets lost: every stroke is sent
 * at once, and again until the server says that it has it. How it looks is up to the game.
 */
import { useEffect, useRef, useState } from 'preact/hooks';
import { MOST_POINTS, MOST_STROKES, PAPER, SEND_POINTS, STROKE_POINTS, pointsIn, pointsOf, type Point } from '../strokes';

/** What the server has: `mine` only after the phone has asked for it with `load`, `got` is the number of the last message that has arrived */
interface Arrived<Op> { n: number; mine: readonly Op[] | null; got: number }

interface Sheet<Op extends object> {
  view: Arrived<Op>;
  move(move: { t: 'paint'; n: number; seq: number; from: number; strokes: Op[] } | { t: 'load' }): void;
  /** Width and height of the paper, a square if it is left out */
  paper?: readonly [number, number];
  /** What is under the finger, as it is kept */
  line(points: readonly Point[]): Op;
  /** For whatever needs one tap and no line, like pouring paint. null: nothing happens. undefined: it is a line. */
  tap?(at: Point): Op | null | undefined;
  /** How it is drawn: everything anew, one more on top, and what is under the finger right now, empty if nothing is */
  all(ops: readonly Op[]): void;
  more(op: Op): void;
  live(points: readonly Point[]): void;
}

/** Points closer than this are the same place */
const NEAR = 4;
/** A hand that rests does not move further than this, in units of the paper */
const RESTING = 14;
const SEND_MS = 1000;
let seq = Date.now();

export function useSheet<Op extends object>(sheet: Sheet<Op>) {
  const { view, move } = sheet, [count, setCount] = useState(0), [touched, setTouched] = useState(false), live = useRef<HTMLCanvasElement>(null);
  const it = useRef({
    /** null until the server has told what it has */
    strokes: null as Op[] | null,
    /** The stroke that is being painted, and with which finger */
    line: [] as Point[], finger: null as number | null,
    /** So many strokes the server has for certain */
    safe: 0,
    /** The number of the last message that has arrived */
    got: 0,
    /** What is on its way: if this number comes back, so many are safe */
    sent: null as { seq: number; strokes: number; at: number } | null,
    changed: false,
  }).current;
  const now = useRef(sheet);
  now.current = sheet;

  const redraw = (): void => { if (it.strokes) now.current.all(it.strokes); now.current.live(it.line); };

  /** Everything the server may not have yet, in pieces that fit into a message */
  const send = (): void => {
    if (!it.strokes) return;
    const all = it.finger === null ? it.strokes : it.strokes.concat(now.current.line(it.line));
    let from = it.safe;
    do {
      let to = from, points = 0;
      while (to < all.length && (to === from || points + pointsIn(all[to]!) <= SEND_POINTS)) points += pointsIn(all[to++]!);
      seq++;
      now.current.move({ t: 'paint', n: now.current.view.n, seq, from, strokes: all.slice(from, to) });
      from = to;
    } while (from < all.length);
    it.sent = { seq, strokes: it.strokes.length, at: Date.now() };
    it.changed = false;
  };

  // What the server has: after loading the page again, after turning, after "Weitermalen"
  useEffect(() => {
    if (it.strokes) return;
    if (view.mine) { it.strokes = view.mine.slice(); it.safe = view.mine.length; setCount(it.strokes.length); redraw(); return; }
    move({ t: 'load' });
    const again = window.setInterval(() => now.current.move({ t: 'load' }), 1500);
    return () => window.clearInterval(again);
  }, [!!view.mine]);

  useEffect(() => {
    // The server has crashed and knows only what it had some seconds before, so it gets everything again
    if (it.strokes && view.got < it.got) { it.safe = 0; it.changed = true; }
    it.got = view.got;
    if (it.sent && view.got === it.sent.seq) { it.safe = it.sent.strokes; it.sent = null; }
  }, [view.got]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (it.changed || (it.sent && Date.now() - it.sent.at > 2 * SEND_MS)) send();
    }, SEND_MS);
    const leave = () => { if (it.changed) send(); };
    document.addEventListener('visibilitychange', leave);
    window.addEventListener('pagehide', leave);
    return () => { window.clearInterval(timer); document.removeEventListener('visibilitychange', leave); window.removeEventListener('pagehide', leave); };
  }, []);

  const at = (e: PointerEvent): Point => {
    const box = live.current!.getBoundingClientRect(), [width, height] = sheet.paper ?? [PAPER, PAPER], on = (n: number, most: number) => Math.max(0, Math.min(most, n));
    return [on(((e.clientX - box.left) / box.width) * width, width), on(((e.clientY - box.top) / box.height) * height, height)];
  };
  const add = (op: Op): void => {
    it.strokes!.push(op);
    now.current.more(op);
    setCount(it.strokes!.length);
    send();
  };
  const finish = (): void => {
    if (it.finger === null) return;
    const op = now.current.line(it.line);
    it.finger = null;
    it.line = [];
    now.current.live(it.line);
    add(op);
  };
  const down = (e: PointerEvent): void => {
    e.preventDefault();
    if (!it.strokes || e.button) return;
    if (it.finger !== null) {
      const first = it.line[0]!, rests = it.line.every((p) => Math.abs(p[0] - first[0]) + Math.abs(p[1] - first[1]) < RESTING);
      // Its end got lost
      if (e.isPrimary) finish();
      // A hand was there first and only rests: the finger paints
      else if (rests) { it.finger = null; it.line = []; } else return;
    }
    if (it.strokes.length >= MOST_STROKES || pointsOf(it.strokes) + STROKE_POINTS > MOST_POINTS) return;
    const tapped = now.current.tap?.(at(e));
    if (tapped !== undefined) {
      if (!tapped) return;
      setTouched(true);
      add(tapped);
      return;
    }
    it.finger = e.pointerId;
    it.line = [at(e)];
    it.changed = true;
    setTouched(true);
    now.current.live(it.line);
    try { live.current!.setPointerCapture(e.pointerId); } catch { /* is up again already */ }
  };
  const onMove = (e: PointerEvent): void => {
    if (e.pointerId !== it.finger) return;
    const next = at(e), before = it.line[it.line.length - 1]!;
    if (Math.abs(next[0] - before[0]) + Math.abs(next[1] - before[1]) < NEAR) return;
    it.line.push(next);
    it.changed = true;
    now.current.live(it.line);
    // Goes on as another stroke, nobody sees where
    if (it.line.length >= STROKE_POINTS) { const id = it.finger; finish(); it.finger = id; it.line = [next]; }
  };
  const up = (e: PointerEvent): void => { if (e.pointerId === it.finger) finish(); };

  const undo = (): void => {
    if (!it.strokes?.length) return;
    it.finger = null;
    it.line = [];
    it.strokes.pop();
    it.safe = Math.min(it.safe, it.strokes.length);
    it.sent = null;
    setCount(it.strokes.length);
    redraw();
    send();
  };
  /** Some browsers scroll in spite of touch-action, unless the touch itself is refused */
  const refuse = (e: Event): void => e.preventDefault();
  return {
    /** So many are there, and whether anything was ever begun */
    count, touched,
    /** For the canvas on top, which takes the finger */
    live, hand: { onPointerDown: down, onPointerMove: onMove, onPointerUp: up, onPointerCancel: up, onLostPointerCapture: up, onTouchStart: refuse, onTouchMove: refuse },
    redraw, undo,
    /** Before another colour is chosen: what is under the finger keeps the old one */
    finish,
    /** Nothing more comes for now */
    close: (): void => { finish(); send(); },
  };
}
