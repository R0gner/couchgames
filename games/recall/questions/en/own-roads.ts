/** American traffic signs of the MUTCD (public domain), only in the English version. Lettering with whole words is left out. */
import type { Sign } from '../../types';

export const OWN_ROADS: readonly Sign[] = [
  {
    id: 'road-en-one-way', kind: 'road', text: 'The American “one way” sign', paints: ['#111111'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:MUTCD_R6-1R.svg', licence: 'public domain' },
  },
  {
    id: 'road-en-no-parking', kind: 'road', text: 'The American “no parking” sign', paints: ['#111111', '#bf311a'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:MUTCD_R8-3.svg', licence: 'public domain' },
  },
  {
    id: 'road-en-merge', kind: 'road', text: 'The American “merge” sign', paints: ['#111111', '#fcd116'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:MUTCD_W4-1R.svg', licence: 'public domain' },
  },
  {
    id: 'road-en-signal-ahead', kind: 'road', text: 'The American “signal ahead” sign', paints: ['#fcd116', '#111111', '#af1e2d', '#006b54'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:MUTCD_W3-3.svg', licence: 'public domain' },
  },
  {
    id: 'road-en-no-left-turn', kind: 'road', text: 'The American “no left turn” sign', paints: ['#111111', '#af1e2d'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:MUTCD_R3-2.svg', licence: 'public domain' },
  },
  {
    id: 'road-en-winding-road', kind: 'road', text: 'The American “winding road” sign', paints: ['#111111', '#fcd116'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:MUTCD_W1-5R.svg', licence: 'public domain' },
  },
  {
    id: 'road-en-interstate', kind: 'road', text: 'The Interstate highway shield', paints: ['#003f87', '#af1e2d'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:I-blank.svg', licence: 'public domain' },
  },
  {
    id: 'road-en-route-66', kind: 'road', text: 'The Route 66 road sign', paints: ['#111111'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:US_66.svg', licence: 'public domain' },
  },
  {
    id: 'road-en-railroad-crossing', kind: 'road', text: 'The American “railroad crossing” sign', paints: ['#fcd116', '#111111'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:MUTCD_W10-1.svg', licence: 'public domain' },
  },
];
