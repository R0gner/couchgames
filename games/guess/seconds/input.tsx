/** One huge button: "Los", and then the same one says "Stopp" */
import { useEffect, useRef, useState } from 'preact/hooks';
import { MOST } from './rules';
import { secondsText as text } from './texts/index';
import './seconds.css';

/** Whoever taps twice by mistake has not stopped yet */
const DOUBLE_TAP = 700;

export function SecondsInput({ question, onSend }: { question: { text: string }; start?: unknown; onSend(value: number): void }) {
  const [running, setRunning] = useState(false), since = useRef(0), sent = useRef(false);
  const stop = () => {
    const ms = performance.now() - since.current;
    if (sent.current || ms < DOUBLE_TAP) return;
    sent.current = true;
    onSend(Math.min(MOST, Math.round(ms / 100) / 10));
  };
  // Forgotten: so that nobody waits for this phone for ever
  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(stop, MOST * 1000);
    return () => window.clearTimeout(timer);
  }, [running]);
  // The time limit is over while it runs: this is where it has come to
  const last = useRef(stop);
  last.current = running ? stop : () => undefined;
  useEffect(() => () => last.current(), []);
  // When the finger comes down, not when it leaves: that is the moment that counts
  const press = () => {
    if (running) { stop(); return; }
    since.current = performance.now();
    setRunning(true);
  };
  return (
    <div class="seconds">
      <h1>{question.text}</h1>
      <button type="button" class={running ? 'seconds-stop' : 'seconds-start'} onPointerDown={(e) => { if (e.isPrimary && !e.button) press(); }}
        onKeyDown={(e) => { if (!e.repeat && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); press(); } }}>
        <span>{running ? text.stop : text.start}</span>
      </button>
      <p>{running ? text.running : text.before}</p>
    </div>
  );
}
