/** Every game that stands in the library, in this order. The descriptions are checked copies (docs/platform.md), so nobody has to ask another server for them. */
import type { Description } from '../sdk/contract';
import bluff from '../games/bluff/couchgame.json';
import guess from '../games/guess/couchgame.json';
import painter from '../games/painter/couchgame.json';
import recall from '../games/recall/couchgame.json';

export interface Listed {
  description: Description;
  /** The page of a game that lies somewhere else. Without it, and without a link, it is one of ours, at /games/<id>/. */
  address?: string;
  /** Has a page that knows nothing about the lobby yet: it is only opened (#7) */
  link?: string;
}

/** Whatever lies in others/. `couchgames-lobby --check <address> --into lobby/others` writes it, nothing has to be changed here. tools/entries looks whether it is still right. */
const others = import.meta.glob<Required<Omit<Listed, 'link'>>>('./others/*.json', { import: 'default', eager: true });

export const list: readonly Listed[] = [
  { description: guess as Description },
  { description: bluff as Description },
  { description: painter as Description },
  { description: recall as Description },
  ...Object.keys(others).sort().map((file) => others[file]!),
];

/** Games from other addresses. They are always played in a frame. */
export const elsewhere: readonly string[] = list.filter((g) => g.address).map((g) => g.description.id);
/** Where the page of a game is that is played in a frame */
export const pageOf = (id: string): string => list.find((g) => g.description.id === id)?.address ?? `/games/${id}/`;
