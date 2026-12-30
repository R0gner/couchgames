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
    fact: 'Rossini schrieb 39 Opern, „Wilhelm Tell“ war die letzte. Danach setzte er sich halb zur Ruhe.',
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
  'toccata': { file: 'music-toccata.mp3', seconds: 14.9, author: 'Ashtar Moïra', license: 'Public domain', origin: commons('Toccata et Fugue BWV565.ogg') },
  'jingle-bells': { file: 'music-jingle-bells.mp3', seconds: 14.9, author: 'NASA', license: 'Public domain', origin: commons('Gemini VI Jingle Bells.ogg') },
};
/** Played by ourselves, see tools/melodies.py: how many seconds each of them is long */
const own: Readonly<Record<string, number>> = {
  'korobeiniki': 14.0, 'cucaracha': 10.3, 'auld-lang-syne': 12.5, 'birthday': 14.5, 'silent-night': 11.7, 'lullaby': 15.0, 'cancan': 13.0, 'danube': 14.1, 'westminster': 14.7,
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
    fact: 'Bei der „Wassermusik“ von Händel saß der König in einem Boot. Rund 50 Musiker fuhren in einem zweiten nebenher.',
    source: wiki('Water_Music'), ...recording('hornpipe'),
  },
  {
    kind: 'sound', id: 'music-spring-title', about: 'music-spring', text: 'Welche der „Vier Jahreszeiten“ von Vivaldi ist das?', answer: 'Der Frühling',
    options: ['Der Frühling', 'Der Sommer', 'Der Herbst', 'Der Winter'],
    fact: 'Das ist „Der Frühling“. In den „Vier Jahreszeiten“ kommen auch summende Fliegen und betrunkene Tänzer vor.',
    source: wiki('The_Four_Seasons_(Vivaldi)'), ...recording('spring'),
  },
  {
    kind: 'sound', id: 'music-turkish-march-by', about: 'music-turkish-march', text: 'Wer hat das geschrieben?', answer: 'Wolfgang Amadeus Mozart',
    options: ['Wolfgang Amadeus Mozart', 'Ludwig van Beethoven', 'Joseph Haydn', 'Franz Schubert'],
    fact: 'Von der Sonate mit dem „Türkischen Marsch“ fand ein Bibliothekar in Budapest 2014 vier Seiten in Mozarts eigener Handschrift.',
    source: wiki('Piano_Sonata_No._11_(Mozart)'), ...recording('turkish-march'),
  },
  {
    kind: 'sound', id: 'music-fifth-code', about: 'music-fifth', text: 'Im Krieg sendete die BBC die ersten vier Töne. Welchem Zeichen ähneln sie?', answer: 'V, für den Sieg',
    options: ['V, für den Sieg', 'SOS, für Hilfe', 'E, für England', 'K, für den König'],
    fact: 'Kurz, kurz, kurz, lang ist im Morsealphabet ein V, wie „Victory“. Und V ist auch die römische Fünf: Es ist Beethovens Fünfte.',
    source: wiki('Symphony_No._5_(Beethoven)'), ...recording('fifth'),
  },
  {
    kind: 'sound', id: 'music-tell-title', about: 'music-tell', text: 'Zu welcher Oper gehört diese Musik?', answer: 'Wilhelm Tell',
    options: ['Wilhelm Tell', 'Carmen', 'Der Barbier von Sevilla', 'Die Zauberflöte'],
    fact: 'Bei der Ouvertüre zu „Wilhelm Tell“ denken viele an galoppierende Pferde. In der Oper kommt kein einziges vor.',
    source: wiki('William_Tell_Overture'), ...recording('tell'),
  },
  {
    kind: 'sound', id: 'music-tell-from', about: 'music-tell', text: 'Welcher Held ritt im Radio und im Fernsehen zu dieser Musik?', answer: 'Lone Ranger',
    options: ['Lone Ranger', 'Zorro', 'Robin Hood', 'Buffalo Bill'],
    fact: 'Ein alter Witz: Ein Intellektueller ist, wer die Ouvertüre zu „Wilhelm Tell“ hört und nicht an den Lone Ranger denkt.',
    source: wiki('William_Tell_Overture'), ...recording('tell'),
  },
  {
    kind: 'sound', id: 'music-radetzky-from', about: 'music-radetzky', text: 'Welches Konzert hört jedes Jahr mit diesem Marsch auf?', answer: 'Neujahrskonzert in Wien',
    options: ['Neujahrskonzert in Wien', 'Festspiele in Salzburg', 'Silvesterkonzert in Berlin', 'Last Night in London'],
    fact: 'Als Offiziere den „Radetzky-Marsch“ zum ersten Mal hörten, klatschten und stampften sie mit. Das Publikum in Wien klatscht bis heute.',
    source: wiki('Radetzky_March'), ...recording('radetzky'),
  },
  {
    kind: 'sound', id: 'music-radetzky-by', about: 'music-radetzky', text: 'Welcher Strauss hat das geschrieben?', answer: 'Johann Strauss, der Vater',
    options: ['Johann Strauss, der Vater', 'Johann Strauss, der Sohn', 'Josef Strauss', 'Richard Strauss'],
    fact: 'Der „Radetzky-Marsch“ gehört auch in Österreich ins Stadion: Man hört ihn, wenn die Nationalelf Fußball spielt.',
    source: wiki('Radetzky_March'), ...recording('radetzky'),
  },
  {
    kind: 'sound', id: 'music-aida-title', about: 'music-aida', text: 'Zu welcher Oper gehört dieser Marsch?', answer: 'Aida',
    options: ['Aida', 'Nabucco', 'Tosca', 'La Traviata'],
    fact: 'Zur Eröffnung des Suezkanals sollte Verdi eine Oper schreiben. Er sagte Nein. „Aida“ schrieb er erst danach.',
    source: wiki('Aida'), ...recording('aida'),
  },
  {
    kind: 'sound', id: 'music-mountain-king-title', about: 'music-mountain-king', text: 'Wohin führt diese Musik?', answer: 'Zum König der Trolle',
    options: ['Zum König der Trolle', 'Auf ein Geisterschiff', 'Zu einem Hexentanz', 'In die Höhle des Drachen'],
    fact: '„In der Halle des Bergkönigs“: Peer Gynt träumt sich zu den Trollen, und die rufen: „Schlachtet ihn!“',
    source: wiki('In_the_Hall_of_the_Mountain_King'), ...recording('mountain-king'),
  },
  {
    kind: 'sound', id: 'music-zarathustra-from', about: 'music-zarathustra', text: 'In welchem Film ist das die berühmteste Musik?', answer: '2001: Odyssee im Weltraum',
    options: ['2001: Odyssee im Weltraum', 'Krieg der Sterne', 'Planet der Affen', 'Apollo 13'],
    fact: 'Elvis Presley ließ sich in den 1970er Jahren mit „Also sprach Zarathustra“ auf die Bühne spielen.',
    source: wiki('Also_sprach_Zarathustra'), ...recording('zarathustra'),
  },
  {
    kind: 'sound', id: 'music-zarathustra-by', about: 'music-zarathustra', text: 'Wer hat das geschrieben?', answer: 'Richard Strauss',
    options: ['Richard Strauss', 'Johann Strauss', 'Richard Wagner', 'Gustav Mahler'],
    fact: 'Im britischen Fernsehen begleitete „Also sprach Zarathustra“ von Richard Strauss die Berichte über die Apollo-Flüge.',
    source: wiki('Also_sprach_Zarathustra'), ...recording('zarathustra'),
  },
  {
    kind: 'sound', id: 'music-stars-from', about: 'music-stars', text: 'Was bedeutete es früher im Zirkus, wenn die Kapelle plötzlich das spielte?', answer: 'Achtung, Gefahr!',
    options: ['Achtung, Gefahr!', 'Jetzt kommt die Pause', 'Ein Star ist im Publikum', 'Ein Tier ist krank'],
    fact: 'Bei „The Stars and Stripes Forever“ wusste jeder vom Zirkus Bescheid, und das Publikum bekam keine Angst.',
    source: wiki('The_Stars_and_Stripes_Forever'), ...recording('stars'),
  },
  {
    kind: 'sound', id: 'music-entertainer-from', about: 'music-entertainer', text: 'Durch welchen Film wurde das noch einmal berühmt?', answer: 'Der Clou',
    options: ['Der Clou', 'Der Pate', 'Casablanca', 'Manche mögen’s heiß'],
    fact: 'Der Film spielt 1936. Da war „The Entertainer“ von Scott Joplin schon über 30 Jahre alt.',
    source: wiki('The_Sting'), ...recording('entertainer'),
  },
  {
    kind: 'sound', id: 'music-charleston-title', about: 'music-charleston', text: 'Wie heißt der Tanz zu dieser Musik?', answer: 'Charleston',
    options: ['Charleston', 'Foxtrott', 'Tango', 'Quickstep'],
    fact: 'Der Charleston heißt nach einer Hafenstadt in South Carolina. Am beliebtesten war er nur rund ein Jahr lang, bis 1927.',
    source: wiki('Charleston_(dance)'), ...recording('charleston'),
  },
];

