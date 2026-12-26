import type { ComponentType } from 'preact';
import type { SessionView } from '../frame/protocol';
import { bluffLength, gameTexts, guessLength, painterLimit, painterRounds, timeLimit } from './texts/de';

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
export interface Choice { title: string; options: readonly { value: string | number; name: string; usual?: boolean }[] }

export interface GameEntry {
  id: string;
  name: string;
  about: string;
  /** So many have to be there, as in the rules */
  min?: number;
  /** Asked before the start, one tap each. The usual one is marked. */
  choice?: Choice;
  /** Several of them, one after the other. The game gets one object: what was chosen under each key. */
  choices?: readonly (Choice & { key: string })[];
  /** To try the parts of the game alone on one device, at /#test */
  trial?: () => Promise<ComponentType>;
  /** Loaded when it is played */
  load?: () => Promise<GameViews>;
  /** Lives somewhere else */
  link?: string;
}

export const entries: GameEntry[] = [
  {
    id: 'guess', ...gameTexts.guess, choices: [{ key: 'length', ...guessLength }, { key: 'limit', ...timeLimit }],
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
