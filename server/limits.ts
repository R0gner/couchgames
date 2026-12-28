/** How much one connection may say. What one address may have is the same for every game: sdk/net/limits.ts */
export { MOST_OWN, Owners, WrongCodes, household, limited, type Owned } from '../sdk/net/limits';

const PER_MS = 0.02, MOST = 60, QUICK_PER_MS = 0.15, QUICK_MOST = 200, SMALL = 120;

export class Talk {
  private budget = MOST;
  private quick = QUICK_MOST;
  constructor(private at: number) {}

  /** What it says, null if it is nothing to read. 'too many': it has to go. */
  read(data: Buffer, now: number): object | null | 'too many' {
    this.budget = Math.min(MOST, this.budget + (now - this.at) * PER_MS);
    this.quick = Math.min(QUICK_MOST, this.quick + (now - this.at) * QUICK_PER_MS);
    this.at = now;
    const small = data.length < SMALL, message = small ? parsed(data) : null;
    // A phone that is a controller says something with every movement of a finger, at most 60 times per second and briefly
    const pad = message !== null && (message as { t?: unknown }).t === 'pad';
    if ((pad ? --this.quick : --this.budget) < 0) return 'too many';
    return small ? message : parsed(data);
  }
}
function parsed(data: Buffer): object | null {
  try { const m: unknown = JSON.parse(data.toString()); return m && typeof m === 'object' ? m : null; } catch { return null; }
}
