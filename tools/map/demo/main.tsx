/**
 * The two maps alone, not part of the build: npx vite --config tools/map/demo/vite.config.ts
 * /            the phone. The last value is in window.picked.
 * /#germany    the phone with the map of Germany
 * /#country    the phone for countries, /#land-PE-US,DE,-answer the TV for them, /#flag-PE and /#outline-PE their pictures
 * /#tv         the TV, /#tv-8 with another set of guesses (see SETS), /#tv-8-answer with a fixed step
 */
import { render } from 'preact';
import { useState } from 'preact/hooks';
import { distance, type MapName, type Place } from '../../../games/guess/map/geo';
import { CountryPicture } from '../../../games/guess/flags/picture';
import { countryName } from '../../../games/guess/map/countries';
import { CountryReveal } from '../../../games/guess/map/country-reveal';
import { CountryInput, MapInput } from '../../../games/guess/map/input';
import { hash } from '../../../games/guess/shared';
import { MapReveal, type MapAnswer, type RevealStep } from '../../../games/guess/map/reveal';

const COLORS = ['#d6322b', '#1f6fd1', '#e08a00', '#7a3fb5', '#00877a', '#c2307f', '#5b6b1f', '#444c5c'];
const NAMES = ['Opa', 'Max', 'Felix', 'Anna-Katharina', 'Jo', 'Oma', 'Sabine', 'Wolfgang'];
const niagara = { lat: 43.08, lon: -79.07, name: 'Niagarafälle, Kanada' }, rome = { lat: 41.89, lon: 12.49, name: 'Kolosseum, Rom' };
const fiji = { lat: -17.7, lon: 178, name: 'Fidschi' };
const SETS: Record<string, [MapAnswer, ([number, number] | null)[]]> = {
  0: [rome, [null, null]],
  1: [rome, [[41.9, 12.5]]],
  2: [niagara, [[51, 10], [40, -100]]],
  8: [rome, [[41.9, 12.4], [45.4, 9.2], [43.8, 11.2], [37.98, 23.7], [40.8, 14.3], [48.8, 2.3], [42, 12.6], [40.4, -3.7]]],
  close: [rome, [[41.9, 12.4], [41.7, 12.6], [41.9, 12.5], [42, 12.3], [41.5, 12.9], [41.8, 12.4], [42, 12.6], null]],
  world: [niagara, [[-33, 151], [35, 139], [51, 0], [-34, 18], [-22, -43], [21, -157], [60, 100], [28, 77]]],
  town: [{ lat: 51.316, lon: 9.498, name: 'Kassel' }, [[50.1, 8.7], [51.5, 9.9], [53.55, 10], [48.1, 11.6], [51.3, 9.4], [52.5, 13.4], [50.9, 6.9], null]],
  near: [{ lat: 53.477, lon: 9.701, name: 'Buxtehude' }, [[53.55, 10], [53.4, 9.6]]],
  date: [fiji, [[21.3, -157.8], [-36.8, 174.7], [-13.8, -172]]],
};

const Phone = ({ map }: { map?: MapName }) => {
  const [value, setValue] = useState<Place | null>(null);
  Object.assign(window, { picked: value, setPicked: setValue });
  return <MapInput map={map} value={value} onChange={setValue} />;
};
const Country = () => {
  const [value, setValue] = useState<string | null>(null);
  Object.assign(window, { picked: value, setPicked: setValue });
  return <CountryInput value={value} onChange={setValue} />;
};
const Land = ({ code, guesses, step }: { code: string; guesses: string; step?: RevealStep }) => (
  <CountryReveal answer={{ country: code, name: countryName(code) }} step={step}
    guesses={guesses.split(',').map((g, i) => ({ name: NAMES[i]!, color: COLORS[i]!, country: g || null }))} />
);
const Tv = ({ set, step: first }: { set: string; step?: RevealStep }) => {
  const [step, setStep] = useState(first);
  Object.assign(window, { setStep });
  const [answer, places] = SETS[set]!;
  const guesses = places.map((p, i) => ({
    name: NAMES[i]!, color: COLORS[i]!, lat: p?.[0] ?? null, lon: p?.[1] ?? null,
    km: p && distance(answer, { lat: p[0], lon: p[1] }),
  }));
  return <MapReveal map={set === 'town' || set === 'near' ? 'germany' : 'world'} answer={step === 'guesses' ? null : answer} guesses={guesses} step={step} />;
};

const [what, set = '8', step, last] = location.hash.slice(1).split('-');
const PAGES: Record<string, () => preact.JSX.Element> = {
  tv: () => <Tv set={set} step={step as RevealStep | undefined} />,
  germany: () => <Phone map="germany" />,
  country: () => <Country />,
  land: () => <Land code={set} guesses={step ?? ''} step={last as RevealStep | undefined} />,
  flag: () => <CountryPicture show="flag" picture={hash(set)} />,
  outline: () => <CountryPicture show="outline" picture={hash(set)} />,
};
render((PAGES[what ?? ''] ?? (() => <Phone />))(), document.getElementById('app')!);
