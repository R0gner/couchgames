/** Which language this page speaks. Only for what is shown here: what a server says for a whole group gets its language each time. */
import type { Language } from '../content';

let now: Language = 'de';
const listeners: ((language: Language) => void)[] = [];

export const language = (): Language => now;
/** Every index.ts next to the texts exchanges what it exports. Whoever draws the page has to draw it again after this. */
export function speak(next: Language): void {
  if (next === now) return;
  now = next;
  for (const listener of listeners) listener(next);
}
/** Is called now and after every change: the texts of a game may be loaded long after the language was chosen */
export const onLanguage = (listener: (language: Language) => void): void => { listeners.push(listener); listener(now); };
export const isLanguage = (v: unknown): v is Language => v === 'de' || v === 'en';
