import type { ComponentChildren } from 'preact';
import { useRef, useState } from 'preact/hooks';
import { CODE_LENGTH, NAME_LENGTH, cleanName, normalizeCode } from '../protocol';
import { text } from '../texts/index';
import { useBack } from './back';
import { LanguageButton } from './language';
import { Button, Message, TvIcon } from './parts';
import { iAm, useMyself } from './myself';

interface JoinProps { onLanguage(): void; /** The small way in to sign in, if there is one */ account?: ComponentChildren; code: string; wrong: boolean; busy: boolean; onCode(code: string): void; onJoin(code: string, name: string): void; onTv(): void; /** A new round, only with phones */ onNew(name: string): void }

/** First the code, unless it came with the QR code, then the name */
export function Join({ onLanguage, account, code, wrong, busy, onCode, onJoin, onTv, onNew }: JoinProps) {
  const [typed, setTyped] = useState(''), [begins, setBegins] = useState(false);
  useBack(begins, () => setBegins(false));
  if (!code && begins) return <NameForm go={text.start} busy={busy} onName={onNew}><Button kind="quiet" onClick={() => setBegins(false)}>{text.back}</Button></NameForm>;
  if (!code) {
    const ready = typed.length === CODE_LENGTH;
    return (
      <form class="phone form enter-code" onSubmit={(e) => { e.preventDefault(); if (ready) onCode(typed); }}>
        <label for="code">{text.enterCode}</label>
        {wrong && <p class="wrong">{text.errors.notFound}</p>}
        <input id="code" class="code-input" value={typed} placeholder="ABCD" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck={false} enterkeyhint="go"
          onInput={(e) => { const v = normalizeCode(e.currentTarget.value); e.currentTarget.value = v; setTyped(v); }} />
        <Button type="submit" disabled={!ready}>{text.next}</Button>
        {!wrong && <Button kind="second" onClick={() => setBegins(true)}>{text.withoutTv}</Button>}
        {!wrong && <Button kind="quiet" onClick={onTv}>{text.iAmTv}</Button>}
        <div class="aside"><LanguageButton onChange={onLanguage} />{account}</div>
      </form>
    );
  }
  return <NameForm go={text.join} busy={busy} onName={(name) => onJoin(code, name)}><LanguageButton onChange={onLanguage} /></NameForm>;
}

/** The code was typed: that can be done on the couch, and anywhere else */
export const Near = ({ onNear }: { onNear(near: boolean): void }) => (
  <div class="phone centered"><Message picture={<TvIcon />} title={text.nearScreen}><Button onClick={() => onNear(true)}>{text.yesNear}</Button><Button kind="second" onClick={() => onNear(false)}>{text.noAway}</Button></Message></div>
);

interface NameProps { /** What the button says */ go: string; busy?: boolean; onName(name: string): void; children?: ComponentChildren }
/** The name that was typed in here the last time stands there already */
export function NameForm({ go, busy, onName, children }: NameProps) {
  const known = useMyself().name, [typed, setTyped] = useState<string | null>(null), name = typed ?? known, field = useRef<HTMLInputElement>(null), clean = cleanName(name);
  return (
    <form class="phone form" onSubmit={(e) => { e.preventDefault(); if (clean) { field.current?.blur(); iAm({ name: clean }); onName(clean); } }}>
      <label for="name">{text.askName}</label>
      <input id="name" ref={field} value={name} maxLength={NAME_LENGTH} placeholder={text.nameHint} autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck={false} enterkeyhint="go"
        onInput={(e) => setTyped(e.currentTarget.value)} />
      <Button type="submit" disabled={!clean || busy}>{go}</Button>
      {children}
    </form>
  );
}
