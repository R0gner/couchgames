/** The side of the lobby: talks to the page of a game in its frame, as docs/platform.md says. The other side is sdk/connect.ts. */
import { asButtons, type PadState } from '../remote';
import { PATIENCE } from '../../sdk/frame';
import { CONTRACT, fromGame, type Group, type Leaving, type LobbyMessage, type Result, type Seat, type Sent, type Start } from '../../sdk/contract';

/** What is needed of the window of the lobby and of the frame, so that tests can bring their own */
export interface Around {
  addEventListener(type: 'message', listener: (e: MessageEvent) => void): void;
  removeEventListener(type: 'message', listener: (e: MessageEvent) => void): void;
}
export interface FrameHandlers {
  /** What it is told, as it is now. Again after every reload of the game. */
  start(): Start;
  ready(yes: boolean): void;
  /** who: they have been asked already */
  leave(who?: Leaving): void;
  /** Whether a match is running. Until the game says something else it is. */
  playing(on: boolean): void;
  result(result: Result): void;
  /** The key for the code was pressed in the game */
  code(): void;
  /** Nothing has been heard for too long. It may only be slow, so this can end again. */
  stuck(yes: boolean): void;
}

const PING_S = 5;

export class GameFrame {
  private at: 'loading' | 'started' | 'ready' = 'loading';
  /** Seconds in which this page was awake: a phone that has slept has not waited */
  private waited = 0;
  private ticked = Date.now();
  private paused = false;
  private isStuck = false;
  private readonly timer: ReturnType<typeof setInterval>;

  constructor(private readonly target: () => { postMessage(message: unknown, origin: string): void } | null, private readonly origin: string, private readonly on: FrameHandlers, private readonly around: Around = window) {
    around.addEventListener('message', this.listen);
    this.timer = setInterval(() => this.tick(), 1000);
  }

  private send(message: LobbyMessage): void { this.target()?.postMessage({ couchgames: CONTRACT, ...message } satisfies Sent<LobbyMessage>, this.origin); }

  private readonly listen = (e: MessageEvent): void => {
    if (e.origin !== this.origin || !e.source || e.source !== this.target()) return;
    const message = fromGame(e.data);
    if (!message) return;
    switch (message.t) {
      case 'hello':
        // Later versions of the contract would have to be answered in their number, there is only one so far
        if (message.contract !== CONTRACT) return;
        this.at = 'started';
        this.on.ready(false);
        this.on.playing(true);
        this.send(this.on.start());
        if (this.paused) this.send({ t: 'pause', on: true });
        break;
      case 'ready':
        if (this.at === 'loading') return;
        this.at = 'ready';
        this.on.ready(true);
        break;
      case 'result': this.on.result(message); break;
      case 'leave': this.on.leave(message.who); break;
      case 'code': this.on.code(); break;
      case 'playing': this.on.playing(message.on); break;
      case 'pong': break;
    }
    this.waited = 0;
    this.stuck(false);
  };

  private stuck(yes: boolean): void {
    if (yes === this.isStuck) return;
    this.isStuck = yes;
    this.on.stuck(yes);
  }

  private tick(): void {
    const now = Date.now(), slept = now - this.ticked > 3000;
    this.ticked = now;
    if (slept) { this.waited = 0; return; }
    this.waited++;
    if (this.at === 'ready' && this.waited % PING_S === 0) this.send({ t: 'ping' });
    if (this.waited >= { loading: PATIENCE.hello, started: PATIENCE.ready, ready: PATIENCE.pong }[this.at]) this.stuck(true);
  }

  group(group: Group, seats: Seat[]): void { if (this.at !== 'loading') this.send({ t: 'group', group, seats }); }
  /** What a phone that is a controller does, or a real one that the game cannot read itself. null: that one is unplugged. A game that is loaded again is told the next time, that is soon. */
  pad(person: string, state: PadState | null): void { if (this.at !== 'loading') this.send({ t: 'pad', person, buttons: state ? asButtons(state.buttons) : [], axes: state?.axes.slice() ?? [] }); }
  pause(on: boolean): void {
    if (on === this.paused) return;
    this.paused = on;
    if (this.at !== 'loading') this.send({ t: 'pause', on });
  }
  /** The frame was loaded anew */
  again(): void { this.at = 'loading'; this.waited = 0; this.stuck(false); this.on.ready(false); }
  close(): void { this.around.removeEventListener('message', this.listen); clearInterval(this.timer); }
}
