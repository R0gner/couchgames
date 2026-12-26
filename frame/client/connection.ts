/** Keeps the connection to the server and comes back by itself: after sleeping, without network, after a restart of the server. */
import type { ClientMessage, ErrorCode, ServerMessage, SessionView } from '../protocol';

declare const __BUILD__: string;
export const BUILD = __BUILD__;

type Plain<T> = T extends unknown ? Omit<T, 'build'> : never;
/** What is said first: who we are */
export type Hello = Plain<Extract<ClientMessage, { build: string }>>;

export interface Handlers {
  joined(code: string, token: string | null): void;
  state(session: SessionView, view: unknown): void;
  seen(ids: string[]): void;
  online(yes: boolean): void;
  error(code: ErrorCode, build?: string): void;
}

/** The server says something at least every 10 seconds */
const SILENCE_MS = 25_000, CONNECT_MS = 7000, RETRY_MS = 1200;

export class Connection {
  private socket: WebSocket | null = null;
  private ended = false;
  private heard = 0;
  private hiddenAt = 0;
  private retry = 0;
  private readonly watch: number;

  constructor(private hello: Hello, private readonly on: Handlers) {
    this.open();
    this.watch = window.setInterval(() => {
      const quiet = Date.now() - this.heard;
      if (this.socket && quiet > (this.socket.readyState === WebSocket.OPEN ? SILENCE_MS : CONNECT_MS)) this.open();
    }, 1000);
    document.addEventListener('visibilitychange', this.wake);
    window.addEventListener('online', this.open);
    window.addEventListener('pageshow', this.wake);
  }

  /** A phone that has slept has a dead connection without knowing it, so take a new one right away */
  private readonly wake = (): void => {
    if (document.visibilityState === 'hidden') { this.hiddenAt = Date.now(); return; }
    const slept = this.hiddenAt ? Date.now() - this.hiddenAt : 0;
    this.hiddenAt = 0;
    if (slept > 4000 || (this.socket && this.socket.readyState > WebSocket.OPEN)) this.open();
  };

  private readonly open = (): void => {
    if (this.ended) return;
    window.clearTimeout(this.retry);
    const old = this.socket;
    this.socket = null;
    old?.close();
    this.heard = Date.now();
    const socket = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`);
    this.socket = socket;
    socket.onopen = () => { if (socket === this.socket) socket.send(JSON.stringify({ ...this.hello, build: BUILD })); };
    socket.onmessage = (e) => { if (socket === this.socket) this.receive(JSON.parse(String(e.data)) as ServerMessage); };
    socket.onclose = () => {
      if (socket !== this.socket || this.ended) return;
      this.on.online(false);
      this.retry = window.setTimeout(this.open, RETRY_MS);
    };
  };

  private receive(m: ServerMessage): void {
    this.heard = Date.now();
    switch (m.t) {
      case 'joined':
        // From now on we come back to the same place
        this.hello = m.token ? { t: 'resume', token: m.token } : { t: 'watch', code: m.code };
        this.on.online(true);
        this.on.joined(m.code, m.token);
        return;
      case 'state': this.on.state(m.session, m.view); return;
      case 'seen': this.on.seen(m.ids); return;
      case 'error': this.close(); this.on.error(m.code, m.build); return;
      case 'beat': return;
    }
  }

  send(message: ClientMessage): void {
    if (this.socket?.readyState === WebSocket.OPEN) this.socket.send(JSON.stringify(message));
  }

  close(): void {
    if (this.ended) return;
    this.ended = true;
    window.clearInterval(this.watch);
    window.clearTimeout(this.retry);
    document.removeEventListener('visibilitychange', this.wake);
    window.removeEventListener('online', this.open);
    window.removeEventListener('pageshow', this.wake);
    this.socket?.close();
  }
}
