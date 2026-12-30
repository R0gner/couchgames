/** The picture of a question on the whole phone, for whoever does not see the TV so well. It is only loaded when somebody wants to see it. */
import { useState } from 'preact/hooks';
import { FullPicture } from '../../../sdk/rounds/client/picture';
import { DrawnPicture } from '../amounts/picture';
import { DrawPicture } from '../draw/show';
import { CountryPicture } from '../flags/picture';
import type { QuestionView } from '../rules';
import { text } from '../texts/index';
import { addressOf } from './pictures';

/** Is there something to look at, right now? */
export const hasLook = (q: QuestionView): boolean => !!(q.picture || q.drawn || q.shape);

/** A picture with a hill and the sun, and what it is */
export const LookButton = ({ onClick }: { onClick(): void }) => (
  <button type="button" class="look-button" onClick={onClick}>
    <svg viewBox="0 0 44 34" aria-hidden="true"><rect x="2" y="2" width="40" height="30" rx="6" fill="#86d5e6" stroke="currentColor" stroke-width="3.5" /><circle cx="14" cy="12" r="4" fill="#ffc63f" /><path d="M5 29L18 17l7 6 6-6 9 10v2Z" fill="#16834a" /></svg>
    {text.look}
  </button>
);

/** What there is to look at, or to hear again, beside the button that sends */
export function Corner({ onLook, onHear }: { onLook?: () => void; onHear?: () => void }) {
  if (onLook) return <LookButton onClick={onLook} />;
  return onHear ? (
    <button type="button" class="look-button" onClick={onHear} aria-label={text.hear}>
      <svg viewBox="0 0 44 34" aria-hidden="true"><path d="M4 12h8l11-9v28l-11-9H4Z" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round" /><path d="M30 10q5 7 0 14M36 5q9 12 0 24" fill="none" stroke="#d8372f" stroke-width="4" stroke-linecap="round" /></svg>
      {text.sound}
    </button>
  ) : null;
}

function PhotoLook({ address }: { address: string | undefined }) {
  const [there, setThere] = useState(false);
  return <>{!there && <p>{text.loading}</p>}{address && <img src={address} alt="" draggable={false} onLoad={() => setThere(true)} />}</>;
}

function Content({ question: q }: { question: QuestionView }) {
  if (q.drawn) return <DrawnPicture drawn={q.drawn} />;
  if (q.shape) return <DrawPicture shape={q.shape} />;
  if (q.show) return <CountryPicture show={q.show} picture={q.picture ?? ''} />;
  return <PhotoLook address={addressOf(q.picture)} />;
}

export function Look({ question, left, onBack }: { question: QuestionView; left: number | null; onBack(): void }) {
  const vector = Boolean(question.drawn || question.shape || question.show);
  return (
    <FullPicture left={left} vector={vector} onClose={onBack}>
      <div class="look-content"><Content question={question} /></div>
    </FullPicture>
  );
}