/** Pieces that are only asked with four answers. Everybody knows them from somewhere, although they are older than that. */
export const known: SoundQuestion[] = [
  {
    kind: 'sound', id: 'music-te-deum-from', about: 'music-te-deum', text: 'Woher kennen das viele?', answer: 'Eurovision im Fernsehen',
    options: ['Eurovision im Fernsehen', 'Olympische Spiele', 'Fußball-Weltmeisterschaft', 'Krönung in England'],
    fact: 'Das „Te Deum“ von Charpentier war lange vergessen. 1953 wurde es entdeckt, 1954 machte das Fernsehen es berühmt.',
    source: wiki('Te_Deum_(Charpentier)'), ...recording('te-deum'),
  },
  {
    kind: 'sound', id: 'music-zadok-from', about: 'music-zadok', text: 'Für welchen Wettkampf wurde daraus eine Hymne gemacht?', answer: 'Champions League',
    options: ['Champions League', 'Olympische Spiele', 'Tour de France', 'Tennis in Wimbledon'],
    fact: 'Bei der Krönung von 1727 sang der Chor „Zadok the Priest“ an der falschen Stelle. Ein anderes Lied hatte er ganz vergessen.',
    source: wiki('Zadok_the_Priest'), ...recording('zadok'),
  },
  {
    kind: 'sound', id: 'music-zadok-title', about: 'music-zadok', text: 'Wozu singt man das in England seit fast 300 Jahren?', answer: 'Zur Krönung',
    options: ['Zur Krönung', 'Zur königlichen Hochzeit', 'Zum Geburtstag des Königs', 'Zu Neujahr'],
    fact: 'Aus „Zadok the Priest“ von Händel wurde die Hymne der Champions League. Der Komponist gibt zu, dass er etwas geklaut hat.',
    source: wiki('UEFA_Champions_League_Anthem'), ...recording('zadok'),
  },
  {
    kind: 'sound', id: 'music-valkyries-from', about: 'music-valkyries', text: 'In welchem Film dröhnt das aus Hubschraubern?', answer: 'Apocalypse Now',
    options: ['Apocalypse Now', 'Top Gun', 'Stirb langsam', 'Rambo'],
    fact: 'Wagner wollte nicht, dass man den „Walkürenritt“ allein spielt, ohne die Oper. Das nannte er eine Indiskretion.',
    source: wiki('Ride_of_the_Valkyries'), ...recording('valkyries'),
  },
  {
    kind: 'sound', id: 'music-valkyries-title', about: 'music-valkyries', text: 'Wer reitet zu dieser Musik?', answer: 'Die Walküren',
    options: ['Die Walküren', 'Die Kosaken', 'Die Husaren', 'Der Erlkönig'],
    fact: 'In einem Trickfilm von 1957 jagt Elmer den Hasen Bugs Bunny und singt zum „Walkürenritt“: „Kill the wabbit!“',
    source: 'https://en.wikipedia.org/wiki/What%27s_Opera,_Doc%3F', ...recording('valkyries'),
  },
  {
    kind: 'sound', id: 'music-gladiators-from', about: 'music-gladiators', text: 'Woher kennen das viele?', answer: 'Aus dem Zirkus',
    options: ['Aus dem Zirkus', 'Vom Pferderennen', 'Vom Karneval in Rio', 'Vom Oktoberfest'],
    fact: 'Es heißt „Einzug der Gladiatoren“. In Amerika hieß es „Donner und Feuersbrünste“, und oft kamen dann die Clowns.',
    source: wiki('Entrance_of_the_Gladiators'), ...recording('gladiators'),
  },
  {
    kind: 'sound', id: 'music-gladiators-title', about: 'music-gladiators', text: 'Dem Titel nach: Wer marschiert hier ein?', answer: 'Gladiatoren',
    options: ['Gladiatoren', 'Clowns', 'Elefanten', 'Zinnsoldaten'],
    fact: 'Der Komponist Julius Fučík las einen Roman über das alte Rom. Danach nannte er seinen Marsch „Einzug der Gladiatoren“.',
    source: wiki('Entrance_of_the_Gladiators'), ...recording('gladiators'),
  },
  {
    kind: 'sound', id: 'music-bumblebee-title', about: 'music-bumblebee', text: 'Welches Insekt fliegt in diesem Stück?', answer: 'Eine Hummel',
    options: ['Eine Hummel', 'Eine Wespe', 'Eine Mücke', 'Eine Fliege'],
    fact: 'Im „Hummelflug“ fliegt eigentlich ein Prinz: Ein Zauberschwan hat ihn verwandelt, damit er seinen Vater besuchen kann.',
    source: wiki('Flight_of_the_Bumblebee'), ...recording('bumblebee'),
  },
  {
    kind: 'sound', id: 'music-elise-from', about: 'music-elise', text: 'In Taiwan hört man das auf der Straße. Wer kommt da?', answer: 'Die Müllabfuhr',
    options: ['Die Müllabfuhr', 'Der Eiswagen', 'Der Schulbus', 'Die Post'],
    fact: 'Statt „Für Elise“ spielen die Müllwagen in Taiwan manchmal auch kurze Lektionen in Englisch.',
    source: wiki('Waste_management_in_Taiwan'), ...recording('elise'),
  },
  {
    kind: 'sound', id: 'music-elise-title', about: 'music-elise', text: 'Für wen ist dieses Stück, nach seinem Titel?', answer: 'Für Elise',
    options: ['Für Elise', 'Für Clara', 'Für Luise', 'Für Sophie'],
    fact: 'Niemand weiß, wer Elise war. Vielleicht hat sich jemand verlesen, und Beethoven schrieb „Für Therese“.',
    source: wiki('F%C3%BCr_Elise'), ...recording('elise'),
  },
  {
    kind: 'sound', id: 'music-sugar-plum-title', about: 'music-sugar-plum', text: 'Zu welchem Ballett gehört diese Musik?', answer: 'Der Nussknacker',
    options: ['Der Nussknacker', 'Schwanensee', 'Dornröschen', 'Romeo und Julia'],
    fact: 'Der „Tanz der Zuckerfee“ von Tschaikowski war auch in einem Computerspiel zu hören: in „Tetris“ für das Nintendo NES.',
    source: wiki('Tetris'), ...recording('sugar-plum'),
  },
  {
    kind: 'sound', id: 'music-toccata-title', about: 'music-toccata', text: 'Wie heißt dieses Stück?', answer: 'Toccata und Fuge d-Moll',
    options: ['Toccata und Fuge d-Moll', 'Das Phantom der Oper', 'Der Zauberlehrling', 'Requiem von Mozart'],
    fact: 'Seit 1981 streiten sich Fachleute, ob die berühmte „Toccata“ überhaupt von Bach ist.',
    source: wiki('Toccata_and_Fugue_in_D_minor,_BWV_565'), ...recording('toccata'),
  },
  {
    kind: 'sound', id: 'music-jingle-bells-from', about: 'music-jingle-bells', text: 'Diese Aufnahme ist von 1965. Wo wurde da Musik gemacht?', answer: 'In einem Raumschiff',
    options: ['In einem Raumschiff', 'In einem U-Boot', 'Am Südpol', 'Auf dem Mount Everest'],
    fact: 'Zwei Astronauten meldeten kurz vor Weihnachten ein fremdes Flugobjekt. Dann spielten sie „Jingle Bells“ auf einer Mundharmonika.',
    source: wiki('Jingle_Bells'), ...recording('jingle-bells'),
  },
];

