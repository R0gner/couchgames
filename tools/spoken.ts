/** Everything the presenter of "Who's Fibbing?" says, for the script that records it: `node tools/spoken.ts` prints a list of name and text. */
import { linesOf, nameOf, OPENINGS, VOICE } from '../games/bluff/show.ts';
import { spoken } from '../games/bluff/spoken/index.ts';
import { openings } from '../games/bluff/texts/spoken/de.ts';

/** cues: how many characters come before each of the four rules, so that their lines can appear where they are spoken */
const cuesOf = (text: string): { cues?: number[] } => {
  const lines = openings[OPENINGS.indexOf(text)];
  return lines ? { cues: lines.slice(1).map((_, i) => lines.slice(0, i + 1).join(' ').length + 1) } : {};
};
console.log(JSON.stringify(linesOf(spoken).map((text) => ({ name: nameOf(text), voice: VOICE, text, ...cuesOf(text) })), null, 1));
