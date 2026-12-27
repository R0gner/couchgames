/** How much time is left, for games with a time limit. The seconds come from the server, null shows nothing. */
import { text } from '../texts/index';
import './time.css';

/** The last seconds are shown large */
const HURRY = 10;

export function TimeLeft({ seconds }: { seconds: number | null }) {
  if (seconds === null) return null;
  return <div class={`time ${seconds <= HURRY ? 'hurry' : ''}`} role="timer"><i>{text.timeLeft} </i><b>{seconds}</b><i> {text.secondsLeft(seconds)}</i></div>;
}
