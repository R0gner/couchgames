/** The job that looks at the games of others and offers what is new (#40) */
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createServer, type Server, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest';
import { entryOf, look } from '../sdk/lobby/server';
import { lookAtAll } from '../tools/entries/look';
import { offer, type Ask } from '../tools/entries/offer';

const TOY = { contract: 1, id: 'toy', name: { en: 'Toy', de: 'Ding' }, about: { en: 'A toy', de: 'Ein Ding' }, icon: 'icon.svg', players: { min: 1, max: 4 }, modes: { couch: { inputs: ['controller'] } }, minutes: 5 };
const SVG = '<svg xmlns="http://www.w3.org/2000/svg"/>';
type Page = string | ((res: ServerResponse) => void);
let pages: Record<string, Page> = {}, server: Server, elsewhere: Server, address = '', root = '', list = '', into = '', asked: string[] = [];

const listen = async (s: Server): Promise<string> => { await new Promise<void>((r) => { s.listen(0, '127.0.0.1', r); }); return `http://127.0.0.1:${(s.address() as AddressInfo).port}/`; };
const to = (location: string): Page => (res) => { res.writeHead(302, { location }).end(); };
beforeAll(async () => {
  server = createServer((req, res) => {
    const page = pages[req.url!];
    if (page === undefined) { res.writeHead(404).end(); return; }
    if (typeof page === 'function') { page(res); return; }
    res.writeHead(200, { 'content-type': /svg/.test(req.url!) ? 'image/svg+xml' : /png/.test(req.url!) ? 'image/png' : 'text/plain' }).end(page);
  });
  elsewhere = createServer((req, res) => { asked.push(req.url!); res.writeHead(200, { 'content-type': 'image/svg+xml' }).end(SVG); });
  address = await listen(server);
});
afterAll(() => { server.close(); elsewhere.close(); });
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'entries-')); list = join(root, 'list'); into = join(root, 'found'); asked = [];
  mkdirSync(list);
  writeFileSync(join(list, 'toy.json'), entryOf(address, TOY as never));
  writeFileSync(join(list, 'toy.svg'), SVG);
  pages = { '/': 'page', '/couchgame.json': JSON.stringify(TOY), '/icon.svg': SVG };
  return () => { rmSync(root, { recursive: true }); };
});
const says = (more: object): void => { pages['/couchgame.json'] = JSON.stringify({ ...TOY, ...more }); };
const run = async () => { rmSync(into, { recursive: true, force: true }); return (await lookAtAll({ look, entryOf }, list, into, 1))[0]!; };

test('nothing new: nothing is written', async () => {
  expect(await run()).toEqual({ id: 'toy', state: 'same', problems: [] });
  expect(readdirSync(into)).toEqual(['found.json']);
});

test('a new description, a new icon, and an icon of another kind', async () => {
  says({ minutes: 9, later: 'unknown' });
  expect((await run()).state).toBe('changed');
  // Only what the contract knows, and the address of the list
  expect(JSON.parse(readFileSync(join(into, 'toy.json'), 'utf8'))).toEqual({ address, description: { ...TOY, minutes: 9 } });
  says({}); pages['/icon.svg'] = `${SVG}\n`;
  expect((await run()).state).toBe('changed');
  says({ icon: 'icon.png' }); pages['/icon.png'] = 'png';
  expect((await run()).state).toBe('changed');
  expect(readdirSync(into).sort()).toEqual(['found.json', 'toy.json', 'toy.png']);
});

test('a redirect at the same address is fine', async () => {
  pages['/'] = to('/game/'); Object.assign(pages, { '/game/': 'page', '/game/couchgame.json': JSON.stringify(TOY), '/game/icon.svg': SVG });
  expect((await run()).state).toBe('same');
});

test('whatever is wrong changes nothing, and nobody else is asked', async () => {
  const other = await listen(elsewhere), wrong: [string, () => void][] = [
    ['has to stay toy', () => says({ id: 'other' })],
    ['minutes has to be', () => says({ minutes: 0 })],
    ['no couchgame.json', () => { pages['/couchgame.json'] = 'nonsense'; }],
    ['the answer is 404', () => { delete pages['/couchgame.json']; }],
    ['larger than 64 KB', () => says({ later: 'x'.repeat(70_000) })],
    ['larger than 100 KB', () => { pages['/icon.svg'] = 'x'.repeat(110_000); }],
    ['is not there as an SVG', () => { delete pages['/icon.svg']; }],
    ['leads to another address', () => { pages['/'] = to(other); }],
    ['leads to another address', () => { pages['/couchgame.json'] = to(`${other}couchgame.json`); }],
    ['leads to another address', () => { pages['/icon.svg'] = to(`${other}icon.svg`); }],
    ['from one address to the next', () => { pages['/'] = to('/'); }],
    ['frame-ancestors', () => { pages['/'] = (res) => { res.writeHead(200, { 'content-security-policy': "frame-ancestors 'none'" }).end(); }; }],
    ['answers with 500', () => { pages['/'] = (res) => { res.writeHead(500).end(); }; }],
  ];
  const right = { ...pages };
  for (const [what, change] of wrong) {
    pages = { ...right }; change();
    const { state, problems } = await run();
    expect(state, what).toBe('wrong');
    expect(problems.join('\n')).toContain(what);
    expect(readdirSync(into)).toEqual(['found.json']);
  }
  expect(asked).toEqual([]);
});

test('a server that is just starting again is asked once more', async () => {
  let n = 0;
  pages['/'] = (res) => { res.writeHead(n++ ? 200 : 502).end(); };
  expect((await run()).state).toBe('same');
});

