/** One text field, "Fertig" and "Mir fällt nichts ein". The keyboard of the phone covers half of the page without telling it, so all of it follows what is left. */
import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { bar } from '../../../frame/client/bar';
import { Button } from '../../../frame/client/parts';
import { LONGEST } from '../shared';
import { text } from '../texts/index';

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

/** Below this the field and the button are next to each other, and below TIGHT only they are left */
const FLAT = 440, TIGHT = 270, TIGHT_CLOSE = 340;

export interface WriteProps {
  question: string;
  start: string;
  /** This was too close to the truth. It is said as long as it is in the field, not about the next idea any more. */
  close: string | null;
  time: ComponentChildren;
  onSend(text: string): void;
  onDraft(text: string): void;
  onNoIdea(): void;
  /** Below everything, as long as the keyboard leaves room for it */
  foot?: ComponentChildren;
  /** At a computer: they can type at once */
  focus?: boolean;
}

export function Write({ question, start, close, time, onSend, onDraft, onNoIdea, foot, focus }: WriteProps) {
  const [typed, setTyped] = useState(start), room = useRoom(), field = useRef<HTMLInputElement>(null);
  const good = /[\p{L}\p{N}]/u.test(typed), flat = room.height < FLAT, refused = close !== null, tight = room.height < (refused ? TIGHT_CLOSE : TIGHT);
  useEffect(() => { if (focus) field.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => { if (refused) field.current?.select(); }, [close]);
  return (
    <form class={`bluff-write ${flat ? 'flat' : ''} ${tight ? 'tight' : ''} ${time ? 'with-time' : ''}`} style={{ top: `${room.top}px`, height: `${room.height}px` }}
      onSubmit={(e) => { e.preventDefault(); if (good) onSend(typed); }}>
      {time}
      {refused && typed === close ? <p class="bluff-close" role="alert">{text.close}</p> : (refused || !flat) && <p>{text.invent}</p>}
      <h1>{question}</h1>
      <div class="bluff-line">
        <input ref={field} type="text" value={typed} maxLength={LONGEST} placeholder={text.typeHere} aria-label={text.invent} autocomplete="off" autocapitalize="sentences" spellcheck={false} enterkeyhint="done"
          onInput={(e) => { setTyped(e.currentTarget.value); onDraft(e.currentTarget.value); }} />
        <Button type="submit" class="bluff-send" disabled={!good}>{text.send}</Button>
      </div>
      {!tight && <Button kind="second" onClick={onNoIdea}>{text.noIdea}</Button>}
      {!flat && foot}
    </form>
  );
}
