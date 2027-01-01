/** The connection to the server of the lobby */
import { SPEAKS, type ClientMessage, type ErrorCode, type ServerMessage, type LobbyView, type Unclaimed } from '../protocol';
import { Line } from './line';
import { PAGE } from './pads';

type Plain<T> = T extends unknown ? Omit<T, 'build' | 'speaks' | 'page'> : never;
/** From phones that are controllers and back. Many times per second, so it goes past the state of the page. */
export type Quick = Extract<ServerMessage, { t: 'pad' | 'wire' }>;
/** Gives back how to stop */
export type Listen = (hear: (m: Quick) => void) => () => void;
/** What is said first: who we are */
export type Hello = Plain<Extract<ClientMessage, { build: string }>>;

export interface Handlers {
  joined(code: string, token: string | null): void;
  state(session: LobbyView, view: unknown): void;
  /** The answer to `who`: everybody who sits there without a phone */
  who(people: Unclaimed[], screen: boolean): void;
  online(yes: boolean): void;
  /** The server is newer than this page, and lets it go on */
  newer(build: string): void;
  error(code: ErrorCode, build?: string): void;
}

export class Connection {
  private readonly line: Line<ClientMessage, ServerMessage>;
  private static readonly hearing = new Set<(m: Quick) => void>();
  /** Also for a connection that comes later: a page has one after the other */
  static readonly listen: Listen = (hear) => { Connection.hearing.add(hear); return () => { Connection.hearing.delete(hear); }; };

  constructor(private hello: Hello, private readonly on: Handlers) {
    this.line = new Line('/ws', { hello: () => ({ ...this.hello, speaks: SPEAKS, page: PAGE }), message: (m) => this.receive(m), lost: () => this.on.online(false) });
    document.addEventListener('visibilitychange', this.look);
    window.addEventListener('pagehide', this.hide);
    window.addEventListener('pageshow', this.look);
  }

  /** The server cannot know whether anybody looks at a phone: a page that is not seen goes on answering for a while */
  private readonly look = (): void => this.tell(document.visibilityState === 'hidden');
  private readonly hide = (): void => this.tell(true);
  private tell(on: boolean): void { if (this.hello.t === 'resume') this.send({ t: 'hidden', on }); }

  private receive(m: ServerMessage): void {
    switch (m.t) {
      case 'joined':
        // From now on we come back to the same place
        this.hello = m.token ? { t: 'resume', token: m.token } : { t: 'watch', code: m.code, far: this.hello.t === 'watch' && !!this.hello.far, screen: 'screen' in this.hello ? this.hello.screen : undefined };
        this.on.online(true);
        // It has come back without anybody looking
        if (document.visibilityState === 'hidden') this.look();
        this.on.joined(m.code, m.token);
        return;
      case 'who': this.on.online(true); this.on.who(m.people, m.screen); return;
      case 'state': this.on.state(m.session, m.view); return;
      case 'error': this.close(); this.on.error(m.code, m.build); return;
      case 'pad': case 'wire': Connection.hearing.forEach((hear) => hear(m)); return;
      case 'newer': this.on.newer(m.build); return;
      case 'beat': return;
    }
  }

  send(message: ClientMessage): void { this.line.send(message); }
  close(): void {
    document.removeEventListener('visibilitychange', this.look);
    window.removeEventListener('pagehide', this.hide);
    window.removeEventListener('pageshow', this.look);
    this.line.close();
  }
}
