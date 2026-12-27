/** Asks the server of a game, which belongs to somebody else: it cannot send anywhere else, and neither take long nor send much. */
export interface Answer { ok: boolean; status: number; headers: Headers; /** After redirects */ url: string; body: Buffer }

/** Bytes. The icon becomes a part of the start page. */
export const MOST_DESCRIPTION = 64 * 1024, MOST_ICON = 100 * 1024;
const HOPS = 3, TIME = 10_000;

async function bodyOf(answer: Response, most: number, url: string): Promise<Buffer> {
  const parts: Uint8Array[] = [];
  let size = 0;
  // What the headers say about the size may be wrong, or packed
  for await (const part of (answer.body ?? []) as AsyncIterable<Uint8Array>) {
    size += part.length;
    if (size > most) throw new Error(`${url} is larger than ${most / 1024} KB`);
    parts.push(part);
  }
  return Buffer.concat(parts);
}

/** most: how many bytes, 0 if only the headers count */
export async function fetched(url: string, most: number): Promise<Answer> {
  const signal = AbortSignal.timeout(TIME), { origin } = new URL(url);
  let at = url;
  for (let hop = 0; hop <= HOPS; hop++) {
    const answer = await fetch(at, { signal, redirect: 'manual' }), { ok, status, headers } = answer, to = status >= 300 && status < 400 ? headers.get('location') : null;
    if (to === null) {
      if (most && ok) return { ok, status, headers, url: at, body: await bodyOf(answer, most, at) };
      await answer.body?.cancel();
      return { ok, status, headers, url: at, body: Buffer.alloc(0) };
    }
    await answer.body?.cancel();
    const next = new URL(to, at);
    if (next.origin !== origin) throw new Error(`${at} leads to another address, ${next.origin}`);
    at = next.href;
  }
  throw new Error(`${url} leads from one address to the next, more than ${HOPS} times`);
}
