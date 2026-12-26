/** All guesses on a line, one after the other, and then where the answer is */
import { useEffect, useLayoutEffect, useRef } from 'preact/hooks';
import { COLORS } from '../../../frame/client/parts';
import { play } from '../../../frame/client/sound';
import { formatNumber } from '../../../frame/texts/de';
import type { GuessView } from '../rules';
import { TIME } from '../shared';
import { secondsText } from '../seconds/texts/de';
import { viewsOf, type RevealProps } from './kinds';
import { Photo, Scene } from './pictures';

/** Where a value is on the line, 0 to 1. Very different numbers are shown by ratio, otherwise the small ones would all be in one spot. */
export function scale(values: readonly number[], byRatio: boolean): (v: number) => number {
  const low = Math.min(...values), high = Math.max(...values);
  if (low === high) return () => 0.5;
  const f = byRatio && low > 0 && high / low > 4 ? Math.log : (v: number) => v;
  return (v) => (f(v) - f(low)) / (f(high) - f(low));
}

/** Rows for labels of this width, so that none covers another. The lowest row is 0. */
export function rows(places: readonly number[], width: number): number[] {
  const ends: number[] = [], out: number[] = new Array<number>(places.length).fill(0);
  places.map((x, i) => ({ x, i })).sort((a, b) => a.x - b.x || a.i - b.i).forEach(({ x, i }) => {
    let row = ends.findIndex((end) => x - end >= width);
    if (row < 0) row = ends.length;
    ends[row] = x;
    out[i] = row;
  });
  return out;
}

/** Stays inside of the picture, the tip shows the exact spot */
function Answer({ at, children }: { at: number; children: string }) {
  const box = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const b = box.current!, all = b.parentElement!.offsetWidth, half = b.offsetWidth / 2;
    b.style.left = `${Math.max(half, Math.min(all - half, (all * at) / 100)) - half}px`;
  }, [at, children]);
  return <div class="line-answer"><i style={{ left: `${at}%` }} /><b ref={box}>{children}</b></div>;
}

/** In percent of the width */
const EDGE = 11, LABEL = 19, HEIGHT = 21;
/** Next to the picture there is less room */
const NARROW_EDGE = 16, NARROW_LABEL = 28;

export function LineReveal({ view, question, players }: RevealProps) {
  const value = (g: GuessView) => g.value as number, answer = view.answer ? (view.answer.value as number) : null;
  const year = question.kind === 'year', say = { year: String, seconds: secondsText.value }[question.kind as string] ?? formatNumber, { step, guesses } = view;
  const all = guesses.map(value).concat(answer ?? []);
  const at = all.length ? scale(all, !year) : () => 0.5;
  const Picture = year || question.kind === 'age' ? Photo : question.kind === 'amount' ? Scene : null, edge = Picture ? NARROW_EDGE : EDGE;
  const x = (v: number) => edge + at(v) * (100 - 2 * edge);
  const row = rows(guesses.map((g) => x(value(g))), Picture ? NARROW_LABEL : LABEL), count = Math.max(1, ...row.map((r) => r + 1));
  const pitch = Math.min(5.4, HEIGHT / count), best = Math.max(...guesses.map((g) => g.points ?? 0));

  // Came back in the middle: do not play what is over
  const late = useRef(step > 0);
  const amount = guesses.length;
  useEffect(() => {
    if (late.current) return;
    const timers = Array.from({ length: amount }, (_, i) => window.setTimeout(() => play('guess'), TIME.beforeGuesses + i * TIME.perGuess));
    timers.push(window.setTimeout(() => play('suspense'), TIME.beforeGuesses + amount * TIME.perGuess));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [amount]);

  const line = (
    <div class="line">
      <div class="line-guesses" style={{ height: `${Math.max(10, 3.4 + count * pitch)}rem` }}>
        {guesses.map((g, i) => {
          const p = players.find((q) => q.id === g.id);
          if (!p) return null;
          const delay = late.current ? 0 : TIME.beforeGuesses + i * TIME.perGuess;
          return (
            <div key={g.id} class={`line-guess ${g.points === best ? 'best' : ''}`} style={{ left: `${x(value(g))}%`, '--color': COLORS[p.color], '--delay': `${delay}ms` }}>
              <i style={{ height: `${1.6 + row[i]! * pitch}rem` }} />
              <div class="line-label" data-from={g.id} style={{ bottom: `${1.6 + row[i]! * pitch}rem`, height: `${pitch - 0.5}rem`, fontSize: `${Math.min(2.5, pitch * 0.55)}rem` }}>
                <span>{p.name}</span><b>{say(value(g))}</b>
              </div>
            </div>
          );
        })}
      </div>
      <div class="line-axis" />
      <div class="line-answer-space">
        {answer !== null && view.answer
          ? <Answer at={x(answer)}>{viewsOf(question.kind).answer?.(view.answer, question) ?? ''}</Answer>
          : <div class="line-wait" style={{ '--delay': `${TIME.beforeGuesses + guesses.length * TIME.perGuess}ms` }}><u /><u /><u /></div>}
      </div>
    </div>
  );
  return Picture ? <div class="beside"><div class="beside-picture"><Picture question={question} /></div>{line}</div> : line;
}
