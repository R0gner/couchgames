/**
 * What the check of the surfaces finds here and may stay for now: docs/surfaces.md. Every one is for one element and one rule, with its
 * limit. All tests know them; `needed` names the tests that show the element for certain, and there an exception that nothing needs is a finding.
 */
import type { SurfaceException } from '../../sdk/lobby/surface';

export interface Known extends SurfaceException {
  /** Spec, and a part of the name of the test. Empty: every test in it. */
  needed: readonly (readonly [spec: string, test: string])[];
}

/** Decided: it is meant to be like this */
const DECIDED: readonly Known[] = [
  { rule: 'scrolls', at: '.lb-choose', limit: 2300, reason: 'On a phone all games in the lobby stand in one vertical list that scrolls instead of pages.', needed: [['library', 'every screen fits on a phone']] },
  { rule: 'scrolls', at: '.lb-shelves', limit: 1250, reason: 'On the big screen all shelves stand in one vertical list that scrolls instead of pages.', needed: [['library', 'every screen fits on a TV']] },
  { rule: 'scrolls', at: '.several-all', limit: 1700, reason: 'All kinds of questions stand in one list that scrolls instead of pages.', needed: [['ready', 'what will be played']] },
  { rule: 'small-target', at: '.late.quiet', limit: 28, reason: 'The code over a game takes no click away from the game beside it. The menu of the lobby hides it as well, with a large button.', needed: [['others', 'can be hidden and brought back']] },
  { rule: 'small-target', at: '.rounds-bar.top', limit: 48, reason: 'The strip with the way out takes its height away from every game on a small phone, and is as wide as the phone.', needed: [['own-guess', 'eight people, tall'], ['own-painter', 'eight people, tall']] },
  { rule: 'small-target', at: '.own-digits button', limit: 50, reason: 'Five digits beside each other, so that the question and what was typed stay above them.', needed: [['own-guess', 'eight people, upright']] },
  { rule: 'small-target', at: '.mw-numbers button', limit: 48, reason: 'Ten numbers in two rows below the picture that they are for.', needed: [['own-painter', 'eight people, upright']] },
  { rule: 'small-target', at: '.mw-paints button, .mw-tools button', limit: 50, reason: 'Every pixel for the colours is taken from the paper. A wrong colour costs nothing.', needed: [['own-painter', 'eight people, upright']] },
  { rule: 'small-target', at: '.fm-paints button, .fm-tools button', limit: 40, reason: 'Every pixel for the paints and the pens is taken from the paper. A wrong one costs nothing.', needed: [['own-recall', 'eight people, upright']] },
  { rule: 'cut-off', at: '.fm-cards figcaption b', limit: 24, reason: 'A name of twelve wide letters ends at the edge of its plate when eight drawings hang on a small phone. Its beginning is enough, and the large picture has all of it.', needed: [['own-recall', 'eight people, upright']] },
  { rule: 'small-target', at: '.fm-cards .fm-card', limit: 38, reason: 'A wide flag is not very high. Nobody has to tap it: it only shows the same drawing larger.', needed: [['own-recall', 'eight people, upright']] },
  { rule: 'small-text', at: '.fm-cards figcaption b', limit: 14, reason: 'A long name gets smaller letters where all the room is used. Nobody needs it to play, there is the colour as well.', needed: [['own-recall', 'eight people, upright']] },
  { rule: 'small-text', at: '.fm-hanging small', limit: 13, reason: 'Where the original comes from: nobody needs it to play.', needed: [['own-recall', 'eight people, tall']] },
  { rule: 'broken-word', at: '.big-value.long', limit: 1, reason: 'Somebody has typed a word that is wider than the phone, and nobody can say where it may be split.', needed: [] },
  { rule: 'small-text', at: '.own-one span, .mw-hanging figcaption b', limit: 14, reason: 'A long name gets smaller letters where all the room is used: better than half of it. Nobody needs it to play, there is the colour as well.', needed: [['own-guess', 'eight people, upright'], ['own-painter', 'eight people, upright']] },
  { rule: 'cut-off', at: '.mw-hanging figcaption b', limit: 4, reason: 'On a phone that lies four pictures hang beside each other: a name of twelve wide letters ends at the right edge of its plate. Its beginning is enough.', needed: [['own-painter', 'eight people, lying']] },
  { rule: 'cut-off', at: '.own-line .own-one span', limit: 11, reason: 'A long name beside a number in the millions ends before the number. Its beginning is enough.', needed: [['own-guess', 'eight people, upright']] },
  { rule: 'cut-off', at: '.own-two .own-one span', limit: 9, reason: 'With eight people the guesses stand in two columns, and the longest name of a country ends with its last letters missing. Everything before them is enough.', needed: [['own-guess', 'eight people, English']] },
  { rule: 'small-text', at: '.own-credit', limit: 13, reason: 'Who took the photo: the licence wants it said, nobody needs it to play.', needed: [['own-guess', 'eight people, upright']] },
  { rule: 'small-text', at: '.below small, .place-fact small, .photo-note', limit: 2, reason: 'Who took the photos: the licence wants it said, nobody needs it to play.', needed: [['tv-full', 'Schlaumeier']] },
  { rule: 'small-text', at: '.fm-show footer small', limit: 2, reason: 'Where the original comes from: nobody needs it to play.', needed: [['tv-full', 'Aus dem Kopf']] },
];

/** Real, but a repair would change how something looks or works, and that is not decided yet */
const FAULTS: readonly Known[] = [
  { rule: 'cut-off', at: '.bluff-tag', limit: 71, reason: 'Two people have written the same answer and four believe it: there is no room for both names below it.', needed: [['tv-full', 'Wer flunkert?']] },
  { rule: 'cut-off', at: '.own-words .own-one span', limit: 63, reason: 'With eight people there is one line for what somebody wrote on a phone, and that may be a whole sentence.', needed: [['own-guess', 'eight people, upright']] },
  { rule: 'covered', at: '.pad-field span', limit: 11, reason: 'The knob of the second stick lies on what it is for, on the smallest phones. There is no other free place.', needed: [['others', 'two sticks']] },
];

export const KNOWN: readonly Known[] = [...DECIDED, ...FAULTS];
