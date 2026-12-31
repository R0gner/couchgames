/** @jsxImportSource preact */
/** Whatever lies over the library on the big screen: a question with a few answers, or the letters for a name */
import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import type { Member } from './data';
import { Card, beside } from './crew';
import { moveIn, typed, typedByKey, type Cell } from './letters';
import { Person } from './parts';
import { Sign } from './signs';
import type { Press } from './steer';
import { text } from './texts/index';

export interface Answer { name: string; does(): void; /** The question is still there afterwards */ stays?: boolean; /** Goes back, or takes something away */ quiet?: boolean }
export interface Question { person?: Member; title: string; words?: string; children?: ComponentChildren; answers: Answer[]; /** Yes and no, next to each other */ pair?: boolean; /** The first answers are these people, one card for each */ people?: readonly Member[] }

/** So many answers are below each other, more of them are in two columns with the last one below both. How many are in the first one, 0: only one column. */
const MOST = 5;
export const columnOf = ({ answers, people }: Question): number => (!people && answers.length > MOST ? Math.ceil((answers.length - 1) / 2) : 0);

export const Ask = ({ of, on, onPick }: { of: Question; /** Which answer has the focus */ on: number; onPick(i: number): void }) => (
  <div class="lb-dialog" role="dialog">
    <div class={columnOf(of) || of.people ? 'wide' : ''}>
      {of.person && <Person of={of.person} />}
      <h1>{of.title}</h1>
      {of.words && <p>{of.words}</p>}
      {of.children}
      {of.people && <div class="lb-cards" style={{ gridTemplateColumns: `repeat(${Math.min(beside(of.people.length), of.people.length)}, minmax(0, 17rem))` }}>{of.people.map((p, i) => <Card key={p.id} of={p} on={i === on} onPick={() => onPick(i)} />)}</div>}
      <div class={of.pair ? 'lb-answers' : `lb-list ${columnOf(of) ? 'two' : ''}`} style={columnOf(of) ? { gridTemplateRows: `repeat(${columnOf(of) + 1}, auto)` } : undefined}>
        {of.answers.map((a, i) => i >= (of.people?.length ?? 0) && <button key={a.name} type="button" tabIndex={-1} class={`lb-go ${a.quiet ? 'no' : ''} ${i === on ? 'on' : ''} ${i === of.answers.length - 1 ? 'last' : ''}`} onClick={() => onPick(i)}>{a.name}</button>)}
      </div>
    </div>
  </div>
);

export interface Typing {
  press(press: Press, held: boolean): void;
  /** Of a real keyboard, KeyboardEvent.key. false: nothing for a name. */
  key(key: string): boolean;
}
interface NameProps { of: Member; typing: { current: Typing | null }; /** Empty: it stays as it was */ onName(name: string): void; onClose(): void }
/** A name with four directions and one button, or typed on a keyboard */
export function NameDialog({ of, typing, onName, onClose }: NameProps) {
  const [name, setName] = useState(''), [at, setAt] = useState<Cell>({ row: 0, column: 0 });
  const letters = text.letters.map((row) => Array.from(row)), done = (): void => { if (name.trim()) onName(name.trim()); onClose(); }, less = (): void => setName(Array.from(name).slice(0, -1).join(''));
  const last = [
    { name: text.space, class: '', does: () => setName(typed(name, ' ')) },
    { name: text.delete, class: '', does: less },
    { name: text.done, class: 'done', does: done },
  ];
  const rows = [...letters.map((row) => row.length), last.length], isOn = (row: number, column: number): string => (at.row === row && at.column === column ? 'on' : '');
  const add = (letter: string): void => setName(typed(name, letter));
  typing.current = {
    press: (press, held) => {
      switch (press) {
        case 'choose': { const letter = letters[at.row]?.[at.column]; if (letter) add(letter); else last[at.column]?.does(); return; }
        case 'back': if (name) less(); else onClose(); return;
        case 'wish': done(); return;
        case 'menu': return;
        default: setAt(moveIn(rows, at, press, held));
      }
    },
    key: (key) => {
      switch (key) {
        case 'Enter': done(); return true;
        case 'Escape': onClose(); return true;
        case 'Backspace': less(); return true;
        default: { const next = typedByKey(name, key); if (next === null) return false; setName(next); return true; }
      }
    },
  };
  return (
    <div class="lb-dialog" role="dialog">
      <div class="lb-naming">
        <div class="lb-typed"><Person of={of} /><div><h1>{text.askName}</h1><output class={name ? '' : 'before'}>{name || of.name}</output></div></div>
        {letters.map((row, r) => <div key={r} class="lb-letters">{row.map((letter, c) => <button key={letter} type="button" tabIndex={-1} class={isOn(r, c)} onClick={() => { setAt({ row: r, column: c }); add(letter); }}>{letter}</button>)}</div>)}
        <div class="lb-letters last">{last.map((b, c) => <button key={b.name} type="button" tabIndex={-1} class={`${b.class} ${isOn(letters.length, c)}`} onClick={b.does}>{b.name}</button>)}</div>
        <button type="button" tabIndex={-1} class="lb-more" aria-label={text.close} onClick={onClose}><Sign id="left" /></button>
      </div>
    </div>
  );
}
