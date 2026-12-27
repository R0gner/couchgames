import { useEffect } from 'preact/hooks';

/** On the TV no button keeps the focus after a click, and the mouse pointer disappears once it rests */
export function useMouse(onTv: boolean): void {
  useEffect(() => {
    if (!onTv) return;
    const root = document.documentElement;
    let timer = 0;
    const rest = (): void => {
      root.classList.remove('still');
      window.clearTimeout(timer);
      timer = window.setTimeout(() => root.classList.add('still'), 3000);
    };
    // detail is 0 for a click that was made with a key, that one needs the focus. So does whatever somebody writes in: the click on it, or the one that has brought it here.
    const drop = (e: MouseEvent): void => {
      const on = document.activeElement;
      if (on instanceof HTMLInputElement || on instanceof HTMLTextAreaElement) return;
      if (e.detail && on instanceof HTMLElement) on.blur();
      window.getSelection()?.removeAllRanges();
    };
    rest();
    document.addEventListener('mousemove', rest);
    document.addEventListener('click', drop);
    return () => {
      window.clearTimeout(timer);
      root.classList.remove('still');
      document.removeEventListener('mousemove', rest);
      document.removeEventListener('click', drop);
    };
  }, [onTv]);
}
