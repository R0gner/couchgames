import { useState } from 'preact/hooks';
import { Button, Keypad } from '../../../frame/client/parts';
import { formatNumber } from '../../../frame/texts/index';
import type { LatLon } from '../kinds';
import { countryName } from '../map/countries';
import { CountryInput, MapInput } from '../map/input';
import { text } from '../texts/index';
import { Near, Worth } from '../close/picture';
import type { InputProps } from './kinds';
import { Corner } from './look';
import { Photo } from './pictures';

/** Why a year cannot be sent yet. Nothing is wrong before all four digits are there. */
const yearProblem = (typed: string): string => {
  if (typed.length < 4) return '';
  if (Number(typed) < 1000) return text.tooEarly;
  return Number(typed) > new Date().getFullYear() ? text.notYet : '';
};

/** What is typed, and whether it can be sent */
export function useNumber({ question, start, onDraft }: Pick<InputProps, 'question' | 'start' | 'onDraft'>) {
  const [typed, setTyped] = useState(typeof start === 'number' ? String(start) : '');
  const year = question.kind === 'year', problem = year ? yearProblem(typed) : question.kind === 'age' && Number(typed) > 120 ? text.tooOld : '';
  const digits = { year: 4, age: 3 }[question.kind as string] ?? 6, hint = { year: text.typeYear, age: text.typeAge }[question.kind as string] ?? text.typeNumber;
  const unit = { year: '', age: text.years }[question.kind as string] ?? question.unit;
  return {
    typed, digits, hint, unit, problem, year, ready: !!typed && !problem && (!year || typed.length === 4),
    change: (v: string): void => { setTyped(v); onDraft(v ? Number(v) : null); },
  };
}

/** The class for a text that needs smaller letters */
const longOf = ({ length }: string): string => {
  if (length > 90) return 'longest';
  return length > 60 ? 'long' : '';
};

export function NumberInput({ question, start, onSend, onDraft, onLook, hear }: InputProps) {
  const { typed, digits, hint, unit, problem, year, ready, change } = useNumber({ question, start, onDraft });
  return (
    <div class={`ask ask-number ${question.text.length > 90 ? 'tight' : ''}`}>
      <div class="ask-top">
        <h1 class={longOf(question.text)}>{question.text}</h1>
        {/* The unit is there before the first digit, so that nobody types meters where kilometers are asked for */}
        <output class={typed || unit ? '' : 'empty'}>
          {typed ? <b>{year ? typed : formatNumber(Number(typed))}</b> : unit ? <b class="blank" /> : <span>{hint}</span>}
          {unit && <span class={unit.length > 13 ? 'long' : ''}>{unit}</span>}
        </output>
      </div>
      <Keypad corner={(onLook ?? hear) && <Corner onLook={onLook} hear={hear} />} value={typed} digits={digits} onChange={change} />
      {/* Why it cannot be sent stands on the button itself */}
      <Button class={`send ${problem ? 'why' : ''}`} disabled={!ready} onClick={() => onSend(Number(typed))}>{problem || (typed || !unit ? text.send : hint)}</Button>
    </div>
  );
}

export function PlaceInput({ question, start, onSend, onDraft, onLook }: InputProps) {
  const [place, setPlace] = useState<LatLon | null>(start && typeof start === 'object' && 'lat' in start ? start : null);
  return (
    <div class={`ask ask-place ${onLook ? 'with-look' : ''}`}>
      <div class="ask-top"><h1 class={question.text.length > 80 ? 'longest' : 'long'}>{question.text}</h1></div>
      <div class="ask-map"><MapInput map={question.map} value={place} onChange={(p) => { setPlace(p); onDraft(p); }} /></div>
      <Corner onLook={onLook} />
      <Button class="send" disabled={!place} onClick={() => place && onSend(place)}>{place ? text.send : text.tapMap}</Button>
    </div>
  );
}

export function CountryAnswer({ question, start, onSend, onDraft, onLook, hear }: InputProps) {
  const [code, setCode] = useState(typeof start === 'string' ? start : null);
  return (
    <div class={`ask ask-place ${onLook ?? hear ? 'with-look' : ''}`}>
      <div class="ask-top"><h1 class="long">{question.text}</h1></div>
      <div class="ask-map"><CountryInput value={code} onChange={(c) => { setCode(c); onDraft(c); }} /></div>
      <Corner onLook={onLook} hear={hear} />
      <Button class="send" disabled={!code} onClick={() => code && onSend(code)}>{code ? text.thisCountry(countryName(code)) : text.tapCountry}</Button>
    </div>
  );
}

/** One tap chooses and sends, it can be changed afterwards */
export function ChoiceInput({ question, start, onSend }: InputProps) {
  return (
    <div class="ask ask-choice">
      <div class="ask-top"><h1>{question.text}</h1></div>
      <div class="choices">{question.options?.map((o) => <Button key={o} kind="second" class={o === start ? 'chosen' : ''} onClick={() => onSend(o)}>{o}</Button>)}</div>
    </div>
  );
}

/** What or who is it? The picture is on the phone as well, for whoever does not see the TV so well. */
export function PictureInput({ question, start, onSend, onLook }: InputProps) {
  return (
    <div class="ask ask-close">
      <div class="ask-top"><h1>{question.text}</h1>{question.kind === 'zoom' && <Worth question={question} />}</div>
      <button type="button" class="ask-picture" aria-label={text.look} onClick={onLook}>{question.crops ? <Near question={question} /> : <Photo question={question} />}</button>
      <div class="choices">{question.options?.map((o) => <Button key={o} kind="second" class={o === start ? 'chosen' : ''} onClick={() => onSend(o)}>{o}</Button>)}</div>
    </div>
  );
}