/** The same with our own recordings. The melodies belong to nobody any more. */
export const tunes: SoundQuestion[] = [
  {
    kind: 'sound', id: 'music-korobeiniki-from', about: 'music-korobeiniki', text: 'Woher kennen das viele?', answer: 'Tetris',
    options: ['Tetris', 'Super Mario', 'Pac-Man', 'Donkey Kong'],
    fact: 'Das ist „Korobeiniki“, ein altes russisches Lied: Ein Händler und ein Mädchen feilschen, und eigentlich flirten sie.',
    source: wiki('Korobeiniki'), ...recording('korobeiniki'),
  },
  {
    kind: 'sound', id: 'music-korobeiniki-country', about: 'music-korobeiniki', text: 'Aus welchem Land kommt dieses Volkslied?', answer: 'Russland',
    options: ['Russland', 'Griechenland', 'Ungarn', 'Finnland'],
    fact: 'Das allererste „Tetris“ war stumm. Das Volkslied „Korobeiniki“ kam erst in späteren Fassungen dazu.',
    source: wiki('Tetris'), ...recording('korobeiniki'),
  },
  {
    kind: 'sound', id: 'music-cucaracha-title', about: 'music-cucaracha', text: 'Von welchem Tier handelt dieses Lied?', answer: 'Von einer Kakerlake',
    options: ['Von einer Kakerlake', 'Von einem Esel', 'Von einem Huhn', 'Von einem Papagei'],
    fact: '„La Cucaracha“ heißt „Die Kakerlake“. Sie kann nicht mehr laufen, weil ihr zwei von sechs Beinen fehlen.',
    source: wiki('La_Cucaracha'), ...recording('cucaracha'),
  },
  {
    kind: 'sound', id: 'music-auld-lang-syne-from', about: 'music-auld-lang-syne', text: 'Wann singt man das in England und Amerika?', answer: 'An Silvester',
    options: ['An Silvester', 'Am Heiligabend', 'Bei Hochzeiten', 'Am Muttertag'],
    fact: 'In Japan sagt die Melodie von „Auld Lang Syne“ den Kunden: Das Kaufhaus macht gleich zu.',
    source: wiki('Auld_Lang_Syne'), ...recording('auld-lang-syne'),
  },
  {
    kind: 'sound', id: 'music-auld-lang-syne-country', about: 'music-auld-lang-syne', text: 'Aus welchem Land kommt dieses Lied?', answer: 'Schottland',
    options: ['Schottland', 'Irland', 'USA', 'Norwegen'],
    fact: 'In den Niederlanden singen Fußballfans zur Melodie von „Auld Lang Syne“, dass sie Oranje lieben.',
    source: wiki('Auld_Lang_Syne'), ...recording('auld-lang-syne'),
  },
  {
    kind: 'sound', id: 'music-birthday-title', about: 'music-birthday', text: 'Mit welchen Worten sang man dieses Lied zuerst?', answer: 'Guten Morgen, ihr alle',
    options: ['Guten Morgen, ihr alle', 'Gute Nacht, ihr alle', 'Frohe Weihnachten', 'Willkommen zu Hause'],
    fact: 'Für „Happy Birthday“ verlangte eine Firma lange Geld. 2016 willigte sie ein, 14 Millionen Dollar zurückzuzahlen.',
    source: wiki('Happy_Birthday_to_You'), ...recording('birthday'),
  },
  {
    kind: 'sound', id: 'music-silent-night-country', about: 'music-silent-night', text: 'Aus welchem Land kommt dieses Lied?', answer: 'Österreich',
    options: ['Österreich', 'Deutschland', 'Schweiz', 'England'],
    fact: '„Stille Nacht“ sangen 1818 zum ersten Mal ein Hilfspfarrer und ein Dorflehrer. Der Pfarrer spielte dazu Gitarre.',
    source: 'https://de.wikipedia.org/wiki/Stille_Nacht,_heilige_Nacht', ...recording('silent-night'),
  },
  {
    kind: 'sound', id: 'music-lullaby-by', about: 'music-lullaby', text: 'Wer hat dieses Schlaflied geschrieben?', answer: 'Johannes Brahms',
    options: ['Johannes Brahms', 'Franz Schubert', 'Robert Schumann', 'Wolfgang Amadeus Mozart'],
    fact: 'In „Guten Abend, gut’ Nacht“ versteckte Brahms ein anderes Lied. Das hatte ihm eine Jugendliebe früher vorgesungen.',
    source: wiki('Wiegenlied_(Brahms)'), ...recording('lullaby'),
  },
  {
    kind: 'sound', id: 'music-cancan-title', about: 'music-cancan', text: 'Welchen Tanz tanzt man dazu?', answer: 'Cancan',
    options: ['Cancan', 'Polka', 'Tarantella', 'Csárdás'],
    fact: 'Im „Karneval der Tiere“ von Saint-Saëns tanzen Schildkröten den Cancan von Offenbach, ganz langsam.',
    source: 'https://de.wikipedia.org/wiki/Cancan', ...recording('cancan'),
  },
  {
    kind: 'sound', id: 'music-cancan-by', about: 'music-cancan', text: 'Wer hat das geschrieben?', answer: 'Jacques Offenbach',
    options: ['Jacques Offenbach', 'Johann Strauss', 'Franz Lehár', 'Giuseppe Verdi'],
    fact: 'Zum Cancan wurde die Musik von Offenbach erst Jahrzehnte später, im Moulin Rouge. In seiner Operette tanzt man so in der Unterwelt.',
    source: wiki('Orpheus_in_the_Underworld'), ...recording('cancan'),
  },
  {
    kind: 'sound', id: 'music-danube-from', about: 'music-danube', text: 'Wann läuft das in Österreich auf allen Programmen im Radio?', answer: 'Zum Jahreswechsel',
    options: ['Zum Jahreswechsel', 'Am Nationalfeiertag', 'Am Ostersonntag', 'Am Muttertag'],
    fact: 'Kurz nach Mitternacht läuten die Glocken, dann kommt „An der schönen blauen Donau“, sogar im Jugendsender.',
    source: 'https://de.wikipedia.org/wiki/An_der_sch%C3%B6nen_blauen_Donau', ...recording('danube'),
  },
  {
    kind: 'sound', id: 'music-danube-by', about: 'music-danube', text: 'Wer hat das geschrieben?', answer: 'Johann Strauss',
    options: ['Johann Strauss', 'Johannes Brahms', 'Franz Lehár', 'Franz Schubert'],
    fact: 'Brahms schrieb die ersten Takte vom „Donauwalzer“ einmal auf einen Fächer, und dazu: „Leider nicht von Johannes Brahms“.',
    source: wiki('The_Blue_Danube'), ...recording('danube'),
  },
  {
    kind: 'sound', id: 'music-westminster-from', about: 'music-westminster', text: 'Wo schlägt die Uhr so?', answer: 'Big Ben in London',
    options: ['Big Ben in London', 'Notre-Dame in Paris', 'Petersdom in Rom', 'Rathaus in Prag'],
    fact: 'Dieser Glockenschlag wurde 1793 für eine Kirche in Cambridge geschrieben. Big Ben hat ihn erst später übernommen.',
    source: wiki('Westminster_Quarters'), ...recording('westminster'),
  },
  {
    kind: 'sound', id: 'music-westminster-japan', about: 'music-westminster', text: 'In Japan kennt fast jedes Kind diese Melodie. Woher?', answer: 'Aus der Schule',
    options: ['Aus der Schule', 'Vom Eiswagen', 'Aus dem Schwimmbad', 'Vom Zahnarzt'],
    fact: 'In Japan läutet so die Schulglocke. In Indonesien spielen die Bahnhöfe den Westminsterschlag, wenn ein Zug kommt.',
    source: wiki('Westminster_Quarters'), ...recording('westminster'),
  },
];
