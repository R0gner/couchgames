/** couchgames-sdk/net: one connection for every game, whoever computes. See docs/netcode.md. It can be loaded in Node as well, for the rules of a game. */
export { open, scoreOf, type Net, type OpenOptions } from './browser';
export { LONGEST, MOST_AT_ONCE, type IceServer, type Into, type NetError } from './frames';
export type { Data, Game, Out, Rules } from './game';
export { Inputs, NONE_KNOWN, newInputs, type Known, type NewInputs } from './repeat';
export { InputQueue, type InputKind } from './inputs';
export { Line, row, type LineShape } from './line';
export { Pace, type Line as PaceLine, type PaceLimits } from './pace';
export { Playout } from './playout';
export { quantile } from './quantile';
export { RoundTrip } from './roundtrip';
export { CODE_ALPHABET, CODE_LENGTH, normalizeCode } from './rooms';
export { Session, type DirectEvents, type DirectWire, type SessionEvents, type SessionOptions, type Status, type Wire, type WireEvents, type World } from './session';
