/** What a disk can do while something is written. Everything else about the files is in accounts.test.ts. */
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { Store } from './store';

const disk = vi.hoisted(() => ({ before: null as (() => void) | null }));
vi.mock('node:fs', async (real) => {
  const fs = await real<typeof import('node:fs')>();
  return { ...fs, writeSync: (...all: Parameters<typeof fs.writeSync>) => { const { before } = disk; disk.before = null; before?.(); return fs.writeSync(...all); } };
});
const DAY = 20_000;
let folder = '';
beforeEach(() => { folder = mkdtempSync(join(tmpdir(), 'accounts-')); });
afterEach(() => { rmSync(folder, { recursive: true }); });

test('a full disk: what was there stays, and nothing half is left behind', () => {
  const store = new Store(folder, 10), session = store.signIn('1', DAY), files = readdirSync(folder);
  store.bring(session, new Map([['aa', 5]]), DAY);
  const full = (): void => { throw Object.assign(new Error(), { code: 'ENOSPC' }); };
  disk.before = full;
  expect(() => store.bring(session, new Map([['bb', 5]]), DAY)).toThrow();
  disk.before = full;
  expect(() => store.signIn('2', DAY)).toThrow();
  expect(readdirSync(folder)).toEqual(files);
  expect([store.size, Array.from(store.accountOf(session, DAY)!.list.keys())]).toEqual([1, ['aa']]);
});

test('two processes write the same account at the same moment: both can, and it is whole', () => {
  const one = new Store(folder, 10), session = one.signIn('1', DAY), two = new Store(folder, 10);
  disk.before = () => { two.bring(session, new Map([['bb', 5]]), DAY); expect(one.accountOf(session, DAY)!.list.size).toBe(1); };
  expect(one.bring(session, new Map([['aa', 5]]), DAY)!.list.size).toBe(1);
  // Whoever has brought the other one sees that it is missing and brings it again
  expect(two.bring(session, new Map([['bb', 5]]), DAY)!.list.size).toBe(2);
  expect(readdirSync(folder)).toHaveLength(1);
});
