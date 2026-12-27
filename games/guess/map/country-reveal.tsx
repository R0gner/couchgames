import { borderDistance, countryName, countryPlace } from './countries';
import { MapReveal, type RevealStep } from './reveal';
import { kilometres, neighbour, right, tipped } from './texts/index';

interface Props {
  /** May be null in the step "guesses". Countries are codes of ISO 3166 alpha-2. */
  answer: { country: string; name: string } | null;
  /** country is null for whoever did not guess */
  guesses: readonly { name: string; color: string; country: string | null }[];
  step?: RevealStep;
  close?: boolean;
}

const howFar = (answer: string, guess: string): string => {
  if (answer === guess) return right;
  const km = borderDistance(answer, guess);
  return km < 1 ? neighbour : kilometres(km);
};

/** The map on the TV with the countries of everybody, then the right one, then how far away the others are. */
export const CountryReveal = ({ answer, guesses, step, close = false }: Props) => (
  <MapReveal
    step={step}
    close={close}
    answer={answer && { ...answer, ...countryPlace(answer.country) }}
    guesses={guesses.map(({ name, color, country }) => country === null
      ? { name, color, lat: null, lon: null, km: null }
      : { name: tipped(name, countryName(country)), color, country, km: null, ...countryPlace(country), far: answer ? howFar(answer.country, country) : '' })}
  />
);
