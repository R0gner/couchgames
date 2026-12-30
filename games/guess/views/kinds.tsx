/** What every kind of question looks like: how to answer it on the phone, the TV during the question, and how it is revealed. One entry per kind. */
import type { ComponentChildren, ComponentType } from 'preact';
import type { Seat } from '../../../frame/protocol';
import type { Guess, LatLon } from '../kinds';
import type { QuestionView, ScreenView } from '../rules';
import type { Question } from '../types';
import { text } from '../texts/index';
import { formatNumber } from '../../../frame/texts/index';
import { COLORS } from '../../../frame/client/parts';
import type { Drawing } from '../draw/drawing';
import { DrawInput } from '../draw/input';
import { DrawPicture, DrawReveal, type DrawGuess } from '../draw/show';
import { drawText } from '../draw/texts/index';
import { secondsText } from '../seconds/texts/index';
import { TIME } from '../shared';
import { WordInput } from '../words/input';
import { WordReveal } from '../words/reveal';
import { quoted } from '../words/texts/index';
import { OrderInput } from '../order/input';
import { rowsOf } from '../order/rules';
import { OrderReveal } from '../order/show';
import { ChoiceReveal, CloseAsk, CloseReveal, SoundAsk, WhoAsk, WhoReveal } from './choice';
import { CountryPicture } from '../flags/picture';
import { countryName } from '../map/countries';
import { ChoiceInput, CountryAnswer, NumberInput, PictureInput, PlaceInput } from './inputs';
import type { Hear } from './look';
import { LineReveal } from './line';
import { CountryReveals, PlaceReveal } from './place';
import { SecondsInput } from '../seconds/input';
import { Clock, Photo, PlaceAsk, Scene, Wonder, WordAsk, YearAsk } from './pictures';

export interface InputProps {
  question: QuestionView;
  start: Guess | null;
  onSend(value: Guess): void;
  /** With a time limit: whatever is there so far, null if it is nothing. It counts when the time is over. */
  onDraft(value: Guess | null): void;
  /** Shows the picture of the question on the whole phone, if it has one. What was typed stays. */
  onLook?: () => void;
  /** For a question with a sound */
  hear?: Hear;
  /** The time that is left, for inputs that have to find a place for it themselves */
  time: ComponentChildren;
}
export interface RevealProps { view: ScreenView; question: QuestionView; players: Seat[] }

interface KindViews {
  Input: ComponentType<InputProps>;
  Ask: ComponentType<{ question: QuestionView; again: number }>;
  Reveal: ComponentType<RevealProps>;
  /** The guess in words, for "Abgeschickt" */
  say(guess: Guess, question: QuestionView): string;
  /** The answer in words, for the kinds that have one */
  answer?(view: { value: Guess; name?: string }, question: QuestionView): string;
}

const withUnit = (g: Guess, q: QuestionView) => `${formatNumber(g as number)} ${q.unit}`.trim();

/** Everybody who has guessed, for the reveals of the kinds that bring their own */
const who = (view: ScreenView, players: Seat[]) => players.reduce<{ id: string; name: string; color: string; value: Guess; points: number }[]>((all, p) => {
  const g = view.guesses.find((x) => x.id === p.id);
  return g ? all.concat({ id: p.id, name: p.name, color: COLORS[p.color]!, value: g.value, points: g.points ?? 0 }) : all;
}, []);
const later = (i: number) => TIME.beforeGuesses + i * TIME.perGuess;

/** What there is to see or to hear of a country. An outline is only there for some seconds. */
function CountryAsk({ question, again }: { question: QuestionView; again: number }) {
  if (question.sound) return <SoundAsk question={question} again={again} />;
  return question.show ? <div class="country"><CountryPicture show={question.show} picture={question.picture ?? ''} /></div> : <PlaceAsk question={question} />;
}
const YearOrSound = ({ question, again }: { question: QuestionView; again: number }) => (question.sound ? <SoundAsk question={question} again={again} /> : <YearAsk question={question} />);
/** The things in the order of the phones, not in any that would say something */
const OrderAsk = ({ question }: { question: QuestionView }) => (
  <div class="order-ask"><div class="tiles">{question.options?.map((o) => <b key={o}>{o}</b>)}</div><p>{text.order.from(...question.ends!)}</p></div>
);

