/** The side of the game: finds the lobby, and is told what happens there. */
import { CONTRACT, fromLobby, problemsOfResult, type GameMessage, type Group, type LobbyMessage, type Result, type Seat, type Sent, type Start } from './contract';

/** Where the real lobby is. No other page is listened to, except on the computer of whoever writes a game. */
export const LOBBIES: readonly string[] = ['https://couchgames.maxkroner.de'];

type News = Exclude<LobbyMessage, { t: 'start' | 'ping' }>;
type Handler<T extends News['t']> = (message: Extract<News, { t: T }>) => void;

export interface Lobby {
  /** What the match began with. After a reload it is the same one, with the group as it is now. */
  readonly start: Start;
  /** These four are always as they are now */
  readonly group: Group;
  readonly seats: readonly Seat[];
  readonly paused: boolean;
  readonly stopping: boolean;
  /** Is called with every change from now on. Returns how to stop it. */
  on<T extends News['t']>(t: T, handler: Handler<T>): () => void;
  /** There is something to see */
  ready(): void;
  /** Throws if the result breaks the rules, so that it is noticed while the game is written. Only the first one is sent. */
  over(result: Result): void;
  /** Whoever is at this device wants back to the lobby */
  leave(): void;
}

export interface ConnectOptions {
  /** Other lobbies than the real one */
  lobbies?: readonly string[];
  /** After so many milliseconds without an answer the game is on its own */
  wait?: number;
}

/** What is needed of a window, so that tests can bring their own */
export interface Page {
  readonly parent: unknown;
  readonly location: { readonly hostname: string };
  addEventListener(type: 'message', listener: (e: MessageEvent) => void): void;
  removeEventListener(type: 'message', listener: (e: MessageEvent) => void): void;
}
interface Target { postMessage(message: unknown, origin: string): void }

const isLocal = (hostname: string): boolean => hostname === 'localhost' || hostname === '127.0.0.1';

function isLobby(origin: string, page: Page, lobbies: readonly string[]): boolean {
  if (lobbies.includes(origin)) return true;
  if (!isLocal(page.location.hostname)) return false;
  try { return isLocal(new URL(origin).hostname); } catch { return false; }
}

/** The lobby, or null if there is none: then the game runs as it always does, with a menu of its own. */
export function connect({ lobbies = LOBBIES, wait = 10_000 }: ConnectOptions = {}, page: Page = window): Promise<Lobby | null> {
  if (page.parent === page) return Promise.resolve(null);
  const parent = page.parent as Target;

  return new Promise((resolve) => {
    let origin = '', first: Start | null = null, group: Group, seats: Seat[], paused = false, stopping = false, told = false;
    const handlers = new Set<{ t: string; handler: (m: News) => void }>();
    const send = (message: GameMessage, to = origin): void => parent.postMessage({ couchgames: CONTRACT, ...message } satisfies Sent<GameMessage>, to);

    const lobby = (start: Start): Lobby => ({
      start,
      get group() { return group; },
      get seats() { return seats; },
      get paused() { return paused; },
      get stopping() { return stopping; },
      on(t, handler) {
        const entry = { t, handler: handler as (m: News) => void };
        handlers.add(entry);
        return () => { handlers.delete(entry); };
      },
      ready: () => send({ t: 'ready' }),
      over: (result) => {
        const problems = problemsOfResult(result);
        if (problems.length) throw new Error(`Couchgames: ${problems.join('; ')}`);
        if (told) return;
        told = true;
        const { finished, together, rounds, points } = result;
        send({ t: 'over', finished, together, rounds, points });
      },
      leave: () => send({ t: 'leave' }),
    });

    /** Keeps what the lobby says. False if it is old or came twice. */
    const keep = (message: News): boolean => {
      switch (message.t) {
        case 'group':
          if (message.group.revision < group.revision) return false;
          ({ group, seats } = message);
          return true;
        case 'pause': {
          const changed = paused !== message.on;
          paused = message.on;
          return changed;
        }
        case 'stop': {
          const changed = !stopping;
          stopping = true;
          return changed;
        }
        case 'pad': return true;
      }
    };

    const listen = (e: MessageEvent): void => {
      if (e.source !== parent || (first ? e.origin !== origin : !isLobby(e.origin, page, lobbies))) return;
      const message = fromLobby(e.data);
      if (!message) return;
      if (message.t === 'start') {
        if (first) return; // one page, one match
        clearTimeout(timer);
        origin = e.origin;
        first = message;
        ({ group, seats } = message);
        resolve(lobby(message));
        return;
      }
      if (!first) return;
      if (message.t === 'ping') { send({ t: 'pong' }); return; }
      if (!keep(message)) return;
      for (const h of Array.from(handlers)) if (h.t === message.t) h.handler(message);
    };

    const timer = setTimeout(() => { page.removeEventListener('message', listen); resolve(null); }, wait);
    page.addEventListener('message', listen);
    // To whoever is there: nothing in it is secret, and only the right one is listened to
    send({ t: 'hello', contract: CONTRACT }, '*');
  });
}
