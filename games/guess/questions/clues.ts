import type { YearQuestion } from '../types';

const wiki = (page: string) => `https://de.wikipedia.org/wiki/${encodeURI(page)}`;

/** Three things from the same calendar year. `source` proves the first of them, the lines with "also" the other two and the fact. */
export const clues: YearQuestion[] = [
  // also: https://de.wikipedia.org/wiki/Sturm_auf_die_Bastille https://de.wikipedia.org/wiki/George_Washington
  {
    kind: 'year', id: 'clues-bounty', year: 1789,
    text: 'Auf der Bounty wird gemeutert, in Paris die Bastille gestürmt, und die USA bekommen ihren ersten Präsidenten. Welches Jahr war das?',
    fact: 'Kapitän Bligh und 18 Männer mussten in ein kleines Boot. Sie kamen damit noch 6500 Kilometer weit.',
    source: 'https://en.wikipedia.org/wiki/Mutiny_on_the_Bounty',
  },
  // also: https://de.wikipedia.org/wiki/Alexander_Graham_Bell https://de.wikipedia.org/wiki/Bayreuther_Festspiele https://en.wikipedia.org/wiki/Hello (the fact)
  {
    kind: 'year', id: 'clues-fence', year: 1876,
    text: 'Tom Sawyer lässt andere den Zaun streichen, in Bayreuth sind die ersten Festspiele, und ein Telefon spricht. Welches Jahr war das?',
    fact: 'Der Erfinder Bell meldete sich am Telefon mit „Ahoi“. Das „Hallo“ schlug später Edison vor.',
    source: 'https://en.wikipedia.org/wiki/The_Adventures_of_Tom_Sawyer',
  },
  // also: https://de.wikipedia.org/wiki/Roald_Amundsen https://de.wikipedia.org/wiki/Nivea
  {
    kind: 'year', id: 'clues-empty-wall', about: 'mona-lisa', year: 1911,
    text: 'Die Mona Lisa ist geklaut, am Südpol stehen die ersten Menschen, und es gibt die erste Nivea-Creme. Welches Jahr war das?',
    fact: 'Sogar Pablo Picasso wurde verhört. Der Dieb war aber ein Glaser, der im Museum gearbeitet hatte.',
    source: wiki('Mona_Lisa'),
  },
  // also: https://de.wikipedia.org/wiki/Penicillin https://en.wikipedia.org/wiki/Sliced_bread (and the fact) https://de.wikipedia.org/wiki/Micky_Maus
  {
    kind: 'year', id: 'clues-steamboat', year: 1928,
    text: 'Micky Maus steuert pfeifend einen Dampfer, ein Arzt entdeckt das Penicillin, und in den USA gibt es Brot in Scheiben. Welches Jahr war das?',
    fact: 'Im Krieg wurde das geschnittene Brot in den USA verboten. Nach sieben Wochen durfte man es wieder verkaufen.',
    source: wiki('Steamboat_Willie'),
  },
  // also: https://en.wikipedia.org/wiki/Gail_Halvorsen (22 September) https://de.wikipedia.org/wiki/Porsche_356 https://de.wikipedia.org/wiki/Olympische_Sommerspiele_1948
  {
    kind: 'year', id: 'clues-candy', year: 1948,
    text: 'Über Berlin fällt Schokolade vom Himmel, Porsche baut den ersten Porsche, und in London ist Olympia. Welches Jahr war das?',
    fact: 'Der Pilot wackelte vorher mit den Flügeln. Darum hieß er bei den Kindern „Onkel Wackelflügel“.',
    source: wiki('Gail_Halvorsen'),
  },
  // also: https://de.wikipedia.org/wiki/Rock_Around_the_Clock (and the fact) https://de.wikipedia.org/wiki/Der_Herr_der_Ringe
  {
    kind: 'year', id: 'clues-rain', year: 1954,
    text: 'Bern: Regen, Deutschland ist Weltmeister. Bill Haley singt „Rock Around the Clock“, und „Der Herr der Ringe“ beginnt. Welches Jahr war das?',
    fact: 'Das Lied war nur die Rückseite der Platte. Erst ein Jahr später tanzte die ganze Welt dazu.',
    source: wiki('Fußball-Weltmeisterschaft_1954'),
  },
  // also: https://de.wikipedia.org/wiki/Walentina_Wladimirowna_Tereschkowa https://de.wikipedia.org/wiki/Please_Please_Me (the colds) https://en.wikipedia.org/wiki/Please_Please_Me (ten songs in one day)
  {
    kind: 'year', id: 'clues-berliner', about: 'band-beatles', year: 1963,
    text: 'Kennedy ist ein Berliner, die erste Frau fliegt ins All, und die Beatles machen ihre erste LP. Welches Jahr war das?',
    fact: 'Zehn Lieder für die Platte sangen die Beatles an einem einzigen Tag ein. Dabei waren sie auch noch erkältet.',
    source: wiki('Ich_bin_ein_Berliner'),
  },
  // also: https://de.wikipedia.org/wiki/Zauberwürfel https://de.wikipedia.org/wiki/Watergate-Affäre https://en.wikipedia.org/wiki/Rubik's_Cube (the fact)
  {
    kind: 'year', id: 'clues-waterloo', about: 'band-abba', year: 1974,
    text: 'ABBA gewinnt mit „Waterloo“, ein Ungar bastelt einen bunten Würfel, und Präsident Nixon gibt auf. Welches Jahr war das?',
    fact: 'Ernő Rubik verdrehte seinen Würfel und brauchte dann ungefähr einen Monat, bis er wieder stimmte.',
    source: wiki('Waterloo_(Lied)'),
  },
  // also: https://en.wikipedia.org/wiki/New_Coke (and the fact) https://de.wikipedia.org/wiki/Zurück_in_die_Zukunft_(Film)
  {
    kind: 'year', id: 'clues-cola', year: 1985,
    text: 'Boris Becker siegt in Wimbledon, Coca-Cola schmeckt plötzlich anders, und im Kino wird ein Auto zur Zeitmaschine. Welches Jahr war das?',
    fact: 'Nach 79 Tagen kam die alte Cola zurück. Im Fernsehen wurde dafür sogar eine Serie unterbrochen.',
    source: wiki('Boris_Becker'),
  },
  // also: https://de.wikipedia.org/wiki/Harry_Potter_und_der_Stein_der_Weisen https://en.wikipedia.org/wiki/Teletubbies https://en.wikipedia.org/wiki/Sojourner_(rover) (the fact)
  {
    kind: 'year', id: 'clues-little-car', about: 'harry-potter', year: 1997,
    text: 'Auf dem Mars rollt ein kleines Auto, in England erscheint der erste Harry Potter, und die Teletubbies winken. In welchem Jahr fing das an?',
    fact: 'Das Auto auf dem Mars hatte es nicht eilig. Für einen Meter brauchte es mindestens 100 Sekunden.',
    source: wiki('Mars_Pathfinder'),
  },
  // also: https://de.wikipedia.org/wiki/IPhone https://de.wikipedia.org/wiki/Ratatouille_(Film)
  {
    kind: 'year', id: 'clues-polar-bear', year: 2007,
    text: 'Eisbär Knut zeigt sich zum ersten Mal den Leuten, Apple zeigt das erste iPhone, und im Kino kocht eine Ratte. Welches Jahr war das?',
    fact: 'Knut war erst 15 Wochen alt. Trotzdem kamen ein Minister und rund 500 Journalisten zu seinem ersten Auftritt.',
    source: wiki('Knut_(Eisbär)'),
  },
  // also: https://de.wikipedia.org/wiki/Gangnam_Style (and the fact) https://en.wikipedia.org/wiki/2012_Summer_Olympics_opening_ceremony
  {
    kind: 'year', id: 'clues-big-jump', about: 'james-bond', year: 2012,
    text: 'Ein Mann springt aus der Stratosphäre, James Bond holt die Queen ab, und alle tanzen „Gangnam Style“. Welches Jahr war das?',
    fact: '„Gangnam Style“ war das erste Video bei YouTube, das eine Milliarde Mal angesehen wurde.',
    source: wiki('Felix_Baumgartner'),
  },
];
