export const goesOn = 'Wie geht das weiter?';
export const typeHere = 'Hier tippen';
export const send = 'Fertig';
export const quoted = (s: string): string => `„${s}“`;
/** The whole proverb, without the dots of the question */
export const beginning = (question: string): string => question.replace(/\s*(\.\.\.|…)\s*$/, '');
