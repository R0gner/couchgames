import { shorten } from '../match';

export const goesOn = 'Wie geht das weiter?';
export const typeHere = 'Hier tippen';
export const send = 'Fertig';
export const quoted = (s: string, question?: string): string => `„${shorten(s, question)}“`;
/** The whole proverb, without the dots of the question */
export const beginning = (question: string): string => question.replace(/\s*(\.\.\.|…)\s*$/, '');
