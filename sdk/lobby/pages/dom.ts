/** Small helpers of the pages of the test lobby */
import type { FromPage, ToPage } from '../wire';

type Props = Partial<Record<string, string | number | boolean | ((e: Event) => void)>>;
/** An element with attributes, listeners (onclick) and children. Text never becomes HTML. */
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, props: Props = {}, ...children: (Node | string | null | false)[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (typeof v === 'function') { e.addEventListener(k.slice(2), v); continue; }
    if (v === true) e.setAttribute(k, '');
    if (typeof v === 'string' || typeof v === 'number') e.setAttribute(k, String(v));
  }
  e.append(...children.filter((c): c is Node | string => c !== null && c !== false));
  return e;
}
export const button = (text: string, onclick: () => void, props: Props = {}): HTMLButtonElement => el('button', { type: 'button', onclick, ...props }, text);

/** The line to the test lobby, which comes back by itself */
export function line(query: string, on: (message: ToPage) => void): (message: FromPage) => void {
  let socket: WebSocket, over = false;
  const open = (): void => {
    socket = new WebSocket(`ws://${location.host}/${query}`);
    socket.onmessage = (e) => { const m = JSON.parse(e.data as string) as ToPage; if (m.t === 'elsewhere') over = true; on(m); };
    socket.onclose = () => { if (!over) setTimeout(open, 500); };
  };
  open();
  return (message) => { if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify(message)); };
}
