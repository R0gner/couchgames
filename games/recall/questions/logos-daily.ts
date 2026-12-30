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
  {
    id: 'logo-s-bahn', kind: 'logo', text: 'Das Zeichen der S-Bahn', paints: ['#008d4f'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:S-Bahn-Logo.svg', licence: 'own' },
  },
  {
    id: 'logo-schalke', kind: 'logo', text: 'Das Wappen von Schalke 04', paints: ['#004b9c'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:FC_Schalke_04_Logo.svg', licence: 'own' },
  },
  {
    id: 'logo-werder', kind: 'logo', text: 'Die Raute von Werder Bremen', paints: ['#008048'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:SV-Werder-Bremen-Logo.svg', licence: 'own' },
  },
  {
    id: 'logo-dm', kind: 'logo', text: 'Das Logo der Drogerie dm', paints: ['#153d8f', '#ffc50d', '#ed1c24'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Dm-drogerie-Logo.svg', licence: 'own' },
  },
  {
    id: 'logo-hm', kind: 'logo', text: 'Das Logo von H&M', paints: ['#cd071e'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:H&M-Logo.svg', licence: 'own' },
  },
];
