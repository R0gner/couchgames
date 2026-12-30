/**
 * One file for each account, and nothing in memory: read, changed and written in one go, so two devices at the same time lose nothing.
 * What is in it: who they are in Couchgames, the list of what was played, a hash for each browser that is signed in with the day it was
 * here last, and the last day of all. Nothing that Google knows about them, no address, no device. A file that cannot be read stays as it is until somebody looks at it: it is never written over.
 */
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { chmodSync, closeSync, existsSync, fsyncSync, mkdirSync, openSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeSync } from 'node:fs';
import { join } from 'node:path';
import { NOT_SAID, isSame, whoFrom, withMore, type Who } from '../../frame/who';
import { daysOf, listFrom, merged, type List } from '../list';

export const MOST_SESSIONS = 20;
/** An account that nobody has used for so long is deleted */
export const KEEP_DAYS = 730;
/** No browser keeps a cookie for longer. It is renewed whenever it is used. */
export const SESSION_DAYS = 400;
const MOST_BYTES = 4_000_000;

export const sha = (text: string): string => createHash('sha256').update(text).digest('hex');
/** Google's number for a person is never written down, only this */
export const idOf = (sub: string): string => sha(`couchgames google ${sub}`);
const FILE = /^([0-9a-f]{64})\.json$/, SESSION = /^([0-9a-f]{64})\.([\w-]{43})$/;

export interface Account { used: number; who: Who; list: List; sessions: Map<string, number> }
/** broken: there is a file, and it cannot be read. full: no room for another account. */
export class StoreError extends Error { constructor(readonly why: 'broken' | 'full') { super(why); } }

export class Store {
  private count: number;
  constructor(private readonly folder: string, private readonly most: number) {
    mkdirSync(folder, { recursive: true, mode: 0o700 });
    chmodSync(folder, 0o700);
    const names = readdirSync(folder);
    // Left behind by a stop in the middle of writing, the file next to it is whole
    for (const name of names) if (name.endsWith('.new')) rmSync(join(folder, name), { force: true });
    this.count = names.filter((n) => FILE.test(n)).length;
  }
  get size(): number { return this.count; }

  private fileOf(id: string): string { return join(this.folder, `${id}.json`); }

  private read(id: string, day: number): Account | null {
    const file = this.fileOf(id);
    if (!existsSync(file)) return null;
    try {
      if (statSync(file).size > MOST_BYTES) throw new Error();
      const saved = JSON.parse(readFileSync(file, 'utf8')) as { used?: unknown; name?: unknown; look?: unknown; days?: unknown; sessions?: unknown };
      // A clock that was wrong for a while takes nothing away: the days were checked when they came
      const list = listFrom(saved.days), { used, sessions } = saved;
      if (!list || typeof used !== 'number' || !Number.isInteger(used) || !sessions || typeof sessions !== 'object') throw new Error();
      return { used: Math.min(used, day), who: whoFrom(saved), list, sessions: new Map(Object.entries(sessions).filter((s): s is [string, number] => Number.isInteger(s[1]))) };
    } catch { throw new StoreError('broken'); }
  }

  private write(id: string, { used, who, list, sessions }: Account): void {
    // A name of its own: for a moment during a restart two processes may write the same account
    const file = this.fileOf(id), next = `${file}.${randomBytes(4).toString('hex')}.new`, fresh = !existsSync(file);
    if (fresh && this.count >= this.most) throw new StoreError('full');
    try {
      const to = openSync(next, 'wx', 0o600);
      try {
        const data = Buffer.from(JSON.stringify({ used, ...(who.name ? { name: who.name } : {}), ...(who.look ? { look: who.look } : {}), days: daysOf(list), sessions: Object.fromEntries(sessions) }));
        for (let at = 0; at < data.length;) at += writeSync(to, data, at);
        // Otherwise the new name may be there before what is in it, if the power fails
        fsyncSync(to);
      } finally { closeSync(to); }
      renameSync(next, file);
    } catch (e) {
      // A full disk is not made fuller
      rmSync(next, { force: true });
      throw e;
    }
    if (fresh) this.count++;
  }

  /** Gives what the browser keeps: which account, and a secret of its own. Only the hash of the secret stays here. */
  signIn(sub: string, day: number): string {
    const id = idOf(sub), account = this.read(id, day) ?? { used: day, who: NOT_SAID, list: new Map(), sessions: new Map() }, secret = randomBytes(32).toString('base64url');
    account.used = day;
    account.sessions.set(sha(secret), day);
    account.sessions = new Map(Array.from(account.sessions).filter(([, last]) => last > day - SESSION_DAYS).sort(([, a], [, b]) => a - b).slice(-MOST_SESSIONS));
    this.write(id, account);
    return `${id}.${secret}`;
  }

  private find(session: string, day: number): { id: string; key: string; account: Account } | null {
    const [, id, secret] = SESSION.exec(session) ?? [];
    if (!id || !secret) return null;
    const account = this.read(id, day);
    if (!account) return null;
    const mine = Buffer.from(sha(secret)), key = Array.from(account.sessions.keys()).find((k) => k.length === mine.length && timingSafeEqual(Buffer.from(k), mine));
    return key && account.sessions.get(key)! > day - SESSION_DAYS ? { id, key, account } : null;
  }

  /** null for nobody */
  accountOf(session: string, day: number): Account | null { return this.find(session, day)?.account ?? null; }

  /** Puts more into the list, and what they have said about themselves. Gives all of it. renew: it is the first time today, so the cookie begins anew as well. */
  bring(session: string, more: List, day: number, said: Who = NOT_SAID): { list: List; who: Who; renew: boolean } | null {
    const found = this.find(session, day);
    if (!found) return null;
    const { id, key, account } = found, renew = account.sessions.get(key) !== day, who = withMore(account.who, said);
    if (!more.size && !renew && isSame(who, account.who)) return { list: account.list, who, renew };
    account.who = who;
    account.list = merged(account.list, more);
    account.used = day;
    account.sessions.set(key, day);
    this.write(id, account);
    return { list: account.list, who, renew };
  }

  signOut(session: string, day: number): void {
    const found = this.find(session, day);
    if (!found) return;
    found.account.sessions.delete(found.key);
    this.write(found.id, found.account);
  }

  /** All of it, on every device */
  remove(session: string, day: number): void {
    const found = this.find(session, day);
    if (found) this.drop(found.id);
  }
  private drop(id: string): void {
    rmSync(this.fileOf(id), { force: true });
    this.count--;
  }

  /** Deletes what nobody has used for two years, one after the other so that nobody waits for it. Gives how many, and how many files cannot be read. */
  async tidy(day: number): Promise<{ gone: number; broken: number }> {
    let gone = 0, broken = 0;
    for (const name of readdirSync(this.folder)) {
      const id = FILE.exec(name)?.[1];
      if (!id) continue;
      try {
        const account = this.read(id, day);
        if (account && account.used < day - KEEP_DAYS) { this.drop(id); gone++; }
      } catch { broken++; }
      await new Promise((next) => { setImmediate(next); });
    }
    return { gone, broken };
  }
}
