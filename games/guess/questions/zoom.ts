import type { ZoomQuestion } from '../types';
import { closeups } from './close';

/** The same things as in close.ts, with a picture that slowly gets wider. Whoever has had one of the two gets the other one only once everything else was there. */
export const zooms: ZoomQuestion[] = closeups.map((q) => ({ ...q, kind: 'zoom', id: q.id.replace('close-', 'zoom-') }));
