import { COLORS } from '../../../frame/client/parts';
import type { LatLon } from '../kinds';
import { CountryPicture } from '../flags/picture';
import { CountryReveal } from '../map/country-reveal';
import { MapReveal } from '../map/reveal';
import type { RevealProps } from './kinds';
import { Fact, Photo } from './pictures';

const STEPS = ['guesses', 'answer', 'distances'] as const;

/** The map needs height, so the photo and the sentence are next to it */
export function PlaceReveal({ view, question, players }: RevealProps) {
  const answer = view.answer ? { ...(view.answer.value as LatLon), name: view.answer.name ?? '' } : null;
  const guesses = players.map((p) => {
    const g = view.guesses.find((x) => x.id === p.id), at = g?.value as LatLon | undefined;
    return { name: p.name, color: COLORS[p.color]!, lat: at?.lat ?? null, lon: at?.lon ?? null, km: g?.off ?? null };
  });
  return (
    <div class={`place ${question.picture ? '' : 'no-photo'}`}>
      <div class="reveal-map"><MapReveal map={question.map} answer={answer} guesses={guesses} step={STEPS[view.step]} /></div>
      <div class="place-side">
        {question.picture && <div class="place-photo"><Photo question={question} /></div>}
        <div class="place-fact">{view.step === 2 && <Fact view={view} />}</div>
      </div>
    </div>
  );
}

export function CountryReveals({ view, question, players }: RevealProps) {
  const answer = view.answer ? { country: view.answer.value as string, name: view.answer.name ?? '' } : null;
  const guesses = players.map((p) => ({ name: p.name, color: COLORS[p.color]!, country: (view.guesses.find((g) => g.id === p.id)?.value as string | undefined) ?? null }));
  return (
    <div class="place">
      <div class="reveal-map"><CountryReveal answer={answer} guesses={guesses} step={STEPS[view.step]} /></div>
      <div class="place-side">
        <div class="place-photo"><CountryPicture show={question.show ?? 'flag'} picture={question.picture ?? ''} /></div>
        <div class="place-fact">{view.step === 2 && <Fact view={view} />}</div>
      </div>
    </div>
  );
}
