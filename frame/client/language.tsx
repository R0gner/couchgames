/** The language of this device: what somebody has chosen here, else that of the browser, English for every language there are no texts in. */
import type { Language } from '../content';
import { text } from '../texts/index';
import { isLanguage, language, speak } from '../texts/language';
import { load, save } from './store';

export function deviceLanguage(): Language {
  const chosen = load<string>('language');
  if (isLanguage(chosen)) return chosen;
  const first = ((navigator.languages ?? [])[0] ?? navigator.language ?? '').slice(0, 2).toLowerCase();
  return isLanguage(first) ? first : 'en';
}

/** From now on the page speaks this. Call it before anything is drawn. */
export function show(next: Language): void {
  speak(next);
  document.documentElement.lang = next;
}

/** The other one, there are only two. The device remembers it. */
export function change(): Language {
  const next: Language = language() === 'de' ? 'en' : 'de';
  save('language', next);
  return next;
}

/** On phones. It says what it changes to, in that language: the short name where there is little room, see style.css. */
export const LanguageButton = ({ onChange }: { onChange(): void }) =>
  <button type="button" class="language" lang={language() === 'de' ? 'en' : 'de'} aria-label={text.otherLanguage} onClick={onChange}><i>{text.otherLanguage}</i><b>{text.otherShort}</b></button>;
