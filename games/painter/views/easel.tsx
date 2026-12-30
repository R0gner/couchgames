/** Painting on the phone. How it gets to the server is in frame/client/sheet.ts. */
import type { ComponentChildren } from 'preact';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { Button } from '../../../frame/client/parts';
import { useSheet } from '../../../frame/client/sheet';
import { BRUSHES, PAINTS, PAPER, pathOf, strokeOf, type Stroke } from '../picture';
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

/** The colour and the brush stay from one round to the next */
const last = { c: 0, b: 0 };

const Undo = () => <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M17 9L7 19l10 10M8 19h20a12 12 0 0 1 0 22H16" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" /></svg>;

function draw(ctx: CanvasRenderingContext2D, s: Stroke): void {
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.strokeStyle = PAINTS[s.c]!;
  ctx.lineWidth = BRUSHES[s.b]!;
  ctx.stroke(new Path2D(pathOf(s.p)));
}

export function Easel({ view, move, own }: Props) {
  const [paint, setPaint] = useState(last.c), [brush, setBrush] = useState(last.b);
  const [box, setBox] = useState({ width: 0, height: 0 }), size = Math.floor(Math.min(box.width, box.height));
  const space = useRef<HTMLDivElement>(null), base = useRef<HTMLCanvasElement>(null);

  const clear = (canvas: HTMLCanvasElement): CanvasRenderingContext2D => {
    const ctx = canvas.getContext('2d')!;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(canvas.width / PAPER, 0, 0, canvas.height / PAPER, 0, 0);
    return ctx;
  };
  const { count, touched, live, hand, redraw, undo, finish, close } = useSheet<Stroke>({
    view, move,
    line: (points) => strokeOf(paint, brush, points),
    all: (strokes) => { if (base.current) { const ctx = clear(base.current); strokes.forEach((s) => draw(ctx, s)); } },
    more: (s) => draw(base.current!.getContext('2d')!, s),
    live: (points) => { if (live.current) { const ctx = clear(live.current); if (points.length) draw(ctx, { c: paint, b: brush, p: points.flat() }); } },
  });

  // As large as the space allows, and square, so that it looks the same on every phone
  useLayoutEffect(() => {
    const el = space.current!;
    const measure = () => setBox({ width: el.clientWidth, height: el.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(redraw, [size]);

  const below = !!own && box.height - size >= BELOW, beside = !!own && !below && box.width - size >= BESIDE && box.height >= own.people * EACH;
  const place = { left: `${beside ? Math.max(box.width / 2, BESIDE + size / 2) : box.width / 2}px`, top: `${(box.height - (below ? BELOW : 0)) / 2}px` };
  const pixels = Math.round(size * Math.min(3, window.devicePixelRatio || 1));

  return (
    <div class="mw-easel">
      <header>{own?.time}<h1 class={view.thing.length > 24 ? 'long' : ''}>{view.thing}</h1></header>
      <div class="mw-space" ref={space}>
        <div class="mw-sheet" style={{ ...place, width: `${size}px`, height: `${size}px` }}>
          <canvas ref={base} width={pixels} height={pixels} />
          <canvas ref={live} width={pixels} height={pixels} class="mw-live" {...hand} />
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
        <Button class="mw-done" disabled={!count} onClick={() => { close(); move({ t: 'done' }); }}>{text.done}</Button>
      </div>
    </div>
  );
}
