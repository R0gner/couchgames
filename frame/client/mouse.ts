import { useEffect } from 'preact/hooks';

/** On the TV nothing keeps the focus after a click, and the mouse pointer disappears once it rests */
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
    // detail is 0 for a click that was made with a key, that one needs the focus
    const drop = (e: MouseEvent): void => {
      if (e.detail && document.activeElement instanceof HTMLElement) document.activeElement.blur();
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
