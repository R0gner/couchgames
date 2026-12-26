import { COLORS } from '../../../frame/client/parts';
import type { LatLon } from '../kinds';
import { MapReveal } from '../map/reveal';
import type { RevealProps } from './kinds';

const STEPS = ['guesses', 'answer', 'distances'] as const;

export function PlaceReveal({ view, players }: RevealProps) {
  const answer = view.answer ? { ...(view.answer.value as LatLon), name: view.answer.name ?? '' } : null;
  const guesses = players.map((p) => {
    const g = view.guesses.find((x) => x.id === p.id), at = g?.value as LatLon | undefined;
    return { name: p.name, color: COLORS[p.color]!, lat: at?.lat ?? null, lon: at?.lon ?? null, km: g?.off ?? null };
  });
  return <div class="reveal-map"><MapReveal answer={answer} guesses={guesses} step={STEPS[view.step]} /></div>;
}
