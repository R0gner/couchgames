/**
 * What the presenter says, German only as long as it is a trial (#93). A calm host of a quiz on the radio: short sentences, and no jokes
 * that want to be noticed. A changed text is silent until it was recorded again, see docs/bluff.md.
 */

/** The welcome, and then a sentence for each of the four lines on the screen: these begin where the line appears */
export const openings: readonly (readonly [welcome: string, ...rules: [string, string, string, string]])[] = [
  ['Herzlich willkommen bei „Wer flunkert?“.', 'Hier erscheint gleich ein Satz mit einer Lücke.', 'Ihr erfindet etwas Falsches, das echt klingt.', 'Dann suchen alle die Wahrheit.', 'Und wer andere hereinlegt, bekommt auch dafür Punkte.'],
  ['Schön, dass ihr da seid.', 'Gleich seht ihr hier einen Satz, in dem etwas fehlt.', 'Füllt die Lücke mit etwas Falschem, das man euch glaubt.', 'Danach suchen alle die richtige Antwort.', 'Fällt jemand auf euch herein, gibt es auch dafür Punkte.'],
  ['Willkommen. Heute darf ein wenig geflunkert werden.', 'Zuerst kommt ein Satz mit einer Lücke.', 'Jeder denkt sich dafür etwas Falsches aus, das echt klingt.', 'Dann gilt es, die Wahrheit zu finden.', 'Und Punkte gibt es auch, wenn die anderen euch glauben.'],
];

/** Only in the first round */
export const choosing = 'Eine dieser Antworten ist wahr. Tippt auf dem Handy die an, die ihr glaubt.';
