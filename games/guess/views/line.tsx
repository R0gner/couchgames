/** All guesses on a line, one after the other, and then where the answer is */
import { useEffect, useLayoutEffect, useRef } from 'preact/hooks';
import { COLORS } from '../../../frame/client/parts';
import { play } from '../../../frame/client/sound';
import { formatNumber } from '../../../frame/texts/index';
import type { GuessView } from '../rules';
import { TIME } from '../shared';
import { secondsText } from '../seconds/texts/index';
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
    // In per cent, so that it is right in a window of another size as well
    b.style.left = `${((Math.max(half, Math.min(all - half, (all * at) / 100)) - half) / all) * 100}%`;
  }, [at, children]);
  return <div class="line-answer"><i style={{ left: `${at}%` }} /><b ref={box}>{children}</b></div>;
}

/** Everything in hundredths of the picture. Next to a photo the line is shorter. */
const WIDE = 92, NARROW = 51, HEIGHT = 17.6;
/** Letters of the labels. The smallest are 3 % of the height of the picture. */
const SIZES = [2.5, 2.3, 2.1, 1.9, 1.7] as const;
/** In per cent of the line: with wider labels too little of it is left to see who was closer */
const WIDEST = 36;
/** So wide a label gets, with the whole name: a letter is not wider than this part of its height, and there are the margins */
const labelWidth = (name: string, value: string, size: number): number => (name.length * 0.6 + value.length * 0.56) * size + 3.7;

/** Where the labels are, with the largest letters that have room for it. at: 0 to 1, x: in per cent of the line. */
export function labels(guesses: readonly { name: string; value: string; at: number }[], width: number): { size: number; x: (at: number) => number; row: number[]; count: number; pitch: number } {
  const tries = SIZES.map((size) => {
    const label = (Math.max(1, ...guesses.map((g) => labelWidth(g.name, g.value, size))) / width) * 100, x = (at: number): number => label / 2 + at * (100 - label);
    const row = rows(guesses.map((g) => x(g.at)), label), count = Math.max(1, ...row.map((r) => r + 1)), pitch = Math.min(5.4, size * 1.9 + 0.3, HEIGHT / count);
    return { size, x, row, count, pitch, fits: label <= WIDEST && size * 1.12 <= pitch - 0.3 };
  });
  return tries.find((t) => t.fits) ?? tries[tries.length - 1]!;
}

export function LineReveal({ view, question, players }: RevealProps) {
  const value = (g: GuessView) => g.value as number, answer = view.answer ? (view.answer.value as number) : null;
  const year = question.kind === 'year', say = { year: String, seconds: secondsText.value }[question.kind as string] ?? formatNumber, { step, guesses } = view;
  const all = guesses.map(value).concat(answer ?? []);
  const at = all.length ? scale(all, !year) : () => 0.5;
  const Picture = question.picture ? Photo : question.kind === 'amount' ? Scene : null, width = Picture ? NARROW : WIDE;
  const { size, x, row, count, pitch } = labels(guesses.map((g) => ({ name: players.find((p) => p.id === g.id)?.name ?? '', value: say(value(g)), at: at(value(g)) })), width);
  const best = Math.max(...guesses.map((g) => g.points ?? 0));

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
    <div class={`line ${count * pitch > 11 ? 'crowded' : ''}`}>
      <div class="line-guesses" style={{ height: `${Math.max(10, 2.6 + count * pitch)}rem` }}>
        {guesses.map((g, i) => {
          const p = players.find((q) => q.id === g.id);
          if (!p) return null;
          const delay = late.current ? 0 : TIME.beforeGuesses + i * TIME.perGuess;
          return (
            <div key={g.id} class={`line-guess ${g.points === best ? 'best' : ''}`} style={{ left: `${x(at(value(g)))}%`, '--color': COLORS[p.color], '--delay': `${delay}ms` }}>
              <i style={{ height: `${1.6 + row[i]! * pitch}rem` }} />
              <div class="line-label" data-from={g.id} style={{ bottom: `${1.6 + row[i]! * pitch}rem`, height: `${pitch - 0.3}rem`, fontSize: `${size}rem` }}>
                <span>{p.name}</span><b>{say(value(g))}</b>
              </div>
            </div>
          );
        })}
      </div>
      <div class="line-axis" />
      <div class="line-answer-space">
        {answer !== null && view.answer
          ? <Answer at={x(at(answer))}>{viewsOf(question.kind).answer?.(view.answer, question) ?? ''}</Answer>
          : <div class="line-wait" style={{ '--delay': `${TIME.beforeGuesses + guesses.length * TIME.perGuess}ms` }}><u /><u /><u /></div>}
      </div>
    </div>
  );
  return Picture ? <div class="beside"><div class="beside-picture"><Picture question={question} /></div>{line}</div> : line;
}
