/** What the host has chosen before a game, and what of it still counts the next time */
import type { Choice } from '../../games/views';

export type Value = string | number;
/** What was chosen under every key: one value, or a list where several can be on */
export type Picked = Record<string, Value | Value[]>;
/** As the phone keeps it. offered: what there was to choose from at that time, where several can be on. Phones that have not kept that had nothing new to find. */
export type Kept = Picked & { offered?: Record<string, Value[]> };

export const allOf = (c: Choice): Value[] => c.options.map((o) => o.value);

/**
 * What was chosen the last time on this phone, as far as it still exists. What has come since then is on as well, unless only a few were:
 * nobody has switched it off, and nobody would find out that it is there.
 */
export function chosen(c: Choice, kept: Kept): Value | Value[] {
  const was = kept[c.key];
  if (c.several) {
    if (!Array.isArray(was)) return allOf(c);
    const offered = kept.offered?.[c.key], most = !!offered && was.length * 2 > offered.length;
    const list = c.options.filter(({ value, before = [] }) => {
      const names = [value, ...before], known = !offered || names.some((v) => offered.includes(v));
      return known ? names.some((v) => was.includes(v)) : most;
    }).map((o) => o.value);
    return list.length ? list : allOf(c);
  }
  return (c.options.find((o) => o.value === was) ?? c.options.find((o) => o.usual) ?? c.options[0]!).value;
}

export const keep = (choices: readonly Choice[], picked: Picked): Kept =>
  ({ ...picked, offered: Object.fromEntries(choices.filter((c) => c.several).map((c) => [c.key, allOf(c)])) }) as Kept;
