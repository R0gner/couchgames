import { chmodSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import { connect, type AddressInfo, type Socket } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { listFrom, markOf, today, type Days } from '../list';
import { accounts, type Options } from './accounts';
import { PretendedBrowser, PretendedGoogle } from './pretend';
import { idOf } from './store';
import { NOT_SAID as NOBODY } from '../../frame/who';

const google = new PretendedGoogle(), PERSON = '110169484474386276334', SESSION = '__Host-couch', STARTED = '__Host-couch-start';
let root = '', folder = '', keys = '', now = 0, logged: string[] = [], servers: Server[] = [], address = '', running: ReturnType<typeof accounts>;

/** The process ends and begins again, at the same address */
async function serve(more: Partial<Options> = {}): Promise<void> {
  running = accounts({ folder, keys, build: 'test', client: PretendedGoogle.client, contact: 'Somebody', origins: [], now: () => now, log: (t) => logged.push(t), ...more });
  const server = createServer(running.listener), port = Number(address.split(':')[2]) || 0;
  await Promise.all(servers.map((s) => new Promise((done) => { s.closeAllConnections(); s.close(done); })));
  await new Promise<void>((done) => { server.listen(port, '127.0.0.1', done); });
  servers = [server];
  address = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}
beforeEach(async () => {
  root = mkdtempSync(join(tmpdir(), 'accounts-')); folder = join(root, 'all'); keys = join(root, 'certs.json');
  now = Date.UTC(2027, 0, 2, 20); logged = []; servers = []; address = '';
  writeFileSync(keys, google.certs);
  await serve();
});
afterEach(() => { servers.forEach((s) => { s.closeAllConnections(); s.close(); }); rmSync(root, { recursive: true }); });

const day = (): number => today(now);
const back = (asked: URLSearchParams, claims: object = {}) => ({ token: google.token(google.claims(asked.get('nonce')!, now, claims)), state: asked.get('state')! });
async function signedIn(sub = PERSON, browser = new PretendedBrowser(address)): Promise<PretendedBrowser> {
  expect((await browser.ask('/account/in', back(await browser.start(), { sub }))).status).toBe(200);
  return browser;
}
const bring = (browser: PretendedBrowser, days?: Days, mark = '') => browser.ask('/account/list', { mark, days });
/** How many questions the server has for whoever this is */
const count = async (browser: PretendedBrowser, headers?: Record<string, string>): Promise<number> => Object.keys((await browser.ask('/account/list', { mark: '' }, headers)).body.days ?? {}).length;
const files = () => readdirSync(folder);

test('what is sent to Google, and what the browser keeps for it', async () => {
  const browser = new PretendedBrowser(address), to = new URL(String((await browser.ask('/account/start', {})).body.to));
  expect(`${to.origin}${to.pathname}`).toBe('https://accounts.google.com/o/oauth2/v2/auth');
  expect(Object.fromEntries(to.searchParams)).toEqual({
    client_id: PretendedGoogle.client, response_type: 'id_token', scope: 'openid', redirect_uri: `${address}/signin.html`, prompt: 'select_account',
    nonce: expect.stringMatching(/^[0-9a-f]{64}$/), state: expect.stringMatching(/^[0-9a-f]{64}$/),
  });
  expect(browser.set).toEqual([expect.stringMatching(/^__Host-couch-start=[\w-]{43}; Path=\/; Max-Age=1800; Secure; HttpOnly; SameSite=Lax$/)]);
  expect(to.href).not.toContain(browser.cookies.get(STARTED)!);
});

test('signing in, a list, and the same list in another browser', async () => {
  const phone = await signedIn();
  expect(phone.set).toContainEqual(expect.stringMatching(/^__Host-couch=[0-9a-f]{64}\.[\w-]{43}; Path=\/; Max-Age=34560000; Secure; HttpOnly; SameSite=Lax$/));
  expect(phone.cookies.has(STARTED)).toBe(false);
  expect((await phone.ask('/account/me')).body).toEqual({ offer: true, in: true, who: NOBODY, contact: 'Somebody' });
  expect((await bring(phone, { aa: 5, bb: day() })).body).toEqual({ in: true, who: NOBODY, days: { aa: 5, bb: day() } });
  const laptop = await signedIn();
  expect((await bring(laptop, { cc: 7, aa: 9 })).body).toEqual({ in: true, who: NOBODY, days: { cc: 7, aa: 9, bb: day() } });
  // Whoever has the same already is not sent it again
  const mark = markOf(listFrom({ cc: 7, aa: 9, bb: day() }, day())!);
  expect((await bring(phone, undefined, mark)).body).toEqual({ in: true, who: NOBODY });
  // Somebody else has nothing of it
  expect((await bring(await signedIn('2'))).body).toEqual({ in: true, who: NOBODY, days: {} });
});

test('who somebody is: on every device, only what is said changes, and what is no name or no figure does not', async () => {
  const phone = await signedIn(), laptop = await signedIn(), say = async (who: unknown) => (await phone.ask('/account/list', { mark: '', who })).body.who;
  expect(await say({ name: ' Ada <3 ', look: 'owl' })).toEqual({ name: 'Ada 3', look: 'owl' });
  expect((await laptop.ask('/account/me')).body.who).toEqual({ name: 'Ada 3', look: 'owl' });
  expect(await say({ name: 'Ada', look: '' })).toEqual({ name: 'Ada', look: 'owl' });
  for (const nothing of [undefined, null, 5, 'Eve', [], {}, { name: 5, look: 'dragon' }, { name: ' ', look: ['cat'] }, { name: { x: 1 } }]) expect([nothing, await say(nothing)]).toEqual([nothing, { name: 'Ada', look: 'owl' }]);
  expect(await say({ name: 'x'.repeat(5000) })).toEqual({ name: 'x'.repeat(12), look: 'owl' });
  // Also after a restart, for the next one who signs in with it, and for nobody else
  await serve();
  expect((await (await signedIn()).ask('/account/me')).body.who).toEqual({ name: 'x'.repeat(12), look: 'owl' });
  expect((await (await signedIn('2')).ask('/account/me')).body.who).toEqual(NOBODY);
  expect((await new PretendedBrowser(address).ask('/account/me')).body.who).toEqual(NOBODY);
  expect(logged).toEqual([]);
  // A file from before there were names
  const file = join(folder, `${idOf(PERSON)}.json`), { name: _, look: __, ...before } = JSON.parse(readFileSync(file, 'utf8')) as Record<string, unknown>;
  writeFileSync(file, JSON.stringify(before));
  expect((await phone.ask('/account/me')).body).toMatchObject({ in: true, who: NOBODY });
});

test('there is little in the files and nothing in the log, and only this user may read them', async () => {
  const phone = await signedIn();
  await bring(phone, { aa: 5 });
  expect(files()).toEqual([`${idOf(PERSON)}.json`]);
  const text = readFileSync(join(folder, files()[0]!), 'utf8');
  expect(JSON.parse(text)).toEqual({ used: day(), days: { aa: 5 }, sessions: { [Object.keys((JSON.parse(text) as { sessions: object }).sessions)[0]!]: day() } });
  expect(text).not.toContain(PERSON);
  expect(text).not.toContain(phone.cookies.get(SESSION)!.split('.')[1]!);
  expect([statSync(folder).mode & 0o777, statSync(join(folder, files()[0]!)).mode & 0o777]).toEqual([0o700, 0o600]);
  expect(logged).toEqual([]);
});

test('a folder that others could read is closed', async () => {
  chmodSync(folder, 0o755);
  await serve();
  expect(statSync(folder).mode & 0o777).toBe(0o700);
});

test('a token counts once, only with the cookie of its start, and one start is one try', async () => {
  const mine = new PretendedBrowser(address), other = new PretendedBrowser(address), asked = await mine.start(), token = back(asked), secret = mine.cookies.get(STARTED)!;
  await other.start();
  // Another browser, once with its own state and once with that of the first
  expect((await other.ask('/account/in', token)).status).toBe(400);
  const theirs = await other.start();
  expect((await other.ask('/account/in', { ...token, state: theirs.get('state') })).body).toEqual({ error: 'refused' });
  expect((await new PretendedBrowser(address).ask('/account/in', token)).status).toBe(400);
  expect((await mine.ask('/account/in', token)).status).toBe(200);
  expect((await mine.ask('/account/in', token)).status).toBe(400);
  // Even if the cookie was copied
  const thief = new PretendedBrowser(address);
  thief.cookies.set(STARTED, secret);
  expect((await thief.ask('/account/in', token)).status).toBe(400);
  expect(logged.sort()).toEqual(['state', 'nonce', 'state', 'state', 'used'].map((why) => `Signing in refused: ${why}`).sort());
  // A wrong one uses the start up as well
  const again = await other.start();
  expect((await other.ask('/account/in', { token: 'a.b.c', state: again.get('state') })).status).toBe(400);
  expect((await other.ask('/account/in', back(again))).status).toBe(400);
  expect(files()).toHaveLength(1);
});

test('wrong tokens leave nothing behind', async () => {
  for (const claims of [{ aud: 'other' }, { exp: 5 }, { nonce: 'theirs' }, { iss: 'x' }]) {
    const browser = new PretendedBrowser(address);
    expect((await browser.ask('/account/in', back(await browser.start(), claims))).status).toBe(400);
    expect(browser.cookies.size).toBe(0);
  }
  for (const body of [{}, { token: 5, state: 5 }, { token: null }]) { const browser = new PretendedBrowser(address); await browser.start(); expect((await browser.ask('/account/in', body)).status).toBe(400); }
  expect(files()).toEqual([]);
});

test('only our own pages may change anything, and other subdomains are not', async () => {
  const phone = await signedIn();
  await bring(phone, { aa: 5 });
  for (const origin of ['https://evil.example', 'https://rotbox.maxkroner.de', 'null', '', `${address}.evil.example`, `${address}/`, address.replace('http', 'ftp')]) {
    for (const path of ['start', 'in', 'list', 'out', 'delete']) expect([origin, path, (await phone.ask(`/account/${path}`, { mark: '' }, { origin })).status]).toEqual([origin, path, 403]);
  }
  await serve({ origins: ['https://couchgames.example'] });
  expect((await phone.ask('/account/list', { mark: '' })).status).toBe(403);
  expect(await count(phone, { origin: 'https://couchgames.example' })).toBe(1);
  expect(new URL(String((await phone.ask('/account/start', {}, { origin: 'https://couchgames.example' })).body.to)).searchParams.get('redirect_uri')).toBe('https://couchgames.example/signin.html');
  // A form of another page can only send these
  for (const type of ['text/plain', 'application/x-www-form-urlencoded', '']) expect((await phone.ask('/account/delete', '{}', { origin: 'https://couchgames.example', 'content-type': type })).status).toBe(415);
  expect(await count(phone, { origin: 'https://couchgames.example' })).toBe(1);
});

test('nothing changes with a GET, and nothing else is there', async () => {
  const phone = await signedIn();
  for (const path of ['/account/delete', '/account/out', '/account/list', '/account/start', '/account/', '/', '/account/me?x', '/account/../healthz', '/ws', '/__proto__']) expect([path, (await phone.ask(path)).status]).toEqual([path, path.endsWith('healthz') ? 200 : 404]);
  expect((await phone.ask('/account/me')).body.in).toBe(true);
});

test('huge and broken messages', async () => {
  const phone = await signedIn();
  expect((await phone.ask('/account/start', { x: 'x'.repeat(10_001) })).status).toBe(413);
  // Without saying before how long it is
  const slow = new ReadableStream({ start(c) { for (let i = 0; i < 80; i++) c.enqueue(new TextEncoder().encode(' '.repeat(10_000))); c.close(); } });
  const res = await fetch(`${address}/account/list`, { method: 'POST', body: slow, duplex: 'half', headers: { origin: address, 'content-type': 'application/json' } } as RequestInit).then((r) => r.status, () => 413);
  expect(res).toBe(413);
  for (const body of ['', '{', '[]', '5', 'null', '{"mark":5}', '{"mark":"","days":[]}', '{"mark":"","days":"x"}', '{}']) expect([body, (await phone.ask('/account/list', body)).status]).toEqual([body, 400]);
  // What is no entry is left out, the others count
  const days = `{"__proto__":5,"constructor":5,"toString":5,"good1":5,"late1":${day() + 2},"text1":"5","../x":5}`;
  expect((await phone.ask('/account/list', `{"mark":"","days":${days}}`)).body).toEqual({ in: true, who: NOBODY, days: { good1: 5 } });
  // As many as there can be fit into one message
  const all = Object.fromEntries(Array.from({ length: 21_000 }, (_, i) => [`${(i + 1e9).toString(36)}abcdefgh`.slice(0, 14), 10_000 + (i % 5000)]));
  await bring(phone, all);
  expect(await count(phone)).toBe(20_000);
});

test('messages that never end: one address does not keep the others out, and nothing of it is in the log', async () => {
  const port = Number(address.split(':')[2]), slow = () => new Promise<{ socket: Socket; said: string }>((done) => {
    const one = { socket: connect(port, '127.0.0.1'), said: '' };
    one.socket.on('error', () => undefined).on('data', (d) => { one.said += String(d); });
    one.socket.write(`POST /account/list HTTP/1.1\r\nHost: x\r\nOrigin: ${address}\r\nX-Forwarded-For: 84.1.2.3\r\nContent-Type: application/json\r\nContent-Length: 500000\r\n\r\n{`, () => done(one));
  });
  await serve({ origins: [address] });
  const all = await Promise.all(Array.from({ length: 30 }, slow));
  // Those that are too many are told so and are gone, whatever they still wanted to say
  await vi.waitFor(() => expect(all.filter((s) => / 429 /.test(s.said) && s.socket.closed)).toHaveLength(10));
  const from = (one: string) => new PretendedBrowser(address, { 'x-forwarded-for': one, origin: address }).ask('/account/list', { mark: '' });
  expect((await from('84.1.2.3')).status).toBe(429);
  expect((await from('84.1.2.4')).status).toBe(200);
  all.forEach((s) => s.socket.destroy());
  await vi.waitFor(async () => expect((await from('84.1.2.3')).status).toBe(200));
  expect(logged).toEqual([]);
});

test('two devices at the same time lose nothing', async () => {
  const devices = await Promise.all([signedIn(), signedIn(), signedIn()]);
  await Promise.all(devices.flatMap((d, i) => Array.from({ length: 20 }, (_, n) => bring(d, { [`d${i}n${n}`]: 100 + n }))));
  expect(await count(devices[0]!)).toBe(60);
  expect(files()).toHaveLength(1);
});

test('the order within a day is that of the list, also after a restart', async () => {
  const phone = await signedIn(), order = async () => Object.keys((await bring(phone)).body.days as Days);
  await bring(phone, { zz: 9, bb: 9, mm: 9, aa: 5 });
  expect(await order()).toEqual(['aa', 'zz', 'bb', 'mm']);
  await bring(phone, { zz: 9 });
  await serve();
  expect(await order()).toEqual(['aa', 'bb', 'mm', 'zz']);
});

test('signing out is only here, and deleting is everywhere', async () => {
  const [phone, laptop] = [await signedIn(), await signedIn()], old = phone.cookies.get(SESSION)!;
  await bring(phone, { aa: 5 });
  expect((await phone.ask('/account/out', {})).body).toEqual({ in: false });
  expect(phone.cookies.size).toBe(0);
  phone.cookies.set(SESSION, old);
  expect((await phone.ask('/account/me')).body.in).toBe(false);
  expect((await laptop.ask('/account/me')).body.in).toBe(true);
  expect(await count(laptop)).toBe(1);

  const kept = laptop.cookies.get(SESSION)!;
  expect((await laptop.ask('/account/delete', {})).body).toEqual({ in: false });
  expect(files()).toEqual([]);
  // The cookie of a deleted account makes no new one, not even with a list
  laptop.cookies.set(SESSION, kept);
  expect((await bring(laptop, { aa: 5 })).body).toEqual({ in: false, who: NOBODY });
  expect(laptop.cookies.size).toBe(0);
  expect(files()).toEqual([]);
  // And does not count for one that is made anew
  const again = await signedIn();
  laptop.cookies.set(SESSION, kept);
  expect((await laptop.ask('/account/me')).body.in).toBe(false);
  expect((await again.ask('/account/me')).body.in).toBe(true);
  expect(await count(again)).toBe(0);
});

test('cookies that nobody was given', async () => {
  const phone = await signedIn(), [id, secret] = phone.cookies.get(SESSION)!.split('.') as [string, string];
  for (const wrong of ['', 'x', `${id}.`, `${id}.${'A'.repeat(43)}`, `${idOf('2')}.${secret}`, `../${id}.${secret}`, `${id}.${secret}x`, `${id}.${secret}.`, '__proto__', 'x'.repeat(5000)]) {
    const other = new PretendedBrowser(address);
    other.cookies.set(SESSION, wrong);
    expect([wrong, (await other.ask('/account/me')).body.in, (await bring(other, { aa: 5 })).body.in]).toEqual([wrong, false, false]);
  }
});

test('a cookie of another subdomain that only looks like ours', async () => {
  const evil = await signedIn('2'), phone = await signedIn(), theirs = evil.cookies.get(SESSION)!, mine = phone.cookies.get(SESSION)!;
  await phone.ask('/account/list', { mark: '', who: { name: 'Mine' } });
  // Chrome and Firefox take a no-break space in front of the name for another name, and send the one with the longer path first
  for (const space of ['\u00a0', '\u00a0 ', ' \u00a0']) {
    const ask = (cookie: string) => new PretendedBrowser(address).ask('/account/me', undefined, { cookie });
    expect((await ask(`x=1; ${space}${SESSION}=${theirs}`)).body.in).toBe(false);
    expect((await ask(`${space}${SESSION}=${theirs}; ${SESSION}=${mine}`)).body).toMatchObject({ in: true, who: { name: 'Mine' } });
  }
  expect((await new PretendedBrowser(address).ask('/account/me', undefined, { cookie: `a=b;\t${SESSION}=${mine} ; c` })).body.in).toBe(true);
});

test('somebody else signs in at the same browser: the one before is signed out there', async () => {
  const phone = await signedIn(), before = phone.cookies.get(SESSION)!;
  await signedIn('2', phone);
  const old = new PretendedBrowser(address);
  old.cookies.set(SESSION, before);
  expect((await old.ask('/account/me')).body.in).toBe(false);
  expect((await phone.ask('/account/me')).body.in).toBe(true);
});

test('a file that cannot be read keeps nothing from starting, and is never written over', async () => {
  const phone = await signedIn(), file = join(folder, `${idOf(PERSON)}.json`);
  await bring(phone, { aa: 5 });
  for (const broken of ['', '{"used":', '[]', '{"used":1,"days":[],"sessions":{}}', '{"days":{}}']) {
    writeFileSync(file, broken);
    writeFileSync(`${file}.new`, 'left behind');
    await serve();
    await running.tidy();
    expect(existsSync(`${file}.new`)).toBe(false);
    for (const [path, body] of [['me', undefined], ['list', { mark: '', days: { bb: 5 } }], ['delete', {}]] as const) expect([path, (await phone.ask(`/account/${path}`, body)).status]).toEqual([path, 503]);
    const other = new PretendedBrowser(address);
    expect((await other.ask('/account/in', back(await other.start()))).status).toBe(503);
    expect(other.cookies.size).toBe(0);
    expect(readFileSync(file, 'utf8')).toBe(broken);
    // It is still signed in once the file is there again
    expect(phone.cookies.has(SESSION)).toBe(true);
  }
  expect(logged).toContain('1 accounts cannot be read, their files stay as they are');
  // Everybody else goes on
  expect((await bring(await signedIn('2'), { aa: 5 })).body.days).toEqual({ aa: 5 });
  // Signing out here works all the same
  expect((await phone.ask('/account/out', {})).status).toBe(200);
  expect(phone.cookies.size).toBe(0);
});

test('without a client, without keys or without anybody responsible nobody can sign in, and whoever is stays so', async () => {
  const phone = await signedIn();
  await bring(phone, { aa: 5 });
  for (const missing of [{ client: '' }, { contact: '' }, { keys: '' }, { keys: join(root, 'none.json') }]) {
    await serve(missing);
    expect((await phone.ask('/account/me')).body).toMatchObject({ offer: false, in: true });
    expect((await bring(phone, { aa: 6 })).status).toBe(200);
    expect((await new PretendedBrowser(address).ask('/account/start', {})).status).toBe(503);
  }
});

test('keys that Google has exchanged while it runs', async () => {
  const two = new PretendedGoogle('two'), browser = new PretendedBrowser(address), asked = await browser.start();
  writeFileSync(keys, JSON.stringify({ keys: [two.jwk] }));
  expect((await browser.ask('/account/in', { token: two.token(two.claims(asked.get('nonce')!, now)), state: asked.get('state') })).status).toBe(200);
});

test('a cookie is renewed once a day, and too old after 400 days', async () => {
  const phone = await signedIn();
  await bring(phone);
  expect(phone.set).toEqual([]);
  now += 300 * 86_400_000;
  await bring(phone);
  expect(phone.set).toEqual([expect.stringMatching(/^__Host-couch=.*Max-Age=34560000/)]);
  now += 300 * 86_400_000;
  expect((await bring(phone)).body.in).toBe(true);
  now += 401 * 86_400_000;
  expect((await bring(phone)).body.in).toBe(false);
});

test('what nobody has used for two years is deleted, and nothing else', async () => {
  const phone = await signedIn();
  await signedIn('2');
  now += 700 * 86_400_000;
  await signedIn('2');
  await running.tidy();
  expect(files()).toHaveLength(2);
  now += 31 * 86_400_000;
  await running.tidy();
  expect(files()).toEqual([`${idOf('2')}.json`]);
  expect((await phone.ask('/account/me')).body.in).toBe(false);
  expect(running.store.size).toBe(1);
});

test('limits: sessions of one account, accounts, and what one address may ask', async () => {
  const first = await signedIn();
  for (let i = 0; i < 20; i++) { now += 86_400_000; await signedIn(); }
  expect((await first.ask('/account/me')).body.in).toBe(false);
  await serve({ most: 2 });
  await signedIn('2');
  const third = new PretendedBrowser(address);
  expect(await third.ask('/account/in', back(await third.start(), { sub: '3' }))).toEqual({ status: 503, body: { error: 'full' } });
  await signedIn('2');

  const crowd = new PretendedBrowser(address, { 'x-forwarded-for': '84.1.2.3' }), other = new PretendedBrowser(address, { 'x-forwarded-for': '84.1.2.4' });
  // Whoever is turned away before their message was read may see the end of the line before the answer
  const starts = await Promise.all(Array.from({ length: 35 }, () => crowd.ask('/account/start', {}).catch(() => ({ status: 429 }))));
  expect(starts.filter((s) => s.status === 429)).toHaveLength(5);
  const asks = await Promise.all(Array.from({ length: 300 }, () => crowd.ask('/account/me')));
  expect(asks.filter((s) => s.status === 200)).toHaveLength(265);
  expect((await other.ask('/account/start', {})).status).toBe(200);
  now += 60_000;
  expect((await crowd.ask('/account/start', {})).status).toBe(200);
});
