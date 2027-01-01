/** One evening: seats, screens and points. What is played is in Play. No network and no clock in here, so that tests can play it. */
import { Clock } from '../../sdk/rounds/clock';
import { Play, type Games, type SavedPlay, type Situation } from '../../sdk/rounds/play';
import type { Kind } from '../../server/keep';
import type { Link } from '../../server/part';
import type { Language } from '../content';
import { AWAY, companyOf, phoneOf, type Company } from '../../lobby/company';
import { CHOICES, fit, modeFor, type Choice } from '../../lobby/fits';
import { problemsOfResult, type Description, type Result } from '../../sdk/contract';
import { ROUND_POINTS, type PlayerId } from '../game';
import { FIGURES, isFigure, type FigureId } from '../look';
import { CODE_LENGTH, LOST, MAX_PLAYERS, cleanName, normalizeCode, type ClientMessage, type Hold, type LobbyView, type Personal, type ServerMessage, type VisitSeat } from '../protocol';
import { isPacket, isWire, rests } from '../remote';
import { textsIn } from '../texts/index';
import { isLanguage } from '../texts/language';
import { Screens, isPad, isPage, type SavedScreen, type Screen } from './screens';
import { Visit, type SavedVisit } from './visit';

export type { Link };

export interface Member {
  id: PlayerId;
  /** Of their phone, empty if they have none */
  token: string;
  name: string;
  color: number;
  look: FigureId;
  /** Their phone */
  link: Link | null;
  /** What they have in their hands at a screen */
  held: Hold[];
  /** The screen whose code their phone has scanned */
  at: string | null;
  /** Their phone shall not be a controller */
  watches: boolean;
  /** Their phone shows the figures to choose from */
  choosing: boolean;
  /** They sit out. Whoever does is in no game. */
  resting: boolean;
  /** They have said what they are called. Otherwise it is the name of their figure. */
  named: boolean;
  /** Their phone, their controller or their keyboard is there */
  on: boolean;
  /** When the last of them was gone */
  goneAt: number;
  /** When their phone was gone, whatever else they have */
  phoneGoneAt: number;
  /** Since when nobody looks at the page on their phone, null while somebody does */
  hiddenAt: number | null;
  points: number;
}

/** What is written down of a session, so that it goes on after a restart of the server. Plain JSON, times are those of the session. */
export interface SavedSession {
  code: string;
  now: number;
  acted: number;
  emptyAt: number;
  nextId: number;
  /** here: was connected */
  members: (Omit<Member, 'link' | 'on' | 'hiddenAt' | 'phoneGoneAt' | 'held' | 'at' | 'named' | 'choosing' | 'resting'> & Partial<Pick<Member, 'held' | 'at' | 'named' | 'choosing' | 'resting'>> & { here: boolean })[];
  screens: number;
  play: SavedPlay;
  played: number;
  /** Left out in files from before there were languages */
  language?: Language;
  /** These are left out in files from before games were played in frames */
  visit?: SavedVisit | null;
  won?: Won[];
  old?: boolean;
  /** And these in files from before the lobby was a library */
  shelf?: Shelf;
  devices?: SavedScreen[];
  removed?: string[];
}
/** What people have pointed at in the lobby */
export interface Shelf { focus: string | null; last: string | null; wishes: Record<PlayerId, string>; /** Whom somebody has handed the choosing to */ chooser: PlayerId | null; modes?: Record<string, Choice> }
/** Who has won what. Nobody is shown it yet, evenings and tournaments will be made of it (#31). */
export interface Won { game: string; match: string; winners: PlayerId[] }
const MOST_WON = 200;
/** So many phones are remembered that were taken out of the round while they slept */
const MOST_REMOVED = 20;
/** Until December 2026 what is played was not kept apart. Can go once this version has been online. */
export type OldSession = Omit<SavedSession, 'play'> & SavedPlay;
const renew = (saved: SavedSession | OldSession): SavedSession => {
  if (!saved || typeof saved !== 'object' || 'play' in saved) return saved;
  const { game, state, option, over, renewed, seen, ...rest } = saved;
  return { ...rest, play: { game, state, option, over, renewed, seen } };
};

/** A phone that sleeps for a moment is not gone yet */
const HERE_MS = 6000;
/** So long after a phone is gone another browser gets its seat with the same name */
const AGAIN_MS = 10_000;
/** Nobody presses anything on a controller that is not seen. So long, because a message on top or a wrong touch is over at once. Together with a tick it is less than two seconds. */
const HIDDEN_MS = 1500;
/** After that the next one is the host, until they are back, and nobody waits for them with a game */
const HOST_MS = 20_000;
/** A session that nobody is connected to stays this long, one that nobody ever joined only shortly */
const EMPTY_MS = 45 * 60_000, /** Long enough to sign in before anybody has come */ UNUSED_MS = 5 * 60_000;
/** So long after the last tap a session counts as being played */
const PLAYING_MS = 20 * 60_000;
/** A forgotten TV does not keep its session for ever */
const IDLE_MS = 12 * 3600_000;

const isChoice = (v: unknown): v is Choice => CHOICES.includes(v as Choice);
/** What the browser calls a controller. A name that is longer is cut the same way every time. */
const padName = (v: unknown): string => (typeof v === 'string' ? v.slice(0, 100) : '');
const whole = (v: unknown, least: number, most = Number.MAX_SAFE_INTEGER): v is number => Number.isSafeInteger(v) && (v as number) >= least && (v as number) <= most;
/** Who gets a controller first that belongs to nobody */
const latest = (a: Member, b: Member): number => Number(a.resting) - Number(b.resting) || b.goneAt - a.goneAt;
const check = (right: boolean): void => { if (!right) throw new Error('not a session'); };

export class Session {
  readonly members: Member[] = [];
  private readonly screens = new Screens();
  private readonly last = new Map<Link, string>();
  private clock: Clock;
  private play: Play;
  private visit: Visit | null = null;
  private won: Won[] = [];
  /** Tokens of those who were taken out, so that their phone can say so when it wakes up */
  private removed: string[] = [];
  private old = false;
  private shelf: Shelf = { focus: null, last: null, wishes: {}, chooser: null, modes: {} };
  private played = 0;
  private language: Language = 'de';
  private nextId = 1;
  /** Last time that somebody did something */
  private acted: number;
  emptyAt: number;
  /** After a restart: who has to come back before the clock runs again */
  private awaited: { seats: PlayerId[]; screens: number } = { seats: [], screens: 0 };
  /** Something is different from what was written down the last time */
  changed = true;

