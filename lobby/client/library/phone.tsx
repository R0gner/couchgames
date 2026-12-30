/** @jsxImportSource preact */
/** The library on a phone, for fingers. The host chooses here, everybody else sees what is chosen and points at what they would like. One thing at a time, pages instead of scrolling. */
import type { ComponentChildren } from 'preact';
import { useEffect, useMemo, useState } from 'preact/hooks';
import { useBack } from '../../../frame/client/back';
import { Button } from '../../../frame/client/parts';
import { QrCode } from '../../../frame/client/qr';
import { changeWords, modeOf, modeWords } from './big';
import { useInvite } from './invite';
import { type LibraryGame, type Member, type Send, type State } from './data';
import { modeFor, type Fit } from '../../fits';
import { Facts, Person, Picture, Reasons, Wishes, aboutOf, codeHelps, hostOf, nameOf, needsScreen, say, tagOf, wishesFor } from './parts';
import { inOneRow, pages, shelves, type Page, type Shelf } from './shelves';
import { Decor, Sign } from './signs';
import { text } from './texts/index';
import './library.css';

export interface PhoneProps { state: State; /** Whose phone it is */ you: string; send: Send; /** The game that the host has come for: it is open from the beginning, once */ opens?: string; onOpened?(): void }

/** Lying on its side and low, like in style.css of the site */
interface Size { width: number; height: number; lying: boolean }
const measure = (): Size => ({ width: window.innerWidth, height: window.innerHeight, lying: window.innerWidth > window.innerHeight && window.innerHeight <= 480 });
function useWindow(): Size {
  const [size, set] = useState(measure);
  useEffect(() => { const changed = () => set(measure()); window.addEventListener('resize', changed); changed(); return () => window.removeEventListener('resize', changed); }, []);
  return size;
}

/** Pixels: a row with a picture that can still be recognised, one that needs room for frames around the games, a heading, and what is above and below. As in library.css. */
const ROW = 112, TALL_ROW = 144, GUEST_ROW = 126, TALL_GUEST_ROW = 148, HEADING = 36, TALL_HEADING = 44, NARROW_HEADING = 46, PAGER = 76;
function divide(list: Shelf[], size: Size, around: number, headings: boolean): Page[] {
  if (size.lying) return inOneRow(list, 4);
  const tall = size.height > 640;
  const costs = (more: number) => ({ columns: size.width >= 700 ? 3 : 2, row: headings ? (tall ? TALL_ROW : ROW) : (tall ? TALL_GUEST_ROW : GUEST_ROW), heading: headings ? (size.width < 375 ? NARROW_HEADING : tall ? TALL_HEADING : HEADING) : 0, between: 0, room: size.height - around - more });
  const one = pages(list, costs(0));
  return one.length > 1 ? pages(list, costs(PAGER)) : one;
}

interface TileProps { game: LibraryGame; fit: Fit; state: State; class?: string; flag?: string; sits: Member[]; onTap(): void }
const Tile = ({ game, class: cls = '', flag, sits, onTap }: TileProps) => (
  <button type="button" class={`lb-tile ${cls}`} data-game={game.description.id} onClick={onTap}>
    <span class="lb-pic"><Picture game={game} />{flag && <span class="lb-flag">{flag}</span>}</span>
    <b>{nameOf(game)}</b>
    <Wishes of={sits} />
  </button>
);

