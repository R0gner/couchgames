/** A group in a game that runs in a frame: who is in it, and what they need to be let in there (docs/platform.md). No network and no clock. */
import type { Language } from '../content';
import type { PlayerId } from '../game';
import type { Description, Mode } from '../../sdk/contract';
import type { Company } from '../../lobby/company';
import { RULES, assign, type Use } from '../../lobby/fits';
import type { VisitView } from '../protocol';

export interface SavedVisit {
  id: string;
  game: string;
  shared: Language;
  /** Secret, one for each person. Also of those who have left: whoever comes in again gets the same place. */
  keys: Record<PlayerId, string>;
  inside: PlayerId[];
  revision: number;
  /** Left out in files from before people could sit at a screen: everybody has a phone */
  mode?: Mode;
  uses?: Record<PlayerId, Use>;
}

/** What a game takes that has no description, only in tests */
const PHONES: Pick<Description, 'players' | 'modes'> = { players: { min: 1, max: 100 }, modes: { couch: { inputs: ['phone'] } } };
const SECRET = /^[0-9a-f]{32}$/;
/** What the devices were told last may be newer than what was written down, if the server has ended without a word */
const JUMP = 1000;

export class Visit {
  private last = '';

  private constructor(private readonly saved: SavedVisit, private readonly random: () => number) {}

  /** uses: what everybody plays with, for a start as it fits best */
  static begin(game: string, shared: Language, mode: Mode, uses: Record<PlayerId, Use>, random: () => number): Visit {
    const visit = new Visit({ id: '', game, shared, keys: {}, inside: [], revision: 0, mode, uses }, random);
    visit.saved.id = visit.secret();
    return visit;
  }

  /** Throws if it is none, it was read from a file */
  static restore(saved: SavedVisit, games: readonly string[], random: () => number): Visit {
    const { id, game, shared, keys, inside, revision, mode, uses } = saved;
    if (!SECRET.test(id) || !games.includes(game) || !Number.isSafeInteger(revision) || !Array.isArray(inside) || !Object.values(keys).every((k) => SECRET.test(k)) || !inside.every((p) => keys[p])) throw new Error('not a visit');
    return new Visit({ id, game, shared, keys: { ...keys }, inside: inside.slice(), revision: revision + JUMP, mode: mode === 'own' ? 'own' : 'couch', uses: uses && typeof uses === 'object' ? { ...uses } : {} }, random);
  }

  save(): SavedVisit { return structuredClone(this.saved); }
  get id(): string { return this.saved.id; }
  get mode(): Mode { return this.saved.mode ?? 'couch'; }
  get game(): string { return this.saved.game; }

  private secret(): string { return Array.from({ length: 32 }, () => Math.floor(this.random() * 16).toString(16)).join(''); }

  has(person: PlayerId): boolean { return this.saved.inside.includes(person); }
  enter(person: PlayerId): void {
    if (this.has(person)) return;
    this.saved.inside.push(person);
    this.saved.keys[person] ??= this.secret();
  }
  leave(person: PlayerId): void { this.saved.inside = this.saved.inside.filter((p) => p !== person); }

  /**
   * people: everybody of the session, with all of them that the game is told. company: what they have in their hands, whether it is
   * there at the moment or not. A change of anything is a new revision. Null: the last one has left.
   */
  view<P extends { id: PlayerId; choosing: boolean }>(people: readonly P[], hostOf: (inside: P[]) => PlayerId, company: Company, description?: Description): Omit<VisitView, 'seats' | 'shown' | 'pad' | 'own'> | null {
    const { id, game, shared, mode = 'couch' } = this.saved;
    this.saved.uses = assign({ ...PHONES, ...description } as Description, mode, { ...company, people: company.people.filter((p) => this.has(p.id)) }, this.saved.uses ?? {}, RULES);
    // Whoever has nothing left to play with, or for whom there is no place, is in the lobby
    this.saved.inside = this.saved.inside.filter((p) => this.saved.uses![p]);
    const inside = people.filter((p) => this.has(p.id));
    if (!inside.length) return null;
    const host = hostOf(inside), now = JSON.stringify([host, inside, inside.map((p) => this.saved.uses![p.id])]);
    if (now !== this.last) { this.last = now; this.saved.revision++; }
    return { id, game, shared, mode, revision: this.saved.revision, host, people: inside.map((p) => p.id), choosing: inside.filter((p) => p.choosing && this.saved.uses![p.id]?.phone).map((p) => p.id) };
  }
  useOf(person: PlayerId): Use | null { return (this.has(person) && this.saved.uses?.[person]) || null; }
  /** The one screen the game runs on, as soon as somebody plays with a controller or the keyboard. null: every screen shows it. */
  get main(): string | null { return this.saved.mode === 'own' ? null : Object.values(this.saved.uses ?? {}).find((u) => u.input !== 'phone' && !u.own)?.device ?? null; }
  /** Somebody has everything on this device, it is no picture for the others */
  ownAt(device: string): boolean { return this.saved.inside.some((p) => { const use = this.useOf(p); return !!use?.own && use.device === device; }); }
  keyOf(person: PlayerId): string | null { return this.has(person) ? this.saved.keys[person]! : null; }
}
