import { Figure } from './figures';
import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { Picture, nameOf } from '../../lobby/client/library/parts';
import { library } from '../../lobby/client/state';
import { CODE_LENGTH, NAME_LENGTH, cleanName, normalizeCode, type LobbyView, type SessionView } from '../protocol';
import { formatNumber, text } from '../texts/index';
import { useDirections } from './buttons';
import { useCast, useFull } from './cast';
import { useGame } from './game';
import { Button, COLORS } from './parts';
import { QuietCode, useCode } from './latecode';
import { QrCode } from './qr';
import { allowSound, play } from './sound';
import { iAm, useMyself } from './myself';

export const address = () => `${location.host}${location.pathname}`.replace(/\/$/, '');

/** Large round shapes behind everything */
export const Backdrop = () => <div class="backdrop" aria-hidden="true"><i /><i /><i /></div>;

/** Whatever needs a mouse is an extra, and gone when there is nothing to click with */
function Extras({ code, account, onLanguage }: { code?: string; account?: ComponentChildren; onLanguage(): void }) {
  const full = useFull(), cast = useCast(code);
  return (
    <div class="extras">
      {account}
      <Button kind="quiet" onClick={onLanguage}>{text.otherLanguage}</Button>
      {cast && <Button kind="quiet" onClick={cast}>{text.cast}</Button>}
      {full && <Button kind="quiet" onClick={full}>{text.fullscreen}</Button>}
    </div>
  );
}

/** For whoever is far away: the picture of the others next to their own phone, or everything on this computer */
function Far({ code = '', onFar }: { /** From a link that somebody has sent */ code?: string; onFar(code: string, name?: string): void }) {
  const [open, setOpen] = useState(!!code), [typed, setTyped] = useState(code), [step, setStep] = useState<'code' | 'with' | 'name'>(code ? 'with' : 'code'), known = useMyself().name, [typedName, setName] = useState<string | null>(null), name = typedName ?? known;
  const good = typed.length === CODE_LENGTH, clean = cleanName(name);
  if (!open) return <Button kind="quiet" onClick={() => setOpen(true)}>{text.farPicture}</Button>;
  if (step === 'with') return (
    <div class="far far-with">
      <p>{text.farWith}</p>
      <Button ref={(e: HTMLButtonElement | null) => { e?.focus(); }} onClick={() => setStep('name')}>{text.farOnlyThis}</Button>
      <Button kind="second" onClick={() => onFar(typed)}>{text.farPhoneToo}</Button>
    </div>
  );
  if (step === 'name') return (
    <form class="far" onSubmit={(e) => { e.preventDefault(); if (clean) { allowSound(); iAm({ name: clean }); onFar(typed, clean); } }}>
      <label for="name">{text.askName}</label>
      <input id="name" class="far-name" ref={(e) => { e?.focus(); }} value={name} maxLength={NAME_LENGTH} placeholder={text.nameHint} autocomplete="off" autocorrect="off" spellcheck={false} onInput={(e) => setName(e.currentTarget.value)} />
      <Button type="submit" disabled={!clean}>{text.next}</Button>
    </form>
  );
  return (
    <form class="far" onSubmit={(e) => { e.preventDefault(); if (good) { allowSound(); setStep('with'); } }}>
      <label for="far">{text.farCode}</label>
      <input id="far" ref={(e) => { e?.focus(); }} value={typed} placeholder="ABCD" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck={false}
        onInput={(e) => { const v = normalizeCode(e.currentTarget.value); e.currentTarget.value = v; setTyped(v); }} />
      <Button type="submit" disabled={!good}>{text.next}</Button>
    </form>
  );
}

/** Where to go for whoever comes in the middle of a game, on a page of the lobby. Over a game it is QuietCode. */
export const Late = ({ code }: { code: string }) => <div class="late"><span>{text.joinLate}: {address()}</span><b>{code}</b></div>;

export function StartTv({ account, busy, invited, onNew, onFar, onPhone, onLanguage }: { account?: ComponentChildren; busy: boolean; /** The code of a link that was sent */ invited?: string; /** game: open on the shelf from the start */ onNew(game?: string): void; onFar(code: string, name?: string): void; onPhone(): void; onLanguage(): void }) {
  useDirections('.start', '.start-main .button');
  return (
    <div class="screen start">
      <Backdrop />
      <Extras account={account} onLanguage={onLanguage} />
      <div class="start-main">
        <h1>{text.title}</h1>
        <p>{text.claim}</p>
        <Button disabled={busy} onClick={() => { allowSound(); onNew(); }}>{text.newRound}</Button>
        <Far key={invited} code={invited} onFar={onFar} />
      </div>
      <div class={`start-games ${library.length > 4 ? 'rows' : ''} ${library.length > 6 ? 'many' : ''}`}>
        {library.map((g) => (
          <button key={g.description.id} type="button" class="game-card" disabled={busy} onClick={() => { allowSound(); onNew(g.description.id); }}>
            <span class="game-picture"><Picture game={g} /></span><b>{nameOf(g)}</b>
          </button>
        ))}
      </div>
      <button type="button" class="corner-link" onClick={onPhone}>{text.iAmPhone}</button>
      <small class="photo-note">{text.photos}</small>
    </div>
  );
}

/** The couch that everybody sits down on */
export function Couch({ session, points = true }: { session: SessionView; points?: boolean }) {
  return (
    <div class="couch">
      <div class="couch-seats">
        {session.players.map((p) => (
          <div key={p.id} class="couch-seat">
            <Figure look={p.look} color={p.color} mood={p.here ? 'happy' : 'sleep'} />
            <b style={{ background: COLORS[p.color] }}>{p.name}</b>
            {points && session.played > 0 && <span>{formatNumber(p.points)}</span>}
          </div>
        ))}
        {!session.players.length && <p class="couch-empty">{text.nobody}</p>}
      </div>
    </div>
  );
}

/** What the lobby looked like before it was a library. Only in the old way, goes with it (#26). */
function Lobby({ session, sleepy, onLanguage }: { session: SessionView; sleepy: boolean; onLanguage(): void }) {
  const count = useRef(session.players.length);
  useEffect(() => {
    if (session.players.length > count.current) play('join');
    count.current = session.players.length;
  }, [session.players.length]);
  const host = session.players.find((p) => p.id === session.host);
  return (
    <div class="screen lobby">
      <Backdrop />
      <Extras code={session.code} onLanguage={onLanguage} />
      <div class="invite">
        <QrCode address={`${location.origin}${location.pathname}#${session.code}`} />
        <div>
          <h1>{text.scan}</h1>
          <p>{text.orType}</p>
          <p class="invite-address">{address()}</p>
          <p class="invite-code"><span>{text.code}</span><b>{session.code}</b></p>
        </div>
      </div>
      {sleepy && <p class="plug">{text.plug}</p>}
      <Couch session={session} points={false} />
      <p class="lobby-next">{session.renewed ? text.renewed : host && text.hostStarts(host.name)}</p>
    </div>
  );
}

export function Tv({ session, view, sleepy, onLanguage }: { session: LobbyView; view: unknown; sleepy: boolean; onLanguage(): void }) {
  const game = useGame(session.game), { hidden, toggle } = useCode(!!session.game);
  if (!session.game) return <Lobby session={session} sleepy={sleepy} onLanguage={onLanguage} />;
  if (!game || !view) return <div class="screen"><Backdrop /></div>;
  return (
    <>
      <game.Screen session={session} view={view} />
      {!hidden && <QuietCode code={session.code} onHide={toggle} />}
    </>
  );
}
