/** The way to Google and back. The page is gone in between, so what is needed afterwards is kept for this tab until it is closed. */
export type Said = 'in' | 'cancelled' | 'failed';
const SAID: readonly Said[] = ['in', 'cancelled', 'failed'];
const BACK = 'couch.back', RESULT = 'couch.said';

const read = (key: string): string => { try { return sessionStorage.getItem(key) ?? ''; } catch { return ''; } };
const write = (key: string, value: string): void => { try { if (value) sessionStorage.setItem(key, value); else sessionStorage.removeItem(key); } catch { /* then it leads to the start page */ } };

/** Only ever a place on our start page: /, /#ABCD, /?old */
export const placeFrom = (text: string): string => (/^(\?[\w=&-]*)?(#[\w.=-]*)?$/.test(text) ? `/${text}` : '/');

export const leave = (): void => write(BACK, `${location.search}${location.hash}`);
export function comeBack(said: Said | null): void {
  const to = placeFrom(read(BACK));
  write(BACK, '');
  write(RESULT, said ?? '');
  // Going back later does not lead here again
  location.replace(to);
}
/** Once: how it went, for whoever has just come back */
export function whatWasSaid(): Said | null {
  const said = SAID.find((s) => s === read(RESULT)) ?? null;
  write(RESULT, '');
  return said;
}
