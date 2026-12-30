/** A device that is in no round: the start page of a phone, and what is asked on the way into a round. Every page has a way back. */
import type { ComponentChildren } from 'preact';
import { useRef, useState } from 'preact/hooks';
import { CODE_LENGTH, NAME_LENGTH, cleanName, normalizeCode } from '../protocol';
import { text } from '../texts/index';
import { useBack } from './back';
import { isHeld, useDirections } from './buttons';
import { LanguageButton } from './language';
import { Button, Message, TvIcon } from './parts';
import { iAm, useMyself } from './myself';

/** Of this site, as it is typed in */
export const address = (): string => `${location.host}${location.pathname}`.replace(/\/$/, '');

/** With a keyboard they go on at once. On a phone its keys would cover the page before anybody has read it. */
const first = (e: HTMLElement | null): void => { if (e && !isHeld()) e.focus(); };

/** The way back: the button, the gesture, and on a TV or a laptop a controller and the arrow keys, which find everything else on the page as well */
function useWays(back?: () => void): void {
  useBack(!!back, () => back?.());
  useDirections('.phone', '.phone input, .phone button', back);
}

interface StartProps {
  onLanguage(): void;
  /** The small way in to sign in, if there is one */
  account?: ComponentChildren;
  /** There is no round with the code that was typed */
  wrong: boolean;
  busy: boolean;
  /** Whoever is signed in is not asked what they are called */
  named: string;
  /** In somebody's hand, and no laptop */
  held: boolean;
  onCode(code: string): void;
  /** A new round, everybody looks at their own device */
  onNew(name: string): void;
  /** A new round, and this device is the picture for all */
  onPicture(): void;
  /** On a laptop: to the start page of a big screen */
  onBack?(): void;
}
/** There are two ways: into a round that is there already, or a new one. Where the picture is belongs to the new one. */
export function StartPhone({ onLanguage, account, wrong, busy, named, held, onCode, onNew, onPicture, onBack }: StartProps) {
  const [typed, setTyped] = useState(''), [at, go] = useState<'start' | 'where' | 'tv' | 'name'>('start');
  const back = (): void => { if (at === 'start') onBack?.(); else go(at === 'where' ? 'start' : 'where'); };
  useWays(at !== 'start' || onBack ? back : undefined);
  const toBack = <Button kind="quiet" onClick={back}>{text.back}</Button>;
  if (at === 'name') return <NameForm go={text.start} busy={busy} onName={onNew}>{toBack}</NameForm>;
  if (at === 'tv') return (
    <div class="phone centered"><Message picture={<TvIcon />} title={text.onTv}>
      <p class="site">{address()}</p>
      <p>{text.onTvThen}</p>
      <Button onClick={() => go('start')}>{text.haveCode}</Button>
      {toBack}
    </Message></div>
  );
  if (at === 'where') {
    const own = <Button key="own" disabled={busy} kind={held ? 'main' : 'second'} onClick={() => (named ? onNew(named) : go('name'))}>{held ? text.ownPhones : text.ownDevice}</Button>;
    const here = <Button key="here" disabled={busy} kind={held ? 'second' : 'main'} onClick={onPicture}>{held ? text.thisPhone : text.thisDevice}</Button>;
    const there = <Button key="there" kind="second" onClick={() => go('tv')}>{text.bigScreen}</Button>;
    return <div class="phone centered where"><Message title={text.whereLook}>{held ? [own, there, here] : [here, own]}{toBack}</Message></div>;
  }
  const ready = typed.length === CODE_LENGTH;
  return (
    <form class={`phone form enter-code ${account ? 'with-account' : ''}`} onSubmit={(e) => { e.preventDefault(); if (ready) onCode(typed); }}>
      <div class="code-ask"><label for="code">{text.enterCode}</label><p class={wrong ? 'wrong' : ''}>{wrong ? text.errors.notFound : text.codeWhere}</p></div>
      <input id="code" class="code-input" ref={first} value={typed} placeholder="ABCD" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck={false} enterkeyhint="go"
        onInput={(e) => { const v = normalizeCode(e.currentTarget.value); e.currentTarget.value = v; setTyped(v); }} />
      <Button type="submit" disabled={!ready || busy}>{text.join}</Button>
      <p class="or"><span>{text.or}</span></p>
      <Button kind="second" class="begin" onClick={() => go('where')}>{text.beginRound}</Button>
      <div class="aside"><LanguageButton onChange={onLanguage} />{account}</div>
      {onBack && toBack}
    </form>
  );
}

/** Into a round: only the name is missing */
export function JoinName({ busy, onLanguage, onName, onBack }: { busy: boolean; onLanguage(): void; onName(name: string): void; onBack(): void }) {
  useWays(onBack);
  return <NameForm go={text.join} busy={busy} onName={onName}><Button kind="quiet" onClick={onBack}>{text.back}</Button><div class="aside"><LanguageButton onChange={onLanguage} /></div></NameForm>;
}

/** The code was typed: that can be done on the couch, and anywhere else */
export function Near({ onNear, onBack }: { onNear(near: boolean): void; onBack(): void }) {
  useWays(onBack);
  return (
    <div class="phone centered"><Message picture={<TvIcon />} title={text.nearScreen}>
      <Button ref={first} onClick={() => onNear(true)}>{text.yesNear}</Button><Button kind="second" onClick={() => onNear(false)}>{text.noAway}</Button><Button kind="quiet" onClick={onBack}>{text.back}</Button>
    </Message></div>
  );
}

/** Far away with a laptop: it is everything they need, or the picture beside their phone */
export function FarWith({ busy, named, onOnly, onPhoneToo, onBack }: { busy: boolean; named: string; onOnly(name: string): void; onPhoneToo(): void; onBack(): void }) {
  const [asks, setAsks] = useState(false), back = (): void => { if (asks) setAsks(false); else onBack(); };
  useWays(back);
  const toBack = <Button kind="quiet" onClick={back}>{text.back}</Button>;
  if (asks) return <NameForm go={text.join} busy={busy} onName={onOnly}>{toBack}</NameForm>;
  return (
    <div class="phone centered"><Message title={text.farWith}>
      <Button ref={first} disabled={busy} onClick={() => (named ? onOnly(named) : setAsks(true))}>{text.farOnlyThis}</Button><Button disabled={busy} kind="second" onClick={onPhoneToo}>{text.farPhoneToo}</Button>{toBack}
    </Message></div>
  );
}

interface NameProps { /** What the button says */ go: string; busy?: boolean; onName(name: string): void; children?: ComponentChildren }
/** The name that was typed in here the last time stands there already */
export function NameForm({ go, busy, onName, children }: NameProps) {
  const known = useMyself().name, [typed, setTyped] = useState<string | null>(null), name = typed ?? known, field = useRef<HTMLInputElement | null>(null), clean = cleanName(name);
  return (
    <form class="phone form" onSubmit={(e) => { e.preventDefault(); if (clean) { field.current?.blur(); iAm({ name: clean }); onName(clean); } }}>
      <label for="name">{text.askName}</label>
      <input id="name" ref={(e) => { if (e && !field.current) first(e); field.current = e; }} value={name} maxLength={NAME_LENGTH} placeholder={text.nameHint} autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck={false} enterkeyhint="go"
        onInput={(e) => setTyped(e.currentTarget.value)} />
      <Button type="submit" disabled={!clean || busy}>{go}</Button>
      {children}
    </form>
  );
}
