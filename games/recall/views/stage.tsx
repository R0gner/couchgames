/** A drawing on its paper, the original on another one, and both on top of each other */
import type { ComponentChildren } from 'preact';
import { memo } from 'preact/compat';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { highOf, wideOf, type Op, type Paper } from '../grid';
import type { Drawn, PhoneView, Solution } from '../rules';
import type { Lay } from '../stage';
import { MOVE } from '../shared';
import { text } from '../texts/index';
import { Painting } from './brush';

/** Eight drawings with poured paint take a moment on a weak TV: one after the other, so that everything goes on moving meanwhile */
const waiting: (() => void)[] = [];
let busy = false;
function soon(job: () => void): () => void {
  waiting.push(job);
  const go = (): void => { const next = waiting.shift(); busy = !!next; if (next) { next(); window.setTimeout(go, 0); } };
  if (!busy) { busy = true; window.setTimeout(go, 0); }
  return () => { const at = waiting.indexOf(job); if (at >= 0) waiting.splice(at, 1); };
}

interface DrawingProps { ops: readonly Op[]; paints: readonly string[]; paper: Paper | null; /** Pixels for each unit of the paper */ k: number }
/** Never drawn again for the same strokes: every message brings new ones that are equal */
const Drawing = memo(({ ops, paints, paper, k }: DrawingProps) => {
  const canvas = useRef<HTMLCanvasElement>(null), what = JSON.stringify(ops);
  useLayoutEffect(() => soon(() => { if (canvas.current) new Painting(canvas.current, paints, paper ?? undefined, k).all(ops); }), [what, k]);
  return <canvas ref={canvas} width="1" height="1" />;
}, (a, b) => a.k === b.k && JSON.stringify([a.ops, a.paints]) === JSON.stringify([b.ops, b.paints]));

/** Height to width, for a box of any width: old browsers know no aspect-ratio */
export const ratioOf = (paper: Paper | null): number => (paper ? paper[1] / paper[0] : 1);

interface StageProps {
  paints: readonly string[];
  paper: Paper | null;
  ops?: readonly Op[] | undefined;
  /** Where the drawing lies on the original. Without it it is as it was drawn. */
  lay?: Lay | null | undefined;
  solution?: Solution | null | undefined;
  k?: number;
  children?: ComponentChildren;
}
export function Stage({ paints, paper, ops, lay, solution, k = 1, children }: StageProps) {
  const wide = wideOf(paper ?? undefined), high = highOf(paper ?? undefined), part = (n: number, of: number): string => `${(100 * n) / of}%`, at = solution?.at;
  return (
    <div class={`fm-stage ${ops && at ? 'both' : ''}`}>
      <i style={{ paddingTop: `${100 * ratioOf(paper)}%` }} />
      {ops && <div class="fm-ink" style={{ transform: lay ? `translate(${part(lay[2], wide)}, ${part(lay[3], high)}) scale(${lay[0]}, ${lay[1]})` : 'none' }}><Drawing ops={ops} paints={paints} paper={paper} k={k} /></div>}
      {at && <img class="fm-real" alt="" draggable={false} src={`data:image/svg+xml,${encodeURIComponent(solution.svg)}`} style={{ left: part(at[0], wide), top: part(at[1], high), width: part(at[2], wide), height: part(at[3], high) }} />}
      {children}
    </div>
  );
}

/** Counts up to it once the drawing has moved. Whoever comes back later sees all of it at once. */
export function Count({ to, moving, say = String }: { to: number; moving: boolean; say?(n: number): string }) {
  const [now, setNow] = useState(moving ? 0 : to);
  useEffect(() => {
    if (!moving) { setNow(to); return; }
    const from = performance.now() + MOVE.wait + MOVE.slide;
    let frame = 0;
    const go = (): void => {
      const t = Math.max(0, Math.min(1, (performance.now() - from) / MOVE.count));
      setNow(Math.round(to * (1 - (1 - t) ** 2)));
      if (t < 1) frame = requestAnimationFrame(go);
    };
    go();
    return () => cancelAnimationFrame(frame);
  }, [to, moving]);
  return <>{say(now)}</>;
}

/** The page it comes from, as somebody can read it. A line may end after every slash. */
export const pageOf = (address: string): string => { try { return decodeURI(address).replace(/^https:\/\//, '').replace(/_/g, ' ').replace(/%27/g, '’').replace(/\//g, '/\u200b'); } catch { return address; } };

/** What is left for something on the page, and again whenever that changes */
export function useSize(): { box: { current: HTMLDivElement | null }; width: number; height: number } {
  const box = useRef<HTMLDivElement>(null), [size, setSize] = useState({ width: 0, height: 0 });
  useLayoutEffect(() => {
    const el = box.current!, measure = (): void => setSize({ width: el.clientWidth, height: el.clientHeight }), observer = new ResizeObserver(measure);
    measure();
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return { box, ...size };
}

/** The line below a small picture, what lies between two of them, as wide as its words are, and room for the shadow */
const LINE = 28, GAP = 10, WORDS = 112, EDGE = 6;
/** The widths of the large picture and of the two small ones, beside it or below it, whatever makes them larger. flat: height to width. */
function sizes(width: number, height: number, flat: number): { below: boolean; large: number; small: number } {
  const tall = height / flat, stacked = (large: number): number => Math.min(large / 2, Math.max(40, (large * flat - 2 * LINE - GAP) / 2 / flat));
  let beside = Math.min(tall, width - WORDS - GAP);
  while (beside > 0 && beside + GAP + Math.max(WORDS, stacked(beside)) > width) beside -= 2;
  const below = Math.min(width, (height - GAP - LINE) / flat / 1.5);
  if (1.5 * below > beside + stacked(beside)) return { below: true, large: Math.floor(below), small: Math.floor((below - GAP) / 2) };
  return { below: false, large: Math.floor(beside), small: Math.floor(stacked(beside)) };
}

/** The original on top of what somebody has drawn, and both apart from each other beside it. Without a drawing only the original. moving: it lies down now. */
export function Compared({ view, drawn, moving = false }: { view: Pick<PhoneView, 'paints' | 'paper' | 'solution'>; drawn: Pick<Drawn, 'ops' | 'lay'> | null; moving?: boolean }) {
  const { paints, paper, solution } = view, all = { paints, paper }, flat = ratioOf(paper), [there, setThere] = useState(!moving), { box, ...room } = useSize(), width = room.width - 2 * EDGE, height = room.height - 2 * EDGE;
  useEffect(() => { const timer = window.setTimeout(() => setThere(true), 60); return () => window.clearTimeout(timer); }, []);
  const { below, large, small } = drawn ? sizes(width, height, flat) : { below: false, large: Math.min(width, height / flat), small: 0 }, wide = (n: number) => ({ width: `${n}px` });
  return (
    <div ref={box} class="fm-compared">
      {large > 0 && (
        <div class={below ? 'below' : ''}>
          <div class="fm-card" style={wide(large)}><Stage {...all} ops={drawn?.ops} lay={there ? drawn?.lay : null} solution={there ? solution : null} /></div>
          {drawn && (
            <div class="fm-apart">
              <figure><div class="fm-card" style={wide(small)}><Stage {...all} ops={drawn.ops} lay={drawn.lay} k={0.5} /></div><figcaption>{text.drawing}</figcaption></figure>
              <figure><div class="fm-card" style={wide(small)}><Stage {...all} solution={solution} /></div><figcaption>{text.original}</figcaption></figure>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
