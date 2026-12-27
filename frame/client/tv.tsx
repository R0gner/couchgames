import type { ComponentChildren } from 'preact';
import { Figure } from './figures';
import { useEffect, useRef, useState } from 'preact/hooks';
import { entries } from '../../games/views';
import { CODE_LENGTH, NAME_LENGTH, cleanName, normalizeCode, type LobbyView, type SessionView } from '../protocol';
import { formatNumber, text } from '../texts/index';
import { useCast, useFull } from './cast';
import { useGame } from './game';
import { Button, COLORS } from './parts';
import { QrCode } from './qr';
import { allowSound, play } from './sound';
import { load, save } from './store';

const address = () => `${location.host}${location.pathname}`.replace(/\/$/, '');

/** Large round shapes behind everything */
export const Backdrop = () => <div class="backdrop" aria-hidden="true"><i /><i /><i /></div>;

/** Whatever needs a mouse is an extra, and gone when there is nothing to click with */
function Extras({ code, onLanguage }: { code?: string; onLanguage(): void }) {
  const full = useFull(), cast = useCast(code);
  return (
    <div class="extras">
      <Button kind="quiet" onClick={onLanguage}>{text.otherLanguage}</Button>
      {cast && <Button kind="quiet" onClick={cast}>{text.cast}</Button>}
      {full && <Button kind="quiet" onClick={full}>{text.fullscreen}</Button>}
    </div>
  );
}

const ART: Readonly<Record<string, ComponentChildren>> = {
  rotbox: <svg viewBox="0 0 120 80" aria-hidden="true"><rect width="120" height="80" rx="16" fill="#2b2f3a" /><rect x="22" y="22" width="36" height="36" rx="8" fill="#e23d3d" /><circle cx="86" cy="26" r="9" fill="#7fb069" /><circle cx="96" cy="50" r="9" fill="#7fb069" /><circle cx="74" cy="60" r="9" fill="#7fb069" /><path d="M58 38h16" stroke="#ffc63f" stroke-width="5" stroke-linecap="round" /></svg>,
  bluff: <svg viewBox="0 0 120 80" aria-hidden="true"><rect width="120" height="80" rx="16" fill="#9fd8c0" /><path d="M20 14h40a9 9 0 0 1 9 9v12a9 9 0 0 1-9 9H36L24 55V44h-4a9 9 0 0 1-9-9V23a9 9 0 0 1 9-9Z" fill="#fff" stroke="#37123f" stroke-width="4" stroke-linejoin="round" /><path d="M24 29h32" stroke="#d8372f" stroke-width="6" stroke-linecap="round" /><path d="M62 32h38a9 9 0 0 1 9 9v10a9 9 0 0 1-9 9h-4v11L84 60H62a9 9 0 0 1-9-9V41a9 9 0 0 1 9-9Z" fill="#16834a" stroke="#37123f" stroke-width="4" stroke-linejoin="round" /><path d="M71 46l8 7 13-13" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" /></svg>,
  painter: <svg viewBox="0 0 120 80" aria-hidden="true"><rect width="120" height="80" rx="16" fill="#f4b6c8" /><rect x="30" y="10" width="60" height="60" rx="4" fill="#fff" stroke="#7a4a25" stroke-width="7" /><path d="M60 40V60" stroke="#1f9a43" stroke-width="6" stroke-linecap="round" /><circle cx="60" cy="25" r="7" fill="#df2a22" /><circle cx="50" cy="33" r="7" fill="#df2a22" /><circle cx="70" cy="33" r="7" fill="#df2a22" /><circle cx="54" cy="43" r="7" fill="#df2a22" /><circle cx="66" cy="43" r="7" fill="#df2a22" /><circle cx="60" cy="35" r="6" fill="#f5c400" /></svg>,
  guess: <svg viewBox="0 0 120 80" aria-hidden="true"><rect width="120" height="80" rx="16" fill="#ff9d84" /><path d="M12 58h96" stroke="#37123f" stroke-width="5" stroke-linecap="round" /><circle cx="28" cy="42" r="10" fill="#2463d6" /><circle cx="52" cy="42" r="10" fill="#16834a" /><circle cx="96" cy="42" r="10" fill="#8a3fd1" /><path d="M70 56l-11-22a13 13 0 1 1 22 0z" fill="#fff" stroke="#37123f" stroke-width="4" stroke-linejoin="round" /></svg>,
};
const GameArt = ({ id }: { id: string }) => <>{ART[id]}</>;

/** For whoever is far away: the picture of the others next to their own phone, or everything on this computer */
function Far({ code = '', onFar }: { /** From a link that somebody has sent */ code?: string; onFar(code: string, name?: string): void }) {
  const [open, setOpen] = useState(!!code), [typed, setTyped] = useState(code), [step, setStep] = useState<'code' | 'with' | 'name'>(code ? 'with' : 'code'), [name, setName] = useState(() => load<string>('name') ?? '');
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
    <form class="far" onSubmit={(e) => { e.preventDefault(); if (clean) { allowSound(); save('name', clean); onFar(typed, clean); } }}>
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

/** Where to go for whoever comes in the middle of a game */
export const Late = ({ code, plate }: { code: string; plate?: boolean }) => <div class={`late ${plate ? 'plate' : ''}`}><span>{text.joinLate}: {address()}</span><b>{code}</b></div>;

export function StartTv({ busy, invited, onNew, onFar, onPhone, onLanguage }: { busy: boolean; /** The code of a link that was sent */ invited?: string; onNew(): void; onFar(code: string, name?: string): void; onPhone(): void; onLanguage(): void }) {
  return (
    <div class="screen start">
      <Backdrop />
      <Extras onLanguage={onLanguage} />
      <div class="start-main">
        <h1>{text.title}</h1>
        <p>{text.claim}</p>
        <Button disabled={busy} onClick={() => { allowSound(); onNew(); }}>{text.newRound}</Button>
        <Far key={invited} code={invited} onFar={onFar} />
      </div>
      <div class="start-games">
        {entries.map((e) => {
          const inside = <><GameArt id={e.id} /><span><b>{e.name}</b><span>{e.about}</span></span></>;
          return e.link
            ? <a key={e.id} class="game-card" href={e.link}>{inside}</a>
            : <button key={e.id} type="button" class="game-card" disabled={busy} onClick={() => { allowSound(); onNew(); }}>{inside}</button>;
        })}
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
  const game = useGame(session.game);
  if (!session.game) return <Lobby session={session} sleepy={sleepy} onLanguage={onLanguage} />;
  if (!game || !view) return <div class="screen"><Backdrop /></div>;
  return (
    <>
      <game.Screen session={session} view={view} />
      <Late code={session.code} />
    </>
  );
}
