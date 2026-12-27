/** A connection that comes back by itself: after sleeping, without network, after a restart of the server. */
declare const __BUILD__: string;
export const BUILD = __BUILD__;

/** The server says something at least every 10 seconds */
const SILENCE_MS = 25_000, CONNECT_MS = 7000, RETRY_MS = 1200;

export interface LineHandlers<In> {
  /** What is said first, every time it is open */
  hello(): object;
  message(message: In): void;
  /** It is gone. That it is back is only known once the server has answered. */
  lost(): void;
}

export class Line<Out extends object, In> {
  private socket: WebSocket | null = null;
  private ended = false;
  private heard = 0;
  private hiddenAt = 0;
  private retry = 0;
  private readonly watch: number;

  /** path: like /ws */
  constructor(private readonly path: string, private readonly on: LineHandlers<In>) {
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
    const socket = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}${this.path}`);
    this.socket = socket;
    socket.onopen = () => { if (socket === this.socket) socket.send(JSON.stringify({ ...this.on.hello(), build: BUILD })); };
    socket.onmessage = (e) => {
      if (socket !== this.socket) return;
      this.heard = Date.now();
      this.on.message(JSON.parse(String(e.data)) as In);
    };
    socket.onclose = () => {
      if (socket !== this.socket || this.ended) return;
      this.on.lost();
      this.retry = window.setTimeout(this.open, RETRY_MS);
    };
  };

  send(message: Out): void {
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