  /** frames: the games that are played in a frame. all: every game that people can look at and wish for. One without a description is not checked before the start. */
  constructor(readonly code: string, private readonly games: Games, now: number, private readonly random: () => number, private readonly frames: readonly string[] = [], private readonly all: readonly Description[] = []) {
    this.clock = new Clock(now);
    this.play = new Play(games, random);
    this.acted = this.emptyAt = now;
  }
  private get now(): number { return this.clock.now; }
  private get framed(): readonly string[] { return this.old ? [] : this.frames; }
  /** Every game without a frame, for this evening */
  inTheOldWay(): void { this.old = true; }

  // ---- over a restart of the server

  save(): SavedSession {
    return {
      code: this.code, now: this.now, acted: this.acted, emptyAt: this.connected ? this.now : this.emptyAt, nextId: this.nextId,
      members: this.members.map(({ link, on, hiddenAt: _, phoneGoneAt: __, ...m }) => ({ ...m, here: !!link, goneAt: on ? this.now : m.goneAt })),
      screens: this.screens.links.length, devices: this.screens.save(this.now), play: this.play.save(), played: this.played, language: this.language,
      visit: this.visit?.save() ?? null, won: this.won, old: this.old, shelf: this.shelf, removed: this.removed,
    };
  }

  /**
   * Goes on with what save() has given. It was read from a file, so it may be anything: throws if it is no session.
   * gone: for how long there was no server. sameRules: whether the game still has the rules that its state was made with.
   */
  static restore(file: SavedSession | OldSession, games: Games, now: number, random: () => number, gone: number, sameRules: boolean, frames: readonly string[] = [], all: readonly Description[] = []): Session {
    const saved = renew(file);
    check(!!saved && typeof saved === 'object' && !!saved.play && typeof saved.play === 'object' && typeof saved.code === 'string' && saved.code.length === CODE_LENGTH && normalizeCode(saved.code) === saved.code);
    check([saved.now, saved.acted, saved.emptyAt].every(Number.isFinite) && whole(saved.nextId, 1) && whole(saved.played, 0) && whole(saved.screens, 0));
    check(Array.isArray(saved.members) && saved.members.length <= MAX_PLAYERS);
    const s = new Session(saved.code, games, saved.now, random, frames, all);
    s.clock = Clock.stopped(saved.now, now);
    s.acted = saved.acted - gone;
    s.emptyAt = saved.emptyAt - gone;
    s.nextId = saved.nextId;
    s.played = saved.played;
    s.speak(saved.language);
    s.screens.restore(saved.devices, saved.now, gone);
    for (const m of saved.members) {
      const held = (Array.isArray(m.held) ? m.held : []).filter((h) => !!h && s.screens.get(h.screen) && (h.with === 'keyboard' || (h.with === 'controller' && isPad(h.pad)))).map((h) => (h.with === 'controller' && h.name !== undefined ? { ...h, name: padName(h.name) } : h));
      check(!!m && typeof m === 'object' && /^p\d+$/.test(m.id) && Number(m.id.slice(1)) < saved.nextId && typeof m.token === 'string' && (m.token.length > 0 || held.length > 0));
      check(whole(m.color, 0, MAX_PLAYERS - 1) && whole(m.points, 0) && Number.isFinite(m.goneAt) && cleanName(m.name) !== '');
      check(!s.members.some((o) => o.id === m.id || (m.token && o.token === m.token) || o.color === m.color));
      s.members.push({ id: m.id, token: m.token, name: cleanName(m.name), color: m.color, look: s.freeLook(m.look), link: null, held, at: typeof m.at === 'string' ? m.at : null, named: m.named !== false, watches: m.watches === true, choosing: m.choosing === true, resting: m.resting === true, on: false, hiddenAt: null, goneAt: m.goneAt < saved.now ? m.goneAt - gone : saved.now, phoneGoneAt: saved.now, points: m.points });
    }
    s.awaited = { seats: saved.members.filter((m) => m.here).map((m) => m.id), screens: saved.screens };
    s.play = Play.restore(saved.play, games, random, sameRules, s.situation());
    s.old = saved.old === true;
    s.arrange(saved.shelf);
    if (Array.isArray(saved.removed)) s.removed = saved.removed.filter((t) => typeof t === 'string').slice(-MOST_REMOVED);
    if (Array.isArray(saved.won)) s.won = saved.won.slice(-MOST_WON);
    // A game that is not played in a frame any more: they choose again
    if (saved.visit && s.framed.includes(saved.visit.game)) s.visit = Visit.restore(saved.visit, s.framed, random);
    return s;
  }

  /** As far as the games and the people still exist */
  private arrange(saved: unknown): void {
    if (!saved || typeof saved !== 'object') return;
    const { focus, last, wishes, chooser, modes } = saved as Partial<Shelf>, game = (id: unknown) => (this.knows(id) ? id : null), known = (id: unknown) => this.members.some((m) => m.id === id);
    this.shelf = {
      focus: game(focus), last: game(last), chooser: known(chooser) ? chooser! : null,
      wishes: Object.fromEntries(Object.entries(wishes ?? {}).filter(([who, what]) => known(who) && this.knows(what))),
      modes: Object.fromEntries(Object.entries(modes ?? {}).filter(([game_, mode]) => this.knows(game_) && isChoice(mode))),
    };
  }
  private knows(game: unknown): game is string { return typeof game === 'string' && (this.frames.includes(game) || this.all.some((d) => d.id === game)); }

  private pass(now: number): void {
    const { seats, screens } = this.awaited;
    this.clock.go(now, () => this.screens.links.length >= screens && !this.members.some((m) => !m.link && seats.includes(m.id)));
  }

  // ---- coming and going

  /** There is a picture for all */
  get lookedAt(): boolean { return this.around(...this.screens.all).some((s) => !s.far); }

