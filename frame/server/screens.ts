/** The TVs and laptops of a session: each of them is the same one after a reload, with whoever sits at it. No network and no clock. */
import type { Link } from '../../server/part';
import type { Hold } from '../protocol';

export interface SavedScreen { id: string; /** Only this page knows it */ secret: string; far: boolean; goneAt: number; /** Which time it was loaded, left out if the page has not said it */ page?: string; /** Who has to say which controller is theirs */ asks?: string[]; /** They are asked because the page was loaded again */ loaded?: boolean }
export interface Screen extends SavedScreen { link: Link | null; /** Controllers that are connected, by their index */ pads: number[]; /** What the browser calls them, in the same order */ names: string[]; /** Those that belong to none of the people who have lost theirs */ strange?: number[] }

const SECRET = /^[0-9a-f]{32}$/, MOST = 20;
export const isPage = (page: unknown): page is string => SECRET.test(String(page));
export const isPad = (pad: unknown): pad is number => Number.isInteger(pad) && (pad as number) >= 0 && (pad as number) < 64;

export class Screens {
  private list: Screen[] = [];
  private next = 1;

  /**
   * The same page again, after a reload or with a new connection, before the old one is known to be gone: that one comes back.
   * used: somebody sits at it. Those nobody sits at go once there are too many.
   */
  open(link: Link, secret: unknown, far: boolean, used: (id: string) => boolean): Link | null {
    const known = SECRET.test(String(secret)), was = known && this.list.find((s) => s.secret === secret);
    if (was) { const old = was.link; Object.assign(was, { link, pads: [], names: [] }); return old; }
    while (this.list.length >= MOST) { const i = this.list.findIndex((s) => !s.link && !used(s.id)); if (i < 0) break; this.list.splice(i, 1); }
    this.list.push({ id: `s${this.next++}`, secret: known ? String(secret) : '', far, goneAt: 0, link, pads: [], names: [] });
    return null;
  }
  close(link: Link, now: number): void {
    const s = this.of(link);
    if (s) Object.assign(s, { link: null, pads: [], names: [], goneAt: now });
  }

  of(link: Link): Screen | undefined { return this.list.find((s) => s.link === link); }
  get(id: string): Screen | undefined { return this.list.find((s) => s.id === id); }
  get all(): readonly Screen[] { return this.list; }
  get links(): Link[] { return this.list.flatMap((s) => s.link ?? []); }
  /** Whatever this is, is it there at the moment? */
  has(hold: Hold): boolean {
    const s = this.get(hold.screen);
    return !!s?.link && (hold.with === 'keyboard' || s.pads.includes(hold.pad));
  }

  save(now: number): SavedScreen[] { return this.list.map(({ id, secret, far, link, goneAt, page, asks, loaded }) => ({ id, secret, far, goneAt: link ? now : goneAt, page, asks, loaded })); }
  /** now: when it was written down. gone: for how long there was no server, which does not count for those that were there until then. */
  restore(saved: unknown, now: number, gone: number): void {
    if (!Array.isArray(saved)) return;
    for (const s of saved.slice(0, MOST * 2) as SavedScreen[]) {
      if (!s || typeof s !== 'object' || !/^s\d{1,9}$/.test(s.id) || this.get(s.id) || !(s.secret === '' || SECRET.test(s.secret)) || !Number.isFinite(s.goneAt)) continue;
      this.list.push({ id: s.id, secret: s.secret, far: s.far === true, goneAt: s.goneAt < now ? s.goneAt - gone : now, link: null, pads: [], names: [], page: isPage(s.page) ? s.page : undefined, asks: Array.isArray(s.asks) ? s.asks.filter((id) => typeof id === 'string').slice(0, MOST) : [], loaded: s.loaded === true });
      this.next = Math.max(this.next, Number(s.id.slice(1)) + 1);
    }
  }
}
