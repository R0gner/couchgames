/** For tests: a description, a visit as the lobby would begin it, and how a match in it ends */
import type { Description, Person, Result, Start } from './contract';

export const SECRET = 'Zk3v9QeXw1-t7LrB_uM5aA';

export const ROTBOX: Description = {
  contract: 1, id: 'rotbox', name: { en: 'Rotbox', de: 'Rotbox' }, about: { en: 'Together against zombies', de: 'Zusammen gegen Zombies' }, icon: 'icon.svg',
  players: { min: 1, max: 4 },
  modes: { couch: { inputs: ['controller', 'keyboard'] }, own: { inputs: ['controller', 'keyboard', 'touch'], perDevice: 4 } },
  minutes: 15,
};

export const person = (id: string, name: string): Person => ({ id, name, color: '#2463d6', figure: 'cat', picture: 'data:image/svg+xml,%3Csvg/%3E', here: true });

export const start = (): Start => ({
  t: 'start', visit: `visit-${SECRET}`, enter: 'menu', mode: 'couch', role: 'phone', group: { revision: 3, host: 'p1', people: [person('p1', 'Ada'), person('p2', 'Ben')] },
  seats: [{ person: 'p2', key: SECRET, input: 'phone' }], language: 'de', shared: 'en',
});

export const result = (): Result => ({ match: 'm-1', together: false, rounds: 3, points: { p1: 300, p2: 0 }, winners: ['p1'] });
