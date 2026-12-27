/** The connection to the server of the lobby */
import type { ClientMessage, ErrorCode, ServerMessage, LobbyView } from '../protocol';
import { Line } from './line';

type Plain<T> = T extends unknown ? Omit<T, 'build'> : never;
/** What is said first: who we are */
export type Hello = Plain<Extract<ClientMessage, { build: string }>>;

export interface Handlers {
  joined(code: string, token: string | null): void;
  state(session: LobbyView, view: unknown): void;
  seen(ids: string[]): void;
  online(yes: boolean): void;
  error(code: ErrorCode, build?: string): void;
}

export class Connection {
  private readonly line: Line<ClientMessage, ServerMessage>;

  constructor(private hello: Hello, private readonly on: Handlers) {
    this.line = new Line('/ws', { hello: () => this.hello, message: (m) => this.receive(m), lost: () => this.on.online(false) });
  }

  private receive(m: ServerMessage): void {
    switch (m.t) {
      case 'joined':
        // From now on we come back to the same place
        this.hello = m.token ? { t: 'resume', token: m.token } : { t: 'watch', code: m.code, far: this.hello.t === 'watch' && !!this.hello.far };
        this.on.online(true);
        this.on.joined(m.code, m.token);
        return;
      case 'state': this.on.state(m.session, m.view); return;
      case 'seen': this.on.seen(m.ids); return;
      case 'error': this.close(); this.on.error(m.code, m.build); return;
      case 'beat': return;
    }
  }

  send(message: ClientMessage): void { this.line.send(message); }
  close(): void { this.line.close(); }
}
