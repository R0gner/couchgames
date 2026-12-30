import type { Recording, SoundQuestion, YearQuestion } from '../types';

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replaceAll(' ', '_'))}`;
const wiki = (page: string) => `https://en.wikipedia.org/wiki/${page}`;

/** Pieces that nearly everybody knows. Composition and recording are both free. The fact names the piece, because the answer is only a year. */
export const music: YearQuestion[] = [
  {
    kind: 'year', id: 'music-hornpipe', about: 'music-hornpipe', text: 'In welchem Jahr hörte ein König das zum ersten Mal, bei einer Bootsfahrt?', year: 1717,
    fact: 'Aus der „Wassermusik“ von Händel. Dem König gefiel sie so gut, dass er sie mindestens dreimal hören wollte.',
    source: wiki('Water_Music'),
    sound: { file: 'music-hornpipe.mp3', seconds: 14.9, author: 'United States Marine Band', license: 'Public domain', origin: commons("Handel's Water Music - 12. Alla hornpipe - Chamber Orchestra - United States Marine Band.opus") },
  },
  {
    kind: 'year', id: 'music-spring', about: 'music-spring', text: 'In welchem Jahr wurde diese Musik zum ersten Mal gedruckt?', year: 1725,
    fact: '„Der Frühling“ von Antonio Vivaldi. In den „Vier Jahreszeiten“ hört man auch Vögel und einen bellenden Hund.',
    source: wiki('The_Four_Seasons_(Vivaldi)'),
    sound: { file: 'music-spring.mp3', seconds: 15.0, author: 'John Harrison, Wichita State University Chamber Players', license: 'CC BY-SA 4.0', origin: commons('Vivaldi - Four Seasons 1 Spring mvt 1 Allegro - John Harrison violin.oga') },
  },
  {
    kind: 'year', id: 'music-turkish-march', about: 'music-turkish-march', text: 'Seit welchem Jahr kann man die Noten zu diesem Stück kaufen?', year: 1784,
    fact: 'Der „Türkische Marsch“ von Mozart. Er macht die Kapellen türkischer Soldaten nach.',
    source: wiki('Piano_Sonata_No._11_(Mozart)'),
    sound: { file: 'music-turkish-march.mp3', seconds: 14.9, author: 'Bernd Krueger', license: 'CC BY-SA 3.0 de', origin: commons('Mozart - Piano Sonata No. 11 in A major - III. Allegro (Turkish March).ogg') },
  },
  {
    kind: 'year', id: 'music-fifth', about: 'music-fifth', text: 'In welchem Jahr hörte ein Publikum das zum ersten Mal?', year: 1808,
    fact: 'Die Fünfte von Beethoven. Das Konzert dauerte über vier Stunden, und im Saal war es eiskalt.',
    source: wiki('Symphony_No._5_(Beethoven)'),
    sound: { file: 'music-fifth.mp3', seconds: 14.9, author: 'Skidmore College Orchestra / Musopen', license: 'Public domain', origin: commons('Ludwig van Beethoven - symphony no. 5 in c minor, op. 67 - i. allegro con brio.ogg') },
  },
  {
    kind: 'year', id: 'music-tell', about: 'music-tell', text: 'In welchem Jahr wurde die Oper zu dieser Ouvertüre zum ersten Mal gespielt?', year: 1829,
    fact: 'Die Ouvertüre zu „Wilhelm Tell“ von Rossini. Es war die letzte seiner 39 Opern, danach setzte er sich halb zur Ruhe.',
    source: wiki('William_Tell_Overture'),
    sound: { file: 'music-tell.mp3', seconds: 14.7, author: 'United States Marine Band', license: 'Public domain', origin: commons('Gioachino Rossini, William Tell Overture (military band version, 2000).ogg') },
  },
  {
    kind: 'year', id: 'music-radetzky', about: 'music-radetzky', text: 'In welchem Jahr wurde dieser Marsch zum ersten Mal gespielt?', year: 1848,
    fact: 'Der „Radetzky-Marsch“ von Johann Strauss, dem Vater. Das Publikum rief so laut nach ihm, dass er noch zweimal gespielt wurde.',
    source: 'https://museodolom.it/museo/item/88',
    sound: { file: 'music-radetzky.mp3', seconds: 11.0, author: 'United States Marine Band', license: 'Public domain', origin: commons('USMC Band - Radetzky March.mp3') },
  },
  {
    kind: 'year', id: 'music-aida', about: 'music-aida', text: 'In welchem Jahr wurde die Oper mit diesem Marsch zum ersten Mal gespielt?', year: 1871,
    fact: 'Der Triumphmarsch aus „Aida“ von Giuseppe Verdi. Die erste Aufführung war in Kairo, im Land der Pharaonen.',
    source: wiki('Aida'),
    sound: { file: 'music-aida.mp3', seconds: 14.4, author: 'United States Marine Band', license: 'Public domain', origin: commons('Aida-Trompeten.ogg') },
  },
  {
    kind: 'year', id: 'music-mountain-king', about: 'music-mountain-king', text: 'In welchem Jahr erklang diese Musik zum ersten Mal, zu einem Theaterstück?', year: 1876,
    fact: '„In der Halle des Bergkönigs“ von Edvard Grieg. Er selbst schrieb, das Stück klinge nach Kuhfladen.',
    source: 'https://de.wikipedia.org/wiki/In_der_Halle_des_Bergk%C3%B6nigs',
    sound: { file: 'music-mountain-king.mp3', seconds: 14.9, author: 'Musopen Symphony', license: 'Public domain', origin: commons('Grieg - Peer Gynt Suite No. 1, Op. 46 - IV. In the Hall of the Mountain King (Musopen Symphony).flac') },
  },
  {
    kind: 'year', id: 'music-zarathustra', about: 'music-zarathustra', text: 'In welchem Jahr wurde das zum ersten Mal gespielt?', year: 1896,
    fact: '„Also sprach Zarathustra“ von Richard Strauss. Der Film „2001: Odyssee im Weltraum“ machte es 1968 berühmt.',
    source: wiki('Also_sprach_Zarathustra'),
    sound: { file: 'music-zarathustra.mp3', seconds: 14.9, author: 'Philip Milman, Lud and Schlatts Musical Emporium', license: 'CC BY 3.0', origin: commons('Richard Strauss - Also Sprach Zarathustra - Phillip Milman - Lud and Schlatts Musical Emporium.wav') },
  },
  {
    kind: 'year', id: 'music-stars', about: 'music-stars', text: 'In welchem Jahr spielte eine Kapelle diesen Marsch zum ersten Mal öffentlich?', year: 1897,
    fact: '„The Stars and Stripes Forever“ von John Philip Sousa. Er fiel ihm auf einem Schiff ein, am ersten Weihnachtstag.',
    source: wiki('The_Stars_and_Stripes_Forever'),
    sound: { file: 'music-stars.mp3', seconds: 14.1, author: 'United States Marine Band', license: 'Public domain', origin: commons('USMC stars stripes forever.ogg') },
  },
  {
    kind: 'year', id: 'music-entertainer', about: 'music-entertainer', text: 'In welchem Jahr kam dieses Klavierstück heraus?', year: 1902,
    fact: '„The Entertainer“ von Scott Joplin. Durch den Film „Der Clou“ war es 1974 noch einmal ein Hit.',
    source: wiki('The_Entertainer_(rag)'),
    sound: { file: 'music-entertainer.mp3', seconds: 14.6, author: 'User:IE', license: 'Public domain', origin: commons('The Entertainer - Scott Joplin.ogg') },
  },
  {
    kind: 'year', id: 'music-charleston', about: 'music-charleston', text: 'In welchem Jahr hörte man das zum ersten Mal am Broadway?', year: 1923,
    fact: '„Charleston“ von James P. Johnson. Die Musik von Hafenarbeitern aus South Carolina brachte ihn darauf.',
    source: wiki('Charleston_(1923_song)'),
    sound: { file: 'music-charleston.mp3', seconds: 14.6, author: 'Arthur Gibbs and His Gang', license: 'Public domain', origin: commons('Arthur Gibbs and His Gang - Charleston.mp3') },
  },
];

