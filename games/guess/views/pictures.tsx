import { AmountPicture } from '../amounts/picture';
import type { QuestionView, ScreenView } from '../rules';
import { hash } from '../shared';
import { text } from '../texts/de';

const files = import.meta.glob<string>('../pictures/*.webp', { eager: true, query: '?url', import: 'default' });
const addresses = new Map(Object.keys(files).map((path) => [hash(path.split('/').pop()!), files[path]!]));

export function Photo({ question }: { question: QuestionView }) {
  const address = addresses.get(question.picture ?? '');
  return <div class="photo">{address && <img src={address} alt="" />}</div>;
}

/** The sentence about the answer, and whose photo it is */
export const Fact = ({ view }: { view: ScreenView }) => (
  <><span>{view.answer?.fact}</span>{view.credit && <small>{text.photo(view.credit.author, view.credit.license)}</small>}</>
);

/** A place that is asked for without a photo */
export function PlaceAsk({ question }: { question: QuestionView }) {
  if (question.picture) return <Photo question={question} />;
  return (
    <div class="wonder" aria-hidden="true">
      <svg viewBox="0 0 220 220"><circle cx="110" cy="110" r="106" fill="#fff" /><path d="M110 190L62 112a56 56 0 1 1 96 0Z" fill="#d8372f" /><circle cx="110" cy="84" r="22" fill="#fff" /></svg>
    </div>
  );
}

export const Clock = () => (
  <div class="wonder" aria-hidden="true">
    <svg viewBox="0 0 220 220"><rect x="92" y="2" width="36" height="22" rx="8" fill="#37123f" /><circle cx="110" cy="118" r="98" fill="#fff" stroke="#37123f" stroke-width="10" /><path d="M110 118V58" stroke="#d8372f" stroke-width="13" stroke-linecap="round" /><circle cx="110" cy="118" r="11" fill="#37123f" /></svg>
  </div>
);

/** Nothing to see, only something to think about */
export function Wonder({ question }: { question: QuestionView }) {
  return (
    <div class="wonder" aria-hidden="true">
      <svg viewBox="0 0 220 220"><circle cx="110" cy="110" r="106" fill="#fff" /><path d="M76 84c0-24 16-38 37-38 22 0 37 14 37 33 0 28-34 27-34 55" fill="none" stroke="#d8372f" stroke-width="24" stroke-linecap="round" /><circle cx="115" cy="170" r="15" fill="#d8372f" /></svg>
      <b>{question.unit}</b>
    </div>
  );
}

/** The picture to count. After some seconds the server takes it away. */
export function Scene({ question }: { question: QuestionView }) {
  if (question.scene?.kind !== 'amount') return <Wonder question={question} />;
  return <div class="photo scene"><AmountPicture question={question.scene} /></div>;
}
