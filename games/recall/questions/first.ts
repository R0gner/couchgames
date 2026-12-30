/** Signs of the first trial. Real people drew them, and the scoring was tuned with what they thought of their points (docs/recall.md). */
import type { Sign } from '../types';

export const FIRST: readonly Sign[] = [
  {
    id: 'logo-audi', kind: 'logo', text: 'Das Logo von Audi', paints: ['#111111'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Audi-Logo_2016.svg', licence: 'own' },
  },
  {
    id: 'logo-mercedes', kind: 'logo', text: 'Der Stern von Mercedes', paints: ['#8b959c'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Mercedes-Benz_Logo_2010.svg', licence: 'own' },
  },
  {
    id: 'logo-apple', kind: 'logo', text: 'Das Logo von Apple', paints: ['#000000'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Apple_logo_black.svg', licence: 'public domain' },
  },
  {
    id: 'logo-mastercard', kind: 'logo', text: 'Das Logo von Mastercard', paints: ['#eb001b', '#ff5f00', '#f79e1b'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Mastercard_2019_logo.svg', licence: 'public domain' },
  },
  {
    id: 'logo-nike', kind: 'logo', text: 'Das Zeichen von Nike', paints: ['#000000'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Logo_NIKE.svg', licence: 'public domain' },
  },
  {
    id: 'logo-mcdonalds', kind: 'logo', text: 'Das M von McDonald’s', paints: ['#ffcc00'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:McDonald%27s_with_slogan_2020.svg', licence: 'public domain' },
  },
  {
    id: 'road-priority', kind: 'road', text: 'Das Schild „Vorfahrtstraße“', paints: ['#111111', '#f5c400'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Zeichen_306_-_Vorfahrtstraße,_StVO_1970.svg', licence: 'own' },
  },
  {
    id: 'logo-olympia', kind: 'logo', text: 'Die olympischen Ringe', paints: ['#0078d0', '#000000', '#f0282d', '#ffb114', '#00a651'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Olympic_rings_without_rims.svg', licence: 'public domain' },
  },
  {
    id: 'logo-adidas', kind: 'logo', text: 'Das Logo von Adidas', paints: ['#000000'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Adidas_2022_logo.svg', licence: 'public domain' },
  },
  {
    id: 'logo-telekom', kind: 'logo', text: 'Das T der Telekom', paints: ['#e20074'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Deutsche_Telekom_2022.svg', licence: 'public domain' },
  },
  {
    id: 'logo-vw', kind: 'logo', text: 'Das Logo von Volkswagen', paints: ['#001e50'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Volkswagen_logo_2019.svg', licence: 'public domain' },
  },
];
