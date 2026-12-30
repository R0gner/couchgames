/**
 * Plays the music and the presenter where there is a picture for all (#93). Everything is a decoration: a recording that is missing, late or
 * cannot be fetched is silence, and nothing waits for it.
 */
import { useEffect } from 'preact/hooks';
import { forgetFile, loadFile, playFile, soundReady } from '../../../frame/client/sound';
import type { Phase, ScreenView, ShowView } from '../rules';
import { TIME } from '../shared';

interface Recording { address: string; loop?: readonly [number, number]; /** Seconds, when each of the four rules begins */ cues?: readonly number[] }

/** They are not in this repository but in a private one, which lies in sounds/ if it is there at all (docs/bluff.md) */
const addresses = import.meta.glob<string>('/sounds/bluff/*.mp3', { eager: true, query: '?url', import: 'default' });
const [list = {}] = Object.values(import.meta.glob<Record<string, Omit<Recording, 'address'>>>('/sounds/bluff/list.json', { eager: true, import: 'default' }));
function findIt(name: string | null | undefined): Recording | null {
  const address = name && addresses[`/sounds/bluff/${name}.mp3`];
  return address ? { ...list[name], address } : null;
}
export const cuesOf = (name: string | null | undefined): readonly number[] | null => findIt(name)?.cues ?? null;

/** The welcome begins so long after the music, and everything else after the chime of the new page. In milliseconds. */
export const SPEAKS_AT = 1500;
const AFTER_CHIME = 1000;
const delayOf = (phase: Phase): number => {
  switch (phase) {
    case 'intro': return SPEAKS_AT;
    case 'reveal': return TIME.chord;
    default: return AFTER_CHIME;
  }
};
/** Whoever has not begun to speak by then does not do it any more */
const TOO_LATE = 4000;
/** Far below the voice, and once more below that while it speaks */
const MUSIC = 0.4;
/** Seconds. Whatever is said ends within half a second when the page changes. */
const FADE = { voice: 0.4, music: 0.8, silence: 0.4, in: 1.5 };

type Stop = (fade?: number) => void;
const wait = (ms: number) => new Promise<void>((done) => { setTimeout(done, ms); });

export class Player {
  constructor(private readonly find: (name: string | null) => Recording | null = findIt) {}
  /** Goes up with every page: whoever was waiting for something knows that it is too late */
  private turn = 0;
  private voice: Stop | null = null;
  private music: { name: string; address: string; stop: Stop | null } | null = null;

  /** A new page: what belonged to the old one stops, and the new one begins */
  enter({ music, say }: ShowView, phase: Phase): void {
    const turn = ++this.turn, spoken = this.find(say);
    this.quiet();
    if (this.music && this.music.name !== music) this.hush(music ? FADE.music : FADE.silence);
    // A question is read in silence, everything else has the music below it
    const go = (): void => { if (music && turn === this.turn) void this.accompany(music); };
    if (spoken) void this.speak(spoken, turn, delayOf(phase)).then(phase === 'write' ? go : undefined);
    if (!spoken || phase !== 'write') go();
  }
  leave(): void { this.turn++; this.quiet(); this.hush(FADE.silence); }

  private quiet(): void { this.voice?.(FADE.voice); this.voice = null; }
  /** The next round has another piece, and unpacked each of them is large */
  private hush(fade: number): void { if (this.music) forgetFile(this.music.address); this.music?.stop?.(fade); this.music = null; }

  /** Over when it was said, or when it is clear that it will not be */
  private async speak({ address }: Recording, turn: number, after: number): Promise<void> {
    const from = performance.now(), late = (): boolean => performance.now() - from > TOO_LATE;
    while (!soundReady()) { if (turn !== this.turn || late()) return; await wait(200); }
    try {
      await loadFile(address);
      await wait(after - (performance.now() - from));
      if (turn !== this.turn || late()) return;
      await new Promise<void>((done, failed) => {
        playFile(address, done, { as: 'voice' }).then((stop) => { if (turn === this.turn) this.voice = (fade) => { stop(fade); done(); }; else { stop(); done(); } }, failed);
      });
      if (turn === this.turn) this.voice = null;
    } catch { /* silence */ } finally { forgetFile(address); }
  }

  private async accompany(name: string): Promise<void> {
    const recording = this.find(name);
    if (!recording || this.music?.name === name) return;
    this.hush(FADE.music);
    const mine = this.music = { name, address: recording.address, stop: null as Stop | null }, gone = (): boolean => this.music !== mine;
    // It has time: a browser may only want a touch
    while (!soundReady()) { if (gone()) return; await wait(500); }
    try {
      const { address, loop } = recording;
      const stop = await playFile(address, () => undefined, { as: 'music', volume: MUSIC, fade: FADE.in, ...(loop ? { loop } : {}) });
      if (gone()) stop(); else mine.stop = stop;
    } catch { /* silence */ }
  }
}

/** If nobody has chosen it, or it is not heard here, nothing is ever fetched */
export function useShow({ show, phase, n, stage }: Pick<ScreenView, 'show' | 'phase' | 'n' | 'stage'>, silent = false): void {
  // The solution is told over two stages, and like a page of its own
  const on = !!show && !silent, told = stage === 'truth' || stage === 'points';
  useEffect(() => {
    if (!on) return undefined;
    const p = new Player();
    player = p;
    return () => { p.leave(); if (player === p) player = null; };
  }, [on]);
  useEffect(() => { if (show && on) player?.enter(show, phase); }, [on, phase, n, told]);
  // One after the other, and only once the page itself has what it needs
  const soon = (on ? show!.soon : []).join(' ');
  useEffect(() => {
    let over = false;
    const timer = window.setTimeout(() => {
      void soon.split(' ').reduce<Promise<unknown>>((before, name) => before.then(() => { const r = findIt(name); return r && !over ? loadFile(r.address).catch(() => undefined) : undefined; }), Promise.resolve());
    }, 2500);
    return () => { over = true; window.clearTimeout(timer); };
  }, [soon]);
}
/** There is only one picture on a page */
let player: Player | null = null;
