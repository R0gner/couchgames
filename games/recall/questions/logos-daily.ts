/** Shops, food, clubs, travel, post, banks and the rest of daily life. */
import type { Sign } from '../types';

export const LOGOS_DAILY: readonly Sign[] = [
  {
    id: 'logo-db', kind: 'logo', text: 'Das Logo der Deutschen Bahn', paints: ['#f01414'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Deutsche_Bahn_AG-Logo.svg', licence: 'own' },
  },
  {
    id: 'logo-langnese', kind: 'logo', text: 'Das Herz von Langnese', paints: ['#ed0020'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Heartbrand,_no_text.svg', licence: 'own' },
  },
  {
    id: 'logo-dhl', kind: 'logo', text: 'Das Logo von DHL', paints: ['#ffcc00', '#d40511'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:DHL_Logo.svg', licence: 'own' },
  },
  {
    id: 'logo-hsv', kind: 'logo', text: 'Die Raute vom HSV', paints: ['#1f5cb4', '#231f20'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Hamburger_SV_logo.svg', licence: 'own' },
  },
  {
    id: 'logo-tui', kind: 'logo', text: 'Das Lächeln von TUI', paints: ['#fb2424'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:TUI-AG-Logo.svg', licence: 'own' },
  },
  {
    id: 'logo-allianz', kind: 'logo', text: 'Das Zeichen der Allianz', paints: ['#003781'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Allianz.svg', licence: 'own' },
  },
  {
    id: 'logo-bosch', kind: 'logo', text: 'Das Zeichen von Bosch', paints: ['#000000'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Bosch-logo.svg', licence: 'own' },
  },
];
