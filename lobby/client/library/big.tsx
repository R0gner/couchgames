/** @jsxImportSource preact */
/** The library on a big screen: the TV or laptop of a room, for controllers, keyboard, mouse and fingers */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { useBack } from '../../../frame/client/back';
import { HoldBar, HoldKey, keyDown, useHold, useSettled } from '../../../frame/client/hold';
import { QrCode } from '../../../frame/client/qr';
import { placeOf, placesOf, type Held, type Member, type Send, type State } from './data';
import { modeFor, type Choice, type Fit } from '../../fits';
import { around } from '../../company';
import { mayChoose, moveOn, restWords, titleOf } from './crew';
import { Ask, NameDialog, columnOf, type Answer, type Question, type Typing } from './dialogs';
import { nextFigure } from './figures';
import { useInvite } from './invite';
import { First } from './first';
import { connected, isChoosing, nameOfPad, pressOfKey, watchPads } from './pads';
import { Facts, Person, Picture, Reasons, aboutOf, codeHelps, hostOf, nameOf, needsScreen, people } from './parts';
import { Seats, seatOrder } from './seats';
import { arrange, Shelves } from './shelf';
import { rowsOfIds, shelves } from './shelves';
import { KeyCap, PadButton, Sign } from './signs';
import { find, firstOf, keep, move, step, type Plan, type Press, type Side, type Spot, type Where } from './steer';
import { text } from './texts/index';
import { menuSign } from '../../../sdk/controllers';
import { whoPressed, type Source } from './who';
import './library.css';

export interface Extra { name: string; /** Not only at this screen, so it is for whoever chooses */ forAll?: boolean; /** About this person: it stands there, and in the settings only for them */ of?: string; does(): void }
type Dialog = { what: 'settings' | 'who' | 'leave' } | { what: 'other' | 'remove'; person: string; /** From the view with everybody, and back to it */ all?: boolean } | { what: 'me' | 'back' | 'name' | 'phone'; person: string };
/** Not about oneself */
const hostOnly = (d: Dialog): boolean => ['settings', 'who', 'other', 'remove'].includes(d.what);
export interface BigProps {
  state: State;
  /** The id of this device in state.company.devices */
  device: string;
  send: Send;
  /** One sentence that everybody should read, above the shelves */
  notice?: string | false;
  /** What this screen can do besides: its language, full screen. Behind one button, for every kind of hand. */
  extras?: readonly Extra[];
  /** Out of the round: this screen shows the start page again */
  onLeave?(): void;
}

/** Which button of a controller somebody has to press here, if they have one here */
const padAt = (person: Member | undefined, device: string): number | null => { const h = person?.inputs.find((i) => i.with === 'controller' && i.device === device); return h?.with === 'controller' ? h.pad : null; };

const Backdrop = () => <div class="backdrop" aria-hidden="true"><i /><i /><i /></div>;

export const modeWords = (state: State, mode: Choice, fit: Fit, onPhone = false): string => {
  const uses = Object.values(fit[mode]?.uses ?? {}), far = people(state, fit.apart).map((p) => p.name);
  if (mode === 'near') return text.modes.near(far);
  if (mode === 'tv') return text.modes.tv(far);
  // Nobody at the screen would expect that, unless they have controllers and play there anyway
  if (mode === 'own' && far.length) return Object.entries(fit.own!.uses).some(([id, u]) => u.input === 'touch' && !fit.apart.includes(id)) ? text.modes.because(far) : text.modes.tv(far);
  if (mode === 'own' || uses.every((u) => u.own)) return text.modes.own;
  if (placesOf(around(state.company)).length > 1 || uses.some((u) => u.own)) return text.modes.couchApart;
  return onPhone ? text.modes.couchFromPhone : text.modes.couch;
};
/** On the button that changes it. Where it is not only the other one of two, it says what comes then. */
export const changeWords = (mode: Choice, fits: readonly Choice[]): string => (mode === 'own' && fits.some((c) => c === 'tv' || c === 'near') ? text.ratherScreen : text.change);
/** The one that was chosen, as long as it is possible */
export const modeOf = (state: State, game: string, fits: readonly Choice[]): Choice | undefined => fits.find((m) => m === state.modes[game]) ?? fits[0];