function Tiles({ page, size, state, headings, tile }: { page: Page; size: Size; state: State; headings: boolean; tile(e: Page[number]['rows'][number][number]): ComponentChildren }) {
  const columns = size.width >= 700 ? 3 : 2, count = page.reduce((n, p) => n + p.rows[0]!.length, 0);
  const heading = (p: Page[number]) => headings && <h2>{p.reason ? say(state, p.reason, 'shelf') : text.fits}</h2>;
  if (size.lying) return (
    <div class="lb-side" style={{ gridTemplateColumns: [...page.map((p) => `minmax(0, ${p.rows[0]!.length}fr)`), ...(count < 4 ? [`minmax(0, ${4 - count}fr)`] : [])].join(' ') }}>
      {page.map((p, i) => (
        <div key={i}>{heading(p)}<div class="lb-tiles" style={{ gridTemplateColumns: `repeat(${p.rows[0]!.length}, minmax(0, 1fr))` }}>{p.rows[0]!.map(tile)}</div><div class="lb-board" /></div>
      ))}
      {count < 4 && <div><div class="lb-tiles lb-hole"><Decor places={1} /></div><div class="lb-board" /></div>}
    </div>
  );
  return (
    <div class="lb-pile">
      {page.flatMap((p, i) => [
        headings && <div key={`h${i}`}>{heading(p)}</div>,
        ...p.rows.map((row) => {
          // A single game may as well be large
          const alone = p.rows.length === 1 && row.length === 1 && !p.more && page.length > 1;
          return (
            <div key={row[0]!.id} class="lb-layer">
              <div class={`lb-tiles ${alone ? 'alone' : ''}`} style={{ gridTemplateColumns: `repeat(${alone ? 1 : columns}, minmax(0, 1fr))` }}>{row.map(tile)}{!alone && row.length < columns && <Decor places={columns - row.length} />}</div>
              <div class="lb-board" />
            </div>
          );
        }),
      ])}
    </div>
  );
}

/** left: how many games come after this page */
function Pager({ page, of, left, lying, onTurn }: { page: number; of: number; left: number; lying: boolean; onTurn(to: number): void }) {
  if (of < 2) return null;
  if (lying) return (
    <div class="lb-turn">
      <button type="button" disabled={!page} aria-label={text.previousPage} onClick={() => onTurn(page - 1)}><Sign id="left" /></button>
      <button type="button" disabled={page >= of - 1} aria-label={text.nextPage} onClick={() => onTurn(page + 1)}><Sign id="right" /></button>
    </div>
  );
  return (
    <div class={`lb-pages ${page && left ? 'two' : ''}`}>
      {page > 0 && <Button kind="second" onClick={() => onTurn(page - 1)}>{text.previousPage}</Button>}
      {left > 0 && <Button kind="second" onClick={() => onTurn(page + 1)}>{text.morePages(left)}</Button>}
    </div>
  );
}
const gamesIn = (list: readonly Page[]): number => list.reduce((n, page) => n + page.reduce((m, p) => m + p.rows.reduce((k, r) => k + r.length, 0), 0), 0);

const Crew = ({ state, onTap }: { state: State; onTap(): void }) => (
  <button type="button" class="lb-crew" onClick={onTap}><span>{state.company.people.map((p) => <Person key={p.id} of={p} />)}</span><Sign id="plus" />{text.invite}</button>
);

function OpenGame({ state, game, fit, send, onBack }: { state: State; game: LibraryGame; fit: Fit; send: Send; onBack(): void }) {
  const id = game.description.id, mode = modeOf(state, id, fit.fits), helps = codeHelps(fit);
  const toShelf = <Button kind="quiet" onClick={onBack}>{text.toTheShelf}</Button>;
  const words = mode && modeWords(state, mode, fit, true);
  return (
    <div class={`phone lb-open ${helps ? 'lb-helps' : ''} ${fit.apart.length ? 'lb-far' : ''}`}>
      <div class={`lb-cover ${helps ? 'small' : ''}`}><Picture game={game} /></div>
      <div class="lb-about">
        <h1>{nameOf(game)}</h1>
        {!helps && <p>{aboutOf(game)}</p>}
        {!helps && <Facts game={game} fit={fit} state={state} long />}
        {!mode && <Reasons state={state} fit={fit} />}
        {helps && <p class="lb-how">{needsScreen(fit) ? text.openWithCode(state.address, state.code) : text.scan}</p>}
        {game.link && mode && <p class="lb-how">{text.ownPage(game.link)}</p>}
        {mode && !game.link && (fit.fits.length > 1
          ? <button type="button" class={`lb-pmode ${fit.apart.length ? 'apart' : ''}`} onClick={() => send({ t: 'mode', game: id, mode: fit.fits.find((m) => m !== mode)! })}><Sign id={modeFor(mode)} /><span>{words}{fit.apart.length > 0 && <u>{changeWords(mode, fit.fits)}</u>}</span>{!fit.apart.length && <u>{text.change}</u>}</button>
          : <div class="lb-pmode"><Sign id={modeFor(mode)} /><span>{words}</span></div>)}
        {mode && <Button onClick={() => send({ t: 'start', game: id, mode })}>{game.link ? text.open : id === state.last ? text.again : text.go}</Button>}
      </div>
      {helps && <div class="lb-qr"><QrCode address={state.link} /></div>}
      <div class="lb-leave">{toShelf}</div>
    </div>
  );
}

