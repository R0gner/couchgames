/** What the host has chosen before a game, and what of it still counts the next time */
import type { Choice, Option } from '../../games/views';

export type Value = string | number;
/** What was chosen under every key: one value, or a list where several can be on */
export type Picked = Record<string, Value | Value[]>;
/**
 * As the phone keeps it: only what somebody has chosen, older ones have kept all of it. offered: what there was to choose from at that time,
 * where several can be on. Phones that have not kept that had nothing new to find. usual: what was the usual one then, where only one can be.
 */
export type Kept = Partial<Picked> & { offered?: Record<string, Value[]>; usual?: Record<string, Value> };

const usualOf = (c: Choice): Value => (c.options.find((o) => o.usual) ?? c.options[0]!).value;
/** Every single one that can be on, whatever group it is in */
const singles = (c: Choice): readonly Option[] => c.options.flatMap((o) => o.parts ?? [o]);
export const allOf = (c: Choice): Value[] => singles(c).map((o) => o.value);

/**
 * What was chosen the last time on this phone, as far as it still exists. What has come since then is on as well, unless only a few were:
 * nobody has switched it off, and nobody would find out that it is there. Whoever had the usual one gets what is usual now.
 */
export function chosen(c: Choice, kept: Kept): Value | Value[] {
  const was = kept[c.key];
  if (c.several) {
    if (!Array.isArray(was)) return allOf(c);
    const offered = kept.offered?.[c.key], most = !!offered && was.length * 2 > offered.length;
    const list = singles(c).filter(({ value, before = [] }) => {
      // An earlier name may be the one of something else today. It only counts where there was not this one yet.
      const names = offered?.includes(value) ? [value] : [value, ...before], known = !offered || names.some((v) => offered.includes(v));
      return known ? names.some((v) => was.includes(v)) : most;
    }).map((o) => o.value);
    return list.length ? list : allOf(c);
  }
  const then = kept.usual?.[c.key] ?? c.formerly;
  return was !== then && c.options.some((o) => o.value === was) ? was as Value : usualOf(c);
}

/** This one was chosen. All others stay as they were kept: nobody has decided anything about them. */
export const keep = (c: Choice, value: Value | Value[], kept: Kept): Kept => ({
  ...kept, [c.key]: value,
  ...(c.several ? { offered: { ...kept.offered, [c.key]: allOf(c) } } : { usual: { ...kept.usual, [c.key]: usualOf(c) } }),
}) as Kept;
