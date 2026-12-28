/**
 * Inputs many times a second. A quick message may be lost over a direct line, so every one of them brings the last few inputs along,
 * and whoever computes takes only those that it does not know yet.
 */
import type { Bytes } from './frames';

const HEAD = 9, LONGEST_INPUT = 255, MOST_INPUTS = 16;

/** In the page. One for as long as the page is open. */
export class Inputs {
  private readonly page = Math.floor(Math.random() * 2 ** 32);
  private readonly last: Uint8Array[] = [];
  private n = 0;
  /** together: so many go in one message, so all but one of them may be lost in a row */
  constructor(private readonly together = 4) { if (together < 1 || together > MOST_INPUTS) throw new Error(`Couchgames: 1 to ${MOST_INPUTS} inputs together`); }

  /** The next input, at most 255 bytes. Send what comes back: net.send(inputs.next(input), 'quick') */
  next(input: Uint8Array): Bytes {
    if (input.length > LONGEST_INPUT) throw new Error(`Couchgames: an input has ${input.length} bytes, at most ${LONGEST_INPUT} are possible`);
    this.last.push(input.slice());
    if (this.last.length > this.together) this.last.shift();
    const out = new Uint8Array(HEAD + this.last.reduce((sum, i) => sum + 1 + i.length, 0)), view = new DataView(out.buffer);
    view.setUint32(0, this.page);
    view.setUint32(4, ++this.n);
    out[8] = this.last.length;
    let at = HEAD;
    for (const i of this.last) { out[at] = i.length; out.set(i, at + 1); at += 1 + i.length; }
    return out;
  }
}

/** Which inputs of a place are known. It belongs into the state of the game, so that whoever computes next knows it too. */
export interface Known { page: number; n: number }
export const NONE_KNOWN: Known = { page: 0, n: 0 };
export interface NewInputs {
  known: Known;
  /** The number of the first one in `inputs`, for an InputQueue */
  first: number;
  /** In order, often one, none if this message has been overtaken */
  inputs: Bytes[];
  /** So many before them never arrived */
  missed: number;
}
/** What is new in a message from Inputs. null: it is not one. */
export function newInputs(data: string | Uint8Array, known: Known): NewInputs | null {
  if (typeof data === 'string' || data.length < HEAD) return null;
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength), page = view.getUint32(0), n = view.getUint32(4), count = data[8]!;
  if (!count || count > MOST_INPUTS || count > n) return null;
  const all: Bytes[] = [];
  let at = HEAD;
  for (let i = 0; i < count; i++) {
    const end = at + 1 + (data[at] ?? Infinity);
    if (end > data.length) return null;
    all.push(new Uint8Array(data.subarray(at + 1, end)));
    at = end;
  }
  if (at !== data.length) return null;
  // A page that was loaded again counts from the beginning
  const before = page === known.page ? known.n : n - count, fresh = Math.max(0, n - before);
  if (!fresh) return { known, first: n + 1, inputs: [], missed: 0 };
  const inputs = all.slice(-fresh);
  return { known: { page, n }, first: n - inputs.length + 1, inputs, missed: Math.max(0, fresh - count) };
}