  /** far: away from the others. Where the screen for all is gone it takes its place, where there never was one (only phones) it does not. name: of somebody who plays on it alone. */
  watch(link: Link, now: number, far = false, secret?: unknown, name?: unknown, look?: unknown, page?: unknown): void {
    const old = this.screens.open(link, secret, far && (this.lookedAt || !!cleanName(name) || (this.members.length > 0 && !this.screens.all.some((s) => !s.far))), (id) => this.members.some((m) => m.held.some((h) => h.screen === id)));
    if (old) { this.send(old, { t: 'error', code: 'elsewhere' }); this.last.delete(old); }
    this.pass(now);
    const screen = this.screens.of(link)!;
    if (isPage(page) && page !== screen.page) { screen.page = page; this.mix(screen); }
    this.notice();
    if (cleanName(name) && this.sit(screen, { t: 'sit', with: 'keyboard' })) {
      this.isCalled(this.members.find((x) => this.sitsAt(x, screen))!, name, look);
      this.acted = this.now;
    }
    this.send(link, { t: 'joined', code: this.code, token: null });
    this.update();
  }

  /** What everybody reads together. A game that is being played keeps its language, its questions are chosen already. */
  speak(language: unknown): void {
    if (this.play.id || this.visit || !isLanguage(language) || language === this.language) return;
    this.language = language;
    this.changed = true;
  }

  /**
   * From a TV or a laptop. Whoever is at its keyboard or mouse sits next to the host, so it can do what the host can. One that
   * somebody far away has for themselves can that only if the host sits there.
   */
  onScreen(link: Link, msg: ClientMessage, now = this.now): void {
    const screen = this.screens.of(link);
    if (!screen) return;
    this.pass(now);
    const chooses = !screen.far || this.sitsAt(this.members.find((m) => m.id === this.host), screen);
    switch (msg.t) {
      case 'language': this.speak(msg.language); this.update(); return;
      case 'pads':
        if (!Array.isArray(msg.pads)) return;
        {
          const names = Array.isArray(msg.names) ? msg.names : [], all = msg.pads.map((pad, i) => ({ pad, name: padName(names[i]) })).filter(({ pad }) => isPad(pad) && pad < LOST).slice(0, 16);
          screen.pads = all.map(({ pad }) => pad);
          screen.names = all.map(({ name }) => name);
        }
        this.lose(screen);
        this.recognise(screen);
        this.notice();
        this.update();
        return;
      case 'sort':
        this.mix(screen, true);
        this.notice();
        this.touch();
        return;
      case 'skip': {
        const [m] = this.asksAt(screen), hold = m && this.padAt(m, screen);
        if (!hold) return;
        // Then it is not theirs only because it is called the same
        delete hold.name;
        delete hold.was;
        screen.asks = screen.asks!.filter((id) => id !== m.id);
        // None of those who have lost theirs: whoever presses it next is new
        if (!this.asksAt(screen).length && !screen.loaded) screen.strange = this.freeAt(screen).map(({ pad }) => pad);
        this.touch();
        return;
      }
      case 'acted': this.acted = this.now; this.changed = true; return;
      case 'sit': {
        const next = `p${this.nextId}`;
        if (!this.sit(screen, msg)) return;
        // Whoever gets their seat back is called what they were called there
        const fresh = this.members.find((m) => m.id === next);
        if (fresh && msg.with === 'keyboard') this.isCalled(fresh, msg.name, msg.look);
        this.touch();
        return;
      }
      case 'for': {
        const m = this.members.find((x) => x.id === msg.person);
        if (m && this.sitsAt(m, screen) && msg.say && this.personal(m, msg.say, true)) this.touch();
        return;
      }
      // The picture for all takes everybody along, one that somebody has for themselves only those who sit there
      case 'out': case 'in': {
        if (!this.visit || msg.visit !== this.visit.id) return;
        const there = this.members.filter((m) => this.sitsAt(m, screen)), inside = this.members.filter((m) => this.visit!.has(m.id));
        // Whoever sits out next to somebody who comes in goes on sitting out
        if (msg.t === 'in') for (const m of there.some((x) => !x.resting) ? there.filter((x) => !x.resting) : there) this.enter(m);
        else if ((!screen.far && !this.visit.ownAt(screen.id)) || (msg.everybody && there.some((m) => m.id === this.hostOf(inside)))) this.end();
        else for (const m of there) this.visit.leave(m.id);
        this.touch();
        return;
      }
      default: if (chooses && this.choose(msg)) this.touch();
    }
  }
  /** At a screen: their browser knows who they are */
  private isCalled(m: Member, name: unknown, look: unknown): void {
    if (cleanName(name)) this.personal(m, { t: 'name', name: cleanName(name) }, true);
    if (isFigure(look)) this.personal(m, { t: 'look', look }, true);
  }
  private sitsAt(m: Member | undefined, screen: Screen): boolean { return !!m?.held.some((h) => h.screen === screen.id); }

