import type { ComponentType } from 'preact';
import type { SessionView } from '../frame/protocol';
import { bluffLength, gameTexts, guessKinds, guessLength, painterLimit, painterRounds, timeLimit } from './texts/de';

export interface ScreenProps<V = unknown> { session: SessionView; view: V }
export interface PhoneProps<V = unknown> extends ScreenProps<V> {
  you: string;
  isHost: boolean;
  move(move: unknown): void;
  /** Host, after the end: play the same again, or choose another game */
  again(): void;
  lobby(): void;
}
export interface GameViews { Screen: ComponentType<ScreenProps>; Phone: ComponentType<PhoneProps> }

/** One thing the host decides before the start */
export interface Choice {
  /** Under which the game finds it in the object that start() gets as option */
  key: string;
  title: string;
  /** short: on the screen that says what will be played, the name if it is left out */
  options: readonly { value: string | number; name: string; short?: string; usual?: boolean }[];
  /** Several can be on, at least one, all of them usually. The game gets a list. This says how many of how many are on. */
  several?(on: number, of: number): string;
}

export interface GameEntry {
  id: string;
  name: string;
  about: string;
  /** So many have to be there, as in the rules */
  min?: number;
  /** Can be changed before the start. The game gets one object with what was chosen under each key. */
  choices?: readonly Choice[];
  /** To try the parts of the game alone on one device, at /#test */
  trial?: () => Promise<ComponentType>;
  /** Loaded when it is played */
  load?: () => Promise<GameViews>;
  /** Lives somewhere else */
  link?: string;
}

export const entries: GameEntry[] = [
  {
    id: 'guess', ...gameTexts.guess, choices: [{ key: 'length', ...guessLength }, { key: 'limit', ...timeLimit }, { key: 'kinds', ...guessKinds }],
    trial: () => import('./guess/views/trial').then((m) => m.Trial),
    load: () => import('./guess/views/index').then((m) => m.views as unknown as GameViews),
  },
  {
    id: 'bluff', ...gameTexts.bluff, choices: [{ key: 'length', ...bluffLength }, { key: 'limit', ...timeLimit }],
    load: () => import('./bluff/views/index').then((m) => m.views as unknown as GameViews),
  },
  {
    id: 'painter', ...gameTexts.painter, min: 3, choices: [{ key: 'rounds', ...painterRounds }, { key: 'limit', ...painterLimit }],
    load: () => import('./painter/views/index').then((m) => m.views as unknown as GameViews),
  },
  { id: 'rotbox', ...gameTexts.rotbox, link: 'https://rotbox.maxkroner.de' },
];
