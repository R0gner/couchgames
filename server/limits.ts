/** How much one connection may say, and what one address may have. No network and no clock in here. */
const PER_MS = 0.02, MOST = 60, QUICK_PER_MS = 0.15, QUICK_MOST = 200, SMALL = 120;

export class Talk {
  private budget = MOST;
  private quick = QUICK_MOST;
  constructor(private at: number) {}

  /** What it says, null if it is nothing to read. 'too many': it has to go. */
  read(data: Buffer, now: number): object | null | 'too many' {
    this.budget = Math.min(MOST, this.budget + (now - this.at) * PER_MS);
    this.quick = Math.min(QUICK_MOST, this.quick + (now - this.at) * QUICK_PER_MS);
    this.at = now;
    const small = data.length < SMALL, message = small ? parsed(data) : null;
    // A phone that is a controller says something with every movement of a finger, at most 60 times per second and briefly
    const pad = message !== null && (message as { t?: unknown }).t === 'pad';
    if ((pad ? --this.quick : --this.budget) < 0) return 'too many';
    return small ? message : parsed(data);
  }
}
function parsed(data: Buffer): object | null {
  try { const m: unknown = JSON.parse(data.toString()); return m && typeof m === 'object' ? m : null; } catch { return null; }
}

/**
 * Everybody behind one router is one address. With IPv6 every device has several of its own, the first half is what a household has.
 */
export function household(address: string): string {
  const plain = address.replace(/^::ffff:(?=\d+\.)/i, '').toLowerCase();
  if (!plain.includes(':')) return plain;
  const [head = '', tail] = plain.split('%')[0]!.split('::'), left = head ? head.split(':') : [], right = tail ? tail.split(':') : [];
  const all = tail === undefined ? left : [...left, ...Array.from({ length: Math.max(0, 8 - left.length - right.length) }, () => '0'), ...right];
  return all.slice(0, 4).map((p) => p.replace(/^0+(?=.)/, '')).join(':');
}

const OWN = /^(127|10|192\.168|169\.254|172\.(1[6-9]|2\d|3[01]))\.|^0:0:0:0$|^f[cd]|^fe[89ab]/;
/** Whose limits these are. Nobody's in the own network: tests and tools come from there, and everybody if the proxy cannot tell them apart. */
export const limited = (home: string): string => (OWN.test(home) ? '' : home);

const TRIES = 30, TRIES_MS = 10 * 60_000;
/**
 * Codes that do not exist, by address. Every wrong code counts once, however often it comes: a whole household may load a page
 * again and again whose round is over.
 */
export class WrongCodes {
  private readonly all = new Map<string, Map<string, number>>();

  /** So many different ones were wrong lately that not even a right one is looked at */
  tooMany(address: string, now: number): boolean { return this.recent(address, now) >= TRIES; }
  add(address: string, code: string, now: number): void {
    if (!address) return;
    const codes = this.all.get(address) ?? new Map<string, number>();
    codes.set(code, now);
    this.all.set(address, codes);
  }
  private recent(address: string, now: number): number {
    const codes = this.all.get(address);
    if (!codes) return 0;
    for (const [code, at] of codes) if (now - at >= TRIES_MS) codes.delete(code);
    if (!codes.size) this.all.delete(address);
    return codes.size;
  }
  /** Now and then: forgets the addresses that nothing has come from for long */
  tidy(now: number): void { for (const address of Array.from(this.all.keys())) this.recent(address, now); }
  get size(): number { return this.all.size; }
}

/** A session of the lobby, or a room of a game */
export interface Owned {
  /** Some device is there */
  readonly connected: boolean;
  /** When the last one was gone */
  readonly emptyAt: number;
}
/** So many can be open at the same time from one address */
export const MOST_OWN = 5;
/** Who has opened what. It is not written down: after a restart nobody has. */
export class Owners<T extends Owned> {
  private readonly of = new WeakMap<T, string>();
  constructor(private readonly all: Map<string, T>) {}

  /**
   * Whether this address may open one more. The one that was left longest ago makes room for it, so nobody who begins anew again
   * and again notices anything. Only what somebody is in stays.
   */
  room(address: string): boolean {
    if (!address) return true;
    const mine = Array.from(this.all).filter(([, one]) => this.of.get(one) === address);
    if (mine.length < MOST_OWN) return true;
    const left = mine.filter(([, one]) => !one.connected).sort(([, a], [, b]) => a.emptyAt - b.emptyAt)[0];
    return !!left && this.all.delete(left[0]);
  }
  add(address: string, one: T): void { this.of.set(one, address); }
}
