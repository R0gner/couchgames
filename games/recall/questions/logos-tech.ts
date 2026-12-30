/** Logos of cars, petrol, computers, phones, apps, websites, game consoles, television and films. All of them are trademarks of their owners. */
import type { Sign } from '../types';

export const LOGOS_TECH: readonly Sign[] = [
  {
    id: 'logo-bmw', kind: 'logo', text: 'Das Logo von BMW', paints: ['#111111', '#0066b1'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:BMW.svg', licence: 'own' },
  },
  {
    id: 'logo-toyota', kind: 'logo', text: 'Das Logo von Toyota', paints: ['#000000'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Toyota.svg', licence: 'public domain' },
  },
  {
    id: 'logo-mitsubishi', kind: 'logo', text: 'Das Logo von Mitsubishi', paints: ['#e60012'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Mitsubishi_logo.svg', licence: 'public domain' },
  },
  {
    id: 'logo-hyundai', kind: 'logo', text: 'Das Logo von Hyundai', paints: ['#002c5f'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Hyundai_Motor_Company_logo.svg', licence: 'public domain' },
  },
  {
    id: 'logo-tesla', kind: 'logo', text: 'Das Logo von Tesla', paints: ['#e82127'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Tesla_T_symbol.svg', licence: 'public domain' },
  },
  {
    id: 'logo-suzuki', kind: 'logo', text: 'Das Logo von Suzuki', paints: ['#de0039'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Suzuki_logo_2025_(vertical).svg', licence: 'public domain' },
  },
  {
    id: 'logo-microsoft', kind: 'logo', text: 'Das Logo von Microsoft', paints: ['#f25022', '#7fba00', '#00a4ef', '#ffb900'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Microsoft_logo_(2012).svg', licence: 'own' },
  },
  {
    id: 'logo-playstation', kind: 'logo', text: 'Das Logo der PlayStation', paints: ['#000000'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:PlayStation_logo.svg', licence: 'public domain' },
  },
  {
    id: 'logo-youtube', kind: 'logo', text: 'Das Logo von YouTube', paints: ['#ff0000'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:YouTube_full-color_icon_(2017).svg', licence: 'public domain' },
  },
  {
    id: 'logo-facebook', kind: 'logo', text: 'Das Logo von Facebook', paints: ['#0866ff'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:2023_Facebook_icon.svg', licence: 'public domain' },
  },
  {
    id: 'logo-instagram', kind: 'logo', text: 'Das Zeichen von Instagram', paints: ['#000000'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Instagram_simple_icon.svg', licence: 'public domain' },
  },
  {
    id: 'logo-vodafone', kind: 'logo', text: 'Das Zeichen von Vodafone', paints: ['#e60000'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Vodafone_logo_2017.svg', licence: 'public domain' },
  },
  {
    id: 'logo-ard', kind: 'logo', text: 'Das Zeichen vom Ersten', paints: ['#003480'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:ARD_2019_logo.svg', licence: 'public domain' },
  },
  {
    id: 'logo-zdf', kind: 'logo', text: 'Das Logo vom ZDF', paints: ['#fa7d19'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:ZDF_logo.svg', licence: 'public domain' },
  },
];
