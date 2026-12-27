/** For tests: a description and a match as the lobby would begin it */
import type { Description, Person, Start } from './contract';

export const SECRET = 'Zk3v9QeXw1-t7LrB_uM5aA';

export const ROTBOX: Description = {
  contract: 1, id: 'rotbox', name: { en: 'Rotbox', de: 'Rotbox' }, about: { en: 'Together against zombies', de: 'Zusammen gegen Zombies' }, icon: 'icon.svg',
  players: { min: 1, max: 4 },
  modes: { couch: { inputs: ['controller', 'keyboard'] }, own: { inputs: ['controller', 'keyboard', 'touch'], perDevice: 4 } },
  joinLate: true, points: true, minutes: 15,
};

export const person = (id: string, name: string): Person => ({ id, name, color: '#2463d6', figure: 'cat', picture: 'data:image/svg+xml,%3Csvg/%3E', here: true });

export const start = (): Start => ({
  t: 'start', match: `match-${SECRET}`, mode: 'couch', role: 'phone', group: { revision: 3, host: 'p1', people: [person('p1', 'Ada'), person('p2', 'Ben')] },
  seats: [{ person: 'p2', key: SECRET, input: 'phone' }], ask: true, length: 'usual', language: 'de', shared: 'en',
});
