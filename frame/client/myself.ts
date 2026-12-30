/**
 * Who somebody is on this device: the name and the figure they had last. Whoever is signed in is the same on every device, so the
 * account is told about whatever they change (accounts/client/browser.ts). Nobody else is.
 */
import { useEffect, useState } from 'preact/hooks';
import { isSame, whoFrom, withMore, type Who } from '../who';
import { forget, load, save } from './store';

const listeners = new Set<(here: boolean) => void>();
export const myself = (): Who => whoFrom({ name: load('name'), look: load('look') });

/** here: they have changed it on this device. Otherwise it comes from their account. */
function write(more: Partial<Who>, here: boolean): void {
  const before = myself(), who = withMore(before, whoFrom(more));
  if (isSame(before, who)) return;
  if (who.name !== before.name) save('name', who.name);
  if (who.look !== before.look) save('look', who.look);
  listeners.forEach((changed) => changed(here));
}
export const iAm = (more: Partial<Who>): void => write(more, true);
/** Whoever is about to sign in at a screen: what somebody else has said there before them is not theirs. Empty: they have not said it. */
export function iAmOnly(who: Who): void {
  for (const key of ['name', 'look'] as const) { if (who[key]) save(key, who[key]); else forget(key); }
  listeners.forEach((changed) => changed(true));
}
export const accountSays = (who: Who): void => write(who, false);

export const onMyself = (changed: (here: boolean) => void): (() => void) => { listeners.add(changed); return () => { listeners.delete(changed); }; };
export function useMyself(): Who {
  const [who, setWho] = useState(myself);
  useEffect(() => onMyself(() => setWho(myself())), []);
  return who;
}
