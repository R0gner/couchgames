/** What runs side by side in this one process: the lobby, and the engine for games in rounds. Neither knows the other. */
export interface Link { send(message: string): void }

/** One connection, from its first message to its end */
export interface Line {
  message(message: unknown): void;
  closed(): void;
}
export interface Part {
  /** address: of the household. Empty for whoever has no limits. */
  connect(link: Link, close: () => void, address?: string): Line;
  /** About four times per second */
  tick(): void;
  /** stopping: whoever is here now is expected back */
  save(stopping: boolean): void;
  /** So many are being played at the moment. The home server only starts a new version while it is 0 everywhere. */
  readonly playing: number;
  readonly size: number;
}
/** What a part gets from the server that it runs in */
export interface House {
  build: string;
  now(): number;
  random(): number;
  /** Folder of its own to write things down, empty for none. Names and secret tokens are in there: nobody else may see it. */
  folder: string;
  /** The rules of every game as a fingerprint, see tools/rules.ts */
  rules: Readonly<Record<string, string>>;
  most: number;
}
