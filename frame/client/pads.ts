/** Tells the server which controllers are connected to this screen: whoever holds one of them is there */
import { useEffect } from 'preact/hooks';
import { connected } from '../../lobby/client/library/pads';
import type { ClientMessage } from '../protocol';

const LOOK_MS = 400;

const plugged = (): number[] => connected().flatMap((p) => p?.index ?? []);
/** Somebody has pressed a button of a controller that belongs to nobody. First what is plugged in: they may have had another number until now. */
export function sit(pad: number, send: (m: ClientMessage) => void): void {
  send({ t: 'pads', pads: plugged() });
  send({ t: 'sit', with: 'controller', pad });
}

/** entered: another number every time the page has connected. The server has forgotten them then. */
export function usePads(on: boolean, entered: number, line: { readonly current: { send(m: ClientMessage): void } | null }): void {
  useEffect(() => {
    if (!on) return;
    let told = '[]';
    const look = (): void => {
      const pads = plugged(), now = JSON.stringify(pads);
      if (now === told) return;
      told = now;
      line.current?.send({ t: 'pads', pads });
    };
    look();
    const timer = window.setInterval(look, LOOK_MS);
    return () => window.clearInterval(timer);
  }, [on, entered]);
}
