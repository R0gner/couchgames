/**
 * Writes the sessions down when the server stops, and every few seconds while something changes, and reads them when it starts.
 * There are names and the secret tokens of the seats in the file. So only this user may read it, and nothing of it is logged.
 */
import { readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Game } from '../game';
import { Session, type SavedSession } from './session';

interface Saved {
  /** Real time, to know for how long there was no server */
  at: number;
  /** The fingerprints of the rules that the states were made with */
  rules: Record<string, string>;
  sessions: SavedSession[];
}

/** Far more than fifty sessions need, a foreign file may be anything */
const MOST_BYTES = 64_000_000;
/** Written again after this even without a change, for the time in it */
const FRESH_MS = 60_000;

export class Keeper {
  private readonly file: string;
  private at = 0;
  private empty = false;
  private failed = false;

  /** folder: empty keeps nothing */
  constructor(folder: string, private readonly games: Readonly<Record<string, Game>>, private readonly rules: Readonly<Record<string, string>>,
    private readonly log: (text: string) => void = console.log, private readonly clock: () => number = Date.now) {
    this.file = folder && join(folder, 'sessions.json');
    if (!folder) this.log('SESSIONS names no folder, so a restart ends all sessions');
  }

  load(now: number, random: () => number): Map<string, Session> {
    const sessions = new Map<string, Session>(), saved = this.read();
    if (!saved) return sessions;
    const gone = Math.max(0, this.clock() - saved.at);
    let broken = 0;
    for (const s of saved.sessions) {
      try {
        const rules = s.game === null ? undefined : saved.rules[s.game];
        const session = Session.restore(s, this.games, now, random, gone, rules !== undefined && rules === this.rules[s.game!]);
        if (!session.dead && !sessions.has(session.code)) sessions.set(session.code, session);
      } catch { broken++; }
    }
    this.log(`${sessions.size} of ${saved.sessions.length} sessions go on${broken ? `, ${broken} could not be read` : ''}`);
    // What is too old or broken is gone from the disk as well
    this.save(sessions, true);
    return sessions;
  }

  private read(): Saved | null {
    if (!this.file) return null;
    try {
      const about = statSync(this.file);
      if (!about.isFile() || about.size > MOST_BYTES) throw new Error();
      const saved = JSON.parse(readFileSync(this.file, 'utf8')) as Saved;
      if (!Number.isFinite(saved.at) || !Array.isArray(saved.sessions) || !saved.rules || typeof saved.rules !== 'object') throw new Error();
      return saved;
    } catch (e) {
      // The message of the error may quote the file
      if ((e as NodeJS.ErrnoException).code !== 'ENOENT') this.log('The sessions that were written down cannot be read, starting without them');
      return null;
    }
  }

  /** Only if something has changed. always: when the server stops */
  save(sessions: ReadonlyMap<string, Session>, always = false): void {
    if (!this.file) return;
    const all = Array.from(sessions.values()), at = this.clock();
    if (!always && (all.length ? !all.some((s) => s.changed) && at - this.at < FRESH_MS : this.empty)) return;
    const next = `${this.file}.new`;
    try {
      const saved: Saved = { at, rules: this.rules, sessions: all.map((s) => s.save()) };
      // It could have been left behind with other rights
      rmSync(next, { force: true });
      writeFileSync(next, JSON.stringify(saved), { mode: 0o600, flag: 'wx' });
      renameSync(next, this.file);
    } catch (e) {
      if (!this.failed) this.log(`The sessions cannot be written down (${(e as NodeJS.ErrnoException).code ?? 'unknown'}), so a restart ends them`);
      this.failed = true;
      return;
    }
    this.failed = false;
    this.at = at;
    this.empty = !all.length;
    for (const s of all) s.changed = false;
  }
}
