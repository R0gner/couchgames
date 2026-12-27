/** A group in a game that runs in a frame: who is in it, and what they need to be let in there (docs/platform.md). No network and no clock. */
import type { Language } from '../content';
import type { PlayerId } from '../game';
import type { VisitView } from '../protocol';

export interface SavedVisit {
  id: string;
  game: string;
  shared: Language;
  /** Secret, one for each person. Also of those who have left: whoever comes in again gets the same place. */
  keys: Record<PlayerId, string>;
  inside: PlayerId[];
  revision: number;
}

const SECRET = /^[0-9a-f]{32}$/;
/** What the devices were told last may be newer than what was written down, if the server has ended without a word */
const JUMP = 1000;

export class Visit {
  private last = '';

  private constructor(private readonly saved: SavedVisit, private readonly random: () => number) {}

  static begin(game: string, shared: Language, random: () => number): Visit {
    const visit = new Visit({ id: '', game, shared, keys: {}, inside: [], revision: 0 }, random);
    visit.saved.id = visit.secret();
    return visit;
  }

  /** Throws if it is none, it was read from a file */
  static restore(saved: SavedVisit, games: readonly string[], random: () => number): Visit {
    const { id, game, shared, keys, inside, revision } = saved;
    if (!SECRET.test(id) || !games.includes(game) || !Number.isSafeInteger(revision) || !Array.isArray(inside) || !Object.values(keys).every((k) => SECRET.test(k)) || !inside.every((p) => keys[p])) throw new Error('not a visit');
    return new Visit({ id, game, shared, keys: { ...keys }, inside: inside.slice(), revision: revision + JUMP }, random);
  }

  save(): SavedVisit { return structuredClone(this.saved); }
  get id(): string { return this.saved.id; }
  get game(): string { return this.saved.game; }

  private secret(): string { return Array.from({ length: 32 }, () => Math.floor(this.random() * 16).toString(16)).join(''); }

  has(person: PlayerId): boolean { return this.saved.inside.includes(person); }
  enter(person: PlayerId): void {
    if (this.has(person)) return;
    this.saved.inside.push(person);
    this.saved.keys[person] ??= this.secret();
  }
  leave(person: PlayerId): void { this.saved.inside = this.saved.inside.filter((p) => p !== person); }

  /** people: everybody of the session, with all of them that the game is told. A change of anything is a new revision. Null: the last one has left. */
  view<P extends { id: PlayerId }>(people: readonly P[], hostOf: (inside: P[]) => PlayerId): Omit<VisitView, 'key'> | null {
    const inside = people.filter((p) => this.has(p.id));
    if (!inside.length) return null;
    const host = hostOf(inside), now = JSON.stringify([host, inside]);
    if (now !== this.last) { this.last = now; this.saved.revision++; }
    const { id, game, shared, revision } = this.saved;
    return { id, game, shared, revision, host, people: inside.map((p) => p.id) };
  }
  keyOf(person: PlayerId): string | null { return this.has(person) ? this.saved.keys[person]! : null; }
}