  /** Whoever has pressed something takes a seat, or gets back the one that they had before their controller was gone */
  private sit(screen: Screen, msg: Extract<ClientMessage, { t: 'sit' }>): boolean {
    if (this.play.id) return false;
    const mine = this.members.find((m) => m.held.some((h) => h.screen === screen.id && h.with === msg.with && (h.with === 'keyboard' || (msg.with === 'controller' && h.pad === msg.pad))));
    // They were gone when the game began
    if (mine?.resting) return false;
    if (mine && this.visit && !this.visit.has(mine.id)) { this.visit.enter(mine.id); return true; }
    if (msg.with === 'keyboard') {
      if (this.members.some((m) => m.held.some((h) => h.with === 'keyboard' && h.screen === screen.id))) return false;
      return this.takeOver((h) => (h.with === 'keyboard' && this.isGone(h.screen, screen) ? { ...h, screen: screen.id } : null)) || this.sitDown({ with: 'keyboard', screen: screen.id });
    }
    const { pad } = msg;
    if (msg.with !== 'controller' || !isPad(pad) || this.members.some((m) => m.held.some((h) => h.with === 'controller' && h.screen === screen.id && h.pad === pad))) return false;
    if (pad >= LOST) return false;
    if (!screen.pads.includes(pad)) { screen.pads.push(pad); screen.names.push(''); }
    const [asked] = this.asksAt(screen);
    if (asked) { this.isTheirs(asked, screen, pad); return true; }
    // Whoever has lost theirs, if possible one of this kind. Of several only they know whose it is.
    const lost = screen.strange?.includes(pad) ? [] : this.lostAt(screen), name = screen.names[screen.pads.indexOf(pad)], same = lost.filter(({ hold }) => !!name && hold.name === name);
    const may = (same.length ? same : lost).map(({ m }) => m).sort(latest), awake = may.filter((m) => !m.resting);
    if (may.length > 1 && awake.length > 1) { screen.asks = awake.map((m) => m.id); screen.loaded = false; this.changed = true; return true; }
    if (may[0]) { this.isTheirs(may[0], screen, pad); return true; }
    // Unplugged and plugged in again it often has another number
    return this.takeOver((h) => (h.with === 'controller' && (h.screen === screen.id ? h.pad < LOST && !screen.pads.includes(h.pad) : this.isGone(h.screen, screen)) ? { ...h, screen: screen.id, pad } : null))
      || this.sitDown({ with: 'controller', screen: screen.id, pad });
  }
  /** The TV was turned off, or its browser closed, and here they are again. Nobody at home gets the seat of somebody far away. */
  private isGone(id: string, now: Screen): boolean { const s = this.screens.get(id); return !now.far && !!s && !s.link && !s.far; }
  /** Whoever has lost theirs last gets the new one, and before anybody else those who play */
  private takeOver(to: (h: Hold) => Hold | null): boolean {
    const lost = this.members.filter((m) => !m.held.some((h) => this.screens.has(h)) && m.held.some(to)).sort(latest)[0];
    if (!lost) return false;
    lost.held = lost.held.map((h) => { const now = to(h); return now ? this.called(now) : h; });
    if (!lost.resting) this.visit?.enter(lost.id);
    this.changed = true;
    this.notice();
    return true;
  }
  // ---- which controller is whose

  /** With what the browser calls it */
  private called(hold: Hold): Hold {
    if (hold.with !== 'controller') return hold;
    const screen = this.screens.get(hold.screen), { name: _, was: __, ...plain } = hold, name = screen?.names[screen.pads.indexOf(hold.pad)];
    return name ? { ...plain, name } : plain;
  }
  private padAt(m: Member, screen: Screen): Extract<Hold, { with: 'controller' }> | undefined {
    return m.held.find((h): h is Extract<Hold, { with: 'controller' }> => h.with === 'controller' && h.screen === screen.id);
  }
  /** Everybody with a controller at this screen */
  private padsAt(screen: Screen): { m: Member; hold: Extract<Hold, { with: 'controller' }> }[] {
    return this.members.flatMap((m) => { const hold = this.padAt(m, screen); return hold ? { m, hold } : []; });
  }
  /** Those among them who have none at the moment: it is asleep or unplugged, or the page was loaded again */
  private lostAt(screen: Screen): ReturnType<Session['padsAt']> { return this.padsAt(screen).filter(({ hold }) => hold.pad >= LOST); }
  /**
   * A controller that is gone has no number any more: the browser gives it to whichever comes back first. So nobody has one who had it
   * until it is known whose is whose.
   */
  private lose(screen: Screen): void {
    const all = this.padsAt(screen);
    for (const { hold } of all) {
      if (hold.pad >= LOST || screen.pads.includes(hold.pad)) continue;
      hold.was = hold.pad;
      let free = LOST;
      while (all.some((x) => x.hold.pad === free)) free++;
      hold.pad = free;
      this.changed = true;
    }
    screen.strange = screen.strange?.filter((pad) => screen.pads.includes(pad));
  }
  private asksAt(screen: Screen): Member[] {
    return (screen.asks ?? []).flatMap((id) => this.members.filter((m) => m.id === id && !m.resting && (this.padAt(m, screen)?.pad ?? 0) >= LOST));
  }
  /**
   * The page was loaded again, so the numbers of its controllers may be other ones than before, and nobody has theirs until it is known.
   * Whoever has the only one of its kind is recognised by it. The others are asked one after the other, unless there is only one of them.
   * again: somebody wants that everybody is asked.
   */
  private mix(screen: Screen, again = false): void {
    const all = this.padsAt(screen);
    // Whoever had lost theirs before is not waited for
    const there = all.filter(({ m, hold }) => !m.resting && (again || m.on || m.goneAt >= screen.goneAt || hold.pad >= LOST));
    all.forEach(({ hold }, i) => { if (hold.pad < LOST) hold.was = hold.pad; hold.pad = LOST + i; });
    const alone = (name?: string): boolean => !!name && all.filter(({ hold }) => hold.name === name).length === 1;
    screen.loaded = true;
    screen.strange = [];
    screen.asks = again ? there.map(({ m }) => m.id) : all.length < 2 ? [] : there.filter(({ hold }) => !alone(hold.name)).map(({ m }) => m.id);
    this.changed = true;
  }
  /** Controllers that belong to nobody at the moment */
  private freeAt(screen: Screen): { pad: number; name: string }[] {
    const taken = this.padsAt(screen).map(({ hold }) => hold.pad);
    return screen.pads.map((pad, i) => ({ pad, name: screen.names[i] ?? '' })).filter(({ pad }) => !taken.includes(pad));
  }
  /** What is plugged in has changed. Whoever has lost theirs gets it back if only one can be meant. */
  private recognise(screen: Screen): void {
    this.settle(screen);
    const all = this.padsAt(screen), asked = this.asksAt(screen);
    for (const { m, hold } of all) {
      if (hold.pad < LOST) {
        const name = screen.names[screen.pads.indexOf(hold.pad)];
        if (name) hold.name = name;
        continue;
      }
      if (asked.includes(m)) continue;
      // A browser that has no names for them: only one is gone, and its number is back
      if (!hold.name) { if (!screen.loaded && this.lostAt(screen).length === 1 && this.freeAt(screen).some(({ pad, name }) => !name && pad === hold.was)) { hold.pad = hold.was!; delete hold.was; this.changed = true; } continue; }
      const same = this.freeAt(screen).filter(({ name }) => name === hold.name);
      // In the lobby the next press may be that of somebody new, and there a wrong seat is seen at once
      if (all.length === 1 && !this.visit && same.some(({ pad }) => pad === hold.was)) { hold.pad = hold.was!; delete hold.was; this.changed = true; continue; }
      const alike = this.lostAt(screen).filter((x) => x.hold.name === hold.name).length;
      if (same.length === 1 && alike === 1) { hold.pad = same[0]!.pad; delete hold.was; this.changed = true; }
      // One of theirs and another one like it: only they know. Whoever is the only one with a controller just presses.
      // The same if several have lost one of this kind, however many of them are back.
      else if (same.length > 0 && all.length > 1 && !m.resting) screen.asks = [...(screen.asks ?? []), m.id];
    }
  }
  /**
   * After loading a page some controllers are only seen once they are pressed, so everybody is asked until they have theirs. Otherwise
   * nobody is asked as long as none is there that could be theirs: the others go on.
   */
  private settle(screen: Screen): void {
    if (!this.asksAt(screen).length) screen.loaded = false;
    if (screen.loaded) return;
    const free = this.freeAt(screen);
    screen.asks = this.asksAt(screen).filter((m) => { const { name } = this.padAt(m, screen)!; return free.some((f) => !name || f.name === name); }).map((m) => m.id);
  }
  /** Whoever is asked has pressed this one. The last one gets what is left, if that is certain. */
  private isTheirs(m: Member, screen: Screen, pad: number): void {
    const give = (to: Member, number: number): void => {
      to.held = to.held.map((h) => (h.with === 'controller' && h.screen === screen.id ? this.called({ ...h, pad: number }) : h));
      screen.asks = (screen.asks ?? []).filter((id) => id !== to.id);
      if (!to.resting) this.visit?.enter(to.id);
    };
    const kind = this.padAt(m, screen)!.name;
    give(m, pad);
    const [last, ...more] = this.asksAt(screen), free = this.freeAt(screen), hold = last && this.padAt(last, screen)!;
    if (last && !more.length && free.length === 1 && hold!.name && hold!.name === kind && free[0]!.name === kind) give(last, free[0]!.pad);
    this.settle(screen);
    this.changed = true;
    this.notice();
  }
  private sitDown(hold: Hold): boolean {
    const m = this.add('');
    if (!m) return false;
    m.held.push(this.called(hold));
    m.name = this.unique(textsIn[this.language].text.figures[m.look]);
    this.visit?.enter(m.id);
    this.notice();
    return true;
  }

