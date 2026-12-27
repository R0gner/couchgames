/** Painting on the phone. Nothing that was painted gets lost: every stroke is sent at once, and again until the server says that it has it. */
import type { ComponentChildren } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { Button } from '../../../frame/client/parts';
import { BRUSHES, MOST_POINTS, MOST_STROKES, PAINTS, PAPER, SEND_POINTS, STROKE_POINTS, pathOf, pointsOf, strokeOf, type Picture, type Point, type Stroke } from '../picture';
import type { Move, PhoneView } from '../rules';
import { text } from '../texts/index';

interface Props {
  view: PhoneView;
  move(move: Move): void;
  /** On one page (#33) the time stands with the task, and everybody only where they take nothing away from the paper */
  own?: { time: ComponentChildren; faces: ComponentChildren; people: number; empty: string };
}

/** So much the faces need below the paper, beside it, and each of them there */
const BELOW = 52, BESIDE = 64, EACH = 44;

/** Points closer than this are the same place */
const NEAR = 4;
/** A hand that rests does not move further than this, in units of the paper */
const RESTING = 14;
const SEND_MS = 1000;

/** The colour and the brush stay from one round to the next */
const last = { c: 0, b: 0 };
let seq = Date.now();

const Undo = () => <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M17 9L7 19l10 10M8 19h20a12 12 0 0 1 0 22H16" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" /></svg>;

function draw(ctx: CanvasRenderingContext2D, s: Stroke): void {
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.strokeStyle = PAINTS[s.c]!;
  ctx.lineWidth = BRUSHES[s.b]!;
  ctx.stroke(new Path2D(pathOf(s.p)));
}

