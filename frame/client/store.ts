/** What the browser remembers. Private windows may refuse, then it is only kept until the page is closed. */
const memory = new Map<string, string>();

export function load<T>(key: string): T | null {
  let text: string | null = memory.get(key) ?? null;
  try { text = localStorage.getItem(`couch.${key}`) ?? text; } catch { /* not allowed */ }
  try { return text ? (JSON.parse(text) as T) : null; } catch { return null; }
}
export function save(key: string, value: unknown): void {
  const text = JSON.stringify(value);
  memory.set(key, text);
  try { localStorage.setItem(`couch.${key}`, text); } catch { /* not allowed */ }
}
export function forget(key: string): void {
  memory.delete(key);
  try { localStorage.removeItem(`couch.${key}`); } catch { /* not allowed */ }
}

export interface SavedSeat { code: string; token: string; at: number }

/** So that this page is the same screen after a reload, with everybody who sits at it. Nobody else learns it. Another window is another screen. */
export function screenSecret(): string {
  const key = 'couch.screen';
  let known = memory.get(key) ?? null;
  try { known = sessionStorage.getItem(key) ?? known; } catch { /* not allowed */ }
  const secret = known ?? Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) => n.toString(16).padStart(2, '0')).join('');
  memory.set(key, secret);
  try { sessionStorage.setItem(key, secret); } catch { /* not allowed */ }
  return secret;
}