  /** What somebody does about themselves. here: with what they have in their hands at a screen, not on their phone. */
  private personal(m: Member, msg: Personal, here: boolean): boolean {
    switch (msg.t) {
      case 'look':
        if (!isFigure(msg.look) || this.members.some((o) => o.look === msg.look)) return false;
        m.look = msg.look;
        if (!here) m.choosing = false;
        if (!m.named) { m.name = ''; m.name = this.unique(textsIn[this.language].text.figures[m.look]); }
        return true;
      case 'name': {
        const name = cleanName(msg.name);
        if (!name) return false;
        m.name = '';
        m.name = this.unique(name);
        m.named = true;
        return true;
      }
      case 'wish': {
        if (msg.game !== null && !this.knows(msg.game)) return false;
        const { [m.id]: _, ...wishes } = this.shelf.wishes;
        this.shelf = { ...this.shelf, wishes: msg.game === null ? wishes : { ...wishes, [m.id]: msg.game } };
        return true;
      }
      case 'controller': m.watches = msg.on === false; return true;
      case 'rest': return this.rest(m, msg.on === true);
      case 'choosing':
        if (here) return false;
        m.choosing = msg.on === true;
        return true;
      case 'away':
        if (here || this.visit) return false;
        m.at = msg.on === true ? AWAY : null;
        return true;
      case 'leave':
        if (here) { m.held = []; if (!m.token) this.free(m); } else { this.unplug(m); if (!m.held.length) this.free(m); }
        this.notice();
        return true;
      default: return false;
    }
  }
  /** Sitting out begins or ends. Whoever begins it is in no game any more, whoever ends it is not in one yet. */
  private rest(m: Member, on: boolean): boolean {
    if (m.resting === on) return false;
    m.resting = on;
    if (on) this.visit?.leave(m.id);
    return true;
  }
  /** Into the game that is running. Nobody sits out in a game. */
  private enter(m: Member): void {
    m.resting = false;
    this.visit?.enter(m.id);
  }
  private unplug(m: Member): void {
    if (m.link) this.last.delete(m.link);
    m.link = null;
    m.token = '';
    m.choosing = false;
  }
  private free(m: Member): void {
    this.unplug(m);
    this.members.splice(this.members.indexOf(m), 1);
    this.forget(m);
    if (!this.connected) this.emptyAt = this.now;
  }

  /** After whatever was plugged in, pulled out, connected or lost */
  private notice(): void {
    for (const m of this.members) {
      const on = !!m.link || m.held.some((h) => this.screens.has(h));
      if (m.on && !on) m.goneAt = this.now;
      m.on = on;
    }
  }
  /** What the host does in the lobby. False if nothing has happened. */
  private choose(msg: ClientMessage): boolean {
    if (this.visit || this.play.id) return false;
    switch (msg.t) {
      case 'start': return this.framed.includes(msg.game) && this.begin(msg.game);
      case 'mode':
        if (!this.knows(msg.game) || !isChoice(msg.mode)) return false;
        this.shelf = { ...this.shelf, modes: { ...this.shelf.modes, [msg.game]: msg.mode } };
        return true;
      case 'free': {
        const m = this.members.find((x) => x.id === msg.person);
        if (!m) return false;
        // A phone that sleeps is told when it is back
        if (m.token) this.removed = [...this.removed, m.token].slice(-MOST_REMOVED);
        if (m.link) this.send(m.link, { t: 'error', code: 'removed' });
        this.free(m);
        return true;
      }
      case 'resting': {
        const m = this.members.find((x) => x.id === msg.person);
        return !!m && this.rest(m, msg.on === true);
      }
      case 'focus':
        if (!this.knows(msg.game)) return false;
        this.shelf = { ...this.shelf, focus: msg.game };
        return true;
      case 'host': {
        const to = this.members.find((m) => m.id === msg.person);
        // Whoever is gone or sits out would only choose once they are back
        if (!to || !this.counts(to)) return false;
        this.shelf = { ...this.shelf, chooser: to.id };
        return true;
      }
      default: return false;
    }
  }