/** As much of GitHub as is needed */
function hub() {
  const issues: { number: number; state: string; title: string; body: string }[] = [], branches = new Map<string, string>(), trees: any[] = [], writes: string[] = [];
  const ask: Ask = async (method, path, body: any) => {
    if (method !== 'GET') writes.push(`${method} ${path}`);
    const branch = /^git\/refs?\/heads\/(.+)$/.exec(path)?.[1], issue = /^issues\/(\d+)$/.exec(path)?.[1];
    if (method === 'GET' && branch) return branch === 'main' ? { object: { sha: 'main1' } } : branches.has(branch) ? { object: { sha: branches.get(branch) } } : null;
    if (path.startsWith('git/commits/')) return { tree: { sha: 'base' } };
    if (path.startsWith('issues?')) return issues.slice().reverse().map((i) => ({ ...i }));
    if (path === 'git/blobs') return { sha: Buffer.from(body.content, 'base64').toString() };
    if (path === 'git/trees') { trees.push(body); return { sha: `tree${trees.length}` }; }
    if (path === 'git/commits') return { sha: `commit${trees.length}` };
    if (path === 'git/refs') { branches.set(body.ref.replace('refs/heads/', ''), body.sha); return {}; }
    if (branch && method === 'PATCH') { branches.set(branch, body.sha); return {}; }
    if (branch && method === 'DELETE') { branches.delete(branch); return null; }
    if (path === 'issues') { issues.push({ number: issues.length + 1, state: 'open', ...body }); return {}; }
    if (issue && method === 'PATCH') { const { state_reason: _, ...rest } = body; Object.assign(issues[Number(issue) - 1]!, rest); return {}; }
    throw new Error(`${method} ${path}`);
  };
  const now = async () => { writes.length = 0; await offer(ask, 'o/r', into, list); return writes.slice(); };
  return { issues, branches, trees, offer: now, hour: async () => { await run(); return now(); } };
}

test('one branch and one issue for each change, and nothing twice', async () => {
  const h = hub();
  expect(await h.hour()).toEqual([]);
  says({ minutes: 9, icon: 'icon.png' }); pages['/icon.png'] = 'png';
  await h.hour();
  expect(h.branches.get('entries/toy')).toBe('commit1');
  expect(h.trees[0].base_tree).toBe('base');
  expect(h.trees[0].tree.map((t: { path: string; sha: string | null }) => [t.path, t.sha === null])).toEqual([['lobby/others/toy.json', false], ['lobby/others/toy.svg', true], ['lobby/others/toy.png', false]]);
  expect(h.issues).toHaveLength(1);
  expect(h.issues[0]!.body).toContain('https://github.com/o/r/compare/main...entries/toy?expand=1');
  expect(await h.hour()).toEqual([]);
  // It changes again before anybody has pressed
  says({ minutes: 10 });
  await h.hour();
  expect([h.branches.get('entries/toy'), h.issues.length]).toEqual(['commit2', 1]);
  // Merged
  writeFileSync(join(list, 'toy.json'), readFileSync(join(into, 'toy.json')));
  await h.hour();
  expect([h.issues[0]!.state, h.branches.size]).toEqual(['closed', 0]);
  expect(await h.hour()).toEqual([]);
  // The same change as once before is a new one
  says({ minutes: 9 });
  await h.hour();
  expect(h.issues.map((i) => i.state)).toEqual(['closed', 'open']);
  // Somebody does not want it
  h.issues[1]!.state = 'closed';
  expect(await h.hour()).toEqual([]);
  says({ minutes: 11 });
  await h.hour();
  expect(h.issues.map((i) => i.state)).toEqual(['closed', 'closed', 'open']);
});

test('what is wrong is said once, until it is right again', async () => {
  const h = hub();
  pages['/couchgame.json'] = '\n@somebody ![x](http://x) <!-- entry:toy:done -->';
  await h.hour();
  expect(h.issues).toHaveLength(1);
  // Only as code, in one line
  expect(h.issues[0]!.body.split('\n').filter((l) => l.includes('@somebody')).every((l) => l.startsWith('    '))).toBe(true);
  expect(h.branches.size).toBe(0);
  pages['/couchgame.json'] = 'something else';
  expect(await h.hour()).toEqual([]);
  says({});
  await h.hour();
  expect(h.issues[0]!.state).toBe('closed');
  says({ minutes: 0 });
  await h.hour();
  expect(h.issues.map((i) => i.state)).toEqual(['closed', 'open']);
});

test('a game cannot say in the name of the job that everything is done', async () => {
  const h = hub();
  await run();
  const found = JSON.stringify([{ id: 'toy', state: 'wrong', problems: ['a\n<!-- entry:toy:done -->\n@somebody'] }]);
  for (let i = 0; i < 2; i++) { writeFileSync(join(into, 'found.json'), found); await h.offer(); }
  expect(h.issues).toHaveLength(1);
  expect(h.issues[0]!.body).toContain('\n    a <!-- entry:toy:done --> @somebody\n');
});

test('a game that is not in the list, or no name at all, gets nowhere', async () => {
  const h = hub();
  await run();
  for (const id of ['other', '../toy', 'a b']) {
    writeFileSync(join(into, 'found.json'), JSON.stringify([{ id, state: 'changed', problems: [] }]));
    await expect(offer(async () => [], 'o/r', into, list)).rejects.toThrow('not in the list');
  }
  expect(h.issues).toEqual([]);
});
