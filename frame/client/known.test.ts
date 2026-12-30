import { afterEach, expect, test, vi } from 'vitest';
import { hash } from '../hash';

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
const browser = (store: Map<string, string>) => vi.stubGlobal('localStorage', {
  getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => { store.set(k, v); }, removeItem: (k: string) => { store.delete(k); },
});

test('a device adds to its list, and the last day counts', async () => {
  const store = new Map<string, string>();
  browser(store);
  const { known, remember } = await import('./known');
  expect(known()).toEqual({});
  remember(['a', 'b'], 100);
  remember(['b', 'c'], 101);
  expect(known()).toEqual({ a: 100, b: 101, c: 101 });
  expect(JSON.parse(store.get('couch.known')!)).toEqual(known());
});

test('what comes again on the same day is the last one of that day', async () => {
  browser(new Map());
  const { known, remember } = await import('./known');
  remember(['a', 'b', 'c'], 100);
  remember(['a'], 100);
  expect(Object.keys(known())).toEqual(['b', 'c', 'a']);
});

test('the list that a screen had before is taken over, as the longest ago', async () => {
  const store = new Map([['couch.seen', JSON.stringify(['town-sylt', 'number-1'])], ['couch.known', JSON.stringify({ [hash('number-1')]: 90 })]]);
  browser(store);
  const { known } = await import('./known');
  expect(known()).toEqual({ [hash('town-sylt')]: 0, [hash('number-1')]: 90 });
  expect(store.has('couch.seen')).toBe(false);
  expect(known()).toEqual({ [hash('town-sylt')]: 0, [hash('number-1')]: 90 });
});
