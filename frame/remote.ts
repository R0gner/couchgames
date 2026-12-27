/**
 * What a phone that is a controller sends, through the server or directly: all of it every time, so nothing depends on what was
 * sent before. "<number>,<buttons as bits>,<four axes in hundredths>". Numbers only go up, whatever is older than the last one is late.
 */
export interface PadState { /** Bit 0 is button 0 of the standard Gamepad */ buttons: number; axes: readonly [number, number, number, number] }
export const REST: PadState = { buttons: 0, axes: [0, 0, 0, 0] };
export const BUTTONS = 17;

const PACKET = /^\d{1,15},\d{1,6}(,-?\d{1,3}){4}$/;
/** An offer or an answer of WebRTC with some addresses in it is about 2000 characters */
const MOST_WIRE = 16_000;
export const isPacket = (v: unknown): v is string => typeof v === 'string' && PACKET.test(v);
export const isWire = (v: unknown): v is string => typeof v === 'string' && v.length > 0 && v.length <= MOST_WIRE;
/** Nothing is touched */
export const rests = (packet: string): boolean => /^\d+(,0){5}$/.test(packet);

const hundredths = (a: number): number => Math.round(Math.max(-1, Math.min(1, a)) * 100) || 0;
export const write = (n: number, { buttons, axes }: PadState): string => [n, buttons, ...axes.map(hundredths)].join();
export function read(packet: unknown): (PadState & { n: number }) | null {
  if (!isPacket(packet)) return null;
  const [n, buttons, x, y, u, v] = packet.split(',').map(Number) as [number, number, number, number, number, number], axis = (a: number) => Math.max(-1, Math.min(1, a / 100));
  return { n, buttons: buttons & (2 ** BUTTONS - 1), axes: [axis(x), axis(y), axis(u), axis(v)] };
}
export const same = (a: PadState, b: PadState): boolean => a.buttons === b.buttons && a.axes.every((v, i) => v === b.axes[i]);
/** For the `pad` message of the contract */
export const asButtons = (bits: number): number[] => Array.from({ length: BUTTONS }, (_, i) => (bits >> i) & 1);
