/**
 * The page before a match: everybody chooses a colour for themselves and says that they are ready. The same in every game of the lobby,
 * see "Choosing something for oneself" in docs/controls.md of Couchgames. Everything belongs to a person, never to a place in the list:
 * that one changes when somebody leaves. No DOM and no clock in here.
 */
export const COLORS = ['#ff7a66', '#6fb7ff', '#7ddc86', '#ffd75e', '#c79bff', '#ff9ed2', '#5fe0d4', '#f2f2f2'] as const;
/** Seconds. To begin takes their choice away from everybody, so it is held for so long. Only here: everywhere else one press is enough. */
export const HOLD = 0.6;

interface Somebody { id: string; /** false: nobody waits for them */ here: boolean }
/** What somebody has pressed since the last picture. down: the button that confirms still is. */
export interface Press { person: string; go: boolean; back: boolean; turn: -1 | 0 | 1; down: boolean }

export class Choosing {
  /** Also of those who have left: coming back they find it again */
  private readonly chosen = new Map<string, number>();
  private readonly ready = new Set<string>();
  private people: readonly Somebody[] = [];
  /** Whose press begins if it is held on */
  private holder = '';
  private seconds = 0;

  /** Who is here now, after every change */
  group(people: readonly Somebody[]): void {
    this.people = people.map(({ id, here }) => ({ id, here }));
    for (const id of Array.from(this.ready)) if (!people.some((p) => p.id === id)) this.ready.delete(id);
    for (const { id } of people) if (!this.chosen.has(id) || this.taken(this.chosen.get(id)!, id)) this.turn(id, 1);
  }
  /** The page is opened again: everybody finds what they had, and nobody is ready */
  open(): void { this.ready.clear(); this.holder = ''; }

  colorOf(id: string): string { return COLORS[this.chosen.get(id) ?? 0]!; }
  isReady(id: string): boolean { return this.ready.has(id); }
  /** Whom it waits for */
  get missing(): string[] { return this.people.filter((p) => p.here && !this.ready.has(p.id)).map((p) => p.id); }
  /** How far the button that begins is, 0 to 1 */
  get held(): number { return this.holder ? Math.min(1, this.seconds / HOLD) : 0; }

  /** Once for every picture. leader: may begin without waiting. leave: somebody goes back who is not ready. begin: now it starts. */
  step(presses: readonly Press[], seconds: number, leader: string): 'begin' | 'leave' | null {
    for (const { person, go, back, turn } of presses) {
      // Going back takes "ready" away first, and only from there leads out
      if (back && !this.ready.delete(person)) return 'leave';
      if (turn && !this.ready.has(person)) this.turn(person, turn);
      if (!go) continue;
      const again = this.ready.has(person);
      this.ready.add(person);
      // The last one just keeps holding. Whoever leads presses once more if somebody is missing.
      if (!this.missing.length || (again && person === leader)) { this.holder = person; this.seconds = 0; }
    }
    if (!this.holder) return null;
    const may = this.ready.has(this.holder) && (!this.missing.length || this.holder === leader);
    if (!may || !presses.some((p) => p.person === this.holder && p.down)) { this.holder = ''; return null; }
    this.seconds += seconds;
    return this.seconds >= HOLD ? 'begin' : null;
  }

  private taken(color: number, by: string): boolean { return this.people.some((p) => p.id !== by && this.chosen.get(p.id) === color); }
  /** To the next one that nobody has */
  private turn(id: string, by: 1 | -1): void {
    let at = this.chosen.get(id) ?? -1;
    for (let i = 0; i < COLORS.length; i++) {
      at = (at + by + COLORS.length) % COLORS.length;
      if (!this.taken(at, id)) { this.chosen.set(id, at); return; }
    }
  }
}
