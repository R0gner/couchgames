/**
 * Writes down what is going on when the server stops, and every few seconds while something changes, and reads them when it starts.
 * There are names and the secret tokens of the seats in the files. So only this user may read it, and nothing of it is logged.
 */
import { readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/** What can be written down: sessions, and rooms of games */
export interface Kept<S> {
  readonly dead: boolean;
  /** Something is different from what was written down the last time */
  changed: boolean;
  save(): S;
}
export interface Kind<T extends Kept<S>, S> {
  /** Of the file, and of the list in it */
  name: string;
  idOf(one: T): string;
  /** What is being played there. It was read from a file: whatever is wrong may throw. */
  gameOf(saved: S): string | null;
  /** gone: for how long there was no server. sameRules: whether the game still has the rules that its state was made with. */
  restore(saved: S, now: number, random: () => number, gone: number, sameRules: boolean): T;
}

interface About {
  /** Real time, to know for how long there was no server */
  at: number;
  /** The fingerprints of the rules that the states were made with */
  rules: Record<string, string>;
}

/** Far more than fifty sessions need, a foreign file may be anything */
const MOST_BYTES = 64_000_000;
/** Written again after this even without a change, for the time in it */
const FRESH_MS = 60_000;

export class Keeper<T extends Kept<S>, S> {
  private readonly file: string;
  private at = 0;
  private empty = false;
  private failed = false;

  /** folder: empty keeps nothing */
  constructor(private readonly kind: Kind<T, S>, folder: string, private readonly rules: Readonly<Record<string, string>>,
    private readonly log: (text: string) => void = console.log, private readonly clock: () => number = Date.now) {
    this.file = folder && join(folder, `${kind.name}.json`);
    if (!folder) this.log(`SESSIONS names no folder, so a restart ends all ${this.kind.name}`);
  }

  load(now: number, random: () => number): Map<string, T> {
    const all = new Map<string, T>(), saved = this.read();
    if (!saved) return all;
    const gone = Math.max(0, this.clock() - saved.at);
    let broken = 0;
    for (const s of saved.list) {
      try {
        const game = this.kind.gameOf(s), rules = game === null ? undefined : saved.rules[game];
        const one = this.kind.restore(s, now, random, gone, rules !== undefined && rules === this.rules[game!]), id = this.kind.idOf(one);
        if (!one.dead && !all.has(id)) all.set(id, one);
      } catch { broken++; }
    }
    this.log(`${all.size} of ${saved.list.length} ${this.kind.name} go on${broken ? `, ${broken} could not be read` : ''}`);
    // What is too old or broken is gone from the disk as well
    this.save(all, true);
    return all;
  }

  private read(): (About & { list: S[] }) | null {
    if (!this.file) return null;
    try {
      const about = statSync(this.file);
      if (!about.isFile() || about.size > MOST_BYTES) throw new Error();
      const saved = JSON.parse(readFileSync(this.file, 'utf8')) as About & Record<string, unknown>, list = saved[this.kind.name];
      if (!Number.isFinite(saved.at) || !Array.isArray(list) || !saved.rules || typeof saved.rules !== 'object') throw new Error();
      return { at: saved.at, rules: saved.rules, list: list as S[] };
    } catch (e) {
      // The message of the error may quote the file
      if ((e as NodeJS.ErrnoException).code !== 'ENOENT') this.log(`The ${this.kind.name} that were written down cannot be read, starting without them`);
      return null;
    }
  }

  /** Only if something has changed. always: when the server stops */
  save(map: ReadonlyMap<string, T>, always = false): void {
    if (!this.file) return;
    const all = Array.from(map.values()), at = this.clock();
    if (!always && (all.length ? !all.some((s) => s.changed) && at - this.at < FRESH_MS : this.empty)) return;
    const next = `${this.file}.new`;
    try {
      const saved = { at, rules: this.rules, [this.kind.name]: all.map((s) => s.save()) };
      // It could have been left behind with other rights
      rmSync(next, { force: true });
      writeFileSync(next, JSON.stringify(saved), { mode: 0o600, flag: 'wx' });
      renameSync(next, this.file);
    } catch (e) {
      if (!this.failed) this.log(`The ${this.kind.name} cannot be written down (${(e as NodeJS.ErrnoException).code ?? 'unknown'}), so a restart ends them`);
      this.failed = true;
      return;
    }
    this.failed = false;
    this.at = at;
    this.empty = !all.length;
    for (const s of all) s.changed = false;
  }
}
