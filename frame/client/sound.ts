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

/** Fetches a recording that will be needed soon. Fails if there is none, and as long as nobody has clicked. */
export function loadFile(address: string): Promise<AudioBuffer> {
  const at = audio;
  if (!at) return Promise.reject(new Error('nobody has clicked yet'));
  let recording = recordings.get(address);
  if (!recording) {
    // Old Safari only knows the callbacks
    recording = fetch(address).then((r) => { if (!r.ok) throw new Error(`${address}: ${r.status}`); return r.arrayBuffer(); })
      .then((data) => new Promise<AudioBuffer>((done, failed) => { void at.decodeAudioData(data, done, failed); }));
    recordings.set(address, recording);
    recording.catch(() => recordings.delete(address));
  }
  return recording;
}
/** Will not be needed again: unpacked it is ten times as large as the file */
export const forgetFile = (address: string): void => { recordings.delete(address); };

export interface Playing {
  /** 1 is as loud as it was recorded */
  volume?: number;
  /** Goes on for ever between these two seconds. An mp3 has silence at both ends, so the loop lies inside of it. */
  loop?: readonly [from: number, to: number];
  /** Comes slowly, in seconds */
  fade?: number;
  /** music gets quiet as long as a voice speaks */
  as?: 'music' | 'voice';
}

/** Music below a voice, and how long it takes to get there and back */
const DUCKED = 0.25, DOWN = 0.35, UP = 1.2;
let music: GainNode | null = null, voices = 0;
/** Towards this volume, there after so many seconds. It starts from wherever it is, which is why nothing clicks. */
const glide = (gain: AudioParam, to: number, seconds: number, at: number): void => { gain.setTargetAtTime(to, at, Math.max(0.01, seconds) / 5); };
function speaking(more: 1 | -1): void {
  voices += more;
  if (music) glide(music.gain, voices ? DUCKED : 1, voices ? DOWN : UP, music.context.currentTime);
}

/**
 * Plays a recording. Gives back how to stop it, at once or with a fade of so many seconds. onEnd is only called if it was played to its end.
 * There is no <audio>, the Content Security Policy has no media-src.
 */
export async function playFile(address: string, onEnd: () => void, { volume = 1, loop, fade = 0, as }: Playing = {}): Promise<(fade?: number) => void> {
  if (!audio) throw new Error('nobody has clicked yet');
  const at = audio, recording = await loadFile(address);
  const source = at.createBufferSource(), gain = at.createGain();
  source.buffer = recording;
  if (loop) { source.loop = true; [source.loopStart, source.loopEnd] = loop; }
  if (as === 'music' && !music) { music = at.createGain(); music.gain.value = voices ? DUCKED : 1; music.connect(at.destination); }
  source.connect(gain).connect(as === 'music' ? music! : at.destination);
  gain.gain.value = fade ? 0 : volume;
  if (fade) glide(gain.gain, volume, fade, at.currentTime);
  let over = false;
  const end = (): void => { if (over) return; over = true; if (as === 'voice') speaking(-1); };
  source.onended = () => { end(); onEnd(); };
  if (as === 'voice') speaking(1);
  source.start();
  return (out = 0) => {
    if (over) return;
    end();
    source.onended = null;
    if (out) glide(gain.gain, 0, out, at.currentTime);
    try { source.stop(at.currentTime + out); } catch { /* is over */ }
  };
}