export function Easel({ view, move, own }: Props) {
  const [paint, setPaint] = useState(last.c), [brush, setBrush] = useState(last.b);
  const [count, setCount] = useState(0);
  const [box, setBox] = useState({ width: 0, height: 0 }), size = Math.floor(Math.min(box.width, box.height));
  const [touched, setTouched] = useState(false);
  const space = useRef<HTMLDivElement>(null), base = useRef<HTMLCanvasElement>(null), live = useRef<HTMLCanvasElement>(null);
  const it = useRef({
    /** null until the server has told what it has */
    strokes: null as Picture | null,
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
  const now = useRef({ view, move, paint, brush });
  now.current = { view, move, paint, brush };

  const clear = (canvas: HTMLCanvasElement): CanvasRenderingContext2D => {
    const ctx = canvas.getContext('2d')!;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(canvas.width / PAPER, 0, 0, canvas.height / PAPER, 0, 0);
    return ctx;
  };
  const redraw = () => { if (base.current) { const ctx = clear(base.current); it.strokes?.forEach((s) => draw(ctx, s)); } };
  const current = (): Stroke => strokeOf(now.current.paint, now.current.brush, it.line);
  const drawLive = () => { if (live.current) { const ctx = clear(live.current); if (it.line.length) draw(ctx, { ...current(), p: it.line.flat() }); } };

  /** Everything the server may not have yet, in pieces that fit into a message */
  const send = (): void => {
    if (!it.strokes) return;
    const open = it.finger === null ? [] : [current()];
    const all = it.strokes.concat(open);
    let from = it.safe;
    do {
      let to = from, points = 0;
      while (to < all.length && (to === from || points + all[to]!.p.length / 2 <= SEND_POINTS)) points += all[to++]!.p.length / 2;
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
    if (view.mine) { it.strokes = view.mine; it.safe = view.mine.length; setCount(it.strokes.length); redraw(); return; }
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

  // As large as the space allows, and square, so that it looks the same on every phone
  useLayoutEffect(() => {
    const el = space.current!;
    const measure = () => setBox({ width: el.clientWidth, height: el.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => { redraw(); drawLive(); }, [size]);

  const at = (e: PointerEvent): Point => {
    const box = live.current!.getBoundingClientRect(), on = (n: number) => Math.max(0, Math.min(PAPER, n));
    return [on(((e.clientX - box.left) / box.width) * PAPER), on(((e.clientY - box.top) / box.height) * PAPER)];
  };
  const finish = () => {
    if (it.finger === null) return;
    const s = current();
    it.finger = null;
    it.line = [];
    drawLive();
    it.strokes!.push(s);
    draw(base.current!.getContext('2d')!, s);
    setCount(it.strokes!.length);
    send();
  };
  const down = (e: PointerEvent) => {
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
    it.finger = e.pointerId;
    it.line = [at(e)];
    it.changed = true;
    setTouched(true);
    drawLive();
    try { live.current!.setPointerCapture(e.pointerId); } catch { /* is up again already */ }
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerId !== it.finger) return;
    const next = at(e), before = it.line[it.line.length - 1]!;
    if (Math.abs(next[0] - before[0]) + Math.abs(next[1] - before[1]) < NEAR) return;
    it.line.push(next);
    it.changed = true;
    drawLive();
    // Goes on as another stroke, nobody sees where
    if (it.line.length >= STROKE_POINTS) { const id = it.finger; finish(); it.finger = id; it.line = [next]; }
  };
  const up = (e: PointerEvent) => { if (e.pointerId === it.finger) finish(); };

  const undo = () => {
    if (!it.strokes?.length) return;
    it.finger = null;
    it.line = [];
    it.strokes.pop();
    it.safe = Math.min(it.safe, it.strokes.length);
    it.sent = null;
    setCount(it.strokes.length);
    drawLive();
    redraw();
    send();
  };
  const done = () => {
    finish();
    send();
    move({ t: 'done' });
  };
  const below = !!own && box.height - size >= BELOW, beside = !!own && !below && box.width - size >= BESIDE && box.height >= own.people * EACH;
  const place = { left: `${beside ? Math.max(box.width / 2, BESIDE + size / 2) : box.width / 2}px`, top: `${(box.height - (below ? BELOW : 0)) / 2}px` };
  const pixels = Math.round(size * Math.min(3, window.devicePixelRatio || 1));

  return (
    <div class="mw-easel">
      <header>{own?.time}<h1 class={view.thing.length > 24 ? 'long' : ''}>{view.thing}</h1></header>
      <div class="mw-space" ref={space}>
        <div class="mw-sheet" style={{ ...place, width: `${size}px`, height: `${size}px` }}>
          <canvas ref={base} width={pixels} height={pixels} />
          {/* Some browsers scroll in spite of touch-action, unless the touch itself is refused */}
          <canvas ref={live} width={pixels} height={pixels} class="mw-live" onPointerDown={down} onPointerMove={onMove} onPointerUp={up} onPointerCancel={up} onLostPointerCapture={up}
            onTouchStart={(e) => e.preventDefault()} onTouchMove={(e) => e.preventDefault()} />
          {!count && !touched && <p>{own?.empty ?? text.empty}</p>}
        </div>
        {(below || beside) && <div class={below ? 'mw-below' : 'mw-beside'}>{own!.faces}</div>}
      </div>
      <div class="mw-paints">
        {PAINTS.map((color, i) => (
          <button key={color} type="button" aria-label={text.paints[i]} aria-pressed={i === paint} class={i === paint ? 'chosen' : ''} style={{ background: color }}
            onClick={() => { finish(); last.c = i; setPaint(i); }} />
        ))}
      </div>
      <div class="mw-tools">
        {BRUSHES.map((_, i) => (
          <button key={i} type="button" aria-label={text.brushes[i]} aria-pressed={i === brush} class={i === brush ? 'chosen' : ''} onClick={() => { finish(); last.b = i; setBrush(i); }}>
            <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M10 34Q18 8 25 24T38 14" fill="none" stroke={PAINTS[paint]} stroke-width={[4, 14][i]} stroke-linecap="round" /></svg>
          </button>
        ))}
        <button type="button" aria-label={text.undo} disabled={!count} onClick={undo}><Undo /></button>
        <Button class="mw-done" disabled={!count} onClick={done}>{text.done}</Button>
      </div>
    </div>
  );
}
