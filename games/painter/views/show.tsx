import { memo } from 'preact/compat';
import { BRUSHES, PAINTS, PAPER, pathOf, type Picture } from '../picture';

/** Never drawn again for the same strokes: every message brings new ones that are equal */
export const Paper = memo(({ picture }: { picture: Picture }) => (
  <svg class="mw-paper" viewBox={`0 0 ${PAPER} ${PAPER}`} aria-hidden="true">
    <rect width={PAPER} height={PAPER} fill="#fff" />
    {picture.map((s, i) => <path key={i} d={pathOf(s.p)} fill="none" stroke={PAINTS[s.c]} stroke-width={BRUSHES[s.b]} stroke-linecap="round" stroke-linejoin="round" />)}
  </svg>
), (a, b) => a.picture === b.picture || JSON.stringify(a.picture) === JSON.stringify(b.picture));
