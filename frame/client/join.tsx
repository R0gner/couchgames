import { useEffect, useRef, useState } from 'preact/hooks';
import { CODE_LENGTH, NAME_LENGTH, cleanBorn, cleanName, normalizeCode } from '../protocol';
import { text } from '../texts/de';
import './join.css';
import { Button, Keypad } from './parts';
import { load } from './store';

interface JoinProps {
  code: string;
  wrong: boolean;
  busy: boolean;
  /** They want to change their name, so the year may be changed as well */
  changing: boolean;
  onCode(code: string): void;
  /** born: year of birth, 0 if they would rather not say */
  onJoin(code: string, name: string, born: number): void;
  onTv(): void;
}

/** Once on every phone. A year that cannot be is only called wrong once all four digits are there. */
function Born({ busy, onDone }: { busy: boolean; onDone(born: number): void }) {
  const [typed, setTyped] = useState(() => String(load<number>('born') || ''));
  const year = cleanBorn(Number(typed), Date.now()), wrong = typed.length === 4 && !year;
  return (
    <div class="phone born">
      <div class="born-words">
        <h1>{text.askBorn}</h1>
        {wrong ? <p class="wrong" role="alert">{text.wrongBorn}</p> : <p>{text.whyBorn}</p>}
        <output class={typed ? '' : 'empty'}>{typed || text.bornHint}</output>
      </div>
      <Keypad value={typed} digits={4} onChange={setTyped} />
      <div class="born-buttons">
        <Button kind="second" disabled={busy} onClick={() => onDone(0)}>{text.notBorn}</Button>
        <Button disabled={!year || busy} onClick={() => year && onDone(year)}>{text.join}</Button>
      </div>
    </div>
  );
}

/** First the code, unless it came with the QR code, then the name, and once on every phone the year of birth */
export function Join({ code, wrong, busy, changing, onCode, onJoin, onTv }: JoinProps) {
  const [typed, setTyped] = useState('');
  const [name, setName] = useState(() => load<string>('name') ?? '');
  const [named, setNamed] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  // There was no such round: after another code the name comes again
  useEffect(() => { if (!code) setNamed(false); }, [code]);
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
      </form>
    );
  }
  const clean = cleanName(name), known = load<number>('born'), asks = changing || known === null;
  if (named && clean) return <Born busy={busy} onDone={(born) => onJoin(code, clean, born)} />;
  const go = (): void => { if (asks) setNamed(true); else onJoin(code, clean, known); };
  return (
    <form class="phone form" onSubmit={(e) => { e.preventDefault(); if (clean) { field.current?.blur(); go(); } }}>
      <label for="name">{text.askName}</label>
      <input id="name" ref={field} value={name} maxLength={NAME_LENGTH} placeholder={text.nameHint} autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck={false} enterkeyhint="go"
        onInput={(e) => setName(e.currentTarget.value)} />
      <Button type="submit" disabled={!clean || busy}>{asks ? text.next : text.join}</Button>
    </form>
  );
}
