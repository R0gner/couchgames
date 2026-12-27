/** The link for somebody who is somewhere else: shared the way the device does it, otherwise copied */
import { useEffect, useRef, useState } from 'preact/hooks';
import type { State } from './data';
import { text } from './texts/index';

const SHOWN = 4000;
/** For browsers that let nobody write into the clipboard, and pages without https */
function copyByHand(words: string): boolean {
  const field = document.createElement('textarea'), had = document.activeElement;
  field.value = words;
  field.readOnly = true;
  field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:20px';
  document.body.appendChild(field);
  field.select();
  let done = false;
  try { done = document.execCommand('copy'); } catch { /* Then the code has to do */ }
  field.remove();
  if (had instanceof HTMLElement) had.focus({ preventScroll: true });
  return done;
}
async function hand(words: string, link: string): Promise<'shared' | 'copied' | 'failed'> {
  if (typeof navigator.share === 'function') {
    try { await navigator.share({ text: words, url: link }); return 'shared'; } catch (e) {
      // Closed again without sending it. Anything else: it cannot be shared here, for example because a controller has asked for it.
      if ((e as Error).name === 'AbortError') return 'shared';
    }
  }
  const all = `${words}\n${link}`;
  try { await navigator.clipboard.writeText(all); return 'copied'; } catch { return copyByHand(all) ? 'copied' : 'failed'; }
}

/** What the button says, and what it does. by: whoever invites. */
export function useInvite(state: State): { words: string | null; send(by?: string): void } {
  const [words, setWords] = useState<string | null>(null), timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return {
    words,
    send: (by) => void hand(text.invitation(by ?? null), state.awayLink).then((how) => {
      if (how === 'shared') return;
      setWords(how === 'copied' ? text.copied : text.sayCode(state.code));
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setWords(null), SHOWN);
    }),
  };
}
