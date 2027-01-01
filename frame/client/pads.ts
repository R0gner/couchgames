/** Tells the server which controllers are connected to this screen: whoever holds one of them is there */
import { useEffect } from 'preact/hooks';
import { connected } from '../../lobby/client/library/pads';
import type { ClientMessage } from '../protocol';

const LOOK_MS = 400;

/** Another one every time this page is loaded: the browser may count the controllers in another order then */
export const PAGE = Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) => n.toString(16).padStart(2, '0')).join('');

const plugged = (): Extract<ClientMessage, { t: 'pads' }> => { const all = connected().filter((p) => !!p); return { t: 'pads', pads: all.map((p) => p.index), names: all.map((p) => p.id) }; };
/** Somebody has pressed a button of a controller that belongs to nobody. First what is plugged in: they may have had another number until now. */
export function sit(pad: number, send: (m: ClientMessage) => void): void {
  send(plugged());
  send({ t: 'sit', with: 'controller', pad });
}

/** entered: another number every time the page has connected. The server has forgotten them then. */
export function usePads(on: boolean, entered: number, line: { readonly current: { send(m: ClientMessage): void } | null }): void {
  useEffect(() => {
    if (!on) return;
    let told = JSON.stringify({ t: 'pads', pads: [], names: [] } satisfies ClientMessage);
    const look = (): void => {
      const pads = plugged(), now = JSON.stringify(pads);
      if (now === told) return;
      told = now;
      line.current?.send(pads);
    };
    look();
    const timer = window.setInterval(look, LOOK_MS);
    return () => window.clearInterval(timer);
  }, [on, entered]);
}
