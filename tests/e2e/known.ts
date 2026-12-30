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
  { rule: 'small-target', at: '.rounds-bar.top', limit: 48, reason: 'The strip with the way out takes its height away from every game on a small phone, and is as wide as the phone.', needed: [['own-guess', 'eight people, tall'], ['own-painter', 'eight people, tall']] },
  { rule: 'small-target', at: '.own-digits button', limit: 50, reason: 'Five digits beside each other, so that the question and what was typed stay above them.', needed: [['own-guess', 'eight people, upright']] },
  { rule: 'small-target', at: '.mw-numbers button', limit: 48, reason: 'Ten numbers in two rows below the picture that they are for.', needed: [['own-painter', 'eight people, upright']] },
  { rule: 'small-target', at: '.mw-paints button, .mw-tools button', limit: 50, reason: 'Every pixel for the colours is taken from the paper. A wrong colour costs nothing.', needed: [['own-painter', 'eight people, upright']] },
  { rule: 'broken-word', at: '.big-value.long', limit: 1, reason: 'Somebody has typed a word that is wider than the phone, and nobody can say where it may be split.', needed: [] },
  { rule: 'small-text', at: '.own-credit', limit: 13, reason: 'Who took the photo: the licence wants it said, nobody needs it to play.', needed: [['own-guess', 'eight people, upright']] },
  { rule: 'small-text', at: '.below small, .place-fact small, .photo-note', limit: 2, reason: 'Who took the photos: the licence wants it said, nobody needs it to play.', needed: [['tv-full', 'Schätz mal']] },
];

/** Real, but a repair would change how something looks or works, and that is not decided yet */
const FAULTS: readonly Known[] = [
  { rule: 'covered', at: 'h1.long, h1.long b', limit: 20, reason: 'The way out of a game lies on the end of a long question while the mouse moves.', needed: [] },
  { rule: 'cut-off', at: '.bluff-tag', limit: 71, reason: 'Two people have written the same answer and four believe it: there is no room for both names below it.', needed: [['tv-full', 'Wer flunkert?']] },
  { rule: 'cut-off', at: '.own-one span', limit: 186, reason: 'With eight people a name or what somebody wrote does not fit beside the points on a phone.', needed: [['own-guess', 'eight people, upright']] },
  { rule: 'cut-off', at: '.mw-hanging figcaption b', limit: 70, reason: 'Eight pictures on a phone are narrower than a long name.', needed: [['own-painter', 'eight people, upright']] },
  { rule: 'covered', at: '.pad-field span', limit: 11, reason: 'The knob of the second stick lies on what it is for, on the smallest phones. There is no other free place.', needed: [['others', 'two sticks']] },
];

export const KNOWN: readonly Known[] = [...DECIDED, ...FAULTS];
