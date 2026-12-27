/** A few sounds for the TV, made with Web Audio. Browsers only allow them after something was clicked on the page. */
let audio: AudioContext | null = null;
let out: GainNode | null = null;

export function allowSound(): void {
  const Audio = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Audio) return;
  if (!audio) {
    audio = new Audio();
    out = audio.createGain();
    out.gain.value = 0.35;
    out.connect(audio.destination);
  }
  void audio.resume();
}

/** One soft bell or wooden tone */
function tone(hz: number, at: number, length: number, volume = 0.5, type: OscillatorType = 'triangle', to = hz): void {
  if (!audio || !out) return;
  const t = audio.currentTime + at, o = audio.createOscillator(), g = audio.createGain();
  o.type = type;
  o.frequency.setValueAtTime(hz, t);
  if (to !== hz) o.frequency.exponentialRampToValueAtTime(to, t + length);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(volume, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + length);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + length + 0.05);
}

const chord = (notes: readonly number[], at: number, length: number, gap = 0, volume = 0.3) => notes.forEach((n, i) => tone(n, at + i * gap, length, volume));

const sounds = {
  /** Somebody sits down */
  join: () => { tone(262, 0, 0.18, 0.5, 'sine', 523); tone(784, 0.12, 0.35, 0.3); },
  question: () => chord([392, 523, 659], 0, 0.7, 0.13),
  /** Somebody is done */
  done: () => { tone(659, 0, 0.12, 0.35); tone(880, 0.09, 0.3, 0.35); },
  guess: () => tone(330, 0, 0.22, 0.6, 'triangle', 392),
  suspense: () => { for (let i = 0; i < 9; i++) tone(147 + i * 5, i * 0.21, 0.16, 0.16 + i * 0.04, 'sine'); },
  answer: () => { chord([523, 659, 784, 1047], 0, 1.4, 0.05); tone(131, 0, 0.9, 0.5, 'sine'); },
  point: () => tone(988, 0, 0.25, 0.3, 'sine', 1319),
  win: () => { chord([392, 523, 659, 784], 0, 0.5, 0.14); chord([523, 659, 784, 1047], 0.65, 1.8, 0.03); },
};
export type SoundName = keyof typeof sounds;
export const play = (name: SoundName): void => { if (audio?.state === 'running') sounds[name](); };

/**
 * For the page of a game: nobody may ever touch it, a touch of the lobby around it counts as well. A browser may also take the
 * sound away while the page is hidden. So it tries again and again. Returns how to stop.
 */
export function keepSound(): () => void {
  const go = (): void => { if (document.visibilityState === 'visible' && !soundReady()) allowSound(); };
  go();
  const timer = window.setInterval(go, 1000);
  return () => window.clearInterval(timer);
}

/** false: nobody has clicked on this page yet, so the browser keeps it silent */
export const soundReady = (): boolean => audio?.state === 'running';

const recordings = new Map<string, Promise<AudioBuffer>>();

/** Plays a recording, as loud as it is. Gives back how to stop it. There is no <audio>, the Content Security Policy has no media-src. */
export async function playFile(address: string, onEnd: () => void): Promise<() => void> {
  if (!audio) throw new Error('nobody has clicked yet');
  const at = audio;
  let recording = recordings.get(address);
  if (!recording) {
    // Old Safari only knows the callbacks
    recording = fetch(address).then((r) => r.arrayBuffer()).then((data) => new Promise<AudioBuffer>((done, failed) => { void at.decodeAudioData(data, done, failed); }));
    recordings.set(address, recording);
    recording.catch(() => recordings.delete(address));
  }
  const source = at.createBufferSource();
  source.buffer = await recording;
  source.connect(at.destination);
  source.onended = onEnd;
  source.start();
  return () => { source.onended = null; try { source.stop(); } catch { /* is over */ } };
}
