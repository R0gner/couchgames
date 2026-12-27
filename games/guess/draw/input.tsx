/** A large sheet of paper on the phone. The finger draws, "Nochmal" takes a new sheet, and a wrong tap on it costs nothing. */
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { Button } from '../../../frame/client/parts';
import { PAPER, pack, smooth, strokes, type Drawing } from './drawing';
import type { Point } from './shapes';
import { drawText as text } from './texts/index';
import './draw.css';

export interface DrawInputProps { question: { text: string }; start: Drawing | null; onSend(value: Drawing): void; onDraft?(value: Drawing | null): void }

/** The paper in its own units: the longer side is PAPER */
interface Sheet { width: number; height: number }

const ink = (lines: readonly Point[][]): number =>
  lines.reduce((sum, l) => sum + l.reduce((s, p, i) => s + (i ? Math.hypot(p[0] - l[i - 1]![0], p[1] - l[i - 1]![1]) : 0), 0), 0);

/** Less than this is a dot and no drawing */
const ENOUGH = 20;
/** With a time limit the server hears so often what is there while a line is drawn */
const TELL_MS = 500;

/** After the phone was turned the drawing may stick out. Then it is moved, and made smaller if it has to be. */
function fitted(lines: Point[][], { width, height }: Sheet): Point[][] {
  const xs = lines.flatMap((l) => l.map((p) => p[0])), ys = lines.flatMap((l) => l.map((p) => p[1]));
  if (!xs.length) return lines;
  const left = Math.min(...xs), top = Math.min(...ys), wide = Math.max(...xs) - left, high = Math.max(...ys) - top;
  if (left + wide <= width + 1 && top + high <= height + 1) return lines;
  const scale = Math.min(1, (width - 8) / Math.max(1, wide), (height - 8) / Math.max(1, high));
  const x = Math.min(left, width - wide * scale - 4), y = Math.min(top, height - high * scale - 4);
  return lines.map((l) => l.map((p) => [x + (p[0] - left) * scale, y + (p[1] - top) * scale] as const));
}

export function DrawInput({ question, start, onSend, onDraft }: DrawInputProps) {
  const [lines, setLines] = useState<Point[][]>(() => (start ? strokes(start) : []));
  /** What "Nochmal" has taken away, until something new is drawn */
  const [gone, setGone] = useState<Point[][] | null>(null);
  const [sheet, setSheet] = useState<Sheet>({ width: PAPER, height: PAPER });
  const paper = useRef<HTMLDivElement>(null), live = useRef<SVGPathElement>(null), line = useRef<Point[]>([]), finger = useRef<number | null>(null);

  useLayoutEffect(() => {
    const el = paper.current!;
    const measure = () => {
      const { width, height } = el.getBoundingClientRect(), longest = Math.max(width, height);
      if (!longest) return;
      const next = { width: (width / longest) * PAPER, height: (height / longest) * PAPER };
      setSheet(next);
      setLines((now) => fitted(now, next));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const at = (e: PointerEvent): Point => {
    const box = paper.current!.getBoundingClientRect(), scale = PAPER / Math.max(box.width, box.height);
    return [Math.max(0, Math.min(sheet.width, (e.clientX - box.left) * scale)), Math.max(0, Math.min(sheet.height, (e.clientY - box.top) * scale))];
  };
  const told = useRef(0);
  /** Everything so far, with the line that is being drawn */
  const tell = (all: Point[][]) => { told.current = performance.now(); onDraft?.(ink(all) < ENOUGH ? null : pack(all)); };
  const show = () => live.current?.setAttribute('d', smooth(line.current));
  const down = (e: PointerEvent) => {
    // The palm of the hand is a second finger
    if (finger.current !== null || e.button) return;
    e.preventDefault();
    finger.current = e.pointerId;
    line.current = [at(e)];
    setGone(null);
    show();
    paper.current!.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    if (e.pointerId !== finger.current) return;
    const next = at(e), last = line.current[line.current.length - 1]!;
    if (Math.hypot(next[0] - last[0], next[1] - last[1]) < 1) return;
    line.current.push(next);
    show();
    if (performance.now() - told.current > TELL_MS) tell(lines.concat([line.current]));
  };
  const up = (e: PointerEvent) => {
    if (e.pointerId !== finger.current) return;
    const done = line.current;
    finger.current = null;
    line.current = [];
    show();
    setLines((now) => now.concat([done]));
    tell(lines.concat([done]));
  };
  const again = () => {
    if (gone) { setLines(fitted(gone, sheet)); setGone(null); tell(gone); return; }
    setGone(lines);
    setLines([]);
    tell([]);
  };

  return (
    <div class="ask draw-ask">
      <h1 class={question.text.length > 34 ? 'long' : ''}>{question.text}</h1>
      <div class="draw-paper" ref={paper} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <svg viewBox={`0 0 ${sheet.width} ${sheet.height}`} aria-hidden="true">
          {lines.map((l, i) => <path key={i} d={smooth(l)} />)}
          <path ref={live} />
        </svg>
        {!lines.length && <p>{text.empty}</p>}
      </div>
      <Button kind="second" class="draw-again" disabled={!lines.length && !gone} onClick={again}>{gone ? text.back : text.again}</Button>
      <Button class="send" disabled={ink(lines) < ENOUGH} onClick={() => onSend(pack(lines))}>{text.send}</Button>
    </div>
  );
}