/** The other recordings, those above are used again */
const more: Readonly<Record<string, Recording>> = {
  'te-deum': { file: 'music-te-deum.mp3', seconds: 14.9, author: 'Ian Dollins / Musopen', license: 'CC0', origin: commons("Charpentier, Te Deum (Prelude).ogg") },
  'zadok': { file: 'music-zadok.mp3', seconds: 14.9, author: 'St Matthew’s Concert Choir, Damien Giromella', license: 'CC BY 3.0', origin: commons("Handel - Zadok the Priest, HWV 258 (St Matthew's Concert Choir, Giromella).oga") },
  'valkyries': { file: 'music-valkyries.mp3', seconds: 14.9, author: 'Philip Milman, Lud and Schlatts Musical Emporium', license: 'CC BY 3.0', origin: commons('Ride of the Valkyries.ogg') },
  'gladiators': { file: 'music-gladiators.mp3', seconds: 14.9, author: 'United States Marine Band', license: 'Public domain', origin: commons('Julius Fučík\'s "Entrance of the Gladiators", performed by the U.S. Marine Band.oga') },
  'bumblebee': { file: 'music-bumblebee.mp3', seconds: 13.5, author: 'United States Army Band', license: 'Public domain', origin: commons('Rimsky-Korsakov - flight of the bumblebee.oga') },
  'elise': { file: 'music-elise.mp3', seconds: 14.9, author: 'Sebion7125', license: 'CC BY-SA 3.0', origin: commons('Fur Elise.ogg') },
  'sugar-plum': { file: 'music-sugar-plum.mp3', seconds: 14.9, author: 'Kevin MacLeod', license: 'CC BY 3.0', origin: commons('Dance of the Sugar Plum Fairies (ISRC USUAN1100270).oga') },
  'jingle-bells': { file: 'music-jingle-bells.mp3', seconds: 14.9, author: 'NASA', license: 'Public domain', origin: commons('Gemini VI Jingle Bells.ogg') },
};
/** Played by ourselves, see tools/melodies.py: how many seconds each of them is long */
const own: Readonly<Record<string, number>> = {
  'korobeiniki': 14.0, 'cucaracha': 10.3, 'auld-lang-syne': 12.5, 'birthday': 14.5, 'silent-night': 11.7, 'lullaby': 15.0, 'cancan': 13.0, 'danube': 14.1, 'toccata': 14.8, 'westminster': 14.7,
};

