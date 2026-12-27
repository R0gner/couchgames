/** @jsxImportSource preact */
/** On a phone: which of those who sit there without one is it? */
import { Figure } from '../../frame/client/figures';
import { Button } from '../../frame/client/parts';
import type { Unclaimed } from '../../frame/protocol';
import './library/library.css';

interface Props { title: string; hint?: string; people: readonly Unclaimed[]; onPick(person: Unclaimed): void; /** The way on without any of them */ other: string; onOther(): void }
export const WhichOne = ({ title, hint, people, onPick, other, onOther }: Props) => (
  <div class="phone lb-whom">
    <h1>{title}</h1>
    {hint && <p>{hint}</p>}
    <div class="lb-people">{people.map((p) => <button key={p.id} type="button" data-person={p.id} onClick={() => onPick(p)}><Figure look={p.look} color={p.color} mood="happy" /><b>{p.name}</b></button>)}</div>
    <Button kind="second" onClick={onOther}>{other}</Button>
  </div>
);
