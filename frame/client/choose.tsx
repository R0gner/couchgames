import { text } from '../texts/index';
import { FIGURES, Figure, type FigureId } from './figures';

/** Twelve large figures, one tap and it goes on. What somebody else in the round has leaves a gap, so that nothing moves under a finger. */
export function Choose({ mine, color, taken, onChoose }: { mine: FigureId | ''; color: number; taken: readonly FigureId[]; onChoose(look: FigureId): void }) {
  return (
    <div class="phone choose">
      <h1>{text.whoAreYou}</h1>
      <div class="figures">
        {FIGURES.map((f) => (taken.includes(f)
          ? <span key={f} />
          : <button key={f} type="button" class={f === mine ? 'mine' : ''} aria-label={text.figures[f]} aria-pressed={f === mine} onClick={() => onChoose(f)}><Figure look={f} color={color} mood={f === mine ? 'happy' : 'wait'} /></button>))}
      </div>
    </div>
  );
}
