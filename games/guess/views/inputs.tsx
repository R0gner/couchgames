import { useState } from 'preact/hooks';
import { Button, Keypad } from '../../../frame/client/parts';
import { formatNumber } from '../../../frame/texts/de';
import type { LatLon } from '../kinds';
import { MapInput } from '../map/input';
import { text } from '../texts/de';
import type { InputProps } from './kinds';

/** Why a year cannot be sent yet. Nothing is wrong before all four digits are there. */
const yearProblem = (typed: string): string => {
  if (typed.length < 4) return '';
  if (Number(typed) < 1000) return text.tooEarly;
  return Number(typed) > new Date().getFullYear() ? text.notYet : '';
};

export function NumberInput({ question, start, onSend }: InputProps) {
  const [typed, setTyped] = useState(typeof start === 'number' ? String(start) : '');
  const year = question.kind === 'year', problem = year ? yearProblem(typed) : '';
  const ready = year ? typed.length === 4 && !problem : !!typed;
  return (
    <div class="ask ask-number">
      <div class="ask-top">
        <h1 class={question.text.length > 60 ? 'long' : ''}>{question.text}</h1>
        <output class={typed ? '' : 'empty'}>
          {typed ? <><b>{year ? typed : formatNumber(Number(typed))}</b>{!year && <span>{question.unit}</span>}</> : <span>{year ? text.typeYear : text.typeNumber}</span>}
        </output>
        {problem && <p class="wrong">{problem}</p>}
      </div>
      <Keypad value={typed} digits={year ? 4 : 6} onChange={setTyped} />
      <Button class="send" disabled={!ready} onClick={() => onSend(Number(typed))}>{text.send}</Button>
    </div>
  );
}

export function PlaceInput({ question, start, onSend }: InputProps) {
  const [place, setPlace] = useState<LatLon | null>(start && typeof start === 'object' ? start : null);
  return (
    <div class="ask ask-place">
      <div class="ask-top"><h1 class={question.text.length > 80 ? 'longest' : 'long'}>{question.text}</h1></div>
      <div class="ask-map"><MapInput map={question.map} value={place} onChange={setPlace} /></div>
      <Button class="send" disabled={!place} onClick={() => place && onSend(place)}>{place ? text.send : text.tapMap}</Button>
    </div>
  );
}
