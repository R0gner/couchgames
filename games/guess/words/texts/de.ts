import { shorten } from '../match';

export const goesOn: string = 'Wie geht das weiter?';
export const typeHere: string = 'Hier tippen';
export const send: string = 'Fertig';
export const see: string = 'Bild ansehen';
export const quoted = (s: string, question?: string): string => `„${shorten(s, question)}“`;
/** The whole proverb, without the dots of the question */
export const beginning = (question: string): string => question.replace(/\s*(\.\.\.|…)\s*$/, '');
