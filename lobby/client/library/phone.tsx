/** @jsxImportSource preact */
/** The library on a phone, for fingers. The host chooses here, everybody else sees what is chosen and points at what they would like. All shelves in one vertical scrolling list. */
import type { ComponentChildren } from 'preact';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { useBack } from '../../../frame/client/back';
import { Button } from '../../../frame/client/parts';
import { QrCode } from '../../../frame/client/qr';
import { changeWords, modeOf, modeWords } from './big';
import { useInvite } from './invite';
import { type LibraryGame, type Member, type Send, type State } from './data';
import { modeFor, type Fit } from '../../fits';
import { Facts, Person, Picture, Reasons, Wishes, aboutOf, codeHelps, hostOf, nameOf, needsScreen, say, tagOf, wishesFor } from './parts';
import { rowsOf, shelves, type Shelf } from './shelves';
import { Decor, Sign } from './signs';
import { text } from './texts/index';
import './library.css';

export interface PhoneProps { state: State; /** Whose phone it is */ you: string; send: Send; /** The game that the host has come for: it is open from the beginning, once */ opens?: string; onOpened?(): void }

/** Lying on its side and low, like in style.css of the site */
interface Size { width: number; lying: boolean }
const measure = (): Size => ({ width: window.innerWidth, lying: window.innerWidth > window.innerHeight && window.innerHeight <= 480 });
function useWindow(): Size {
  const [size, set] = useState(measure);
  useEffect(() => { const changed = () => set(measure()); window.addEventListener('resize', changed); changed(); return () => window.removeEventListener('resize', changed); }, []);
  return size;
}
const columnsFor = (width: number): number => (width >= 700 ? 4 : width >= 520 ? 3 : 2);

interface TileProps { game: LibraryGame; fit: Fit; state: State; class?: string; flag?: string; sits: Member[]; onTap(): void }
const Tile = ({ game, class: cls = '', flag, sits, onTap }: TileProps) => (
  <button type="button" class={`lb-tile ${cls}`} data-game={game.description.id} onClick={onTap}>
    <span class="lb-pic"><Picture game={game} /></span>
    <b>{nameOf(game)}</b>
    {flag && <span class="lb-flag">{flag}</span>}
    <Wishes of={sits} />
  </button>
);

function Tiles({ list, columns, state, headings, tile }: { list: readonly Shelf[]; columns: number; state: State; headings: boolean; tile(e: Shelf['entries'][number]): ComponentChildren }) {
  return (
    <div class="lb-pile">
      {list.flatMap((shelf, i) => [
        headings && <h2 key={`h${i}`} class={i ? 'lb-more-shelf' : ''}>{shelf.reason ? say(state, shelf.reason, 'shelf') : text.fits}</h2>,
        ...rowsOf(shelf, columns).map((row) => (
          <div key={row[0]!.id} class="lb-layer">
            <div class="lb-tiles" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
              {row.map(tile)}
              {row.length < columns && <Decor places={columns - row.length} />}
            </div>
            <div class="lb-board" />
          </div>
        )),
      ])}
    </div>
  );
}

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
  const [at, go] = useState<At>(opens ? { at: 'game', id: opens } : { at: 'shelf' }), [settled, settle] = useState(false);
  const shelf = useRef<HTMLDivElement>(null), scrolled = useRef(0);
  const invite = useInvite(state);
  useEffect(() => { onOpened?.(); }, []);
  useEffect(() => { if (state.back && !opens) { scrolled.current = 0; settle(false); go({ at: 'shelf' }); } }, [state.back, state.last]);
  useLayoutEffect(() => { if (at.at === 'shelf' && shelf.current) shelf.current.scrollTop = scrolled.current; }, [at.at, state.back, settled]);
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

  const columns = columnsFor(size.width);
  return (
    <div ref={shelf} class="phone lb-choose" onScroll={(e) => { scrolled.current = e.currentTarget.scrollTop; }}>
      <div class="lb-sheet">
        <div class="lb-lead"><h1>{text.whatToPlay(me.name)}</h1><Crew state={state} onTap={() => go({ at: 'invite' })} /></div>
        <Tiles list={list} columns={columns} state={state} headings tile={(e) => <Tile key={e.id} game={e.game} fit={e.fit} state={state} class={e.fit.fits.length ? '' : 'not'} flag={e.id === state.last ? text.justPlayed : tagOf(state, e.fit)} sits={wishesFor(state, e.id)} onTap={() => open(e.id)} />} />
      </div>
    </div>
  );
}

function GuestPhone({ state, you, send }: PhoneProps) {
  const size = useWindow(), list = useMemo((): Shelf[] => { const entries = shelves(state).flatMap((s) => s.entries); return [{ reason: null, entries }]; }, [state.games, state.company, state.last, state.phonePads]);
  const invite = useInvite(state);
  const host = hostOf(state), wish = state.wishes[you], entries = list[0]!.entries;
  const looks = entries.find((e) => e.id === state.focus) ?? entries[0], me = state.company.people.find((p) => p.id === you)!;
  const columns = columnsFor(size.width);
  return (
    <div class="phone lb-choose lb-guest">
      <div class="lb-sheet">
        <div class="lb-lead">
          <div><h1>{wish ? text.hostSees(host?.name ?? '') : text.whatWouldYouLike}</h1><p>{wish && looks ? text.hostLooks(host?.name ?? '', nameOf(looks.game)) : text.tapOne(host?.name ?? '')}</p></div>
          {size.lying && <button type="button" class="lb-crew" onClick={() => send({ t: 'myself' })}><span><Person of={me} /></span>{text.myselfShort}</button>}
          {size.lying && <button type="button" class="lb-crew lb-send" onClick={() => invite.send(me.name)}>{invite.words ?? text.sendLinkShort}</button>}
        </div>
        <Tiles list={list} columns={columns} state={state} headings={false} tile={(e) => {
          const mine = e.id === wish, chosen = e === looks;
          return <Tile key={e.id} game={e.game} fit={e.fit} state={state} class={`${chosen ? 'host' : ''} ${mine ? 'mine' : ''}`} flag={mine ? text.yourWish : chosen ? text.looks(host?.name ?? '') : undefined}
            sits={[...(chosen && host ? [host] : []), ...wishesFor(state, e.id)]} onTap={() => send({ t: 'wish', person: you, game: mine ? null : e.id })} />;
        }} />
        {!size.lying && <div class="pair"><Button kind="quiet" onClick={() => send({ t: 'myself' })}>{text.myselfShort}</Button><Button kind="quiet" onClick={() => invite.send(me.name)}>{invite.words ?? text.sendLinkShort}</Button></div>}
      </div>
    </div>
  );
}

export function PhoneLibrary(props: PhoneProps) {
  if (!props.state.company.people.some((p) => p.id === props.you)) return null;
  return props.state.company.host === props.you ? <HostPhone {...props} /> : <GuestPhone {...props} />;
}