type At = { at: 'shelf' } | { at: 'game'; id: string } | { at: 'invite' } | { at: 'whom' } | { at: 'sure'; person: string };

function HostPhone({ state, you, send, opens, onOpened }: PhoneProps) {
  const size = useWindow(), list = useMemo(() => shelves(state), [state.games, state.company, state.last, state.phonePads]);
  const [at, go] = useState<At>(opens ? { at: 'game', id: opens } : { at: 'shelf' }), [turned, turn] = useState(0), [settled, settle] = useState(false);
  const invite = useInvite(state);
  useEffect(() => { onOpened?.(); }, []);
  useEffect(() => { if (state.back && !opens) { settle(false); go({ at: 'shelf' }); } }, [state.back, state.last]);
  const entries = list.flatMap((s) => s.entries), me = state.company.people.find((p) => p.id === you)!;
  const open = (id: string): void => { go({ at: 'game', id }); if (id !== state.focus) send({ t: 'focus', game: id }); };
  const toShelf = () => go({ at: 'shelf' });
  useBack(at.at !== 'shelf', toShelf);

  if (at.at === 'game') {
    const e = entries.find((x) => x.id === at.id);
    if (e) return <OpenGame state={state} game={e.game} fit={e.fit} send={send} onBack={toShelf} />;
  }
  if (at.at === 'invite') return (
    <div class="phone lb-invite">
      <div class="lb-qr"><QrCode address={state.link} /></div>
      <div class="lb-about">
        <h1>{text.inviteTitle}</h1><p class="lb-show">{text.showCode}</p><p class="lb-type">{state.address} <b class="lb-code">{state.code}</b></p>
        <Button kind="second" onClick={() => invite.send(me.name)}>{invite.words ?? text.sendLink}</Button>
        {state.company.people.length > 1 && <Button kind="second" onClick={() => go({ at: 'whom' })}>{state.company.people.some((p) => p !== me && p.here) ? text.someoneElse : text.free}</Button>}
        <div class="pair"><Button kind="quiet" onClick={toShelf}>{text.back}</Button><Button kind="quiet" onClick={() => send({ t: 'myself' })}>{text.myselfShort}</Button></div>
      </div>
    </div>
  );
  if (at.at === 'whom') return (
    <div class="phone lb-whom">
      <h1>{text.whoChooses}</h1>
      <div class="lb-people">{state.company.people.filter((p) => p !== me).map((p) => <button key={p.id} type="button" data-person={p.id} onClick={() => go({ at: 'sure', person: p.id })}><Person of={p} /><b>{p.name}</b></button>)}</div>
      <Button kind="quiet" onClick={toShelf}>{text.toTheShelf}</Button>
    </div>
  );
  const sure = at.at === 'sure' && state.company.people.find((p) => p.id === at.person);
  // Whoever has their phone there leaves with it
  const free = sure && !(sure.here && sure.inputs.some((h) => h.with === 'phone')) && <Button kind="second" onClick={() => { toShelf(); send({ t: 'free', person: sure.id }); }}>{text.free}</Button>;
  if (sure && !sure.here) return (
    <div class="phone centered">
      <div class="message"><div class="message-picture"><Person of={sure} /></div><div class="message-words"><h1>{text.isAway(sure.name)}</h1>{free}<Button kind="quiet" onClick={toShelf}>{text.back}</Button></div></div>
    </div>
  );
  if (sure) return (
    <div class="phone centered">
      <div class="message"><div class="message-picture"><Person of={sure} /></div><div class="message-words"><h1>{text.handOver(sure.name)}</h1><p>{text.handOverMeans(sure.name)}</p>
        <Button onClick={() => { toShelf(); send({ t: 'host', person: sure.id }); }}>{text.yes(sure.name)}</Button>{free}<Button kind="second" onClick={toShelf}>{text.no}</Button></div></div>
    </div>
  );

  const last = entries.find((e) => e.id === state.last), mode = last && modeOf(state, last.id, last.fit.fits);
  if (state.back && !settled && last && mode) return (
    <div class="phone lb-back">
      <h1>{text.everybodyBack}</h1>
      <Crew state={state} onTap={() => go({ at: 'invite' })} />
      <div class="lb-cover"><Picture game={last.game} /><span class="lb-flag">{text.justPlayed}</span></div>
      <div class="lb-about"><h2>{nameOf(last.game)}</h2><Button onClick={() => send({ t: 'start', game: last.id, mode })}>{text.again}</Button><Button kind="second" onClick={() => settle(true)}>{text.anotherGame}</Button></div>
    </div>
  );

  // Above: the question and who is there. Below: the last board.
  const all = divide(list, size, size.height <= 640 ? 118 : 140, true), page = Math.min(turned, all.length - 1);
  return (
    <div class="phone lb-choose">
      <div class="lb-lead"><h1>{text.whatToPlay(me.name)}</h1><Crew state={state} onTap={() => go({ at: 'invite' })} />{size.lying && <Pager page={page} of={all.length} left={0} lying onTurn={turn} />}</div>
      <Tiles page={all[page] ?? []} size={size} state={state} headings tile={(e) => <Tile key={e.id} game={e.game} fit={e.fit} state={state} class={e.fit.fits.length ? '' : 'not'} flag={e.id === state.last ? text.justPlayed : tagOf(state, e.fit)} sits={wishesFor(state, e.id)} onTap={() => open(e.id)} />} />
      {!size.lying && <Pager page={page} of={all.length} left={gamesIn(all.slice(page + 1))} lying={false} onTurn={turn} />}
    </div>
  );
}

