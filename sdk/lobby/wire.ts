/** What the pages of the test lobby and its server say to each other. Not part of the contract, and may change any time. */
import type { LobbyMessage, Mode } from '../contract';
import type { Asking, Device, Member, Note, PadState, Played, Problem } from './evening';

/** What the page of one device shows */
export interface DeviceView {
  /** null: this device is in the lobby at the moment */
  game: { src: string; origin: string; visit: string; turn: number } | null;
  name: string;
  role: Device['role'];
  ready: boolean;
  stuck: boolean;
  asking: Asking;
  /** Real controllers that a browser test pretends, by their index. null: nobody pretends any. */
  pads: Record<number, (PadState & { id?: string }) | null> | null;
}
export interface DeskView {
  game: string;
  name: string;
  mode: Mode;
  modes: Mode[];
  inputs: string[];
  language: string;
  shared: string;
  host: string;
  playing: boolean;
  players: { min: number; max: number };
  members: Omit<Member, 'held' | 'key'>[];
  devices: (Device & { away: boolean })[];
  problems: Problem[];
  notes: Note[];
  results: Played[];
}
export type ToPage = { t: 'device'; view: DeviceView } | { t: 'say'; message: LobbyMessage } | { t: 'desk'; view: DeskView } | { t: 'elsewhere' } | { t: 'refused'; text: string };

/** What can be done at the desk, by the name of the method in Desk */
export type Action =
  | { do: 'begin' } | { do: 'end' }
  | { do: 'join'; name: string; input?: string }
  | { do: 'enter' | 'leave' | 'remove' | 'host'; person: string }
  | { do: 'here'; person: string; here: boolean }
  | { do: 'choosing'; person: string; on: boolean }
  | { do: 'change'; person: string; input: string; pad: number | null; padId?: string; with?: string }
  | { do: 'press'; person: string; held: PadState }
  | { do: 'mode'; mode: Mode }
  | { do: 'languages'; language: string; shared: string }
  | { do: 'reload'; device: string }
  | { do: 'pause'; device: string; on: boolean }
  | { do: 'forget' };
export type FromPage =
  | { t: 'said'; data: unknown }
  /** A frame was made, and later it has loaded its page */
  | { t: 'opens' }
  | { t: 'loaded' }
  | { t: 'problem'; text: string }
  | { t: 'choose'; what: 'stay' | 'me' | 'everybody' }
  | { t: 'again' }
  | { t: 'enter' }
  | { t: 'act'; action: Action };
