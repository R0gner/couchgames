/** @jsxImportSource preact */
/** The library on a big screen: the TV or laptop of a room, for controllers, keyboard, mouse and fingers */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { QrCode } from '../../../frame/client/qr';
import type { Mode } from '../../../sdk/contract';
import { placesOf, type Member, type Send, type State } from './data';
import { First } from './first';
import { nameOfPad, pressOfKey, signOf, watchPads } from './pads';
import { Facts, Person, Picture, Reasons, aboutOf, codeHelps, hostOf, nameOf, needsScreen } from './parts';
import { Seats, seatOrder } from './seats';
import { arrange, Shelves } from './shelf';
import { grid, shelves } from './shelves';
import { KeyCap, PadButton, Sign } from './signs';
import { find, firstOf, keep, move, type Plan, type Press, type Side, type Spot, type Where } from './steer';
import { text } from './texts/index';
import { whoPressed, type Source } from './who';
import './library.css';

export interface Extra { name: string; does(): void }
export interface BigProps {
  state: State;
  /** The id of this device in state.company.devices */
  device: string;
  send: Send;
  /** One sentence that everybody should read, above the shelves */
  notice?: string | false;
  /** What this screen can do besides: its language, full screen. Behind one button, for every kind of hand. */
  extras?: readonly Extra[];
  /** Back on the shelf, where there is nothing left to go back to */
  onBack?(): void;
}

/** Which button of a controller somebody has to press here, if they have one here */
const padAt = (person: Member | undefined, device: string): number | null => { const h = person?.inputs.find((i) => i.with === 'controller' && i.device === device); return h?.with === 'controller' ? h.pad : null; };

const Backdrop = () => <div class="backdrop" aria-hidden="true"><i /><i /><i /></div>;

const modeWords = (state: State, mode: Mode): string => (mode === 'couch' && placesOf(state.company).length > 1 ? text.modes.couchApart : text.modes[mode]);
/** The one that was chosen, as long as it is possible */
export const modeOf = (state: State, game: string, fits: readonly Mode[]): Mode | undefined => fits.find((m) => m === state.modes[game]) ?? fits[0];

/** What the line above the shelves takes away from them, as in library.css */
const NOTICE = 2.2;
const sizeOfName = (name: string): string => (name.length > 20 ? 'longest' : name.length > 13 ? 'long' : '');

