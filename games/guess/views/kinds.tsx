/** What every kind of question looks like: how to answer it on the phone, the TV during the question, and how it is revealed. One entry per kind. */
import type { ComponentType } from 'preact';
import type { Seat } from '../../../frame/protocol';
import type { Guess, LatLon } from '../kinds';
import type { QuestionView, ScreenView } from '../rules';
import type { Question } from '../types';
import { text } from '../texts/de';
import { formatNumber } from '../../../frame/texts/de';
import { NumberInput, PlaceInput } from './inputs';
import { LineReveal } from './line';
import { PlaceReveal } from './place';
import { SecondsInput } from '../seconds/input';
import { Clock, Photo, PlaceAsk, Scene, Wonder } from './pictures';

export interface InputProps { question: QuestionView; start: Guess | null; onSend(value: Guess): void }
export interface RevealProps { view: ScreenView; question: QuestionView; players: Seat[] }

interface KindViews {
  Input: ComponentType<InputProps>;
  Ask: ComponentType<{ question: QuestionView }>;
  Reveal: ComponentType<RevealProps>;
  /** The guess in words, for "Abgeschickt" */
  say(guess: Guess, question: QuestionView): string;
  /** The answer in words */
  answer(view: { value: Guess; name?: string }, question: QuestionView): string;
}

const withUnit = (g: Guess, q: QuestionView) => `${formatNumber(g as number)} ${q.unit}`.trim();

const views: Partial<Record<Question['kind'], KindViews>> = {
  number: { Input: NumberInput, Ask: Wonder, Reveal: LineReveal, say: withUnit, answer: (a, q) => withUnit(a.value, q) },
  amount: { Input: NumberInput, Ask: Scene, Reveal: LineReveal, say: withUnit, answer: (a, q) => withUnit(a.value, q) },
  year: { Input: NumberInput, Ask: Photo, Reveal: LineReveal, say: (g) => String(g), answer: (a) => String(a.value) },
  seconds: { Input: ({ question, onSend }) => <SecondsInput question={question} onSend={onSend} />, Ask: Clock, Reveal: LineReveal, say: (g) => text.seconds(g as number), answer: (a) => text.seconds(a.value as number) },
  place: { Input: PlaceInput, Ask: PlaceAsk, Reveal: PlaceReveal, say: () => text.sentPlace, answer: (a) => a.name ?? '' },
};

/** Everything that is switched on in PLAN is there */
export const viewsOf = (kind: Question['kind']): KindViews => views[kind]!;
export const isPlace = (g: Guess): g is LatLon => typeof g === 'object';
