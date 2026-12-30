import type { YearQuestion } from '../types';

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replaceAll(' ', '_'))}`;
const wiki = (page: string) => `https://en.wikipedia.org/wiki/${page}`;

/** Pieces that nearly everybody knows. Composition and recording are both free. The fact names the piece, because the answer is only a year. */
export const music: YearQuestion[] = [
  {
    kind: 'year', id: 'music-hornpipe', text: 'In welchem Jahr hörte ein König das zum ersten Mal, bei einer Bootsfahrt?', year: 1717,
    fact: 'Aus der „Wassermusik“ von Händel. Dem König gefiel sie so gut, dass er sie mindestens dreimal hören wollte.',
    source: wiki('Water_Music'),
    sound: { file: 'music-hornpipe.mp3', seconds: 14.9, author: 'United States Marine Band', license: 'Public domain', origin: commons("Handel's Water Music - 12. Alla hornpipe - Chamber Orchestra - United States Marine Band.opus") },
  },
  {
    kind: 'year', id: 'music-spring', text: 'In welchem Jahr wurde diese Musik zum ersten Mal gedruckt?', year: 1725,
    fact: '„Der Frühling“ von Antonio Vivaldi. In den „Vier Jahreszeiten“ hört man auch Vögel und einen bellenden Hund.',
    source: wiki('The_Four_Seasons_(Vivaldi)'),
    sound: { file: 'music-spring.mp3', seconds: 15.0, author: 'John Harrison, Wichita State University Chamber Players', license: 'CC BY-SA 4.0', origin: commons('Vivaldi - Four Seasons 1 Spring mvt 1 Allegro - John Harrison violin.oga') },
  },
  {
    kind: 'year', id: 'music-turkish-march', text: 'Seit welchem Jahr kann man die Noten zu diesem Stück kaufen?', year: 1784,
    fact: 'Der „Türkische Marsch“ von Mozart. Er macht die Kapellen türkischer Soldaten nach.',
    source: wiki('Piano_Sonata_No._11_(Mozart)'),
    sound: { file: 'music-turkish-march.mp3', seconds: 14.9, author: 'Bernd Krueger', license: 'CC BY-SA 3.0 de', origin: commons('Mozart - Piano Sonata No. 11 in A major - III. Allegro (Turkish March).ogg') },
  },
  {
    kind: 'year', id: 'music-fifth', text: 'In welchem Jahr hörte ein Publikum das zum ersten Mal?', year: 1808,
    fact: 'Die Fünfte von Beethoven. Das Konzert dauerte über vier Stunden, und im Saal war es eiskalt.',
    source: wiki('Symphony_No._5_(Beethoven)'),
    sound: { file: 'music-fifth.mp3', seconds: 14.9, author: 'Skidmore College Orchestra / Musopen', license: 'Public domain', origin: commons('Ludwig van Beethoven - symphony no. 5 in c minor, op. 67 - i. allegro con brio.ogg') },
  },
  {
    kind: 'year', id: 'music-tell', text: 'In welchem Jahr wurde die Oper zu dieser Ouvertüre zum ersten Mal gespielt?', year: 1829,
    fact: 'Rossini schrieb 39 Opern, „Wilhelm Tell“ war die letzte. Danach setzte er sich halb zur Ruhe.',
    source: wiki('William_Tell_Overture'),
    sound: { file: 'music-tell.mp3', seconds: 14.7, author: 'United States Marine Band', license: 'Public domain', origin: commons('Gioachino Rossini, William Tell Overture (military band version, 2000).ogg') },
  },
  {
    kind: 'year', id: 'music-radetzky', text: 'In welchem Jahr wurde dieser Marsch zum ersten Mal gespielt?', year: 1848,
    fact: 'Der „Radetzky-Marsch“ von Johann Strauss, dem Vater. Das Publikum rief so laut nach ihm, dass er noch zweimal gespielt wurde.',
    source: 'https://museodolom.it/museo/item/88',
    sound: { file: 'music-radetzky.mp3', seconds: 11.0, author: 'United States Marine Band', license: 'Public domain', origin: commons('USMC Band - Radetzky March.mp3') },
  },
  {
    kind: 'year', id: 'music-aida', text: 'In welchem Jahr wurde die Oper mit diesem Marsch zum ersten Mal gespielt?', year: 1871,
    fact: 'Der Triumphmarsch aus „Aida“ von Giuseppe Verdi. Die erste Aufführung war in Kairo, im Land der Pharaonen.',
    source: wiki('Aida'),
    sound: { file: 'music-aida.mp3', seconds: 14.4, author: 'United States Marine Band', license: 'Public domain', origin: commons('Aida-Trompeten.ogg') },
  },
  {
    kind: 'year', id: 'music-mountain-king', text: 'In welchem Jahr erklang diese Musik zum ersten Mal, zu einem Theaterstück?', year: 1876,
    fact: '„In der Halle des Bergkönigs“ von Edvard Grieg. Er selbst schrieb, das Stück klinge nach Kuhfladen.',
    source: 'https://de.wikipedia.org/wiki/In_der_Halle_des_Bergk%C3%B6nigs',
    sound: { file: 'music-mountain-king.mp3', seconds: 14.9, author: 'Musopen Symphony', license: 'Public domain', origin: commons('Grieg - Peer Gynt Suite No. 1, Op. 46 - IV. In the Hall of the Mountain King (Musopen Symphony).flac') },
  },
  {
    kind: 'year', id: 'music-zarathustra', text: 'In welchem Jahr wurde das zum ersten Mal gespielt?', year: 1896,
    fact: '„Also sprach Zarathustra“ von Richard Strauss. Der Film „2001: Odyssee im Weltraum“ machte es 1968 berühmt.',
    source: wiki('Also_sprach_Zarathustra'),
    sound: { file: 'music-zarathustra.mp3', seconds: 14.9, author: 'Philip Milman, Lud and Schlatts Musical Emporium', license: 'CC BY 3.0', origin: commons('Richard Strauss - Also Sprach Zarathustra - Phillip Milman - Lud and Schlatts Musical Emporium.wav') },
  },
  {
    kind: 'year', id: 'music-stars', text: 'In welchem Jahr spielte eine Kapelle diesen Marsch zum ersten Mal öffentlich?', year: 1897,
    fact: '„The Stars and Stripes Forever“ von John Philip Sousa. Er fiel ihm auf einem Schiff ein, am ersten Weihnachtstag.',
    source: wiki('The_Stars_and_Stripes_Forever'),
    sound: { file: 'music-stars.mp3', seconds: 14.1, author: 'United States Marine Band', license: 'Public domain', origin: commons('USMC stars stripes forever.ogg') },
  },
  {
    kind: 'year', id: 'music-entertainer', text: 'In welchem Jahr kam dieses Klavierstück heraus?', year: 1902,
    fact: '„The Entertainer“ von Scott Joplin. Durch den Film „Der Clou“ war es 1974 noch einmal ein Hit.',
    source: wiki('The_Entertainer_(rag)'),
    sound: { file: 'music-entertainer.mp3', seconds: 14.6, author: 'User:IE', license: 'Public domain', origin: commons('The Entertainer - Scott Joplin.ogg') },
  },
  {
    kind: 'year', id: 'music-charleston', text: 'In welchem Jahr hörte man das zum ersten Mal am Broadway?', year: 1923,
    fact: '„Charleston“ von James P. Johnson. Die Musik von Hafenarbeitern aus South Carolina brachte ihn darauf.',
    source: wiki('Charleston_(1923_song)'),
    sound: { file: 'music-charleston.mp3', seconds: 14.6, author: 'Arthur Gibbs and His Gang', license: 'Public domain', origin: commons('Arthur Gibbs and His Gang - Charleston.mp3') },
  },
];