export function BigLibrary({ state, device, send, notice, extras = [], onBack }: BigProps) {
  const { company } = state, here = company.devices.find((d) => d.id === device)?.place ?? '', host = hostOf(state);
  const arranged = useMemo(() => arrange(shelves(state), notice ? NOTICE : 0), [state.games, state.company, state.last, state.phonePads, !!notice]);
  const entries = arranged.pages.flatMap((page) => page.flatMap((part) => part.rows.flat()));

  const [where, setWhere] = useState<Where | null>(null);
  // What was sent comes back later. Until then this device is already further.
  const sent = useRef<string[]>([]), seen = useRef<string | null | undefined>(undefined);
  const [asking, setAsking] = useState<{ person: string; yes: boolean } | null>(null);
  /** The settings are open, and which of them has the focus. The one after the last goes back. */
  const [menu, setMenu] = useState<number | null>(null);
  const [nudge, setNudge] = useState(0), [shake, setShake] = useState(0);

  const pages = grid(arranged.pages), order = seatOrder(state, here);
  const planFor = (id: string | null): Plan => {
    const fits = entries.find((e) => e.id === id)?.fit.fits.length ?? 0;
    return { pages, side: [...(extras.length ? ['more' as const] : []), ...(fits > 1 ? ['mode' as const] : []), ...(fits ? ['go' as const] : [])], people: order };
  };
  let wanted: string | null = null;
  if (seen.current !== state.focus) {
    seen.current = state.focus;
    const echo = state.focus === null ? -1 : sent.current.indexOf(state.focus);
    if (echo >= 0) sent.current = sent.current.slice(echo + 1); else { sent.current = []; wanted = state.focus; }
  }
  const any = planFor(null), id = [wanted, where?.game].find((g) => !!g && !!find(any, g)) ?? firstOf(any), plan = planFor(id);
  const now = keep(plan, where, id);
  useLayoutEffect(() => { if (now && (now.game !== where?.game || now.spot !== where.spot)) setWhere(now); });

  const open = entries.find((e) => e.id === now?.game), mode = open && modeOf(state, open.id, open.fit.fits);
  const dialog = asking && company.people.find((p) => p.id === asking.person && p !== host && p.here) ? asking : null;

  const go = (next: Where): void => {
    setWhere(next);
    if (next.game === now?.game) return;
    sent.current.push(next.game);
    send({ t: 'focus', game: next.game });
  };
  const start = (): void => { if (open && mode) send({ t: 'start', game: open.id, mode }); else setShake((n) => n + 1); };
  const change = (): void => { if (open && open.fit.fits.length > 1) send({ t: 'mode', game: open.id, mode: open.fit.fits.find((m) => m !== mode)! }); };
  const wish = (p: Member, game: string): void => send({ t: 'wish', person: p.id, game: state.wishes[p.id] === game ? null : game });
  const ask = (person: string): void => { if (person !== host?.id && company.people.some((p) => p.id === person && p.here)) setAsking({ person, yes: true }); };
  const answer = (yes: boolean): void => { if (dialog && yes) { send({ t: 'host', person: dialog.person }); if (now) setWhere({ ...now, spot: { at: 'game' } }); } setAsking(null); };

  const does = (i: number): void => { setMenu(null); extras[i]?.does(); };

  const choose = (spot: Spot): void => {
    switch (spot.at) {
      case 'game': start(); return;
      case 'side': ({ go: start, mode: change, more: () => setMenu(0) })[spot.what](); return;
      case 'person': ask(spot.id);
    }
  };
  const back = (): void => { if (now && now.spot.at !== 'game') setWhere({ ...now, spot: { at: 'game' } }); else onBack?.(); };
  const inDialog = (press: Press): void => {
    switch (press) {
      case 'left': case 'right': setAsking({ ...dialog!, yes: press === 'left' }); return;
      case 'choose': answer(dialog!.yes); return;
      case 'back': answer(false);
    }
  };
  const inMenu = (press: Press): void => {
    const all = extras.length + 1;
    switch (press) {
      case 'up': case 'left': setMenu((menu! + all - 1) % all); return;
      case 'down': case 'right': setMenu((menu! + 1) % all); return;
      case 'choose': does(menu!); return;
      case 'back': setMenu(null);
    }
  };
  const pressed = (press: Press, source: Source): void => {
    const p = whoPressed(company, device, source);
    // As long as nobody is there everybody may
    if (menu !== null && (p ?? undefined) === host) { inMenu(press); return; }
    if (!p) { if (source.from === 'pad') send({ t: 'join', with: 'controller', pad: source.pad }); else if (press !== 'back') send({ t: 'join', with: 'keyboard' }); else onBack?.(); return; }
    if (p !== host) {
      if (press === 'wish' && now) wish(p, now.game);
      else if (press === 'choose') setNudge((n) => n + 1);
      return;
    }
    if (dialog) { inDialog(press); return; }
    if (!now) return;
    switch (press) {
      case 'choose': choose(now.spot); return;
      case 'back': back(); return;
      // Whoever chooses needs no wish. From a game in the middle of a row there is no other way to its mode.
      case 'wish': change(); return;
      default: go(move(plan, now, press));
    }
  };

  const latest = useRef(pressed);
  latest.current = pressed;
  useEffect(() => watchPads(({ pad, press }) => latest.current(press, { from: 'pad', pad })), []);
  useEffect(() => {
    const key = (e: KeyboardEvent): void => {
      const press = pressOfKey(e.code), to = e.target;
      if (!press || e.ctrlKey || e.altKey || e.metaKey || (to instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(to.tagName))) return;
      // Otherwise the button that was clicked last is pressed as well
      e.preventDefault();
      if (!e.repeat || !['choose', 'back', 'wish'].includes(press)) latest.current(press, { from: 'keyboard' });
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);

  const more = extras.length > 0 && (
    <button type="button" tabIndex={-1} class={`lb-more ${now?.spot.at === 'side' && now.spot.what === 'more' ? 'on' : ''}`} aria-label={text.settings} onClick={() => setMenu(0)}><Sign id="more" /></button>
  );
  const settings = menu !== null && (
    <div class="lb-dialog" role="dialog">
      <div>
        <h1>{text.settings}</h1>
        <div class="lb-list">
          {[...extras.map((e) => e.name), text.close].map((name, i) => <button key={name} type="button" tabIndex={-1} class={`lb-go ${i < extras.length ? '' : 'no'} ${menu === i ? 'on' : ''}`} onClick={() => does(i)}>{name}</button>)}
        </div>
      </div>
    </div>
  );
  const line = notice && <p class="lb-notice">{notice}</p>;
  if (!company.people.length || !now || !open) return <First state={state}>{line}{more}{settings}</First>;

  /** A click or a tap. The host does it, everybody else at their own computer can only wish. */
  const byHand = (does: () => void, others?: (p: Member) => void) => (): void => {
    const p = whoPressed(company, device, { from: 'mouse' });
    if (p === host) does(); else if (p && others) others(p); else setNudge((n) => n + 1);
  };
  const page = find(plan, now.game)?.page ?? 0, turn = (to: number): void => { const game = pages[to]?.[0]?.[0]; if (game) go({ game, spot: { at: 'game' } }); };
  const at = (what: Side): string => (now.spot.at === 'side' && now.spot.what === what ? 'on' : '');
  const hostPad = padAt(host, device), others = company.people.filter((p) => p !== host), otherPad = others.map((p) => padAt(p, device)).find((n) => n !== null) ?? null;
  const hostKeys = !!host?.inputs.some((h) => h.with === 'keyboard' && h.device === device);
  const otherKeys = others.some((p) => p.inputs.some((h) => h.with === 'keyboard' && h.device === device));
  const { game, fit } = open, helps = codeHelps(fit), asked = dialog && company.people.find((p) => p.id === dialog.person)!;

  return (
    <div class="screen lb" onMouseDown={(e) => e.preventDefault()}>
      <Backdrop />
      <div class={`lb-stage ${notice ? 'noticed' : ''}`}>
        {line}
        <Shelves arranged={arranged} page={page} state={state} game={now.game} here={now.spot.at === 'game'} onPick={(g) => byHand(() => go({ game: g, spot: { at: 'game' } }), (p) => wish(p, g))()} />
        {pages.length > 1 && (
          <div class="lb-pager">
            <button type="button" tabIndex={-1} disabled={!page} aria-label={text.previousPage} onClick={byHand(() => turn(page - 1))}><Sign id="left" /></button>
            <span>{text.page(page + 1, pages.length)}</span>
            <button type="button" tabIndex={-1} disabled={page >= pages.length - 1} aria-label={text.nextPage} onClick={byHand(() => turn(page + 1))}><Sign id="right" /></button>
          </div>
        )}
        <div key={shake} class={`lb-panel ${helps ? 'helps' : ''} ${shake ? 'shake' : ''}`} data-open={open.id}>
          <div class="lb-cover">
            <Picture game={game} />
            {more}
            {(otherPad !== null || otherKeys) && <span class="lb-hint">{otherPad !== null ? <PadButton at={signOf(nameOfPad(otherPad), 'wish')} /> : <KeyCap>W</KeyCap>}{text.wishToo}</span>}
          </div>
          <div class="lb-in">
            <div><h1 class={sizeOfName(nameOf(game))}>{nameOf(game)}</h1>{!helps && <p>{aboutOf(game)}</p>}</div>
            {!helps && <Facts game={game} fit={fit} state={state} />}
            {!mode && <Reasons state={state} fit={fit} />}
            {game.link && mode && <p>{text.ownPage(game.link)}</p>}
            {mode && !game.link && (fit.fits.length > 1
              ? <button type="button" tabIndex={-1} class={`lb-mode ${at('mode')}`} onClick={byHand(change)}><Sign id={mode} /><span>{modeWords(state, mode)}</span><u>{text.change}</u>{hostPad !== null ? <PadButton at={signOf(nameOfPad(hostPad), 'wish')} /> : hostKeys && <KeyCap>W</KeyCap>}</button>
              : <div class="lb-mode"><Sign id={mode} /><span>{modeWords(state, mode)}</span></div>)}
            {mode && <button type="button" tabIndex={-1} class={`lb-go ${at('go')}`} onClick={byHand(start)}>{hostPad !== null && <PadButton at={signOf(nameOfPad(hostPad), 'choose')} />}{game.link ? text.open : open.id === state.last ? text.again : text.go}</button>}
            {helps && (
              <div class="lb-code-large">
                <QrCode address={state.link} />
                <p><b>{text.scan}</b></p>
                <p>{needsScreen(fit) ? <>{text.openThere} {state.address}</> : text.orCode}</p>
                <span class="lb-code">{state.code}</span>
              </div>
            )}
          </div>
        </div>
        <Seats state={state} here={here} focus={now.spot.at === 'person' ? now.spot.id : null} nudge={nudge} onPick={(p) => byHand(() => { go({ ...now, spot: { at: 'person', id: p } }); ask(p); })()} />
        {!helps && (
          <div class="lb-join"><QrCode address={state.link} /><div><p>{text.joinHere}<br />{state.address.split('.').slice(0, 1)}.<br />{state.address.split('.').slice(1).join('.')}</p><span class="lb-code">{state.code}</span></div></div>
        )}
        {asked && (
          <div class="lb-dialog" role="dialog">
            <div>
              <Person of={asked} />
              <h1>{text.handOver(asked.name)}</h1>
              <p>{text.handOverMeans(asked.name)}</p>
              <div class="lb-answers">
                <button type="button" tabIndex={-1} class={`lb-go ${dialog!.yes ? 'on' : ''}`} onClick={byHand(() => answer(true))}>{text.yes(asked.name)}</button>
                <button type="button" tabIndex={-1} class={`lb-go no ${dialog!.yes ? '' : 'on'}`} onClick={byHand(() => answer(false))}>{text.no}</button>
              </div>
            </div>
          </div>
        )}
        {settings}
      </div>
    </div>
  );
}
