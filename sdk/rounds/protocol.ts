/** Messages between a page of a game in rounds and its server, at /ws?rounds. All of them are JSON. */
import type { PlayerId } from '../../frame/game';
import type { SessionView } from '../../frame/protocol';
import type { Group, Result, Seat } from '../contract';

export type RoundsError =
  | 'version' /** The page is older than the server */
  | 'busy' /** The server takes no more */
  | 'refused'; /** Not a start of a lobby, another game, or the key of a seat is wrong */

export type FromPage =
  /** The first message of every connection. start: what the lobby has said, with the group as it is now. It opens the room if there is none. */
  | { t: 'enter'; build: string; game: string; start: unknown; /** Of a screen: what this household has seen */ seen?: string[] }
  | { t: 'group'; group: Group; seats: Seat[] }
  /** These two only from the device of the host. No option: the same again. */
  | { t: 'start'; option?: unknown }
  | { t: 'menu' }
  /** Something for the game, from somebody who sits at this device */
  | { t: 'move'; person: PlayerId; move: unknown };

export type ToPage =
  | {
    t: 'state';
    /** What the views of the games know already. game: null is the menu, points and played are those of this visit. */
    session: SessionView;
    /** Of the match that has just been played to its end */
    result: Result | null;
    /** Only for a device that shows the picture for all */
    screen: unknown;
    /** For everybody who sits at this device. A device may have both, a picture for all and seats. */
    phones: Record<PlayerId, unknown>;
  }
  | { t: 'seen'; ids: string[] }
  | { t: 'beat' }
  | { t: 'error'; code: RoundsError; build?: string };
