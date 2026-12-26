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
