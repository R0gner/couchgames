/** The page against the real server of the accounts, without a browser: every device is a list and a jar with cookies */
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { accounts } from '../server/accounts';
import { PretendedBrowser, PretendedGoogle } from '../server/pretend';
import { NOT_SAID, type Who } from '../../frame/who';
import type { Days } from '../list';
import type { Me } from '../protocol';
import { Account, type World } from './account';
import { placeFrom } from './way';

const google = new PretendedGoogle();
let root = '', server: Server, address = '', now = 0;
beforeEach(async () => {
  // Only the timers of the page: the server and the network need theirs
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'], shouldAdvanceTime: false });
  root = mkdtempSync(join(tmpdir(), 'accounts-'));
  now = Date.UTC(2027, 0, 2, 20);
  writeFileSync(join(root, 'certs.json'), google.certs);
  server = createServer(accounts({ folder: join(root, 'all'), keys: join(root, 'certs.json'), build: 'test', client: PretendedGoogle.client, contact: 'Somebody', origins: [], now: () => now, log: () => undefined }).listener);
  await new Promise<void>((done) => { server.listen(0, '127.0.0.1', done); });
  address = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterEach(() => { vi.useRealTimers(); server.closeAllConnections(); server.close(); rmSync(root, { recursive: true }); });

class Device {
  readonly jar = new PretendedBrowser(address);
  asked: { path: string; body?: { days?: Days; who?: Who } }[] = [];
  unsaid = false;
  gone = false;
  behind = 0;
  written = 0;
  /** Happens while an answer is on its way */
  meanwhile: (() => void) | null = null;
  readonly account: Account;
  constructor(public days: Days = {}, public who: Who = NOT_SAID) {
    const world: World = {
      ask: async <T>(path: string, body?: object) => {
        this.asked.push({ path, body });
        if (this.gone) throw new Error('no network');
        const { status, body: answer } = await this.jar.ask(`/account/${path}`, body);
        this.meanwhile?.();
        if (status !== 200) throw new Error(String(status));
        return answer as T;
      },
      known: () => this.days, replace: (days) => { this.days = days; this.written++; }, who: () => this.who, become: (who) => { this.who = who; }, unsaid: (is) => (is === undefined ? this.unsaid : (this.unsaid = is)), now: () => now - this.behind,
    };
    this.account = new Account(world);
  }
  async signIn(): Promise<this> {
    const to = new URL(await this.account.start()), claims = google.claims(to.searchParams.get('nonce')!, now);
    await this.account.comeIn({ token: google.token(claims), state: to.searchParams.get('state')! });
    await this.account.look();
    this.asked = [];
    return this;
  }
  /** Like frame/client/known.ts */
  plays(...names: string[]): void { this.days = { ...this.days }; for (const name of names) { delete this.days[name]; this.days[name] = 20_000; } this.account.changed(); }
  /** Like frame/client/myself.ts */
  is(who: Partial<Who>): void { this.who = { ...this.who, ...who }; this.account.changedWho(); }
  get order(): string { return Object.keys(this.days).join(' '); }
}
const later = async (ms: number, ...devices: Device[]): Promise<void> => { now += ms; vi.advanceTimersByTime(ms); await Promise.all(devices.map((d) => d.account.sync())); };

test('nobody is signed in: one question to the server, and none where there is no server', async () => {
  const device = new Device({ aa: 5 });
  await device.account.look();
  expect(device.account.me).toEqual({ offer: true, in: false, who: NOT_SAID, contact: 'Somebody' });
  device.plays('bb');
  device.account.woke();
  await later(60_000);
  expect(device.asked.map((a) => a.path)).toEqual(['me']);
  const alone = new Device();
  alone.gone = true;
  await alone.account.look();
  expect(alone.account.me.offer).toBe(false);
});

test('the list of one device reaches the other, and both have the same order', async () => {
  const phone = await new Device({ aa: 5, zz: 7, mm: 7 }).signIn(), laptop = await new Device({ mm: 7, bb: 7, aa: 9 }).signIn();
  expect(laptop.order).toBe('zz mm bb aa');
  await phone.account.sync();
  expect(phone.days).toEqual(laptop.days);
  expect(phone.order).toBe(laptop.order);
  // From now on there is nothing to say but the mark
  phone.asked = [];
  await phone.account.sync();
  expect(phone.asked).toEqual([{ path: 'list', body: { mark: expect.any(String) } }]);
});

test('after a question only what is new goes, together with what comes soon after it', async () => {
  const phone = await new Device({ aa: 5, bb: 7 }).signIn(), written = phone.written;
  phone.plays('cc');
  vi.advanceTimersByTime(5000);
  phone.plays('dd', 'bb');
  expect(phone.asked).toEqual([]);
  vi.advanceTimersByTime(5000);
  await phone.account.sync();
  expect(phone.asked.filter((a) => a.body?.days).map((a) => Object.keys(a.body!.days!))).toEqual([['cc', 'dd', 'bb']]);
  // What comes back a second time on the same day is the last of that day for everybody
  phone.asked = [];
  phone.plays('cc');
  await phone.account.sync();
  expect(phone.asked).toEqual([{ path: 'list', body: { mark: expect.any(String), days: { cc: 20_000 } } }]);
  expect(phone.written).toBe(written);
  expect((await new Device().signIn()).order).toBe('aa dd bb cc');
});

test('without network everything stays here, and it is tried again', async () => {
  const phone = await new Device({ aa: 5 }).signIn();
  phone.gone = true;
  phone.plays('bb');
  await later(10_000, phone);
  expect(phone.account.me.in).toBe(true);
  expect(phone.order).toBe('aa bb');
  phone.asked = [];
  // Less and less often
  for (let i = 0; i < 20; i++) { now += 60_000; vi.advanceTimersByTime(60_000); for (let n = 0; n < 5; n++) await Promise.resolve(); }
  expect(phone.asked.length).toBeGreaterThan(1);
  expect(phone.asked.length).toBeLessThan(8);
  phone.gone = false;
  phone.account.woke();
  await phone.account.sync();
  expect((await new Device().signIn()).order).toBe('aa bb');
});

test('something played while the answer is on its way is not lost', async () => {
  const other = await new Device({ xx: 9 }).signIn(), phone = new Device({ aa: 5 });
  phone.meanwhile = () => { if (phone.asked[phone.asked.length - 1]!.path === 'list' && !('late' in phone.days)) phone.days = { ...phone.days, late: 20_000 }; };
  await phone.signIn();
  await phone.account.sync();
  expect(phone.order).toBe('aa xx late');
  await other.account.sync();
  expect(other.order).toBe('aa xx late');
});

test('a device whose clock is days behind loses nothing, and what the server does not want is not said again and again', async () => {
  const today = Math.floor(now / 86_400_000), laptop = await new Device({ xx: today }).signIn(), phone = new Device({ aa: 5, bb: today });
  phone.behind = 5 * 86_400_000;
  await phone.signIn();
  expect(phone.days).toEqual({ aa: 5, bb: today, xx: today });
  await laptop.account.sync();
  expect(laptop.days).toEqual(phone.days);
  const strange = await new Device({ cc: today + 100 }).signIn();
  await strange.account.sync();
  expect(strange.asked.length).toBeLessThan(3);
  expect(strange.days).toEqual({ ...phone.days, cc: today + 100 });
});

test('coming back to the page asks, but not every time', async () => {
  const phone = await new Device().signIn(), other = await new Device().signIn();
  other.plays('bb');
  await other.account.sync();
  phone.account.woke();
  expect(phone.asked).toEqual([]);
  now += 61_000;
  phone.account.woke();
  await phone.account.sync();
  expect(phone.order).toBe('bb');
});

test('deleted on one device: the other one notices, keeps its list and says nothing more', async () => {
  const phone = await new Device({ aa: 5 }).signIn(), laptop = await new Device().signIn();
  const seen: Me[] = [];
  phone.account.listen(() => seen.push(phone.account.me));
  await laptop.account.remove();
  expect(laptop.account.me).toMatchObject({ in: false, who: NOT_SAID });
  await phone.account.sync();
  expect(seen[seen.length - 1]).toMatchObject({ in: false, who: NOT_SAID });
  expect([phone.order, laptop.order]).toEqual(['aa', 'aa']);
  phone.asked = [];
  phone.plays('bb');
  await later(60_000);
  expect(phone.asked).toEqual([]);
  expect((await new Device().signIn()).days).toEqual({});
});

const ADA: Who = { name: 'Ada', look: 'owl' };
test('a new account is called like whoever makes it, and the next device is told', async () => {
  const phone = await new Device({}, ADA).signIn(), laptop = await new Device({}, { name: 'Laptop', look: '' }).signIn();
  expect([phone.who, laptop.who]).toEqual([ADA, ADA]);
  // There is nothing more to say
  phone.asked = [];
  await phone.account.sync();
  expect(phone.asked).toEqual([{ path: 'list', body: { mark: expect.any(String) } }]);
});

test('only a name so far: a figure that is chosen later on another device comes to this one', async () => {
  const phone = await new Device({}, { name: 'Ada', look: '' }).signIn(), laptop = await new Device().signIn();
  expect(laptop.who).toEqual({ name: 'Ada', look: '' });
  laptop.is({ look: 'cat' });
  await laptop.account.sync();
  await phone.account.sync();
  expect(phone.who).toEqual({ name: 'Ada', look: 'cat' });
});

test('changed on one device: at once in the account, and the others follow', async () => {
  const phone = await new Device({}, ADA).signIn(), laptop = await new Device().signIn();
  phone.is({ name: 'Eve' });
  expect(phone.asked.map((a) => a.body?.who)).toEqual([{ name: 'Eve', look: '' }]);
  await phone.account.sync();
  await laptop.account.sync();
  expect(laptop.who).toEqual({ name: 'Eve', look: 'owl' });
  expect([phone.unsaid, laptop.unsaid]).toEqual([false, false]);
});

test('changed without network: it is not lost, and what the account said before does not undo it', async () => {
  const phone = await new Device({}, ADA).signIn();
  phone.gone = true;
  phone.is({ look: 'cat' });
  await phone.account.sync();
  // The page is opened anew
  phone.gone = false;
  const again = new Device({}, phone.who);
  again.unsaid = phone.unsaid;
  phone.jar.cookies.forEach((value, name) => again.jar.cookies.set(name, value));
  await again.account.look();
  expect(again.who).toEqual({ name: 'Ada', look: 'cat' });
  expect((await new Device().signIn()).who).toEqual({ name: 'Ada', look: 'cat' });
});

test('changed again while the answer is on its way: the last one counts', async () => {
  const phone = await new Device({}, ADA).signIn();
  let once = true;
  phone.meanwhile = () => { if (once) { once = false; phone.is({ name: 'Last' }); } };
  phone.is({ name: 'First' });
  await phone.account.sync();
  expect(phone.who.name).toBe('Last');
  // At once and not after ten seconds: they may sit down with the next device
  expect(phone.asked.map((q) => q.body?.who?.name)).toEqual(['First', 'Last']);
  await phone.account.sync();
  expect((await new Device().signIn()).who.name).toBe('Last');
});

test('called something else before signing in: the account counts, and stays what it is when somebody signs out', async () => {
  await new Device({}, ADA).signIn();
  const guest = new Device();
  guest.is({ name: 'Guest', look: 'dog' });
  expect(guest.unsaid).toBe(true);
  await guest.signIn();
  expect(guest.who).toEqual(ADA);
  await guest.account.signOut();
  expect(guest.who).toEqual(ADA);
  guest.is({ name: 'Guest' });
  await guest.account.sync();
  expect((await new Device().signIn()).who).toEqual(ADA);
});

test('something strange in the browser does not get in the way', async () => {
  await new Device(JSON.parse('{"__proto__":5,"aa":5,"text":"x","future":99999999}')).signIn();
  expect((await new Device().signIn()).days).toEqual({ aa: 5 });
});

test('the way back only ever leads to our start page', () => {
  expect(['', '#ABCD', '#far-ABCD', '?old', '?old#ABCD', '#play=guess'].map(placeFrom)).toEqual(['/', '/#ABCD', '/#far-ABCD', '/?old', '/?old#ABCD', '/#play=guess']);
  for (const bad of ['/evil.example', '//evil.example', 'javascript:x', '.evil.example', '#a/b', '#id_token=a+b', '@x', '\\x', ' ']) expect(placeFrom(bad)).toBe('/');
});
