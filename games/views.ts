import type { ComponentChildren, ComponentType } from 'preact';
import type { SessionView } from '../frame/protocol';
import { pictureOf } from './guess/choices/pictures';
import { pictureOf as recallPicture } from './recall/choices/pictures';
import { bluffLength, bluffShow, gameTexts, guessKinds, guessLength, painterLimit, painterRounds, recallKinds, recallLimit, recallRounds, timeLimit } from './texts/index';

export interface ScreenProps<V = unknown> { session: SessionView; view: V }
export interface PhoneProps<V = unknown> extends ScreenProps<V> {
  you: string;
  isHost: boolean;
  move(move: unknown): void;
  /** Host, after the end: play the same again, or choose another game */
  again(): void;
  lobby(): void;
  /** What comes after the end, instead of the buttons for these two: in the engine for rounds */
  after?: ComponentChildren;
}
/** Everything on one page, for whoever has no picture for all in front of them (#33): a phone, upright or lying, or a computer */
export interface OwnProps<P = unknown, S = unknown> extends PhoneProps<P> { /** What the others see on the TV */ picture: S }
/** Own: only of games that say `mixed` in their couchgame.json */
export interface GameViews { Screen: ComponentType<ScreenProps>; Phone: ComponentType<PhoneProps>; Own?: ComponentType<OwnProps> }

export interface Option {
  value: string | number;
  name: string;
  /** On the screen that says what will be played, the name if it is left out */
  short?: string;
  usual?: boolean;
  /** Address of its picture, only where several can be on */
  picture?: string;
  /** What it was called earlier, or what it was a part of: it is off if all of them were switched off on this phone */
  before?: readonly string[];
  /** A group, where several can be on: what is in it, two at least. The game gets those that are on, never the group. */
  parts?: readonly Option[];
}
/** One thing the host decides before the start */
export interface Choice {
  /** Under which the game finds it in the object that start() gets as option */
  key: string;
  title: string;
  options: readonly Option[];
  /** What was usual before phones remembered that as well (frame/client/chosen.ts). Only where it is a different one now. */
  formerly?: string | number;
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
  choices?: readonly Choice[] | undefined;
  /** To try the parts of the game alone on one device, at /#test */
  trial?: () => Promise<ComponentType>;
  /** Loaded when it is played */
  load: () => Promise<GameViews>;
}

/** Read whenever something is drawn, because the texts change with the language */
const named = (id: keyof typeof gameTexts, rest: Omit<GameEntry, 'id' | 'name' | 'about' | 'choices'>, choices?: () => Choice[]): GameEntry => ({
  ...rest, id, get name() { return gameTexts[id].name; }, get about() { return gameTexts[id].about; }, get choices() { return choices?.(); },
});

/** There were ten kinds to choose from once, then only the groups, and phones remember which of them were off */
const KINDS_BEFORE: Readonly<Record<string, readonly string[]>> = {
  then: ['year'], clues: ['year'], photo: ['place'], town: ['place'], riddle: ['place'], music: ['sound'], speech: ['sound'], anthem: ['sound'], who: ['age'], seconds: ['amount'], word: ['words'],
};
const kindGroups = (): Option[] => guessKinds.options.map((group) => ({
  ...group, picture: pictureOf(group.value),
  ...(group.parts ? { parts: group.parts.map((o) => ({ ...o, before: [group.value, ...(KINDS_BEFORE[o.value] ?? [])] })) } : { before: KINDS_BEFORE[group.value] ?? [] }),
}));

/** The same choice with another usual one */
const usually = <C extends { options: readonly Option[] }>(choice: C, value: Option['value']): C => ({ ...choice, options: choice.options.map((o) => ({ ...o, usual: o.value === value })) });

/** Our own games. What the lobby shows is in lobby/list.ts. */
export const entries: readonly GameEntry[] = [
  named('guess', {
    trial: () => import('./guess/views/trial').then((m) => m.Trial),
    load: () => import('./guess/views/index').then((m) => m.views as unknown as GameViews),
  }, () => [{ key: 'length', ...guessLength }, { key: 'limit', ...usually(timeLimit, 60), formerly: 0 }, { key: 'kinds', ...guessKinds, options: kindGroups() }]),
  named('bluff', { load: () => import('./bluff/views/index').then((m) => m.views as unknown as GameViews) },
    () => [{ key: 'length', ...bluffLength }, { key: 'limit', ...usually(timeLimit, 60), formerly: 0 }, { key: 'show', ...bluffShow, formerly: 'off' }]),
  named('painter', { min: 3, load: () => import('./painter/views/index').then((m) => m.views as unknown as GameViews) },
    () => [{ key: 'rounds', ...painterRounds }, { key: 'limit', ...painterLimit }]),
  named('recall', { load: () => import('./recall/views/index').then((m) => m.views as unknown as GameViews) },
    () => [{ key: 'rounds', ...recallRounds }, { key: 'limit', ...recallLimit }, { key: 'kinds', ...recallKinds, options: recallKinds.options.map((o) => ({ ...o, picture: recallPicture(o.value) })) }]),
];