  /** Who sits there without a phone, at the place that this device has said: at the screen for all, at one far screen, or nowhere if it is away. */
  phoneless(at?: unknown): Member[] {
    if (at === AWAY) return [];
    const screen = typeof at === 'string' && at ? this.screens.get(at) : undefined;
    if (typeof at === 'string' && at && !screen) return [];
    return this.members.filter((m) => !m.token && m.held.some((h) => (screen?.far ? h.screen === screen.id : !this.screens.get(h.screen)?.far)));
  }

  /** seat: of somebody without a phone, who gets this one. at: the screen whose code was scanned. */
  join(link: Link, wanted: unknown, token: string, now: number, look?: unknown, language?: unknown, seat?: unknown, at?: unknown): Member | 'full' {
    this.pass(now);
    // The first one is the host, and their language that of the group
    if (!this.members.length) this.speak(language);
    const mine = this.phoneless(at).find((m) => m.id === seat), name = cleanName(wanted) || (mine?.name ?? textsIn[this.language].text.guest);
    if (mine) {
      mine.token = token;
      mine.at = typeof at === 'string' && this.screens.get(at) ? at : null;
      this.personal(mine, { t: 'name', name }, false);
      return this.seat(mine, link, now);
    }
    // Scanned again with another browser: the same name takes its own seat back
    // The browser before has the seat no more, and for a moment nobody else gets it: it may only have lost its line
    const own = this.members.find((m) => m.token && !m.link && this.now - m.phoneGoneAt >= AGAIN_MS && m.name.toLowerCase() === name.toLowerCase());
    if (own) {
      own.token = token;
      if (!own.held.length) own.at = at === AWAY || (typeof at === 'string' && this.screens.get(at)) ? at as string : null;
      return this.seat(own, link, now);
    }
    const member = this.add(token, look);
    if (!member) return 'full';
    member.name = this.unique(name);
    member.named = true;
    // The first page they see
    member.choosing = true;
    member.at = at === AWAY || (typeof at === 'string' && this.screens.get(at)) ? at as string : null;
    this.visit?.enter(member.id);
    return this.seat(member, link, now);
  }

  /** Somebody new, or null if there is no room. The name is still missing. */
  private add(token: string, look?: unknown): Member | null {
    if (this.members.length >= MAX_PLAYERS) {
      // Whoever sits out has said that they will be back
      const gone = this.members.filter((m) => !m.on).sort((a, b) => Number(a.resting) - Number(b.resting) || a.goneAt - b.goneAt)[0];
      if (!gone) return null;
      this.free(gone);
    }
    const colors = new Set(this.members.map((m) => m.color));
    let color = 0;
    while (colors.has(color)) color++;
    const member: Member = { id: `p${this.nextId++}`, token, name: '', color, look: this.freeLook(look), link: null, held: [], at: null, named: false, watches: false, choosing: false, resting: false, on: false, hiddenAt: null, goneAt: 0, phoneGoneAt: 0, points: 0 };
    this.members.push(member);
    return member;
  }

  /** Of a phone that wants its seat back: somebody has taken it out of the round in the meantime */
  wasRemoved(token: string): boolean { return this.removed.includes(token); }

  resume(link: Link, token: string, now: number): Member | null {
    const m = token && this.members.find((x) => x.token === token);
    return m ? this.seat(m, link, now) : null;
  }

  private seat(m: Member, link: Link, now: number): Member {
    if (m.link && m.link !== link) { this.send(m.link, { t: 'error', code: 'elsewhere' }); this.last.delete(m.link); }
    m.link = link;
    m.hiddenAt = null;
    this.notice();
    // Only now: they may be the last one that everything is standing still for
    this.pass(now);
    this.acted = this.now;
    this.send(link, { t: 'joined', code: this.code, token: m.token });
    this.update();
    return m;
  }

  /** The wanted figure, or the first one that nobody has */
  private freeLook(wanted: unknown): FigureId {
    const free = FIGURES.filter((f) => !this.members.some((m) => m.look === f));
    return isFigure(wanted) && free.includes(wanted) ? wanted : free[0]!;
  }

  private unique(name: string): string {
    const taken = new Set(this.members.map((m) => m.name.toLowerCase()));
    for (let i = 1; ; i++) {
      const n = i === 1 ? name : `${name.slice(0, 10)} ${i}`;
      if (!taken.has(n.toLowerCase())) return n;
    }
  }

  disconnect(link: Link, now: number): void {
    this.pass(now);
    this.last.delete(link);
    this.screens.close(link, this.now);
    const m = this.members.find((x) => x.link === link);
    if (m) { m.link = null; m.phoneGoneAt = this.now; }
    this.notice();
    if (!this.connected) this.emptyAt = this.now;
    this.changed = true;
    this.update();
  }

  // ---- what people do

