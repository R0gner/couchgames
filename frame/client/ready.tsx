/** The last screen before a game, for the host: what will be played, and a large button. Whoever wants nothing special taps it once, everything else can be changed from here. */
import { useState } from 'preact/hooks';
import type { Choice, GameEntry } from '../../games/views';
import { text } from '../texts/index';
import { allOf, chosen, keep, type Kept, type Picked, type Value } from './chosen';
import { Button } from './parts';
import { load, save } from './store';
import './ready.css';

const words = (c: Choice, value: Value | Value[]): string => {
  if (Array.isArray(value)) return c.several!(value.length, c.options.length);
  const o = c.options.find((x) => x.value === value)!;
  return o.short ?? o.name;
};

const Tick = ({ on }: { on: boolean }) => (
  <svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill={on ? '#16834a' : 'none'} stroke={on ? '#16834a' : 'currentColor'} stroke-width="3" />{on && <path d="M11 21l6 6 12-14" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />}</svg>
);

function Several({ choice, value, onDone }: { choice: Choice; value: Value[]; onDone(value: Value[]): void }) {
  const [on, setOn] = useState(value), [last, setLast] = useState(false);
  const tap = (v: Value) => {
    const next = allOf(choice).filter((x) => (x === v) !== on.includes(x));
    // One has to stay
    setLast(!next.length);
    if (next.length) setOn(next);
  };
  return (
    <div class="phone several">
      <h1>{last ? text.oneStays : choice.title}</h1>
      <div class="several-all">
        {choice.options.map((o) => <button type="button" key={o.value} class={on.includes(o.value) ? 'on' : ''} aria-pressed={on.includes(o.value)} onClick={() => tap(o.value)}><Tick on={on.includes(o.value)} />{o.picture && <img src={o.picture} alt="" />}<span>{o.name}</span></button>)}
      </div>
      <Button onClick={() => onDone(on)}>{text.done}</Button>
    </div>
  );
}

export function Ready({ game, note, back = text.back, few = false, onStart, onBack }: { game: GameEntry; /** One sentence below the name */ note?: string | false; back?: string; /** Too few people to begin */ few?: boolean; onStart(picked: Picked): void; onBack(): void }) {
  const choices = game.choices ?? [], key = `play.${game.id}`;
  const [picked, setPicked] = useState<Picked>(() => {
    const kept = load<Kept>(key) ?? {};
    return Object.fromEntries(choices.map((c) => [c.key, chosen(c, kept)]));
  });
  const [changing, setChanging] = useState('');
  const choice = choices.find((c) => c.key === changing);
  const pick = (value: Value | Value[]) => {
    const next = { ...picked, [changing]: value };
    setPicked(next);
    save(key, keep(choice!, value, load<Kept>(key) ?? {}));
    setChanging('');
  };
  if (choice?.several) return <Several choice={choice} value={picked[changing] as Value[]} onDone={pick} />;
  if (choice) {
    return (
      <div class="phone centered">
        <div class="ready-options">
          <h1>{choice.title}</h1>
          {choice.options.map((o) => <Button key={o.value} kind={o.value === picked[changing] ? 'main' : 'second'} onClick={() => pick(o.value)}>{o.name}</Button>)}
        </div>
      </div>
    );
  }
  return (
    <div class="phone centered">
      <div class="ready">
        <h1>{game.name}</h1>
        {note && <p>{note}</p>}
        <Button class="ready-go" disabled={few} onClick={() => onStart(picked)}>{text.start}</Button>
        <div class="ready-choices">
          {choices.map((c) => <button type="button" key={c.key} onClick={() => setChanging(c.key)}><b>{words(c, picked[c.key]!)}</b><u>{text.change}</u></button>)}
        </div>
        <Button kind="quiet" onClick={onBack}>{back}</Button>
      </div>
    </div>
  );
}
