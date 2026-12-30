/**
 * Whether this browser is signed in, and one list out of its own and that of the account (docs/accounts.md). Quietly: nobody waits for
 * it, and what fails is tried again later. It only runs in the page of the lobby. A game in its frame writes into the same storage, and
 * the browser tells this page so. The lobby and the games are never told who is signed in.
 */
import type { Days, List } from '../list';
import { added, daysOf, listFrom, markOf, merged, newer } from '../list';
import type { Both, Bring, Done, In, Me, Start } from '../protocol';

/** Everything around it, so that tests can pretend it */
export interface World {
  /** Fails without network and with every answer that is not fine. last: the page may be gone before the answer is there. */
  ask<T>(path: string, body?: object, last?: boolean): Promise<T>;
  known(): Days;
  replace(days: Days): void;
  now(): number;
}

/** After a question another one may come soon */
const GATHER_MS = 10_000;
/** Coming back to the page asks again, but not every time */
const FRESH_MS = 60_000, STRANGER_MS = 10 * 60_000;
const RETRY_MS = 30_000, MOST_RETRY_MS = 15 * 60_000;
/** Usually two are enough. More only if another device brings something at the same moment. */
const ROUNDS = 4;

export const NOBODY: Me = { offer: false, in: false, count: 0, contact: '' };

export class Account {
  me: Me = NOBODY;
  /** What the account has, as far as this page knows. null: not known yet. */
  private theirs: List | null = null;
  private running: Promise<void> | null = null;
  private again = false;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private failed = 0;
  private asked = -Infinity;
  private readonly listeners = new Set<() => void>();
  constructor(private readonly world: World) {}

  readonly listen = (changed: () => void): (() => void) => { this.listeners.add(changed); return () => { this.listeners.delete(changed); }; };
  private set(more: Partial<Me>): void {
    this.me = { ...this.me, ...more };
    if (!this.me.in) { this.theirs = null; this.wait(0); }
    this.listeners.forEach((changed) => changed());
  }

  /** When the page starts */
  async look(): Promise<void> {
    this.asked = this.world.now();
    // Nobody is signed in and the network is gone: it is asked when somebody comes back
    try { this.set(await this.world.ask<Me>('me')); } catch { this.asked = -Infinity; return; }
    if (this.me.in) await this.sync();
  }
  /** The page is seen again, or the network is back */
  woke(): void {
    const { now } = this.world, quiet = now() - this.asked;
    if (this.me.in ? this.timer !== undefined || quiet > FRESH_MS : quiet > STRANGER_MS) void (this.me.in ? this.sync() : this.look());
  }
  /** A question was there. In a moment, together with what else comes. */
  changed(): void { if (this.me.in && this.timer === undefined) this.wait(GATHER_MS); }
  /** The page is left: what is still waiting goes now */
  leaves(): void { if (this.timer !== undefined) void this.sync(true); }

  /** 0: no more */
  private wait(ms: number): void {
    clearTimeout(this.timer);
    this.timer = ms ? setTimeout(() => { void this.sync(); }, ms) : undefined;
  }

  /** One after the other */
  sync(last = false): Promise<void> {
    if (this.running) { this.again = true; return this.running; }
    this.wait(0);
    this.running = this.exchange(last).then(() => { this.failed = 0; }, () => {
      if (this.me.in) this.wait(Math.min(MOST_RETRY_MS, RETRY_MS * 2 ** this.failed++));
    }).then(() => {
      this.running = null;
      if (this.again) { this.again = false; this.changed(); }
    });
    return this.running;
  }

  private mine(): List { return listFrom(this.world.known()) ?? new Map(); }

  private async exchange(last: boolean): Promise<void> {
    for (let round = 0; round < ROUNDS && this.me.in; round++) {
      const list = this.mine(), more = this.theirs ? added(list, this.theirs) : new Map() as List;
      this.asked = this.world.now();
      const both = await this.world.ask<Both>('list', { mark: markOf(list), ...(more.size ? { days: daysOf(more) } : {}) } satisfies Bring, last);
      // Deleted or signed out on another device. What this browser has stays here.
      if (!both.in) { this.set({ in: false, count: 0 }); return; }
      const theirs = both.days ? listFrom(both.days) : list;
      if (!theirs) throw new Error('no list');
      this.theirs = theirs;
      if (this.me.count !== both.count) this.set({ count: both.count });
      if (!both.days) return;
      // Something may have come here since it was sent
      const now = this.mine(), mine = newer(now, theirs), next = merged(theirs, mine);
      if (markOf(next) !== markOf(now)) this.world.replace(daysOf(next));
      // Also if the server does not want what it has just been sent
      if (!newer(mine, more).size) return;
    }
  }

  /** Where to go. It fails if that is not possible. */
  async start(): Promise<string> { return (await this.world.ask<Start>('start', {})).to; }
  /** What Google has sent back */
  comeIn(what: In): Promise<Both> { return this.world.ask<Both>('in', what); }
  async signOut(): Promise<void> { await this.world.ask<Done>('out', {}); this.set({ in: false, count: 0 }); }
  /** Everything the server has. The list in this browser stays. */
  async remove(): Promise<void> { await this.world.ask<Done>('delete', {}); this.set({ in: false, count: 0 }); }
}
