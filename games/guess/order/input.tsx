/** Four cards on the phone that are pushed into the right order. Whoever does not find out that they can be pushed taps two of them: they change places. */
import { useRef, useState } from 'preact/hooks';
import { Button } from '../../../frame/client/parts';
import { text } from '../texts/index';
import { START, checkOrder } from './rules';
import './order.css';

/** So far, in pixels, a finger may tremble while it taps */
const STILL = 8;

interface ListProps {
  options: readonly string[];
  ends: readonly [string, string];
  /** Places of options, from top to bottom */
  value: string;
  onChange(value: string): void;
}

/** With this one at that place, all others keep their order */
const moved = (value: string, card: string, to: number): string => {
  const others = value.replace(card, '');
  return others.slice(0, to) + card + others.slice(to);
};
const swapped = (value: string, a: string, b: string): string => value.replace(/./g, (c) => ({ [a]: b, [b]: a }[c] ?? c));

function OrderList({ options, ends, value, onChange }: ListProps) {
  const list = useRef<HTMLDivElement>(null);
  /** Tapped, and waiting for the second one */
  const [chosen, setChosen] = useState<string | null>(null);
  /** by: how far the finger is from where it began. from: the place where the card was then. */
  const [held, setHeld] = useState<{ card: string; from: number; start: number; by: number } | null>(null);
  const pushed = useRef(false), high = (): number => list.current!.clientHeight / options.length;

  const down = (e: PointerEvent, card: string): void => {
    if (e.button || held) return;
    pushed.current = false;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setHeld({ card, from: value.indexOf(card), start: e.clientY, by: 0 });
  };
  const move = (e: PointerEvent): void => {
    if (!held) return;
    const by = e.clientY - held.start;
    if (!pushed.current && Math.abs(by) < STILL) return;
    pushed.current = true;
    setChosen(null);
    setHeld({ ...held, by });
    const to = Math.max(0, Math.min(options.length - 1, Math.round(held.from + by / high()))), next = moved(value, held.card, to);
    if (next !== value) onChange(next);
  };
  const tap = (card: string): void => {
    // The end of a push is a click as well
    if (pushed.current) { pushed.current = false; return; }
    if (chosen !== null && chosen !== card) onChange(swapped(value, chosen, card));
    setChosen(chosen === null ? card : null);
  };
  /** The card stays under the finger, but not outside of the list */
  const top = (card: string): string => {
    const at = value.indexOf(card);
    if (held?.card !== card || !pushed.current) return `${at * 100}%`;
    return `${Math.max(0, Math.min((options.length - 1) * high(), held.from * high() + held.by))}px`;
  };
  return (
    <div class="order">
      <p>{ends[0]}</p>
      <div ref={list} class="order-list">
        {options.map((name, i) => {
          const card = String(i), up = held?.card === card && pushed.current;
          return (
            <button type="button" key={card} data-place={value.indexOf(card)} class={`${up ? 'held' : ''} ${chosen === card ? 'chosen' : ''}`} style={{ transform: `translateY(${top(card)})` }}
              onPointerDown={(e) => down(e, card)} onPointerMove={move} onPointerUp={() => setHeld(null)} onPointerCancel={() => setHeld(null)} onClick={() => tap(card)}>
              <span>
                <b>{name}</b>
                <svg viewBox="0 0 30 44" aria-hidden="true"><path d="M5 16L15 5l10 11M5 28l10 11 10-11" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" /></svg>
              </span>
            </button>
          );
        })}
      </div>
      <p>{ends[1]}</p>
    </div>
  );
}

interface Props {
  options: readonly string[];
  ends: readonly [string, string];
  start: unknown;
  onSend(value: string): void;
  onDraft(value: string): void;
}
export function OrderInput({ options, ends, start, onSend, onDraft }: Props) {
  const [value, setValue] = useState(checkOrder(start) ?? START);
  return (
    <>
      <OrderList options={options} ends={ends} value={value} onChange={(v) => { setValue(v); onDraft(v); }} />
      <Button class="send own-send" onClick={() => onSend(value)}>{text.send}</Button>
    </>
  );
}