function recording(piece: string): Recording {
  const seconds = own[piece];
  if (seconds) return { file: `tune-${piece}.mp3`, seconds, author: 'Couchgames', license: 'CC0', origin: 'https://github.com/R0gner/couchgames/blob/main/tools/melodies.py' };
  return more[piece] ?? music.find((q) => q.id === `music-${piece}`)!.sound!;
}

/** The same pieces, asked in other ways: what is it called, who wrote it, where does everybody know it from? The fact is another one than above. */
export const pieces: SoundQuestion[] = [
  {
    kind: 'sound', id: 'music-hornpipe-by', about: 'music-hornpipe', text: 'Wer hat das geschrieben?', answer: 'Georg Friedrich Händel',
    options: ['Georg Friedrich Händel', 'Johann Sebastian Bach', 'Antonio Vivaldi', 'Georg Philipp Telemann'],
    fact: 'Aus der „Wassermusik“. Der König saß in einem Boot, und rund 50 Musiker fuhren in einem anderen nebenher.',
    source: wiki('Water_Music'), ...recording('hornpipe'),
  },
  {
    kind: 'sound', id: 'music-spring-title', about: 'music-spring', text: 'Welche der „Vier Jahreszeiten“ von Vivaldi ist das?', answer: 'Der Frühling',
    options: ['Der Frühling', 'Der Sommer', 'Der Herbst', 'Der Winter'],
    fact: 'Zu jeder Jahreszeit gibt es ein Konzert. In den anderen hört man summende Fliegen, betrunkene Tänzer und eine Jagd.',
    source: wiki('The_Four_Seasons_(Vivaldi)'), ...recording('spring'),
  },
  {
    kind: 'sound', id: 'music-turkish-march-by', about: 'music-turkish-march', text: 'Wer hat das geschrieben?', answer: 'Wolfgang Amadeus Mozart',
    options: ['Wolfgang Amadeus Mozart', 'Ludwig van Beethoven', 'Joseph Haydn', 'Franz Schubert'],
    fact: 'Der „Türkische Marsch“. Vier Seiten der Sonate in Mozarts eigener Handschrift fand ein Bibliothekar erst 2014 in Budapest.',
    source: wiki('Piano_Sonata_No._11_(Mozart)'), ...recording('turkish-march'),
  },
  {
    kind: 'sound', id: 'music-fifth-code', about: 'music-fifth', text: 'Im Zweiten Weltkrieg sendete die BBC die ersten vier Töne. Welches Morsezeichen ist das?', answer: 'V wie Victory',
    options: ['V wie Victory', 'SOS', 'E wie England', 'K wie King'],
    fact: 'Die Fünfte von Beethoven. Kurz, kurz, kurz, lang ist im Morsealphabet ein V. Und V ist auch die römische Fünf.',
    source: wiki('Symphony_No._5_(Beethoven)'), ...recording('fifth'),
  },
  {
    kind: 'sound', id: 'music-tell-title', about: 'music-tell', text: 'Zu welcher Oper gehört diese Musik?', answer: 'Wilhelm Tell',
    options: ['Wilhelm Tell', 'Carmen', 'Der Barbier von Sevilla', 'Die Zauberflöte'],
    fact: 'Die Ouvertüre von Rossini. Viele denken dabei an galoppierende Pferde, aber in der ganzen Oper kommt kein einziges vor.',
    source: wiki('William_Tell_Overture'), ...recording('tell'),
  },
  {
    kind: 'sound', id: 'music-tell-from', about: 'music-tell', text: 'Welcher Held ritt im Radio und im Fernsehen zu dieser Musik?', answer: 'Lone Ranger',
    options: ['Lone Ranger', 'Zorro', 'Robin Hood', 'Buffalo Bill'],
    fact: 'Die Ouvertüre zu „Wilhelm Tell“ von Rossini. Gemeint waren Schweizer Soldaten, die ihre Heimat befreien, und kein Cowboy.',
    source: wiki('William_Tell_Overture'), ...recording('tell'),
  },
  {
    kind: 'sound', id: 'music-radetzky-from', about: 'music-radetzky', text: 'Welches Konzert endet nach alter Tradition mit diesem Marsch?', answer: 'Neujahrskonzert in Wien',
    options: ['Neujahrskonzert in Wien', 'Festspiele in Salzburg', 'Silvesterkonzert in Berlin', 'Last Night in London'],
    fact: 'Der „Radetzky-Marsch“ von Johann Strauss, dem Vater. Schon die ersten Offiziere, die ihn hörten, klatschten und stampften mit.',
    source: wiki('Radetzky_March'), ...recording('radetzky'),
  },
  {
    kind: 'sound', id: 'music-radetzky-by', about: 'music-radetzky', text: 'Welcher Strauss hat das geschrieben?', answer: 'Johann Strauss, der Vater',
    options: ['Johann Strauss, der Vater', 'Johann Strauss, der Sohn', 'Josef Strauss', 'Richard Strauss'],
    fact: 'Der „Radetzky-Marsch“. Er ist seit 1896 auch der Marsch einer Militärschule in Chile.',
    source: wiki('Radetzky_March'), ...recording('radetzky'),
  },
  {
    kind: 'sound', id: 'music-aida-title', about: 'music-aida', text: 'Zu welcher Oper gehört dieser Marsch?', answer: 'Aida',
    options: ['Aida', 'Nabucco', 'Tosca', 'La Traviata'],
    fact: 'Der Triumphmarsch von Verdi. Er sollte eine Oper zur Eröffnung des Suezkanals schreiben und sagte Nein. „Aida“ kam erst danach.',
    source: wiki('Aida'), ...recording('aida'),
  },
  {
    kind: 'sound', id: 'music-mountain-king-title', about: 'music-mountain-king', text: 'Peer Gynt träumt sich mit dieser Musik an einen unheimlichen Ort. Wohin?', answer: 'Zum König der Trolle',
    options: ['Zum König der Trolle', 'Auf ein Geisterschiff', 'Zu einem Hexentanz', 'In die Höhle des Drachen'],
    fact: '„In der Halle des Bergkönigs“ von Edvard Grieg. Im Theaterstück wollen die Trolle Peer Gynt ans Leben und rufen: „Schlachtet ihn!“',
    source: wiki('In_the_Hall_of_the_Mountain_King'), ...recording('mountain-king'),
  },
  {
    kind: 'sound', id: 'music-zarathustra-from', about: 'music-zarathustra', text: 'In welchem Film ist das die berühmteste Musik?', answer: '2001: Odyssee im Weltraum',
    options: ['2001: Odyssee im Weltraum', 'Krieg der Sterne', 'Planet der Affen', 'Apollo 13'],
    fact: '„Also sprach Zarathustra“ von Richard Strauss. In den 1970er Jahren ließ sich Elvis Presley damit auf die Bühne spielen.',
    source: wiki('Also_sprach_Zarathustra'), ...recording('zarathustra'),
  },
  {
    kind: 'sound', id: 'music-zarathustra-by', about: 'music-zarathustra', text: 'Wer hat das geschrieben?', answer: 'Richard Strauss',
    options: ['Richard Strauss', 'Johann Strauss', 'Richard Wagner', 'Gustav Mahler'],
    fact: '„Also sprach Zarathustra“. Im britischen Fernsehen lief es zu den Berichten über die Apollo-Flüge.',
    source: wiki('Also_sprach_Zarathustra'), ...recording('zarathustra'),
  },
  {
    kind: 'sound', id: 'music-stars-from', about: 'music-stars', text: 'Was hieß es früher im Zirkus in Amerika, wenn die Kapelle plötzlich das spielte?', answer: 'Achtung, Gefahr!',
    options: ['Achtung, Gefahr!', 'Jetzt kommt die Pause', 'Ein Star ist im Publikum', 'Ein Tier ist krank'],
    fact: '„The Stars and Stripes Forever“ von John Philip Sousa. So wussten die Zirkusleute Bescheid, ohne das Publikum zu erschrecken.',
    source: wiki('The_Stars_and_Stripes_Forever'), ...recording('stars'),
  },
  {
    kind: 'sound', id: 'music-entertainer-from', about: 'music-entertainer', text: 'Durch welchen Film wurde das noch einmal berühmt?', answer: 'Der Clou',
    options: ['Der Clou', 'Der Pate', 'Casablanca', 'Manche mögen’s heiß'],
    fact: '„The Entertainer“ von Scott Joplin. Seit dem Film locken in Amerika viele Eiswagen damit ihre Kunden an.',
    source: wiki('The_Entertainer_(rag)'), ...recording('entertainer'),
  },
  {
    kind: 'sound', id: 'music-charleston-title', about: 'music-charleston', text: 'Wie heißt der Tanz zu dieser Musik?', answer: 'Charleston',
    options: ['Charleston', 'Foxtrott', 'Tango', 'Quickstep'],
    fact: 'Von James P. Johnson. Der Tanz heißt nach einer Hafenstadt. Am beliebtesten war er nur rund ein Jahr lang, bis 1927.',
    source: wiki('Charleston_(dance)'), ...recording('charleston'),
  },
];

