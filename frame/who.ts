/** Who somebody is in Couchgames, in every game: what they are called, and their figure. Empty: not said yet. No DOM and no network in here. */
import { isFigure, type FigureId } from './look';
import { cleanName } from './protocol';

export interface Who { name: string; look: FigureId | '' }
export const NOT_SAID: Who = { name: '', look: '' };

/** From a message, a file or the storage of a browser: whatever is wrong was not said */
export function whoFrom(raw: unknown): Who {
  const { name, look } = (raw && typeof raw === 'object' ? raw : {}) as { name?: unknown; look?: unknown };
  return { name: typeof name === 'string' ? cleanName(name) : '', look: isFigure(look) ? look : '' };
}
export const isSame = (a: Who, b: Who): boolean => a.name === b.name && a.look === b.look;
/** What `more` says counts, and nothing it leaves out is lost */
export const withMore = (who: Who, more: Who): Who => ({ name: more.name || who.name, look: more.look || who.look });