  message(m: Member, msg: ClientMessage, now: number): void {
    this.pass(now);
    const host = this.host === m.id;
    switch (msg.t) {
      case 'move':
        if (!this.play.id) return;
        this.play.move(m.id, msg.move, this.situation());
        break;
      case 'acted': this.acted = this.now; this.changed = true; return;
      case 'choosing':
        // The page says that by itself, so nobody has done anything
        if (this.personal(m, msg, false)) { this.changed = true; this.update(); }
        return;
      case 'hidden':
        // Said again it is still the same sleep
        m.hiddenAt = msg.on === true ? m.hiddenAt ?? this.now : null;
        this.update();
        return;
      case 'look': case 'name': case 'wish': case 'controller': case 'rest': case 'away': case 'leave':
        if (!this.personal(m, msg, false)) return;
        break;
      case 'same': {
        const other = this.phoneless(m.held[0]?.screen ?? m.at ?? undefined).find((x) => x.id === msg.person);
        if (!other || this.visit) return;
        m.held = [...m.held, ...other.held];
        this.free(other);
        this.notice();
        break;
      }
      case 'language':
        if (!host) return;
        this.speak(msg.language);
        break;
      case 'focus': case 'host': case 'mode': case 'free': case 'resting':
        if (!host || !this.choose(msg)) return;
        break;
      case 'start':
        if (host && this.framed.includes(msg.game)) { if (!this.begin(msg.game)) return; break; }
        if (!host || this.visit || !this.play.start(msg.game, msg.option, this.situation())) return;
        break;
      case 'lobby':
        if (!host || !this.play.over) return;
        this.play.end();
        break;
      case 'out':
        if (!this.visit?.has(m.id) || msg.visit !== this.visit.id) return;
        if (msg.everybody && this.hostOf(this.members.filter((x) => this.visit!.has(x.id))) === m.id) this.end(); else this.visit.leave(m.id);
        break;
      case 'in':
        if (!this.visit || msg.visit !== this.visit.id) return;
        this.enter(m);
        break;
      default: return;
    }
    this.touch();
  }

  /**
   * From a phone that is a controller to the screen where the game runs, and answers back. It comes many times per second, so
   * nothing else happens here: nobody is told anything, and nothing is written down.
   */
  relay(from: Member | Link, msg: Extract<ClientMessage, { t: 'pad' | 'wire' }>): void {
    if ('id' in from) {
      const to = this.padOf(from);
      if (!to) return;
      // The phone is a controller now, whatever has got lost before
      if (from.choosing) { from.choosing = false; this.update(); }
      if (msg.t === 'wire') { if (isWire(msg.wire)) this.send(to, { t: 'wire', person: from.id, wire: msg.wire }); return; }
      if (!isPacket(msg.pad)) return;
      if (!rests(msg.pad)) { this.acted = this.now; if (from.hiddenAt !== null) { from.hiddenAt = null; this.update(); } }
      this.send(to, { t: 'pad', person: from.id, pad: msg.pad });
      return;
    }
    const to = msg.t === 'wire' && isWire(msg.wire) && this.members.find((m) => m.id === msg.person);
    if (to && to.link && this.padOf(to) === from) this.send(to.link, { t: 'wire', wire: msg.wire });
  }
  /** The screen that this phone is a controller for */
  private padOf(m: Member): Link | null {
    const use = this.visit?.useOf(m.id);
    return (use?.input === 'controller' && use.phone && this.screens.get(use.device)?.link) || null;
  }

  private touch(): void {
    this.acted = this.now;
    this.changed = true;
    this.update();
  }

  /** Everybody goes into the game together. False if they are in one already, or if it does not fit them. */
  private begin(game: string): boolean {
    if (this.visit || (this.play.id && !this.play.over)) return false;
    // Then everybody sits out who is there
    if (this.members.find((m) => m.id === this.host)?.resting) return false;
    const about = this.all.find((d) => d.id === game), fits = about && fit(about, this.company());
    if (fits && !fits.fits.length) return false;
    const mode = fits?.fits.find((m) => m === this.shelf.modes?.[game]) ?? fits?.fits[0] ?? 'couch', uses = { ...fits?.[mode]?.uses };
    this.play.end();
    this.play.renewed = false;
    this.visit = Visit.begin(game, this.language, modeFor(mode), uses, this.random);
    // Whoever is gone, or left out, can come in later
    for (const m of this.members) if (fits ? uses[m.id] : this.counts(m)) this.visit.enter(m.id);
    // Whoever has wished for this one has got it, all other wishes stay
    this.shelf = { ...this.shelf, focus: game, last: game, wishes: Object.fromEntries(Object.entries(this.shelf.wishes).filter(([, what]) => what !== game)) };
    return true;
  }

  private end(): void {
    this.visit = null;
  }

  private forget(m: Member): void {
    const { [m.id]: _, ...wishes } = this.shelf.wishes, { chooser } = this.shelf;
    this.shelf = { ...this.shelf, wishes, chooser: chooser === m.id ? null : chooser };
  }

  /** From a device that is in the game: of somebody who plays, or a screen that shows it */
  result(link: Link, visit: unknown, result: unknown): void {
    if (!this.visit || visit !== this.visit.id || !this.plays(link)) return;
    if (problemsOfResult(result).length) return;
    const { match, winners } = result as Result, { game } = this.visit;
    if (this.won.some((w) => w.match === match && w.game === game)) return;
    this.won = [...this.won, { game, match, winners }].slice(-MOST_WON);
    this.touch();
  }

  private plays(link: Link): boolean {
    const screen = this.screens.of(link);
    return screen ? this.shows(screen) : this.members.some((m) => m.link === link && this.visit!.has(m.id));
  }

  /** About four times per second */
  tick(now: number): void {
    this.pass(now);
    // Nobody misses anything: the game stands still while all phones are gone
    if (!this.clock.stands && this.members.some((m) => this.here(m))) this.play.tick(this.situation());
    this.update();
  }

  // ---- what everybody sees

  get connected(): boolean { return this.screens.links.length > 0 || this.members.some((m) => m.link); }
  /** A phone that only answers questions may sleep for a moment, nobody presses anything there all the time */
  private here(m: Member): boolean {
    if (m.hiddenAt !== null && this.now - m.hiddenAt >= HIDDEN_MS && this.padOf(m)) return false;
    return m.on || this.now - m.goneAt < HERE_MS;
  }
  get host(): PlayerId | null {
    return this.hostOf(this.members);
  }
  private hostOf(members: readonly Member[]): PlayerId | null {
    // Somebody chooses even if everybody sits out: whatever they start, they are asked first whether they are back
    const all = members.filter((m) => this.counts(m)), around = all.length ? all : members.filter((m) => this.isAround(m));
    return (around.find((m) => m.id === this.shelf.chooser) ?? around[0] ?? members[0])?.id ?? null;
  }
  /** For what fits, for whoever chooses and for the next game */
  private counts(m: Member): boolean { return !m.resting && this.isAround(m); }
  private isAround(m: Member): boolean { return m.on || this.now - m.goneAt < HOST_MS; }
  private around(...screens: readonly Screen[]): Screen[] { return screens.filter((s) => s.link || this.now - s.goneAt < HOST_MS); }

