/** The last screen before a game, for the host: what will be played, and a large button. Whoever wants nothing special taps it once, everything else can be changed from here. */
import { useState } from 'preact/hooks';
import type { Choice, GameEntry } from '../../games/views';
import { text } from '../texts/index';
import { allOf, chosen, keep, type Kept, type Picked, type Value } from './chosen';
import { ForAll } from './hold';
import { Button } from './parts';
import { Several } from './several';
import { load, save } from './store';
import './ready.css';

const words = (c: Choice, value: Value | Value[]): string => {
  if (Array.isArray(value)) return c.several!(value.length, allOf(c).length);
  const o = c.options.find((x) => x.value === value)!;
  return o.short ?? o.name;
};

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
        <ForAll class="ready-go" disabled={few} onBegin={() => onStart(picked)}>{text.start}</ForAll>
        <div class="ready-choices">
          {choices.map((c) => <button type="button" key={c.key} onClick={() => setChanging(c.key)}><b>{words(c, picked[c.key]!)}</b><u>{text.change}</u></button>)}
        </div>
        <Button kind="quiet" onClick={onBack}>{back}</Button>
      </div>
    </div>
  );
}
