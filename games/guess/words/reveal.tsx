/** What everybody has written, one after the other, and then how it really goes on. Silly answers are half of the fun, so all of them stay. */
import { ALMOST, shorten } from './match';
import { beginning, quoted } from './texts/index';
import './words.css';

export interface WordGuess {
  /** Where the points fly off from: data-from */
  id: string;
  name: string;
  color: string;
  /** What was typed */
  text: string;
  /** Only once the answer is shown. */
  points?: number;
}
export interface WordRevealProps {
  /** The beginning of the proverb, the text of the question */
  question: string;
  guesses: readonly WordGuess[];
  /** null as long as only the guesses are shown */
  answer: string | null;
  /** Milliseconds until each of them appears. Without it all are there at once. */
  delay?(i: number): number;
}

/** Few cards are large, eight are two rows of four */
const columns = (n: number): number => (n <= 4 ? Math.max(1, n) : Math.ceil(n / 2));
/** In rem: as large as fits, so that no word but a very long one is torn apart */
function letters(text: string, n: number, width: number): number {
  const size = [24, 12].filter((most) => text.length <= most).length, two = n > 4;
  const usual = (two ? [2, 2.4, 3] : [2.6, 3.4, 4.4])[size]!, longest = Math.max(...text.split(' ').map((w) => w.length)) + 1;
  return Math.max(two ? 1.8 : 2, Math.min(usual, (width - 4) / (longest * 0.66)));
}

export function WordReveal({ question, guesses, answer, delay }: WordRevealProps) {
  const n = guesses.length, width = Math.min(40, 91 / columns(n) - 1.6);
  return (
    <div class={`words ${n > 4 ? 'two' : ''}`}>
      <div class="words-cards">
        {guesses.map((g, i) => (
          <div key={g.id} class={`words-card ${(g.points ?? 0) >= ALMOST ? 'right' : ''}`} data-from={g.id} style={{ width: `${width}rem`, '--color': g.color, '--delay': `${delay?.(i) ?? 0}ms` }}>
            <b>{g.name}</b>
            <span style={{ fontSize: `${letters(shorten(g.text, question), n, width)}rem` }}>{quoted(g.text, question)}</span>
          </div>
        ))}
      </div>
      <div class="words-answer">
        {answer === null
          ? <div class="words-wait"><u /><u /><u /></div>
          : <p class={question.length + answer.length > 50 ? 'long' : ''}>{beginning(question)} <b>{answer}</b></p>}
      </div>
    </div>
  );
}
