import { useRef, useState } from 'preact/hooks';
import { CODE_LENGTH, NAME_LENGTH, cleanName, normalizeCode } from '../protocol';
import { text } from '../texts/index';
import { LanguageButton } from './language';
import { Button } from './parts';
import { load } from './store';

interface JoinProps { onLanguage(): void; code: string; wrong: boolean; busy: boolean; onCode(code: string): void; onJoin(code: string, name: string): void; onTv(): void }

/** First the code, unless it came with the QR code, then the name */
export function Join({ onLanguage, code, wrong, busy, onCode, onJoin, onTv }: JoinProps) {
  const [typed, setTyped] = useState('');
  const [name, setName] = useState(() => load<string>('name') ?? '');
  const field = useRef<HTMLInputElement>(null);
  if (!code) {
    const ready = typed.length === CODE_LENGTH;
    return (
      <form class="phone form" onSubmit={(e) => { e.preventDefault(); if (ready) onCode(typed); }}>
        <label for="code">{text.enterCode}</label>
        {wrong && <p class="wrong">{text.errors.notFound}</p>}
        <input id="code" class="code-input" value={typed} placeholder="ABCD" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck={false} enterkeyhint="go"
          onInput={(e) => { const v = normalizeCode(e.currentTarget.value); e.currentTarget.value = v; setTyped(v); }} />
        <Button type="submit" disabled={!ready}>{text.next}</Button>
        {!wrong && <Button kind="quiet" onClick={onTv}>{text.iAmTv}</Button>}
        <LanguageButton onChange={onLanguage} />
      </form>
    );
  }
  const clean = cleanName(name);
  return (
    <form class="phone form" onSubmit={(e) => { e.preventDefault(); if (clean) { field.current?.blur(); onJoin(code, clean); } }}>
      <label for="name">{text.askName}</label>
      <input id="name" ref={field} value={name} maxLength={NAME_LENGTH} placeholder={text.nameHint} autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck={false} enterkeyhint="go"
        onInput={(e) => setName(e.currentTarget.value)} />
      <Button type="submit" disabled={!clean || busy}>{text.join}</Button>
      <LanguageButton onChange={onLanguage} />
    </form>
  );
}
