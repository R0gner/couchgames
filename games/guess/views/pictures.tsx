import { DrawnPicture } from '../amounts/picture';
import type { QuestionView, ScreenView } from '../rules';
import { hash } from '../shared';
import { text } from '../texts/index';

const files = import.meta.glob<string>(['../pictures/*.webp', '../closeups/*.webp'], { eager: true, query: '?url', import: 'default' });
const addresses = new Map(Object.keys(files).map((path) => [hash(path.split('/').pop()!), files[path]!]));

/** Where the photo is, undefined for one this page does not know */
export const addressOf = (picture = ''): string | undefined => addresses.get(picture);

export function Photo({ question }: { question: QuestionView }) {
  const address = addresses.get(question.picture ?? '');
  return <div class="photo">{address && <img src={address} alt="" />}</div>;
}

/** The sentence about the answer, and whose photo it is */
export const Fact = ({ view }: { view: ScreenView }) => (
  <><span>{view.answer?.fact}</span>{view.credit && <small>{(view.question?.sound ? text.recording : text.photo)(view.credit.author, view.credit.license)}</small>}</>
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

/** A year that is asked for without a photo: a page of a calendar */
export function YearAsk({ question }: { question: QuestionView }) {
  if (question.picture) return <Photo question={question} />;
  return (
    <div class="wonder" aria-hidden="true">
      <svg viewBox="0 0 240 230">
        <rect x="14" y="26" width="212" height="198" rx="24" fill="#fff" /><path d="M38 26h164a24 24 0 0 1 24 24v36H14V50a24 24 0 0 1 24-24Z" fill="#d8372f" />
        <g fill="#37123f"><rect x="62" y="4" width="18" height="48" rx="9" /><rect x="160" y="4" width="18" height="48" rx="9" /></g>
        <path d="M95 130c0-15 11-24 26-24 16 0 26 10 26 23 0 19-24 19-24 38" fill="none" stroke="#37123f" stroke-width="16" stroke-linecap="round" /><circle cx="123" cy="192" r="10.5" fill="#37123f" />
      </svg>
    </div>
  );
}

export const Clock = () => (
  <div class="wonder" aria-hidden="true">
    <svg viewBox="0 0 220 220"><rect x="92" y="2" width="36" height="22" rx="8" fill="#37123f" /><circle cx="110" cy="118" r="98" fill="#fff" stroke="#37123f" stroke-width="10" /><path d="M110 118V58" stroke="#d8372f" stroke-width="13" stroke-linecap="round" /><circle cx="110" cy="118" r="11" fill="#37123f" /></svg>
  </div>
);

/** A proverb that somebody has only half said */
export const WordAsk = () => (
  <div class="wonder" aria-hidden="true">
    <svg viewBox="0 0 260 220"><path d="M36 14h188a26 26 0 0 1 26 26v98a26 26 0 0 1-26 26H112l-46 44v-44H36a26 26 0 0 1-26-26V40a26 26 0 0 1 26-26Z" fill="#fff" /><g fill="#d8372f"><circle cx="82" cy="90" r="15" /><circle cx="130" cy="90" r="15" /><circle cx="178" cy="90" r="15" /></g></svg>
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
  if (!question.drawn) return <Wonder question={question} />;
  return <div class="photo scene"><DrawnPicture drawn={question.drawn} /></div>;
}