/** Pieces that are only asked with four answers. Everybody knows them from somewhere, although they are older than that. */
export const known: SoundQuestion[] = [
  {
    kind: 'sound', id: 'music-te-deum-from', about: 'music-te-deum', text: 'Woher kennen das viele?', answer: 'Eurovision im Fernsehen',
    options: ['Eurovision im Fernsehen', 'Olympische Spiele', 'Fußball-Weltmeisterschaft', 'Krönung in England'],
    fact: 'Das „Te Deum“ von Marc-Antoine Charpentier. Erst 1953 wurde es wiederentdeckt, und schon 1954 kam es ins Fernsehen.',
    source: wiki('Te_Deum_(Charpentier)'), ...recording('te-deum'),
  },
  {
    kind: 'sound', id: 'music-zadok-from', about: 'music-zadok', text: 'Für welchen Wettkampf wurde daraus eine Hymne gemacht?', answer: 'Champions League',
    options: ['Champions League', 'Olympische Spiele', 'Tour de France', 'Tennis in Wimbledon'],
    fact: '„Zadok the Priest“ von Händel. Bei der Krönung 1727 sang der Chor es an der falschen Stelle und vergaß ein anderes Lied ganz.',
    source: wiki('Zadok_the_Priest'), ...recording('zadok'),
  },
  {
    kind: 'sound', id: 'music-zadok-title', about: 'music-zadok', text: 'Wozu singt man das in England seit fast 300 Jahren?', answer: 'Zur Krönung',
    options: ['Zur Krönung', 'Zur königlichen Hochzeit', 'Zum Geburtstag des Königs', 'Zu Neujahr'],
    fact: '„Zadok the Priest“ von Händel. Daraus wurde die Hymne der Champions League. Ihr Komponist gibt zu, dass er etwas geklaut hat.',
    source: wiki('UEFA_Champions_League_Anthem'), ...recording('zadok'),
  },
  {
    kind: 'sound', id: 'music-valkyries-from', about: 'music-valkyries', text: 'In welchem Film dröhnt das aus Hubschraubern?', answer: 'Apocalypse Now',
    options: ['Apocalypse Now', 'Top Gun', 'Stirb langsam', 'Rambo'],
    fact: 'Der „Walkürenritt“ von Richard Wagner. Er verbot, ihn allein zu spielen, ohne die Oper: Das sei eine Indiskretion.',
    source: wiki('Ride_of_the_Valkyries'), ...recording('valkyries'),
  },
  {
    kind: 'sound', id: 'music-valkyries-title', about: 'music-valkyries', text: 'Wer reitet zu dieser Musik?', answer: 'Die Walküren',
    options: ['Die Walküren', 'Die Kosaken', 'Die Husaren', 'Der Erlkönig'],
    fact: 'Der „Walkürenritt“ von Richard Wagner. In einem Trickfilm von 1957 jagt Elmer dazu Bugs Bunny und singt: „Kill the wabbit!“',
    source: 'https://en.wikipedia.org/wiki/What%27s_Opera,_Doc%3F', ...recording('valkyries'),
  },
  {
    kind: 'sound', id: 'music-gladiators-title', about: 'music-gladiators', text: 'Dem Titel nach: Wer marschiert hier ein?', answer: 'Gladiatoren',
    options: ['Gladiatoren', 'Clowns', 'Elefanten', 'Zinnsoldaten'],
    fact: '„Einzug der Gladiatoren“ von Julius Fučík, nach einem Roman über das alte Rom. Berühmt wurde der Marsch im Zirkus, mit den Clowns.',
    source: wiki('Entrance_of_the_Gladiators'), ...recording('gladiators'),
  },
  {
    kind: 'sound', id: 'music-bumblebee-title', about: 'music-bumblebee', text: 'Welches Insekt fliegt in diesem Stück?', answer: 'Eine Hummel',
    options: ['Eine Hummel', 'Eine Wespe', 'Eine Mücke', 'Eine Fliege'],
    fact: 'Der „Hummelflug“ von Rimski-Korsakow. Die Hummel ist ein Prinz: Ein Schwan hat ihn verzaubert, damit er zu seinem Vater kann.',
    source: wiki('Flight_of_the_Bumblebee'), ...recording('bumblebee'),
  },
  {
    kind: 'sound', id: 'music-elise-from', about: 'music-elise', text: 'In Taiwan hört man das auf der Straße. Wer kommt da?', answer: 'Die Müllabfuhr',
    options: ['Die Müllabfuhr', 'Der Eiswagen', 'Der Schulbus', 'Die Post'],
    fact: '„Für Elise“ von Beethoven. Manchmal spielen die Müllwagen in Taiwan stattdessen kurze Lektionen in Englisch.',
    source: wiki('Waste_management_in_Taiwan'), ...recording('elise'),
  },
  {
    kind: 'sound', id: 'music-sugar-plum-title', about: 'music-sugar-plum', text: 'Zu welchem Ballett gehört diese Musik?', answer: 'Der Nussknacker',
    options: ['Der Nussknacker', 'Schwanensee', 'Dornröschen', 'Romeo und Julia'],
    fact: 'Der „Tanz der Zuckerfee“ von Tschaikowski. Das neue Instrument, die Celesta, hielt er geheim, damit ihm niemand zuvorkommt.',
    source: 'https://www.classical-music.com/features/works/the-nutcracker', ...recording('sugar-plum'),
  },
  {
    kind: 'sound', id: 'music-toccata-title', about: 'music-toccata', text: 'Wie heißt dieses Stück?', answer: 'Toccata und Fuge d-Moll',
    options: ['Toccata und Fuge d-Moll', 'Das Phantom der Oper', 'Der Zauberlehrling', 'Requiem von Mozart'],
    fact: 'Von Johann Sebastian Bach, oder doch nicht? Seit 1981 streiten sich Fachleute. Eine Handschrift von ihm selbst gibt es nicht.',
    source: wiki('Toccata_and_Fugue_in_D_minor,_BWV_565'), ...recording('toccata'),
  },
  {
    kind: 'sound', id: 'music-jingle-bells-from', about: 'music-jingle-bells', text: 'Diese Aufnahme ist von 1965. Wo spielte da jemand Mundharmonika?', answer: 'In einem Raumschiff',
    options: ['In einem Raumschiff', 'In einem U-Boot', 'Am Südpol', 'Auf dem Mount Everest'],
    fact: '„Jingle Bells“ von James Lord Pierpont. Vorher meldeten die zwei Astronauten zum Spaß ein fremdes Flugobjekt.',
    source: wiki('Jingle_Bells'), ...recording('jingle-bells'),
  },
];

