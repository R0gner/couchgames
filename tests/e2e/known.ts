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

/** Real faults, not repaired yet */
const FAULTS: readonly Known[] = [
  { rule: 'small-text', at: '.late span', limit: 2.3, reason: 'The address in the corner of the TV is too small for 4 metres.', needed: [['tv-full', '']] },
  { rule: 'small-text', at: '.rounds-out', limit: 2.7, reason: 'The way out of a game at the TV, only there while the mouse moves.', needed: [] },
  { rule: 'small-target', at: '.rounds-out', limit: 46, reason: 'The way out of a game at the TV, only there while the mouse moves.', needed: [] },
  { rule: 'covered', at: 'h1.long', limit: 16, reason: 'The way out of a game lies on the end of a long question while the mouse moves.', needed: [] },
  { rule: 'small-text', at: '.corner-link, .extras .button', limit: 2.7, reason: 'Small buttons on the start page.', needed: [] },
  { rule: 'small-target', at: '.corner-link, .extras .button', limit: 46, reason: 'Small buttons on the start page.', needed: [] },
  { rule: 'cut-off', at: '.row-seat b', limit: 90, reason: 'With eight people the names at the bottom are shortened.', needed: [['tv-full', 'Schätz mal']] },
  { rule: 'contrast', at: '.row-seat b', limit: 2.3, reason: 'The name of a seat is wider than the white of it.', needed: [['tv-full', 'Schätz mal']] },
  { rule: 'covered', at: '.row-seat b', limit: 12, reason: 'The tick lies on the end of the name.', needed: [['tv-full', 'Schätz mal']] },
  { rule: 'sticks-out', at: '.row-seat em', limit: 20, reason: 'The new points of a seat are wider than the seat.', needed: [['tv-full', 'Schätz mal']] },
  { rule: 'covered', at: '.row-seat em', limit: 18, reason: 'The new points of a seat are below the next one.', needed: [['tv-full', 'Schätz mal']] },
  { rule: 'contrast', at: '.row-seat em', limit: 2.3, reason: 'The new points of a seat stand on the colour of the page.', needed: [['tv-full', 'Schätz mal']] },
  { rule: 'cut-off', at: '.line-label span', limit: 45, reason: 'Names at the line are shortened, twelve letters do not fit.', needed: [['tv-full', 'Schätz mal']] },
  { rule: 'small-text', at: '.line-label b, .line-label span', limit: 2.9, reason: 'With eight rows at the line the letters get a little too small.', needed: [['tv-full', 'Schätz mal']] },
  { rule: 'cut-off', at: '.line-answer b', limit: 626.2, reason: 'A wide answer stays where it was when the window gets another size.', needed: [['tv-full', 'Schätz mal", German']] },
  { rule: 'covered', at: '.line-answer b', limit: 92, reason: 'A wide answer stays where it was when the window gets another size.', needed: [['tv-full', 'Schätz mal']] },
  { rule: 'contrast', at: '.below span', limit: 1, reason: 'The answer to a proverb lies on what is said about it.', needed: [['tv-full', 'Schätz mal']] },
  { rule: 'contrast', at: '.words-card.right b', limit: 4.2, reason: 'The colours of the people are not made for the green of whoever is right.', needed: [['tv-full', 'Schätz mal']] },
  { rule: 'contrast', at: '.end .evening', limit: 1.7, reason: 'At the end of a game with eight people the points of the evening lie on the last bar.', needed: [['tv-full', 'Schätz mal']] },
  { rule: 'covered', at: '.end h1', limit: 33, reason: 'At the end of a game with eight people the first bar lies on the heading.', needed: [] },
  { rule: 'cut-off', at: '.bluff-seat b', limit: 90, reason: 'With eight people the names at the bottom are shortened.', needed: [['tv-full', 'Wer flunkert?']] },
  { rule: 'covered', at: '.bluff-seat b', limit: 12, reason: 'The tick lies on the end of the name.', needed: [['tv-full', 'Wer flunkert?']] },
  { rule: 'cut-off', at: '.bluff-tag', limit: 71, reason: 'With eight people the names of those who have written an answer are shortened.', needed: [['tv-full', 'Wer flunkert?']] },
  { rule: 'contrast', at: '.bluff-card.lie .bluff-tag', limit: 3, reason: 'Answers that are solved are pale, and the names on them with it.', needed: [['tv-full', 'Wer flunkert?']] },
  { rule: 'cut-off', at: '.mw-seat b', limit: 90, reason: 'With eight people the names at the bottom are shortened.', needed: [['tv-full', 'Meisterwerk']] },
  { rule: 'contrast', at: '.mw-wall figcaption b', limit: 2.3, reason: 'The colours of the people are not made for the pink of the wall.', needed: [['tv-full', 'Meisterwerk']] },
  { rule: 'contrast', at: '.mw-frame strong', limit: 4.2, reason: 'White on the gold of the best picture.', needed: [['tv-full', 'Meisterwerk']] },
  { rule: 'contrast', at: '.mw-end > p', limit: 1.7, reason: 'At the end of a game with eight people the points of the evening lie on the last bar.', needed: [['tv-full', 'Meisterwerk']] },
  { rule: 'covered', at: '.lb-hint', limit: 36, reason: 'The settings button lies on what the small buttons of a controller do.', needed: [] },
  { rule: 'sticks-out', at: '.lb-key', limit: 19.5, reason: 'When several things are missing for a game, the last line of the panel is below it.', needed: [['library', 'every screen fits on a TV with 1280 x 720']] },
  { rule: 'sticks-out', at: '.lb-send', limit: 2.5, reason: 'The code is wider than its button on a narrow phone lying on its side.', needed: [] },
  { rule: 'small-target', at: '.pic-close, .mw-gallery-close', limit: 56, reason: 'What closes a picture is a little too small.', needed: [] },
  { rule: 'cut-off', at: '.own-one span', limit: 186, reason: 'With eight people the names beside their answers are shortened on a phone.', needed: [['own-guess', 'eight people, upright']] },
  { rule: 'cut-off', at: '.mw-hanging figcaption b', limit: 70, reason: 'Names below eight pictures on a phone are shortened.', needed: [['own-painter', 'eight people, upright']] },
  { rule: 'broken-word', at: '.pad-key span', limit: 1, reason: 'A long name of a button is split anywhere on the smallest phones.', needed: [['others', 'two sticks']] },
  { rule: 'covered', at: '.pad-field span', limit: 11, reason: 'The knob of the second stick lies on what it is for, on the smallest phones.', needed: [['others', 'two sticks']] },
  { rule: 'outside', at: '#menu button', limit: 7.5, reason: 'The menu of the template is too high for a small phone with six people.', needed: [['apart', 'with one tap five']] },
];

export const KNOWN: readonly Known[] = [...DECIDED, ...FAULTS];