  /** What everybody has in their hands. all: also at screens that are gone, for a game that is running. */
  private hands(all = false): Pick<LobbyView, 'screens' | 'held' | 'phones' | 'watching' | 'gone' | 'resting'> {
    return {
      screens: (all ? this.screens.all : this.around(...this.screens.all)).map(({ id, far }) => ({ id, far })),
      held: Object.fromEntries(this.members.filter((m) => m.held.length).map((m) => [m.id, m.held])),
      phones: Object.fromEntries(this.members.filter((m) => m.token).map((m) => [m.id, m.at])),
      watching: this.members.filter((m) => m.watches).map((m) => m.id),
      gone: this.members.filter((m) => !this.isAround(m)).map((m) => m.id),
      resting: this.members.filter((m) => m.resting).map((m) => m.id),
    };
  }
  private company(all = false): Company {
    return companyOf({ players: this.members.map((m) => ({ ...m, here: this.here(m) })), host: this.host, ...this.hands(all) });
  }
  get playing(): boolean { return this.connected && this.members.length > 0 && this.now - this.acted < PLAYING_MS; }
  get dead(): boolean {
    if (this.now - this.acted > IDLE_MS) return true;
    return !this.connected && this.now - this.emptyAt > (this.members.length ? EMPTY_MS : UNUSED_MS);
  }

  private situation(): Situation {
    return {
      now: this.now, host: this.host, language: this.language,
      players: this.members.map((m) => ({ id: m.id, name: m.name, color: m.color, look: m.look, here: this.here(m) })),
    };
  }

  private send(link: Link, message: ServerMessage): void { link.send(JSON.stringify(message)); }

  private update(): void {
    const { play } = this, points = play.finish(), who = this.situation();
    if (points) {
      this.played++;
      for (const m of this.members) m.points += Math.max(0, Math.min(ROUND_POINTS * 100, Math.round(points[m.id] ?? 0)));
    }
    const told = who.players.map(({ id, name, color, look, here }) => ({ id, name, color, look, here, choosing: this.members.some((m) => m.id === id && m.choosing) }));
    const visit = this.visit?.view(told, (inside) => this.hostOf(this.members.filter((m) => inside.some((p) => p.id === m.id)))!, this.company(true), this.all.find((d) => d.id === this.visit!.game)) ?? null;
    if (!visit && this.visit) this.end();
    const { focus, last, wishes, modes = {} } = this.shelf;
    const session: LobbyView = {
      code: this.code, host: who.host, game: play.id, over: play.over, played: this.played, renewed: play.renewed, you: null, framed: this.framed.slice(), visit: null, screen: null, asks: [], ...this.hands(), choosing: this.members.filter((m) => m.choosing).map((m) => m.id), unnamed: this.members.filter((m) => !m.named).map((m) => m.id), focus, last, wishes, modes,
      language: this.language, otherwise: Object.values(this.games).filter((g) => g.asksIn(this.language) !== this.language).map((g) => g.id),
      players: this.members.map((m) => ({ id: m.id, name: m.name, color: m.color, look: m.look, here: this.here(m), points: m.points })),
    };
    const tell = (link: Link, you: PlayerId | null, screen: Screen | null, view: unknown) => {
      const seats = visit ? this.seatsAt(screen?.id ?? phoneOf(you!)) : [];
      const shown = seats.length > 0 || (!!visit && !!screen && this.shows(screen));
      const text = JSON.stringify({ t: 'state', session: { ...session, you, screen: screen?.id ?? null, asks: screen ? this.asksAt(screen).map((m) => m.id) : [], visit: visit && { ...visit, seats, shown, own: this.visit!.ownAt(screen?.id ?? phoneOf(you!)), pad: !!you && !!this.visit?.useOf(you)?.phone } }, view } satisfies ServerMessage);
      if (this.last.get(link) === text) return;
      this.last.set(link, text);
      this.changed = true;
      link.send(text);
    };
    if (this.screens.links.length) {
      const view = play.screen(who);
      for (const s of this.screens.all) if (s.link) tell(s.link, null, s, view);
    }
    for (const m of this.members) if (m.link) tell(m.link, m.id, null, play.phone(m.id, who));
  }

  /** The game is on this screen, for whoever sits at it or for all who look at it */
  private shows(screen: Screen): boolean {
    const { mode, main } = this.visit!;
    return this.seatsAt(screen.id).length > 0 || (mode === 'couch' && (!main || main === screen.id) && this.wanted(screen));
  }

  /** Whoever sits alone at a screen and has left the game does not want its picture. Phones that look at it do. */
  private wanted(screen: Screen): boolean {
    if (!this.members.some((m) => this.sitsAt(m, screen))) return true;
    const { devices } = this.company(true), place = (id: string) => devices.find((d) => d.id === id)?.place;
    return this.members.some((m) => { const use = this.visit!.useOf(m.id); return !!use && !use.own && place(use.device) === place(screen.id); });
  }

  /** Everybody who plays at this device, with their secret: nobody else gets it */
  private seatsAt(device: string): VisitSeat[] {
    return this.members.flatMap((m): VisitSeat[] => {
      const use = this.visit!.useOf(m.id), key = this.visit!.keyOf(m.id);
      if (!key || use?.device !== device) return [];
      const real = m.held.find((h) => h.with === 'controller' && h.screen === device);
      const pad = use.phone ? { pad: null } : real?.with === 'controller' ? { pad: real.pad } : {};
      return [{ person: m.id, key, input: use.input, ...(use.input === 'controller' ? pad : {}) }];
    });
  }
}

/** How the server writes them down */
export const sessionsOf = (games: Games, frames: readonly string[] = [], all: readonly Description[] = []): Kind<Session, SavedSession | OldSession> => ({
  name: 'sessions', idOf: (s) => s.code, gameOf: (saved) => renew(saved).play.game,
  restore: (saved, now, random, gone, sameRules) => Session.restore(saved, games, now, random, gone, sameRules, frames, all),
});