const views: Partial<Record<Question['kind'], KindViews>> = {
  number: { Input: NumberInput, Ask: Wonder, Reveal: LineReveal, say: withUnit, answer: (a, q) => withUnit(a.value, q) },
  amount: { Input: NumberInput, Ask: Scene, Reveal: LineReveal, say: withUnit, answer: (a, q) => withUnit(a.value, q) },
  year: { Input: NumberInput, Ask: YearOrSound, Reveal: LineReveal, say: (g) => String(g), answer: (a) => String(a.value) },
  seconds: { Input: ({ question, onSend }) => <SecondsInput question={question} onSend={onSend} />, Ask: Clock, Reveal: LineReveal, say: () => secondsText.sent, answer: (a) => text.seconds(a.value as number) },
  age: { Input: NumberInput, Ask: Photo, Reveal: LineReveal, say: (g) => text.age(g as number), answer: (a) => text.age(a.value as number) },
  country: { Input: CountryAnswer, Ask: CountryAsk, Reveal: CountryReveals, say: (g) => countryName(g as string), answer: (a) => a.name ?? '' },
  sound: { Input: ChoiceInput, Ask: SoundAsk, Reveal: ChoiceReveal, say: (g) => g as string, answer: (a) => a.value as string },
  close: { Input: PictureInput, Ask: CloseAsk, Reveal: CloseReveal, say: (g) => g as string, answer: (a) => a.value as string },
  zoom: { Input: PictureInput, Ask: CloseAsk, Reveal: CloseReveal, say: (g) => g as string, answer: (a) => a.value as string },
  who: {
    Input: (props) => (props.question.options ? <PictureInput {...props} />
      : <WordInput text={props.question.text} picture={<Photo question={props.question} />} onLook={props.onLook} value={props.start as string | null} onSend={props.onSend} onDraft={props.onDraft} time={props.time} />),
    Ask: WhoAsk, Reveal: WhoReveal, say: (g, q) => (q.options ? g as string : quoted(g as string)), answer: (a) => a.value as string,
  },
  order: {
    Input: ({ question, start, onSend, onDraft }) => (
      <div class="ask ask-order">
        <div class="ask-top"><h1 class={question.text.length > 60 ? 'long' : ''}>{question.text}</h1><p>{text.order.how}</p></div>
        <OrderInput options={question.options!} ends={question.ends!} start={start} onSend={onSend} onDraft={onDraft} />
      </div>
    ),
    Ask: OrderAsk,
    Reveal: ({ view, question, players }) => (
      <OrderReveal options={question.options!} ends={question.ends!} answer={view.answer && { value: view.answer.value as string, shown: view.answer.shown! }}
        guesses={players.flatMap((seat) => view.guesses.filter((g) => g.id === seat.id).map((g) => ({ seat, value: g.value as string })))} />
    ),
    say: () => text.order.sent, answer: (a, q) => rowsOf(a.value as string, q.options!).join(', '),
  },
  draw: {
    Input: ({ question, start, onSend, onDraft }) => <DrawInput question={question} start={start as Drawing | null} onSend={onSend} onDraft={onDraft} />,
    Ask: ({ question }) => <DrawPicture shape={question.shape} />,
    Reveal: ({ view, question, players }) => <DrawReveal shape={question.shape ?? ''} step={view.step as 0 | 1 | 2} guesses={who(view, players) as DrawGuess[]} delay={later} />,
    say: () => drawText.sent,
  },
  word: {
    Input: ({ question, start, onSend, onDraft, time }) => <WordInput text={question.text} value={start as string | null} onSend={onSend} onDraft={onDraft} time={time} />,
    Ask: WordAsk,
    Reveal: ({ view, question, players }) => <WordReveal question={question.text} answer={view.answer ? (view.answer.value as string) : null} guesses={who(view, players).map((g) => ({ ...g, text: g.value as string }))} delay={later} />,
    say: (g, q) => quoted(g as string, q.text), answer: (a) => quoted(a.value as string),
  },
  place: { Input: PlaceInput, Ask: PlaceAsk, Reveal: PlaceReveal, say: () => text.sentPlace, answer: (a) => a.name ?? '' },
};

/** Everything that is switched on in PLAN is there */
export const viewsOf = (kind: Question['kind']): KindViews => views[kind]!;
export const isPlace = (g: Guess): g is LatLon => typeof g === 'object';
