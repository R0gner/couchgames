import { outline } from '../map/countries';
import { COUNTRIES } from '../map/texts/countries.de';
import { hash } from '../shared';
import './picture.css';

const files = import.meta.glob<string>('./*.svg', { eager: true, query: '?url', import: 'default' });
/** By the hash of the code, so that nobody can read the answer in a message */
const codes = new Map(COUNTRIES.map(([, , , , code]) => [hash(code), code]));

interface Props {
  show: 'flag' | 'outline';
  /** hash() of the code of the country */
  picture: string;
}

/** What a question about a country shows on the TV, fills the element around it */
export const CountryPicture = ({ show, picture }: Props) => {
  const code = codes.get(picture);
  if (!code) return null;
  // Not every country has its flag here, but every one has an outline
  const flag = files[`./${code.toLowerCase()}.svg`];
  if (show === 'flag' && flag) return <div class="country-picture"><img src={flag} alt="" /></div>;
  const { path, viewBox } = outline(code);
  return <div class="country-picture"><svg viewBox={viewBox} aria-hidden="true"><path d={path} /></svg></div>;
};
