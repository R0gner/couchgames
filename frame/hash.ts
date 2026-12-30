/** Many names say the answer, like that of a picture or the id of a question. Whoever may not know it yet gets this instead. */
export function hash(name: string): string {
  let a = 0x811c9dc5, b = 5381;
  for (let i = 0; i < name.length; i++) {
    a = Math.imul(a ^ name.charCodeAt(i), 0x01000193) >>> 0;
    b = (Math.imul(b, 33) + name.charCodeAt(i)) >>> 0;
  }
  return a.toString(36) + b.toString(36);
}

/** The way back */
export const byHash = (names: readonly string[]): ReadonlyMap<string, string> => new Map(names.map((name) => [hash(name), name]));
