/** Tells the server which controllers are connected to this screen: whoever holds one of them is there */
import { useEffect } from 'preact/hooks';
import { connected } from '../../lobby/client/library/pads';
import type { ClientMessage } from '../protocol';

const LOOK_MS = 400;

/** Another one every time this page is loaded: the browser may count the controllers in another order then */
export const PAGE = Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) => n.toString(16).padStart(2, '0')).join('');

/** without: this one is gone, whatever has its number already */
const plugged = (without = -1): Extract<ClientMessage, { t: 'pads' }> => { const all = connected().filter((p) => !!p && p.index !== without) as NonNullable<ReturnType<typeof connected>[number]>[]; return { t: 'pads', pads: all.map((p) => p.index), names: all.map((p) => p.id) }; };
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
    const look = (without?: number): void => {
      const pads = plugged(without), now = JSON.stringify(pads);
      if (now === told) return;
      told = now;
      line.current?.send(pads);
    };
    look();
    const timer = window.setInterval(() => look(), LOOK_MS);
    // Gone and back between two looks: whichever has the number now may be another one
    const lost = (e: GamepadEvent): void => look(e.gamepad.index);
    window.addEventListener('gamepaddisconnected', lost);
    return () => { window.clearInterval(timer); window.removeEventListener('gamepaddisconnected', lost); };
  }, [on, entered]);
}
