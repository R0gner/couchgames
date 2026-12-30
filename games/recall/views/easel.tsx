/** Drawing on the phone. How it gets to the server is in frame/client/sheet.ts, where poured paint goes in grid.ts. */
import type { ComponentChildren } from 'preact';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { Button } from '../../../frame/client/parts';
import { TimeLeft } from '../../../frame/client/time';
import { useSheet } from '../../../frame/client/sheet';
import { strokeOf } from '../../../frame/strokes';
import { BRUSHES, highOf, isPour, wideOf, type Op } from '../grid';
import { MOST_POURS } from '../ops';
import type { Move, PhoneView } from '../rules';
import { text } from '../texts/index';
import { Painting, WHITE, stroke } from './brush';

interface Props {
  view: PhoneView;
  move(move: Move): void;
  /** On one page (#33) there is everybody as well, but only where they take nothing away from the paper */
  own?: { faces: ComponentChildren; people: number };
}
/** So much the faces need below the paper, beside it, and each of them there */
const BELOW = 52, BESIDE = 64, EACH = 44;
const BUCKET = BRUSHES.length;

const PICTURES = [
  <path d="M9 33Q17 8 24 24T39 13" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" />,
  <path d="M11 33Q17 10 24 24T37 14" fill="none" stroke="currentColor" stroke-width="13" stroke-linecap="round" />,
  <g stroke="var(--ink)" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"><path d="M7 24L22 9l15 15-14 14q-3 2-6 0L7 28q-2-2 0-4Z" fill="#fff" /><path d="M8 25h28L23 38q-3 2-6 0L8 29Z" fill="currentColor" /><path d="M22 9l-7-5" fill="none" /><path d="M41 28q6 8 0 11t-5-2q0-4 5-9Z" fill="currentColor" /></g>,
];
const Undo = () => <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M17 9L7 19l10 10M8 19h20a12 12 0 0 1 0 22H16" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" /></svg>;

export function Easel({ view, move, own }: Props) {
  // Every sign begins with a paint and the thin pen, so that nobody has to choose anything first
  const [paint, setPaint] = useState(1), [tool, setTool] = useState(0), paper = view.paper ?? undefined, wide = wideOf(paper), high = highOf(paper);
  const [box, setBox] = useState({ width: 0, height: 0 }), scale = Math.min(box.width / wide, box.height / high), width = Math.floor(wide * scale), height = Math.floor(high * scale);
  const space = useRef<HTMLDivElement>(null), base = useRef<HTMLCanvasElement>(null), painting = useRef<Painting | null>(null), pours = useRef(0);
  const colours = [WHITE, ...view.paints];

  // Always as many pixels as the paper has units: that is sharp enough on every phone, and turning it changes nothing
  useLayoutEffect(() => { painting.current = new Painting(base.current!, view.paints, paper, 1); }, []);
  const { count, touched, live, hand, undo, finish, close } = useSheet<Op>({
    view, move, paper: [wide, high],
    line: (points) => strokeOf(paint, tool, points),
    tap: ([x, y]) => {
      if (tool !== BUCKET) return undefined;
      const pour = { c: paint, x: Math.min(wide - 1, Math.round(x)), y: Math.min(high - 1, Math.round(y)) };
      return painting.current!.same(pour) || pours.current >= MOST_POURS ? null : { ...pour, x: Math.floor(pour.x), y: Math.floor(pour.y) };
    },
    all: (ops) => { pours.current = ops.filter(isPour).length; painting.current?.all(ops); },
    more: (op) => { if (isPour(op)) pours.current++; painting.current!.more(op); },
    live: (points) => {
      const canvas = live.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d')!;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (points.length) stroke(ctx, colours[paint]!, tool, points.flat());
    },
  });

  useLayoutEffect(() => {
    const el = space.current!, measure = (): void => setBox({ width: el.clientWidth, height: el.clientHeight }), observer = new ResizeObserver(measure);
    measure();
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const below = !!own && box.height - height >= BELOW, beside = !!own && !below && box.width - width >= BESIDE && box.height >= own.people * EACH;
  const place = { left: `${beside ? Math.max(box.width / 2, BESIDE + width / 2) : box.width / 2}px`, top: `${(box.height - (below ? BELOW : 0)) / 2}px`, width: `${width}px`, height: `${height}px` };
  // Nobody sees white on white
  const shown = paint ? colours[paint] : '#c9c2cc';
  return (
    <div class="fm-easel">
      <header><TimeLeft seconds={view.left} /><h1 class={view.text.length > 26 ? 'long' : ''}>{view.text}</h1></header>
      <div class="fm-space" ref={space}>
        <div class="fm-sheet" style={place}>
          <canvas ref={base} />
          <canvas ref={live} width={Math.round(wide)} height={Math.round(high)} class="fm-live" {...hand} />
          {!count && !touched && <p>{own ? text.own.empty : text.empty}</p>}
        </div>
        {(below || beside) && <div class={below ? 'fm-below' : 'fm-beside'}>{own!.faces}</div>}
      </div>
      <div class="fm-paints">
        {[...view.paints.map((_p, i) => i + 1), 0].map((c) => (
          <button key={c} type="button" aria-label={c ? text.paint(c) : text.white} aria-pressed={c === paint} class={`${c ? '' : 'white'} ${c === paint ? 'chosen' : ''}`} style={{ background: colours[c] }} onClick={() => { finish(); setPaint(c); }}>{c ? '' : text.white}</button>
        ))}
      </div>
      <div class="fm-tools">
        {PICTURES.map((picture, i) => (
          <button key={i} type="button" aria-label={text.tools[i]} aria-pressed={i === tool} class={i === tool ? 'chosen' : ''} style={{ color: shown }} onClick={() => { finish(); setTool(i); }}><svg viewBox="0 0 48 48" aria-hidden="true">{picture}</svg></button>
        ))}
        <button type="button" aria-label={text.undo} disabled={!count} onClick={undo}><Undo /></button>
        {/* Nobody has to make something up */}
        {count
          ? <Button class="fm-done" onClick={() => { close(); move({ t: 'done' }); }}>{text.done}</Button>
          : <Button kind="second" class="fm-done fm-pass" onClick={() => { close(); move({ t: 'done' }); }}>{text.pass}</Button>}
      </div>
    </div>
  );
}