/** With it a seat is taken at the keyboard. Its name is in the texts. */
const JOIN_KEY = 'Space';

/** What the line above the shelves takes away from them, as in library.css */
const NOTICE = 2.2;
const sizeOfName = (name: string): string => (name.length > 20 ? 'longest' : name.length > 13 ? 'long' : '');

export function BigLibrary({ state, device, send, notice, extras = [], onLeave }: BigProps) {
  const { company } = state, here = company.devices.find((d) => d.id === device)?.place ?? '', host = hostOf(state);
  /** Whoever chooses is at this screen or in the same room. Otherwise this is a guest screen: wishes only, never a start button. */
  const canChoose = !!host && placeOf(company, host) === here;
  const arranged = useMemo(() => arrange(shelves(state), notice ? NOTICE : 0), [state.games, state.company, state.last, state.phonePads, !!notice]);
  const entries = arranged.sections.flatMap((part) => part.rows.flat());

  const [where, setWhere] = useState<Where | null>(null);
  // What was sent comes back later. Until then this device is already further.
  const sent = useRef<string[]>([]), seen = useRef<string | null | undefined>(undefined);
  const [dialog, setDialog] = useState<(Dialog & { on: number }) | null>(null), typing = useRef<Typing>(null);
  /** Those who have just sat down and choose their figure, several at once if they like */
  const [choosing, setChoosing] = useState<readonly string[]>([]), sat = useRef(new Set<string>()), known = useRef<readonly string[]>([]);
  const invite = useInvite(state), sendLink = (by?: Member): Answer => ({ name: invite.words ?? text.sendLink, stays: true, does: () => invite.send(by?.name) });
  const [nudge, setNudge] = useState(0), [shake, setShake] = useState(0);

  const rows = rowsOfIds(arranged.sections), order = seatOrder(state, here);
  const planFor = (id: string | null): Plan => {
    const fits = entries.find((e) => e.id === id)?.fit.fits.length ?? 0;
    return { rows, side: [...(canChoose ? ['who' as const] : []), ...(extras.length ? ['more' as const] : []), ...(canChoose && fits > 1 ? ['mode' as const] : []), ...(canChoose && fits ? ['go' as const] : [])], people: order };
  };
  let wanted: string | null = null;
  if (seen.current !== state.focus) {
    seen.current = state.focus;
    const echo = state.focus === null ? -1 : sent.current.indexOf(state.focus);
    if (echo >= 0) sent.current = sent.current.slice(echo + 1); else { sent.current = []; wanted = state.focus; }
  }
  // As long as nobody has chosen anything it is one that they can play, also after somebody has come. Then it stays where it is.
  const before = where?.game, stays = state.focus !== null || sent.current.length > 0 || (company.people.length > 0 && !!entries.find((e) => e.id === before)?.fit.fits.length);
  const any = planFor(null), id = [wanted, stays ? before : null].find((g) => !!g && !!find(any, g)) ?? firstOf(any), plan = planFor(id);
  const now = keep(plan, where, id);
  useLayoutEffect(() => { if (now && (now.game !== where?.game || now.spot !== where.spot)) setWhere(now); });

  const open = entries.find((e) => e.id === now?.game), mode = open && modeOf(state, open.id, open.fit.fits);

  const go = (next: Where): void => {
    setWhere(next);
    if (next.game === now?.game) return;
    sent.current.push(next.game);
    send({ t: 'focus', game: next.game });
  };
  const start = (): void => { if (host?.rests) show({ what: 'back', person: host.id }); else if (open && mode) send({ t: 'start', game: open.id, mode }); else setShake((n) => n + 1); };
  // It takes everybody along, so a button is held for it. Whatever else lies in the way is said after a short press.
  const goButton = useRef<HTMLButtonElement>(null), begins = open && mode && !host?.rests && !dialog ? `${open.id} ${mode} ${host?.id} ${JSON.stringify(now?.spot)}` : '';
  const settled = useSettled(() => goButton.current, String(!!dialog)), hold = useHold(() => goButton.current, begins, start), [heldBy, setHeldBy] = useState<Source['from'] | null>(null);
  const holdToStart = (source: Source, isDown: () => boolean): void => { if (!begins) { start(); return; } setHeldBy(source.from); hold(isDown); };
  const change = (): void => { if (open && open.fit.fits.length > 1) send({ t: 'mode', game: open.id, mode: open.fit.fits.find((m) => m !== mode)! }); };
  const wish = (p: Member, game: string): void => send({ t: 'wish', person: p.id, game: state.wishes[p.id] === game ? null : game });

  // ---- who sits here

  const has = (p: Member | undefined, what: Held['with']): boolean => !!p?.inputs.some((h) => h.with === what && (what === 'phone' || h.device === device));
  const sits = (p: Member | undefined): p is Member => has(p, 'controller') || has(p, 'keyboard');
  const keyboardOf = company.people.find((p) => has(p, 'keyboard'));
  const sitDown = (source: Source): void => {
    if (source.from === 'mouse') return;
    sat.current.add(source.from === 'pad' ? `pad ${source.pad}` : 'keyboard');
    send(source.from === 'pad' ? { t: 'join', with: 'controller', pad: source.pad } : { t: 'join', with: 'keyboard' });
  };
  // Before the next key: pressing twice quickly must choose the figure and not start a game
  useLayoutEffect(() => {
    const before = known.current;
    known.current = company.people.map((p) => p.id);
    const fresh = company.people.filter((p) => !before.includes(p.id) && p.inputs.some((h) => h.with !== 'phone' && h.device === device && sat.current.has(h.with === 'controller' ? `pad ${h.pad}` : 'keyboard')));
    if (fresh.length) sat.current.clear();
    setChoosing((all) => (fresh.length || all.some((id) => !known.current.includes(id)) ? [...all.filter((id) => known.current.includes(id)), ...fresh.map((p) => p.id)] : all));
  }, [company.people]);

  // ---- what lies over everything

  const close = (): void => setDialog(null), show = (d: Dialog, on = 0): void => setDialog({ ...d, on });
  /** Nobody is there yet: nothing is lost, so nobody is asked */
  const leave = (): void => { if (company.people.length) show({ what: 'leave' }); else onLeave?.(); };
  useBack(!!onLeave, () => { if (dialog) close(); else leave(); });
  const showAll = (person?: string): void => show({ what: 'who' }, Math.max(0, company.people.findIndex((p) => p.id === person)));
  const handOver = (person: string): void => { send({ t: 'host', person }); if (now) setWhere({ ...now, spot: { at: 'game' } }); };
  /** null: nothing to ask any more, somebody has left or was quicker */
  const questionOf = (d: Dialog): Question | null => {
    const quit: Answer = { name: text.close, does: () => undefined, quiet: true };
    if (d.what === 'leave') return !onLeave ? null : { title: text.leaveAsk, words: text.leaveScreen, pair: true, answers: [{ name: text.stay, does: () => undefined }, { name: text.yesLeave, quiet: true, does: onLeave }] };
    if (d.what === 'settings') return { title: text.settings, answers: [...(host && canChoose ? [{ name: text.whoPlays, stays: true, does: () => showAll() }] : []), sendLink(host), ...extras.filter((e) => (!host || canChoose ? !e.of || e.of === host?.id : !e.forAll)), ...(company.people.length && !keyboardOf ? [{ name: text.withKeyboard, does: () => sitDown({ from: 'keyboard' }) }] : []), ...(onLeave ? [{ name: text.leaveRound, stays: true, does: leave }] : []), quit] };
    if (!('person' in d)) return { title: text.whoPlays, people: company.people, answers: [...company.people.map((p): Answer => ({ name: p.name, stays: true, does: () => show({ what: 'other', person: p.id, all: true }) })), quit] };
    const p = company.people.find((x) => x.id === d.person);
    if (!p) return null;
    /** Where the view with everybody was, it is again. Not for whoever chooses no more. */
    const then = (all: boolean | undefined, does: () => void): Pick<Answer, 'stays' | 'does'> => ({ stays: all, does: () => { does(); if (all) showAll(p.id); } }), nothing = (): void => undefined;
    switch (d.what) {
      case 'other': return {
        person: p, title: titleOf(p),
        answers: [
          ...(p !== host && mayChoose(p) ? [{ name: text.letChoose(p.name), does: () => handOver(p.id) }] : []),
          { name: restWords(p, p === host), ...then(d.all && p !== host, () => send({ t: 'resting', person: p.id, on: !p.rests })) },
          ...(p === host && sits(p) ? [{ name: text.aboutMe, stays: true, does: () => show({ what: 'me', person: p.id }) }] : []),
          ...(p === host ? [] : [{ name: text.remove, stays: true, does: () => show({ ...d, what: 'remove' }) }]),
          { ...quit, ...then(d.all, nothing) },
        ],
      };
      case 'remove': return { person: p, title: text.removeAsk(p.name), words: text.removeMeans, pair: true, answers: [{ name: text.no, ...then(d.all, nothing) }, { name: text.yesRemove, quiet: true, ...then(d.all, () => send({ t: 'free', person: p.id })) }] };
      // With their own controller, which may only have been sat upon
      case 'back': return !p.rests ? null : { person: p, title: text.isResting(p.name), answers: [{ name: text.comeBack, does: () => send({ t: 'rest', person: p.id, on: false }) }, quit] };
      case 'me': return !sits(p) ? null : {
        person: p, title: p.name,
        answers: [
          { name: text.changeLook, stays: true, does: () => send({ t: 'look', person: p.id, figure: nextFigure(company.people, p, 1) }) },
          { name: text.changeName, stays: true, does: () => show({ what: 'name', person: p.id }) },
          ...extras.filter((e) => e.of === p.id),
          ...(has(p, 'phone') ? [] : [{ name: text.addPhone, stays: true, does: () => show({ what: 'phone', person: p.id }) }]),
          ...(p === host ? [] : [sendLink(p)]),
          { name: text.rest, does: () => send({ t: 'rest', person: p.id, on: true }) },
          { name: has(p, 'phone') ? (has(p, 'controller') ? text.putAway : text.putKeysAway) : text.free, does: () => send({ t: 'leave', person: p.id }) },
          quit,
        ],
      };
      // As soon as the phone is there, there is nothing to scan any more
      case 'phone': return has(p, 'phone') ? null : { person: p, title: text.addPhone, words: text.addPhoneHow, children: <><QrCode address={state.link} /><span class="lb-code">{state.code}</span></>, answers: [quit] };
      case 'name': return { title: '', answers: [] };
    }
  };
  const question = dialog && questionOf(dialog), on = question ? Math.min(dialog.on, question.answers.length - 1) : 0;
  const answer = (i: number): void => { const a = question?.answers[i]; if (!a) return; if (!a.stays) close(); else setDialog((d) => d && { ...d, on: i }); a.does(); };
  useEffect(() => { if (dialog && !question) close(); });
  const inDialog = (press: Press, held: boolean): void => {
    if (dialog!.what === 'name') { typing.current?.press(press, held); return; }
    const n = question!.answers.length, column = columnOf(question!), people = question!.people?.length, to = (next: number): void => setDialog({ ...dialog!, on: next });
    if (press === 'choose') { answer(on); return; }
    if (press === 'back') { answer(dialog!.what === 'remove' || dialog!.what === 'leave' ? 0 : n - 1); return; }
    // What has opened the settings closes them
    if (press === 'menu') { if (dialog!.what === 'settings') close(); return; }
    if (press === 'wish') return;
    if (people) { to(moveOn(people, on, press, held)); return; }
    // Beside each other, and the last one is below both
    if (column && (press === 'left' || press === 'right') && on < n - 1) { const next = on + (press === 'left' ? -column : column); if (next >= 0 && next < n - 1) to(next); return; }
    switch (press) {
      case 'up': case 'left': to(step(on, -1, n, held)); return;
      case 'down': case 'right': to(step(on, 1, n, held));
    }
  };
  /** The settings and other people are for the host, about themselves everybody decides. A keyboard that belongs to nobody helps. */
  const mayAnswer = (p: Member | null, source: Source): boolean => {
    const of = 'person' in dialog! && !hostOnly(dialog!) ? dialog!.person : host?.id;
    // Whoever chooses is somewhere else: what this screen does is up to those who sit here
    if (!canChoose && (dialog!.what === 'settings' || dialog!.what === 'leave')) return true;
    return !company.people.length || p?.id === of || (source.from === 'keyboard' && !keyboardOf);
  };
  const pick = (id: string): void => {
    const p = company.people.find((x) => x.id === id);
    if (p) show({ what: p === host && sits(p) && !p.rests ? 'me' : 'other', person: id });
  };

  const choose = (spot: Spot, go: () => void): void => {
    switch (spot.at) {
      case 'game': go(); return;
      case 'side': ({ go, mode: change, more: () => show({ what: 'settings' }), who: () => showAll() })[spot.what](); return;
      case 'person': pick(spot.id);
    }
  };
  const back = (): void => { if (now && now.spot.at !== 'game') setWhere({ ...now, spot: { at: 'game' } }); else leave(); };
  /** joins: the key that stands next to the code. The others help the host as long as the keyboard belongs to nobody. */
  const pressed = (press: Press | 'other', source: Source, isDown: () => boolean, held = false, joins = false): void => {
    if (joins && !question && !keyboardOf) { sitDown(source); return; }
    const p = whoPressed(company, device, source);
    if (question && press !== 'other' && mayAnswer(p, source)) { inDialog(press, held); return; }
    if (!p) { if (source.from === 'keyboard' && press === 'back') leave(); else sitDown(source); return; }
    if (press === 'other') return;
    if (choosing.includes(p.id)) {
      if (press === 'left' || press === 'right') send({ t: 'look', person: p.id, figure: nextFigure(company.people, p, press === 'left' ? -1 : 1) });
      else setChoosing(choosing.filter((id) => id !== p.id));
      return;
    }
    // Nobody can keep the others from going on
    // Whoever has the mouse can open the settings, and has to get out of them again
    if (question) { if (p === host ? press === 'back' || dialog?.what === 'back' : press === 'back' && source.from === 'keyboard') close(); return; }
    // What helps the host may go on: somebody has to choose, also if everybody sits out
    if (p.rests && (source.from === 'pad' || p === keyboardOf)) { if (press === 'choose' || press === 'back' || press === 'wish') show({ what: 'back', person: p.id }); return; }
    if (p !== host) {
      switch (press) {
        case 'wish': if (now) wish(p, now.game); return;
        case 'choose': setNudge((n) => n + 1); return;
        case 'back': case 'menu': if (sits(p)) show({ what: 'me', person: p.id });
      }
      return;
    }
    if (!now) return;
    switch (press) {
      case 'choose': choose(now.spot, () => holdToStart(source, isDown)); return;
      case 'back': back(); return;
      case 'menu': show({ what: 'settings' }); return;
      // Whoever chooses needs no wish. From a game in the middle of a row there is no other way to its mode.
      case 'wish': change(); return;
      default: go(move(plan, now, press));
    }
  };

  const latest = useRef(pressed);
  latest.current = pressed;
  const empty = useRef(true);
  empty.current = !company.people.length;
  useEffect(() => watchPads(({ pad, press, held }) => latest.current(press, { from: 'pad', pad }, () => isChoosing(connected(), pad), held)), []);
  useEffect(() => {
    const key = (e: KeyboardEvent): void => {
      const to = e.target;
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      if (typing.current?.key(e.key)) { e.preventDefault(); return; }
      // The first one may press anything that is not for the browser itself
      const press = pressOfKey(e.code) ?? (empty.current && Array.from(e.key).length === 1 ? 'other' : null);
      if (!press || (to instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(to.tagName))) return;
      // Otherwise the button that was clicked last is pressed as well
      e.preventDefault();
      if (!e.repeat || !['choose', 'back', 'wish'].includes(press)) latest.current(press, { from: 'keyboard' }, press === 'choose' ? keyDown(e.code) : () => false, e.repeat, e.code === JOIN_KEY);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);

  const more = extras.length > 0 && (
    <button type="button" tabIndex={-1} class={`lb-more ${now?.spot.at === 'side' && now.spot.what === 'more' ? 'on' : ''}`} aria-label={text.settings} onClick={() => show({ what: 'settings' })}><Sign id="more" /></button>
  );
  // Later it is in the settings. Where the picture is not as high as the device there is room for it all the time.
  const wayOut = onLeave && <button type="button" tabIndex={-1} class="lb-out" onClick={leave}><i aria-hidden="true" />{text.leaveRound}</button>;
  const named = dialog?.what === 'name' && question ? company.people.find((p) => p.id === dialog.person) : null;
  if (!named) typing.current = null;
  const over = named ? <NameDialog key={named.id} of={named} typing={typing} onName={(name) => send({ t: 'name', person: named.id, name })} onClose={close} />
    : question && dialog && <Ask of={question} on={on} onPick={(i) => (mayAnswer(whoPressed(company, device, { from: 'mouse' }), { from: 'mouse' }) || !hostOnly(dialog) || i === question.answers.length - 1 ? answer(i) : setNudge((n) => n + 1))} />;
  const line = notice && <p class="lb-notice">{notice}</p>;
  if (!company.people.length || !now || !open) return <First state={state}>{line}{more}{wayOut}{over}</First>;

  /** A click or a tap. The host does it, everybody else at their own computer can only wish. */
  const byHand = (does: () => void, others?: (p: Member) => void) => (): void => {
    const p = whoPressed(company, device, { from: 'mouse' });
    if (p?.rests && p === keyboardOf) show({ what: 'back', person: p.id }); else if (p === host) does(); else if (p && others) others(p); else setNudge((n) => n + 1);
  };
  const at = (what: Side): string => (now.spot.at === 'side' && now.spot.what === what ? 'on' : '');
  const signsOfChoosing = Object.fromEntries(company.people.filter((p) => choosing.includes(p.id)).map((p) => { const pad = padAt(p, device); return [p.id, pad === null ? <KeyCap>{text.enter}</KeyCap> : <PadButton pad={nameOfPad(pad)} does="confirm" />]; }));
  const hostPad = padAt(host, device), others = company.people.filter((p) => p !== host), otherPad = others.map((p) => padAt(p, device)).find((n) => n !== null) ?? null;
  const hostKeys = !!host?.inputs.some((h) => h.with === 'keyboard' && h.device === device);
  const otherKeys = others.some((p) => p.inputs.some((h) => h.with === 'keyboard' && h.device === device));
  /** What stands on the large button. A keyboard that belongs to nobody helps the host, but only once somebody has pressed a key of it: a TV may have none. */
  const keyToHold = ((): 'pad' | 'keyboard' | null => {
    if (heldBy === 'keyboard' && (hostKeys || !keyboardOf)) return 'keyboard';
    if (hostPad !== null) return 'pad';
    return hostKeys ? 'keyboard' : null;
  })();
  const local = company.people.filter(sits), mouseActor = whoPressed(company, device, { from: 'mouse' });
  const guest = !canChoose ? (mouseActor ?? (local.length === 1 ? local[0]! : null)) : null, guestPad = guest ? padAt(guest, device) : null;
  const { game, fit } = open, helps = codeHelps(fit), wished = !!guest && state.wishes[guest.id] === open.id;
  const showWishHint = (otherPad !== null || otherKeys) && (canChoose || helps || !guest || (otherPad !== null && otherPad !== guestPad));
  const withKeys = !keyboardOf && <p class="lb-keys"><Sign id="keyboard" /><KeyCap>{text.joinKey}</KeyCap></p>;

  return (
    <div class="screen lb" onMouseDown={(e) => e.preventDefault()}>
      <Backdrop />
      <div class={`lb-stage ${notice ? 'noticed' : ''}`}>
        {line}
        <Shelves arranged={arranged} state={state} game={now.game} here={now.spot.at === 'game'} wished={guest ? state.wishes[guest.id] : undefined} looking={!canChoose ? host?.name : undefined} onPick={(g) => byHand(() => go({ game: g, spot: { at: 'game' } }), (p) => wish(p, g))()} />
        <div key={shake} class={`lb-panel ${helps ? 'helps' : ''} ${shake ? 'shake' : ''}`} data-open={open.id}>
          <div class="lb-cover">
            <Picture game={game} />
            {canChoose && (
              <button type="button" tabIndex={-1} class={`lb-more lb-all ${extras.length ? '' : 'alone'} ${at('who')}`} aria-label={text.whoPlays} onClick={byHand(() => showAll())}><Sign id="people" /><span class="lb-label">{text.whoPlays}</span></button>
            )}
            {more}
            {showWishHint && <span class="lb-hint">{otherPad !== null ? <PadButton pad={nameOfPad(otherPad)} does="special" /> : <KeyCap>W</KeyCap>}{text.wishToo}</span>}
            {(otherPad !== null || otherKeys) && <span class="lb-hint me">{otherPad !== null ? <PadButton pad={nameOfPad(otherPad)} does="back" /> : <KeyCap>Esc</KeyCap>}{text.aboutMe}</span>}
          </div>
          <div class="lb-in">
            <div><h1 class={sizeOfName(nameOf(game))}>{nameOf(game)}</h1>{/* The words about who is far away need the room */}{!helps && !fit.apart.length && (canChoose || !guest) && <p>{aboutOf(game)}</p>}</div>
            {!helps && <Facts game={game} fit={fit} state={state} />}
            {!mode && <Reasons state={state} fit={fit} />}
            {game.link && mode && <p>{text.ownPage(game.link)}</p>}
            {mode && !game.link && (canChoose && fit.fits.length > 1
              ? <button type="button" tabIndex={-1} class={`lb-mode ${fit.apart.length ? 'apart' : ''} ${at('mode')}`} onClick={byHand(change)}><Sign id={modeFor(mode)} /><span>{modeWords(state, mode, fit)}{fit.apart.length > 0 && <u>{changeWords(mode, fit.fits)}</u>}</span>{!fit.apart.length && <u>{text.change}</u>}{hostPad !== null ? <PadButton pad={nameOfPad(hostPad)} does="special" /> : hostKeys && <KeyCap>W</KeyCap>}</button>
              : <div class="lb-mode"><Sign id={modeFor(mode)} /><span>{modeWords(state, mode, fit)}</span></div>)}
            {canChoose && mode && <button ref={goButton} type="button" tabIndex={-1} class={`lb-go holds ${at('go')} ${keyToHold === 'keyboard' ? 'by-key' : keyToHold && menuSign(nameOfPad(hostPad!), 'confirm').letter ? 'by-letter' : ''}`} aria-disabled={settled ? undefined : true} onClick={() => { if (settled) byHand(start)(); }}>
              <HoldBar /><span>{game.link ? text.open : open.id === state.last ? text.again : text.go}</span>
              {keyToHold && <HoldKey>{keyToHold === 'pad' ? <PadButton pad={nameOfPad(hostPad!)} does="confirm" /> : <KeyCap>{text.enter}</KeyCap>}</HoldKey>}
            </button>}
            {!canChoose && !helps && guest && (
              <button type="button" tabIndex={-1} class={`lb-wish ${wished ? 'mine' : ''}`} onClick={() => wish(guest, open.id)}>
                {guestPad !== null ? <PadButton pad={nameOfPad(guestPad)} does="special" /> : has(guest, 'keyboard') && <KeyCap>W</KeyCap>}
                {wished ? text.yourWish : text.wishToo}
              </button>
            )}
            {!canChoose && !helps && host && (
              <p key={nudge} class={`lb-who ${nudge ? 'nudge' : ''}`}>
                <Person of={host} />
                <span>{guest && state.wishes[guest.id] ? text.hostSees(host.name) : `${host.name} ${text.chooses}`}</span>
              </p>
            )}
            {helps && (
              <div class={`lb-code-large ${fit.reasons.length > 1 ? 'less' : ''}`}>
                <QrCode address={state.link} />
                <p><b>{text.scan}</b></p>
                <p>{needsScreen(fit) ? <>{text.openThere} {state.address}</> : text.orCode}</p>
                <div class="lb-code-line"><span class="lb-code">{state.code}</span>{withKeys}</div>
              </div>
            )}
          </div>
        </div>
        <Seats state={state} here={here} focus={now.spot.at === 'person' ? now.spot.id : null} nudge={nudge} choosing={signsOfChoosing}
          onPick={(id) => { setChoosing(choosing.filter((c) => c !== id)); byHand(() => { go({ ...now, spot: { at: 'person', id } }); pick(id); }, (p) => (p.id === id && sits(p) ? show({ what: 'me', person: id }) : setNudge((n) => n + 1)))(); }} />
        {!helps && (
          <div class="lb-join"><QrCode address={state.link} /><div><p>{text.joinHere}<br />{state.address.split('.').slice(0, 1)}.<br />{state.address.split('.').slice(1).join('.')}</p><span class="lb-code">{state.code}</span>{withKeys}</div></div>
        )}
        {over}
      </div>
      {!over && wayOut}
    </div>
  );
}
