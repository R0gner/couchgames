/** What the TV shows of a drawing: the shape to remember, and later what everybody has made of it. */
import type { ComponentChildren } from 'preact';
import { drawText as text } from './texts/index';
import { smooth, strokes, type Drawing } from './drawing';
import { score } from './score';
import { lines, shapePath, type Point } from './shapes';
import './draw.css';

/** The shape for some seconds. Without a shape: a sheet of paper and a pencil, now it is everybody's turn. */
export function DrawPicture({ shape }: { shape?: string }) {
  return (
    <div class="draw-picture">
      <svg viewBox="-9 -9 118 118" aria-hidden="true">
        <rect x="-8" y="-8" width="116" height="116" rx="9" fill="#fff" />
        {shape
          ? <path d={shapePath(shape)} fill="none" stroke="#37123f" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" />
          : (
            <g class="draw-pencil">
              <path d="M22 80L27 62L70 19L83 32L40 75Z" fill="#ffc63f" /><path d="M22 80L27 62L40 75Z" fill="#fff" /><path d="M22 80L24 73L29 78Z" fill="#37123f" /><path d="M62 27L70 19L83 32L75 40Z" fill="#d8372f" />
              <path d="M22 80L27 62L70 19L83 32L40 75ZM27 62L40 75M62 27L75 40" fill="none" stroke="#37123f" stroke-width="3" stroke-linejoin="round" />
            </g>
          )}
      </svg>
      <b>{shape ? text.look : text.now}</b>
    </div>
  );
}

export interface DrawGuess {
  /** Where the points fly off from: data-from */
  id: string;
  name: string;
  color: string;
  value: Drawing;
  /** 0 to 100, shown in step 2 */
  points: number;
}
export interface DrawRevealProps {
  shape: string;
  guesses: readonly DrawGuess[];
  /** 0 the drawings, 1 the shape on top of them, 2 the points as well */
  step: 0 | 1 | 2;
  /** Milliseconds until each of them is drawn. Without it all begin at once. */
  delay?(i: number): number;
}

/** A square around all of it, so that a tiny drawing is as large as the others */
function around(points: readonly Point[]): string {
  const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
  const left = Math.min(...xs), top = Math.min(...ys), wide = Math.max(...xs) - left, high = Math.max(...ys) - top;
  const size = Math.max(wide, high, 20) * 1.14;
  return [left + wide / 2 - size / 2, top + high / 2 - size / 2, size, size].map((n) => n.toFixed(1)).join(' ');
}

/** picture: instead of the name, where there is no room for it */
export function Card({ shape, guess, step, delay, best, picture }: { shape: string; guess: DrawGuess; step: number; delay: number; best: boolean; picture?: ComponentChildren }) {
  const drawn = strokes(guess.value), { x, y, scaleX, scaleY } = score(shape, guess.value).placing;
  const target = lines(shapePath(shape)).flatMap((l) => l.map((p): Point => [p[0] * scaleX + x, p[1] * scaleY + y]));
  return (
    <div class={`draw-card ${best ? 'best' : ''}`} data-from={guess.id} style={{ '--color': guess.color, '--delay': `${delay}ms` }}>
      <svg viewBox={around(target.concat(...drawn))} aria-hidden="true">
        {drawn.map((l, i) => <path key={i} class="draw-line" d={smooth(l)} style={{ '--at': `${(i * 1200) / drawn.length}ms` }} />)}
        {step > 0 && <path class="draw-shape" transform={`translate(${x} ${y}) scale(${scaleX} ${scaleY})`} d={shapePath(shape)} />}
      </svg>
      {picture ?? <b>{guess.name}</b>}
      {step > 1 && <span>{Math.round(guess.points)}</span>}
    </div>
  );
}

export function DrawReveal({ shape, guesses, step, delay }: DrawRevealProps) {
  const n = guesses.length, columns = n <= 4 ? Math.max(1, n) : Math.ceil(n / 2), best = Math.max(...guesses.map((g) => g.points));
  return (
    <div class={`draw-cards ${n > 4 ? 'two' : ''}`} style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, ${n > 3 ? 28 : 38}rem))` }}>
      {guesses.map((g, i) => <Card key={g.id} shape={shape} guess={g} step={step} delay={delay?.(i) ?? 0} best={step > 1 && g.points === best} />)}
    </div>
  );
}