function GuestPhone({ state, you, send }: PhoneProps) {
  const size = useWindow(), list = useMemo((): Shelf[] => { const entries = shelves(state).flatMap((s) => s.entries); return [{ reason: null, entries }]; }, [state.games, state.company, state.last, state.phonePads]);
  const invite = useInvite(state);
  const [turned, turn] = useState(0), host = hostOf(state), wish = state.wishes[you], entries = list[0]!.entries;
  const looks = entries.find((e) => e.id === state.focus) ?? entries[0], me = state.company.people.find((p) => p.id === you)!;
  const all = divide(list, size, size.height <= 640 ? 182 : 210, false), page = Math.min(turned, all.length - 1);
  return (
    <div class="phone lb-choose lb-guest">
      <div class={`lb-lead ${all.length > 1 ? 'paged' : ''}`}>
        <div><h1>{wish ? text.hostSees(host?.name ?? '') : text.whatWouldYouLike}</h1><p>{wish && looks ? text.hostLooks(host?.name ?? '', nameOf(looks.game)) : text.tapOne(host?.name ?? '')}</p></div>
        {size.lying && <button type="button" class="lb-crew" onClick={() => send({ t: 'myself' })}><span><Person of={me} /></span>{text.myselfShort}</button>}
        {size.lying && <button type="button" class="lb-crew lb-send" onClick={() => invite.send(me.name)}>{invite.words ?? text.sendLinkShort}</button>}
        {size.lying && <Pager page={page} of={all.length} left={0} lying onTurn={turn} />}
      </div>
      <Tiles page={all[page] ?? []} size={size} state={state} headings={false} tile={(e) => {
        const mine = e.id === wish, chosen = e === looks;
        return <Tile key={e.id} game={e.game} fit={e.fit} state={state} class={`${chosen ? 'host' : ''} ${mine ? 'mine' : ''}`} flag={mine ? text.yourWish : chosen ? text.looks(host?.name ?? '') : undefined}
          sits={[...(chosen && host ? [host] : []), ...wishesFor(state, e.id)]} onTap={() => send({ t: 'wish', person: you, game: mine ? null : e.id })} />;
      }} />
      {!size.lying && <Pager page={page} of={all.length} left={gamesIn(all.slice(page + 1))} lying={false} onTurn={turn} />}
      {!size.lying && <div class="pair"><Button kind="quiet" onClick={() => send({ t: 'myself' })}>{text.myselfShort}</Button><Button kind="quiet" onClick={() => invite.send(me.name)}>{invite.words ?? text.sendLinkShort}</Button></div>}
    </div>
  );
}

export function PhoneLibrary(props: PhoneProps) {
  if (!props.state.company.people.some((p) => p.id === props.you)) return null;
  return props.state.company.host === props.you ? <HostPhone {...props} /> : <GuestPhone {...props} />;
}
