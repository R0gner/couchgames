/** Every game that stands in the library, in this order. The descriptions are checked copies (docs/platform.md), so nobody has to ask another server for them. */
import type { Description } from '../sdk/contract';
import bluff from '../games/bluff/couchgame.json';
import guess from '../games/guess/couchgame.json';
import painter from '../games/painter/couchgame.json';
import rotbox from './rotbox.json';

export interface Listed {
  description: Description;
  /** Has a page that knows nothing about the lobby yet: it is only opened (#7) */
  link?: string;
}

export const list: readonly Listed[] = [
  { description: guess as Description },
  { description: bluff as Description },
  { description: painter as Description },
  { description: rotbox as Description, link: 'https://rotbox.maxkroner.de' },
];
