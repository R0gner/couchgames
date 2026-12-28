/** couchgames-sdk/net: one connection for every game, whoever computes. See docs/netcode.md */
export { open, scoreOf, type Net, type OpenOptions } from './browser';
export { LONGEST, MOST_AT_ONCE, type Into, type NetError } from './frames';
export type { Data, Game, Out, Rules } from './game';
export { CODE_ALPHABET, CODE_LENGTH, normalizeCode } from './rooms';
export { Session, type DirectEvents, type DirectWire, type SessionEvents, type SessionOptions, type Status, type Wire, type WireEvents, type World } from './session';
