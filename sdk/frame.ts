/** What the frame of a game allows, the same in the real lobby and in the test lobby */
export const ALLOW = 'autoplay; gamepad';
export const SANDBOX = 'allow-scripts allow-same-origin allow-forms allow-pointer-lock';
/** Seconds without a word, after which the lobby offers to try again: until `hello`, from there until `ready`, and for an answer to `ping` */
export const PATIENCE = { hello: 15, ready: 30, pong: 15 } as const;