/** The same with our own recordings. The melodies belong to nobody any more. */
export const tunes: SoundQuestion[] = [
  {
    kind: 'sound', id: 'music-korobeiniki-from', about: 'music-korobeiniki', text: 'Woher kennen das viele?', answer: 'Tetris',
    options: ['Tetris', 'Super Mario', 'Pac-Man', 'Donkey Kong'],
    fact: '„Korobeiniki“, ein russisches Volkslied. Ein Händler und ein Mädchen feilschen, und eigentlich flirten sie.',
    source: wiki('Korobeiniki'), ...recording('korobeiniki'),
  },
  {
    kind: 'sound', id: 'music-korobeiniki-country', about: 'music-korobeiniki', text: 'Aus welchem Land kommt dieses Volkslied?', answer: 'Russland',
    options: ['Russland', 'Griechenland', 'Ungarn', 'Finnland'],
    fact: '„Korobeiniki“, bekannt aus „Tetris“. Das allererste „Tetris“ hatte noch gar keine Musik.',
    source: wiki('Tetris'), ...recording('korobeiniki'),
  },
  {
    kind: 'sound', id: 'music-cucaracha-title', about: 'music-cucaracha', text: 'Von welchem Tier handelt dieses Lied?', answer: 'Von einer Kakerlake',
    options: ['Von einer Kakerlake', 'Von einem Esel', 'Von einem Huhn', 'Von einem Papagei'],
    fact: '„La Cucaracha“, ein altes Volkslied. Das Tier kann nicht mehr laufen, weil ihm zwei von sechs Beinen fehlen.',
    source: wiki('La_Cucaracha'), ...recording('cucaracha'),
  },
  {
    kind: 'sound', id: 'music-auld-lang-syne-from', about: 'music-auld-lang-syne', text: 'Wann singt man das in England und Amerika?', answer: 'An Silvester',
    options: ['An Silvester', 'Am Heiligabend', 'Am Valentinstag', 'Am Muttertag'],
    fact: '„Auld Lang Syne“, ein altes Lied aus Schottland. In Japan sagt die Melodie den Kunden: Das Kaufhaus macht gleich zu.',
    source: wiki('Auld_Lang_Syne'), ...recording('auld-lang-syne'),
  },
  {
    kind: 'sound', id: 'music-auld-lang-syne-country', about: 'music-auld-lang-syne', text: 'Aus welchem Land kommt dieses Lied?', answer: 'Schottland',
    options: ['Schottland', 'Irland', 'USA', 'Norwegen'],
    fact: '„Auld Lang Syne“, mit einem Text von Robert Burns. In den Niederlanden wurde daraus ein Fußball-Lied: „Wir lieben Oranje“.',
    source: wiki('Auld_Lang_Syne'), ...recording('auld-lang-syne'),
  },
  {
    kind: 'sound', id: 'music-birthday-title', about: 'music-birthday', text: 'Mit welchen Worten sang man dieses Lied zuerst?', answer: 'Guten Morgen, ihr alle',
    options: ['Guten Morgen, ihr alle', 'Gute Nacht, ihr alle', 'Frohe Weihnachten', 'Willkommen zu Hause'],
    fact: '„Happy Birthday“, wohl von zwei Schwestern. Eine Firma verlangte lange Geld dafür und musste 14 Millionen Dollar zurückzahlen.',
    source: wiki('Happy_Birthday_to_You'), ...recording('birthday'),
  },
  {
    kind: 'sound', id: 'music-silent-night-country', about: 'music-silent-night', text: 'Aus welchem Land kommt dieses Lied?', answer: 'Österreich',
    options: ['Österreich', 'Deutschland', 'Schweiz', 'England'],
    fact: '„Stille Nacht“ von Franz Xaver Gruber. 1818 sang er es zuerst, zusammen mit einem Hilfspfarrer, der dazu Gitarre spielte.',
    source: 'https://de.wikipedia.org/wiki/Stille_Nacht,_heilige_Nacht', ...recording('silent-night'),
  },
  {
    kind: 'sound', id: 'music-lullaby-by', about: 'music-lullaby', text: 'Wer hat dieses Schlaflied geschrieben?', answer: 'Johannes Brahms',
    options: ['Johannes Brahms', 'Franz Schubert', 'Robert Schumann', 'Wolfgang Amadeus Mozart'],
    fact: '„Guten Abend, gut’ Nacht“. Brahms versteckte darin ein anderes Lied. Das hatte ihm eine Jugendliebe früher vorgesungen.',
    source: wiki('Wiegenlied_(Brahms)'), ...recording('lullaby'),
  },
  {
    kind: 'sound', id: 'music-cancan-animal', about: 'music-cancan', text: 'Im „Karneval der Tiere“ spielt man das ganz langsam. Für welches Tier?', answer: 'Die Schildkröte',
    options: ['Die Schildkröte', 'Der Elefant', 'Das Känguru', 'Der Schwan'],
    fact: 'Der „Cancan“ von Jacques Offenbach. Saint-Saëns machte daraus einen Witz und verbot, ihn zu seinen Lebzeiten öffentlich zu spielen.',
    source: wiki('The_Carnival_of_the_Animals'), ...recording('cancan'),
  },
  {
    kind: 'sound', id: 'music-cancan-by', about: 'music-cancan', text: 'Wer hat das geschrieben?', answer: 'Jacques Offenbach',
    options: ['Jacques Offenbach', 'Johann Strauss', 'Franz Lehár', 'Giuseppe Verdi'],
    fact: 'Aus „Orpheus in der Unterwelt“. Der Cancan im Moulin Rouge wurde daraus erst rund 15 Jahre nach dem Tod von Offenbach.',
    source: wiki('Orpheus_in_the_Underworld'), ...recording('cancan'),
  },
  {
    kind: 'sound', id: 'music-danube-from', about: 'music-danube', text: 'Wann läuft das in Österreich auf allen Radiosendern des ORF?', answer: 'Zum Jahreswechsel',
    options: ['Zum Jahreswechsel', 'Am Nationalfeiertag', 'Am Ostersonntag', 'Am Muttertag'],
    fact: '„An der schönen blauen Donau“ von Johann Strauss. Vorher läutet eine große Glocke in Wien. Sogar der Jugendsender macht mit.',
    source: 'https://de.wikipedia.org/wiki/An_der_sch%C3%B6nen_blauen_Donau', ...recording('danube'),
  },
  {
    kind: 'sound', id: 'music-danube-envy', about: 'music-danube', text: 'Ein berühmter Komponist bedauerte, dass dieser Walzer nicht von ihm ist. Wer?', answer: 'Johannes Brahms',
    options: ['Johannes Brahms', 'Richard Wagner', 'Giuseppe Verdi', 'Franz Liszt'],
    fact: '„An der schönen blauen Donau“ von Johann Strauss. Brahms schrieb die Noten auf einen Fächer und dazu: „Leider nicht von Johannes Brahms“.',
    source: wiki('The_Blue_Danube'), ...recording('danube'),
  },
  {
    kind: 'sound', id: 'music-westminster-from', about: 'music-westminster', text: 'Wo schlägt die Uhr so?', answer: 'Big Ben in London',
    options: ['Big Ben in London', 'Notre-Dame in Paris', 'Petersdom in Rom', 'Rathaus in Prag'],
    fact: 'Der Westminsterschlag. Geschrieben wurde er 1793 für eine Kirche in Cambridge, Big Ben hat ihn erst später übernommen.',
    source: wiki('Westminster_Quarters'), ...recording('westminster'),
  },
  {
    kind: 'sound', id: 'music-westminster-japan', about: 'music-westminster', text: 'In Japan kennt fast jedes Kind diese Melodie. Woher?', answer: 'Aus der Schule',
    options: ['Aus der Schule', 'Vom Eiswagen', 'Aus dem Schwimmbad', 'Vom Zahnarzt'],
    fact: 'Der Westminsterschlag, bekannt von Big Ben. In Indonesien spielen ihn die Bahnhöfe, bis der Zug abfährt, manchmal 15 Minuten lang.',
    source: wiki('Westminster_Quarters'), ...recording('westminster'),
  },
];
