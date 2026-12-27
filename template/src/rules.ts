/** The rules: no DOM, no clock, and chance comes in from outside. So a test can play a whole match in a moment. */
export const WIDTH = 160, HEIGHT = 90, SIZE = 5, COIN = 3, TO_WIN = 5;
const SPEED = 60;

export interface Player { id: string; x: number; y: number; coins: number }
export interface Match { players: Player[]; coin: { x: number; y: number }; /** Whoever has won, null as long as it goes on */ winner: string | null }
export interface Move { x: number; y: number }
type Random = () => number;

const somewhere = (random: Random) => ({ x: 10 + random() * (WIDTH - 20), y: 10 + random() * (HEIGHT - 20) });

export function begin(ids: readonly string[], random: Random): Match {
  const match: Match = { players: [], coin: { x: WIDTH / 2, y: HEIGHT / 2 }, winner: null };
  for (const id of ids) join(match, id, random);
  return match;
}
export function join(match: Match, id: string, random: Random): void {
  // Nobody begins closer to the first coin than the others
  const turn = random() * Math.PI * 2;
  match.players.push({ id, x: WIDTH / 2 + Math.cos(turn) * 35, y: HEIGHT / 2 + Math.sin(turn) * 35, coins: 0 });
}
export function leave(match: Match, id: string): void { match.players = match.players.filter((p) => p.id !== id); }

export function step(match: Match, moves: ReadonlyMap<string, Move>, seconds: number, random: Random): void {
  if (match.winner) return;
  for (const p of match.players) {
    const { x, y } = moves.get(p.id) ?? { x: 0, y: 0 }, far = Math.max(1, Math.hypot(x, y));
    p.x = Math.min(WIDTH - SIZE, Math.max(SIZE, p.x + (x / far) * SPEED * seconds));
    p.y = Math.min(HEIGHT - SIZE, Math.max(SIZE, p.y + (y / far) * SPEED * seconds));
  }
  const lucky = match.players.find((p) => Math.hypot(p.x - match.coin.x, p.y - match.coin.y) < SIZE + COIN);
  if (!lucky) return;
  lucky.coins++;
  match.coin = somewhere(random);
  if (lucky.coins >= TO_WIN) match.winner = lucky.id;
}

/** 0 to 100, as the lobby wants it: the winner has 100 */
export const points = (match: Match): Record<string, number> => Object.fromEntries(match.players.map((p) => [p.id, Math.round((100 * p.coins) / TO_WIN)]));
