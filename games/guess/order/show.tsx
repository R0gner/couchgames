/** The solution of an order: every thing is a row, and whoever has put it first stands in the first column. In the end the rows are in the right order. */
import { Figure } from '../../../frame/client/figures';
import type { Seat } from '../../../frame/protocol';
import { TIME } from '../shared';
import { START } from './rules';
import './order.css';

const PLACES = [0, 1, 2, 3] as const;
interface Props {
  options: readonly string[];
  ends: readonly [string, string];
  /** null as long as nobody may know it. shown: what was measured, in the right order. */
  answer: { value: string; shown: readonly string[] } | null;
  guesses: readonly { seat: Seat; value: string }[];
}

/** On the TV: who has put what where. What is right is on the diagonal then. */
export function OrderReveal({ options, ends, answer, guesses }: Props) {
  const rows = answer?.value ?? START;
  return (
    <div class={`order-table ${answer ? 'solved' : ''} ${guesses.length > 4 ? 'many' : ''}`}>
      <div class="order-ends"><b>{ends[0]}</b><b>{ends[1]}</b></div>
      <div class="order-rows">
        {options.map((name, i) => {
          const at = rows.indexOf(String(i));
          return (
            <div key={name} class="order-row" style={{ transform: `translateY(${at * 100}%)` }}>
              <div><b>{name}</b>{answer && <span>{answer.shown[at]}</span>}</div>
              {PLACES.map((place) => (
                <div key={place} class={`order-cell ${answer && place === at ? 'right' : ''}`}>
                  {guesses.map(({ seat, value }, n) => value[place] === String(i) && (
                    <i key={seat.id} data-from={place ? undefined : seat.id} style={{ '--delay': `${TIME.beforeGuesses + n * TIME.perGuess}ms` }}><Figure look={seat.look} color={seat.color} mood={answer && place !== at ? 'wait' : 'happy'} /></i>
                  ))}
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Everything on one page: the own order becomes the right one, with everybody who had this one at its place */
export function OrderSolved({ options, ends, answer, guesses, mine }: Props & { mine: string | null }) {
  const rows = answer?.value ?? mine ?? START;
  return (
    <div class="order order-solved">
      <p>{ends[0]}</p>
      <div class="order-list">
        {options.map((name, i) => {
          const at = rows.indexOf(String(i));
          return (
            <div key={name} data-place={at} class={answer && mine?.[at] === String(i) ? 'right' : ''} style={{ transform: `translateY(${at * 100}%)` }}>
              <span>
                <b>{name}</b>
                {answer && <em>{answer.shown[at]}</em>}
                {answer && <u>{guesses.filter((g) => g.value[at] === String(i)).map(({ seat }) => <i key={seat.id} data-player={seat.name}><Figure look={seat.look} color={seat.color} mood="happy" /></i>)}</u>}
              </span>
            </div>
          );
        })}
      </div>
      <p>{ends[1]}</p>
    </div>
  );
}
