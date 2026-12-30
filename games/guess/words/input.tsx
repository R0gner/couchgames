/** One text field and a button. The keyboard of the phone covers half of the page without telling it, so both follow what is left. */
import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { bar } from '../../../frame/client/bar';
import { Button } from '../../../frame/client/parts';
import { LONGEST, checkWord } from './match';
import { goesOn, see, send, typeHere } from './texts/index';
import './words.css';

/** The part of the page that the keyboard has left */
function useRoom(): { top: number; height: number } {
  const measure = () => ({ top: window.visualViewport?.offsetTop ?? 0, height: (window.visualViewport?.height ?? window.innerHeight) - bar.height });
  const [room, setRoom] = useState(measure);
  useEffect(() => {
    const on = () => setRoom(measure()), view: EventTarget = window.visualViewport ?? window;
    view.addEventListener('resize', on);
    view.addEventListener('scroll', on);
    return () => { view.removeEventListener('resize', on); view.removeEventListener('scroll', on); };
  }, []);
  return room;
}

/** Below this the field and the button are next to each other */
const FLAT = 290;
/** From here on there is room for more below it */
const TALL = 440;

export interface WordInputProps {
  /** The beginning: "Morgenstund hat ..." */
  text: string;
  /** What was sent before, when somebody changes it */
  value?: string | null;
  onSend(text: string): void;
  onDraft?(text: string): void;
  /** The time that is left, instead of the line above the question */
  time?: ComponentChildren;
  /** What it is about, instead of the line above the question. Gets all the room that is left. */
  picture?: ComponentChildren;
  /** Left out if the picture itself can be tapped */
  onLook?: () => void;
  /** Below it, as long as the keyboard leaves room */
  foot?: ComponentChildren;
}

export function WordInput({ text, value: before, onSend, onDraft, time, picture, onLook, foot }: WordInputProps) {
  const [typed, setTyped] = useState(before ?? ''), room = useRoom(), field = useRef<HTMLInputElement>(null);
  const value = checkWord(typed);
  return (
    <form class={`word ${room.height < FLAT ? 'flat' : ''} ${time ? 'timed' : ''} ${picture ? 'pictured' : ''}`} style={{ top: `${room.top}px`, height: `${room.height}px` }}
      onSubmit={(e) => { e.preventDefault(); if (value) { field.current?.blur(); onSend(value); } }}>
      {time ?? (!picture && <p>{goesOn}</p>)}
      <h1>{text}</h1>
      {picture && (onLook ? <button type="button" class="word-picture" aria-label={see} onClick={onLook}>{picture}</button> : <div class="word-picture">{picture}</div>)}
      <input ref={field} type="text" value={typed} maxLength={LONGEST} placeholder={typeHere} aria-label={text} autocomplete="off" autocapitalize="sentences" spellcheck={false} enterkeyhint="done"
        onInput={(e) => { setTyped(e.currentTarget.value); onDraft?.(e.currentTarget.value); }} />
      <Button type="submit" class="send" disabled={!value}>{send}</Button>
      {room.height >= TALL && foot}
    </form>
  );
}
