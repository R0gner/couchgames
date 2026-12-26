/** One question of "Wer flunkert?" */
export interface BluffQuestion {
  /** Stays as it is for ever, the TV remembers what it has shown */
  id: string;
  /** With one gap, written as "..." */
  text: string;
  /** What belongs into the gap. So strange that a wrong answer can stand next to it. */
  truth: string;
  /** Whatever else means the truth. Articles, endings and typing mistakes need no entry, a single telling word is enough. */
  also?: readonly string[];
  /** Three wrong answers that sound just as true, for whoever has no idea and to fill up */
  lies: readonly [string, string, string];
  /** One or two short sentences for the end */
  fact: string;
  /** The page that proves it */
  source: string;
}
