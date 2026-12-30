import type { OrderQuestion } from '../types';

const wiki = (page: string) => `https://de.wikipedia.org/wiki/${encodeURI(page)}`;
const en = (page: string) => `https://en.wikipedia.org/wiki/${encodeURI(page)}`;

/** More of order.ts, planned as a table of fields and comparisons. `source` proves the thing nobody expects, the lines with "also" the other values and the fact. */
export const moreOrders: OrderQuestion[] = [
  // --- Sport
  // also: https://de.wikipedia.org/wiki/Jürgen_Klinsmann (47, and the fact) https://de.wikipedia.org/wiki/Diego_Maradona (34) https://en.wikipedia.org/wiki/David_Beckham (17)
  {
    kind: 'order', id: 'order-national-goals', by: 'goals', text: 'Sortiere nach den Toren für die Nationalmannschaft', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Miroslav Klose', value: 71, shown: '71 Tore' },
      { name: 'Jürgen Klinsmann', value: 47, shown: '47 Tore' },
      { name: 'Diego Maradona', value: 34, shown: '34 Tore' },
      { name: 'David Beckham', value: 17, shown: '17 Tore' },
    ],
    fact: 'Klinsmann hat auch Bäcker gelernt, in der Backstube seines Vaters. Seine Eltern wollten das so.',
    source: wiki('Miroslav_Klose'),
  },
  // Grand Slams, singles only. also: https://en.wikipedia.org/wiki/Pete_Sampras (14) https://en.wikipedia.org/wiki/Andre_Agassi (8, and the fact) https://de.wikipedia.org/wiki/Boris_Becker (6)
  {
    kind: 'order', id: 'order-tennis-titles', by: 'titles', text: 'Sortiere nach Siegen bei den vier größten Tennisturnieren', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Steffi Graf', value: 22, shown: '22 Siege' },
      { name: 'Pete Sampras', value: 14, shown: '14 Siege' },
      { name: 'Andre Agassi', value: 8, shown: '8 Siege' },
      { name: 'Boris Becker', value: 6, shown: '6 Siege' },
    ],
    fact: 'Agassi verlor ein Finale in Paris. In seinem Buch schreibt er, warum: Er hatte Angst um seine Perücke.',
    source: wiki('Steffi_Graf'),
  },
  // also: https://de.wikipedia.org/wiki/Fußball https://de.wikipedia.org/wiki/Handball https://de.wikipedia.org/wiki/Basketball https://en.wikipedia.org/wiki/Basketball (the fact)
  {
    kind: 'order', id: 'order-team-size', by: 'team-size', text: 'Sortiere danach, wie viele Spieler ein Team auf dem Feld hat', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Rugby', value: 15, shown: '15 Spieler' },
      { name: 'Fußball', value: 11, shown: '11 Spieler' },
      { name: 'Handball', value: 7, shown: '7 Spieler' },
      { name: 'Basketball', value: 5, shown: '5 Spieler' },
    ],
    fact: 'Die ersten Basketballkörbe waren Obstkörbe mit Boden. Nach jedem Treffer musste jemand den Ball herausholen.',
    source: wiki('Rugby_Union'),
  },

  // --- Music, film, television
  // also: https://en.wikipedia.org/wiki/List_of_number-one_hits_(Germany) (17, 13 and 10) https://de.wikipedia.org/wiki/Macarena_(Lied) (4)
  {
    kind: 'order', id: 'order-number-one-weeks', by: 'weeks', text: 'Sortiere danach, wie lange das Lied in Deutschland auf Platz 1 war', ends: ['am längsten', 'am kürzesten'],
    things: [
      { name: 'Rivers of Babylon', value: 17, shown: '17 Wochen' },
      { name: 'My Heart Will Go On', value: 13, shown: '13 Wochen' },
      { name: 'Lambada', value: 10, shown: '10 Wochen' },
      { name: 'Macarena', value: 4, shown: '4 Wochen' },
    ],
    fact: 'Der Text von „Rivers of Babylon“ steht in der Bibel. Es ist der Anfang von Psalm 137.',
    source: wiki('Rivers_of_Babylon'),
  },
  // also: https://en.wikipedia.org/wiki/Bohemian_Rhapsody (5:55) https://en.wikipedia.org/wiki/Dancing_Queen (3:50) https://en.wikipedia.org/wiki/Yesterday_(song) (2:03, and the fact)
  {
    kind: 'order', id: 'order-song-length', by: 'duration', text: 'Sortiere die Lieder danach, wie lange sie dauern', ends: ['am längsten', 'am kürzesten'],
    things: [
      { name: 'Stairway to Heaven', value: 482, shown: '8:02 Minuten' },
      { name: 'Bohemian Rhapsody', value: 355, shown: '5:55 Minuten' },
      { name: 'Dancing Queen', value: 230, shown: '3:50 Minuten' },
      { name: 'Yesterday', value: 123, shown: '2:03 Minuten' },
    ],
    fact: 'Für „Yesterday“ gab es zuerst nur die Melodie. Solange der Text fehlte, ging es darin um Rührei.',
    source: en('Stairway_to_Heaven'),
  },
  // also: https://en.wikipedia.org/wiki/Dallas_(TV_series) (357) https://en.wikipedia.org/wiki/Friends (236) https://de.wikipedia.org/wiki/Alf_(Fernsehserie) (102, in the USA 97 or 100)
  {
    kind: 'order', id: 'order-episodes', by: 'episodes', text: 'Sortiere die Serien danach, wie viele Folgen es gibt', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Dallas', value: 357, shown: '357 Folgen' },
      { name: 'Friends', value: 236, shown: '236 Folgen' },
      { name: 'Alf', value: 100, shown: 'rund 100 Folgen' },
      { name: 'Columbo', value: 69, shown: '69 Folgen' },
    ],
    fact: 'Columbo spricht ständig von seiner Frau. Zu sehen ist sie in der Serie nie.',
    source: en('Columbo'),
  },
  // also: https://de.wikipedia.org/wiki/Harfe (45 to 47) https://de.wikipedia.org/wiki/Gitarre https://de.wikipedia.org/wiki/Violine https://en.wikipedia.org/wiki/Piano (the fact)
  {
    kind: 'order', id: 'order-strings', by: 'strings', text: 'Sortiere danach, wie viele Saiten das Instrument hat', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Klavier', value: 230, shown: 'rund 230' },
      { name: 'Harfe', value: 47, shown: '47' },
      { name: 'Gitarre', value: 6, shown: '6' },
      { name: 'Geige', value: 4, shown: '4' },
    ],
    fact: 'Zusammen ziehen die Saiten in einem Flügel mit rund 20 Tonnen. Darum steckt ein Rahmen aus Eisen darin.',
    source: 'https://www.yamaha.com/en/musical_instrument_guide/piano/mechanism/mechanism004.html',
  },
  // "Hello, Dolly!" in May 1964, "What’s Love Got to Do with It" in 1984, "Heartbreak Hotel" in 1956, "Fingertips" in 1963.
  // also: https://en.wikipedia.org/wiki/Louis_Armstrong https://en.wikipedia.org/wiki/What's_Love_Got_to_Do_with_It_(song) https://en.wikipedia.org/wiki/Elvis_Presley https://en.wikipedia.org/wiki/Heartbreak_Hotel https://en.wikipedia.org/wiki/Fingertips
  {
    kind: 'order', id: 'order-first-hit', by: 'age', text: 'Sortiere nach dem Alter beim ersten Nummer-1-Hit in den USA', ends: ['am ältesten', 'am jüngsten'],
    things: [
      { name: 'Louis Armstrong', value: 62, shown: '62 Jahre' },
      { name: 'Tina Turner', value: 44, shown: '44 Jahre' },
      { name: 'Elvis Presley', value: 21, shown: '21 Jahre' },
      { name: 'Stevie Wonder', value: 13, shown: '13 Jahre' },
    ],
    fact: 'Armstrong schaffte es mit „Hello, Dolly!“. Damit warf er ausgerechnet die Beatles von Platz 1.',
    source: en('Hello,_Dolly!_(song)'),
  },

  // --- Politics and history
  // also: https://de.wikipedia.org/wiki/Elisabeth_II. (70 years) https://de.wikipedia.org/wiki/Angela_Merkel (5860 days, and the fact) https://en.wikipedia.org/wiki/Napoleon (1804 to 1814)
  {
    kind: 'order', id: 'order-reign', by: 'reign', text: 'Sortiere danach, wie lange sie regiert haben', ends: ['am längsten', 'am kürzesten'],
    things: [
      { name: 'Königin Elisabeth II.', value: 70, shown: '70 Jahre' },
      { name: 'Kleopatra', value: 21, shown: '21 Jahre' },
      { name: 'Angela Merkel', value: 16, shown: '16 Jahre' },
      { name: 'Napoleon als Kaiser', value: 10, shown: '10 Jahre' },
    ],
    fact: 'Merkel hat den Rekord von Helmut Kohl knapp verpasst: Ihr fehlten nur zehn Tage.',
    source: wiki('Kleopatra_VII.'),
  },
  // also: https://de.wikipedia.org/wiki/Johann_Sebastian_Bach (and the fact) https://de.wikipedia.org/wiki/Wolfgang_Amadeus_Mozart https://en.wikipedia.org/wiki/John_Lennon
  {
    kind: 'order', id: 'order-children', by: 'children', text: 'Sortiere danach, wie viele Kinder sie hatten', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Johann Sebastian Bach', value: 20, shown: '20 Kinder' },
      { name: 'Charlie Chaplin', value: 11, shown: '11 Kinder' },
      { name: 'Mozart', value: 6, shown: '6 Kinder' },
      { name: 'John Lennon', value: 2, shown: '2 Kinder' },
    ],
    fact: 'Vier Söhne von Bach wurden selbst bedeutende Musiker und Komponisten.',
    source: en('Charlie_Chaplin'),
  },
  // also: https://de.wikipedia.org/wiki/Cheops-Pyramide (2620 to 2580 BC, and the fact) https://de.wikipedia.org/wiki/Kolosseum (72 to 80) https://de.wikipedia.org/wiki/Machu_Picchu (around 1450)
  {
    kind: 'order', id: 'order-old-places', by: 'age', text: 'Sortiere diese Orte danach, wie alt sie sind', ends: ['am ältesten', 'am jüngsten'],
    things: [
      { name: 'Cheops-Pyramide', value: 4600, shown: 'rund 4.600 Jahre' },
      { name: 'Kolosseum in Rom', value: 1950, shown: 'rund 1.950 Jahre' },
      { name: 'Universität Oxford', value: 930, shown: 'rund 930 Jahre' },
      { name: 'Machu Picchu in Peru', value: 575, shown: 'rund 575 Jahre' },
    ],
    fact: 'Rund viertausend Jahre lang war die Cheops-Pyramide das höchste Bauwerk der Welt.',
    source: en('University_of_Oxford'),
  },

  // --- Buildings
  // also: https://de.wikipedia.org/wiki/Kölner_Dom (1248 to 1880) https://de.wikipedia.org/wiki/Petersdom (1506 to 1626) https://en.wikipedia.org/wiki/Taj_Mahal (1631 to 1653, all of it)
  {
    kind: 'order', id: 'order-building-time', by: 'building-time', text: 'Sortiere danach, wie lange daran gebaut wurde', ends: ['am längsten', 'am kürzesten'],
    things: [
      { name: 'Kölner Dom', value: 632, shown: '632 Jahre' },
      { name: 'Petersdom in Rom', value: 120, shown: '120 Jahre' },
      { name: 'Taj Mahal in Indien', value: 22, shown: '22 Jahre' },
      { name: 'Empire State Building', value: 1.12, shown: '410 Tage' },
    ],
    fact: 'An der Spitze vom Empire State Building sollten Luftschiffe festmachen. Dafür war es dort aber viel zu windig.',
    source: en('Empire_State_Building'),
  },
  // also: https://en.chateauversailles.fr/discover/estate/palace (2,300) https://en.wikipedia.org/wiki/Buckingham_Palace (775) https://en.wikipedia.org/wiki/White_House (132) https://de.wikipedia.org/wiki/Schloss_Versailles (the fact)
  {
    kind: 'order', id: 'order-rooms', by: 'rooms', text: 'Sortiere danach, wie viele Räume es dort gibt', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Schloss Versailles', value: 2300, shown: '2.300 Räume' },
      { name: 'Schloss Schönbrunn, Wien', value: 1441, shown: '1.441 Räume' },
      { name: 'Buckingham-Palast', value: 775, shown: '775 Räume' },
      { name: 'Weißes Haus', value: 132, shown: '132 Räume' },
    ],
    fact: 'In Versailles gab es lange kein einziges festes Klo. Man benutzte Nachttöpfe und Stühle mit Loch.',
    source: en('Schönbrunn_Palace'),
  },

  // --- Science and materials
  // also: https://de.wikipedia.org/wiki/Internationale_Raumstation (28,800) https://de.wikipedia.org/wiki/Concorde (at most 2,405) https://de.wikipedia.org/wiki/Schallgeschwindigkeit (1,236 at 20 degrees)
  // https://www.nasa.gov/international-space-station/space-station-facts-and-figures/ (the fact)
  {
    kind: 'order', id: 'order-speed', by: 'speed', text: 'Sortiere nach der Geschwindigkeit', ends: ['am schnellsten', 'am langsamsten'],
    things: [
      { name: 'Erde um die Sonne', value: 107_229, shown: '107.000 km/h' },
      { name: 'Raumstation ISS', value: 28_800, shown: '28.800 km/h' },
      { name: 'Concorde', value: 2405, shown: '2.400 km/h' },
      { name: 'Schall in der Luft', value: 1236, shown: '1.236 km/h' },
    ],
    fact: 'Auf der Raumstation geht die Sonne jeden Tag 16-mal auf und 16-mal unter.',
    source: wiki('Erdbahn'),
  },
  // also: https://de.wikipedia.org/wiki/ISO/IEC_7810 (0.76) https://de.wikipedia.org/wiki/Papier (0.1) https://de.wikipedia.org/wiki/Aluminiumfolie (0.010 to 0.015 at home)
  {
    kind: 'order', id: 'order-thin', by: 'thickness', text: 'Sortiere danach, wie dick es ist', ends: ['am dicksten', 'am dünnsten'],
    things: [
      { name: 'Bankkarte', value: 0.76, shown: '0,76 mm' },
      { name: 'Blatt Papier', value: 0.1, shown: '0,1 mm' },
      { name: 'Alufolie', value: 0.0125, shown: 'rund 0,01 mm' },
      { name: 'Blattgold', value: 0.0001, shown: '0,0001 mm' },
    ],
    fact: 'Blattgold kann man essen. Es ist als Farbstoff für Speisen erlaubt und heißt dort E 175.',
    source: wiki('Blattgold'),
  },

  // --- Computers and devices
  // Main memory only. also: https://en.wikipedia.org/wiki/IPhone_(1st_generation) (128 MB) https://de.wikipedia.org/wiki/Commodore_64 (64 KB) https://en.wikipedia.org/wiki/Game_Boy (8 KB)
  // https://en.wikipedia.org/wiki/Core_rope_memory (the fact). The computer of Apollo: 2048 words of 16 bits.
  {
    kind: 'order', id: 'order-memory', by: 'memory', text: 'Sortiere danach, wie viel Speicher das Gerät zum Rechnen hat', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Das erste iPhone', value: 131_072, shown: '128.000 KB' },
      { name: 'Heimcomputer C64', value: 64, shown: '64 KB' },
      { name: 'Game Boy', value: 8, shown: '8 KB' },
      { name: 'Computer der Mondlandung', value: 4, shown: '4 KB' },
    ],
    fact: 'Das Programm für die Mondlandung wurde gewebt: Frauen in einer Fabrik fädelten es als Drähte ein.',
    source: en('Apollo_Guidance_Computer'),
  },
  // also: https://en.wikipedia.org/wiki/PlayStation_2 (160) https://en.wikipedia.org/wiki/Wii (101.63) https://de.wikipedia.org/wiki/Commodore_64 (12.5 to 30, "more than 22", and the fact)
  {
    kind: 'order', id: 'order-copies-sold', by: 'copies-sold', text: 'Sortiere danach, wie oft es verkauft wurde', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Handy Nokia 1100', value: 250, shown: '250 Millionen' },
      { name: 'PlayStation 2', value: 160, shown: '160 Millionen' },
      { name: 'Spielkonsole Wii', value: 101.6, shown: '102 Millionen' },
      { name: 'Heimcomputer C64', value: 20, shown: 'rund 20 Mio.' },
    ],
    fact: 'Der C64 hatte wegen seiner Form einen Spitznamen: Man nannte ihn den „Brotkasten“.',
    source: en('Nokia_1100'),
  },

  // --- Money
  // For one euro. also: https://de.wikipedia.org/wiki/Euro (the same rates)
  {
    kind: 'order', id: 'order-exchange', by: 'exchange-rate', text: 'Sortiere danach, wie viel man 2002 für einen Euro bekam', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Lira, Italien', value: 1936.27, shown: '1.936 Lira' },
      { name: 'Drachme, Griechenland', value: 340.75, shown: '341 Drachmen' },
      { name: 'Peseta, Spanien', value: 166.386, shown: '166 Peseten' },
      { name: 'Schilling, Österreich', value: 13.7603, shown: '14 Schilling' },
    ],
    fact: 'Millionär war man in Italien schnell: Eine Million Lira waren am Ende nur 516 Euro.',
    source: 'https://www.ecb.europa.eu/euro/intro/html/index.en.html',
  },
  // Dollars at the start. The first Macintosh, the first iPhone with 4 GB and a contract. The Walkman: 200 in the USA, 150 in Japan, the order is the same.
  // also: https://en.wikipedia.org/wiki/Macintosh_128K (2,495) https://en.wikipedia.org/wiki/IPhone_(1st_generation) (499) https://www.computerworld.com/article/1601672/happy-birthday-the-walkman-turns-30.html
  {
    kind: 'order', id: 'order-first-price', by: 'price', text: 'Sortiere danach, was es ganz am Anfang in den USA kostete', ends: ['am teuersten', 'am billigsten'],
    things: [
      { name: 'Das erste Handy', value: 3995, shown: '3.995 Dollar' },
      { name: 'Der erste Macintosh', value: 2495, shown: '2.495 Dollar' },
      { name: 'Das erste iPhone', value: 499, shown: '499 Dollar' },
      { name: 'Der erste Walkman', value: 200, shown: '200 Dollar' },
    ],
    fact: 'Das erste Handy musste zehn Stunden laden. Danach konnte man eine halbe Stunde telefonieren.',
    source: en('Motorola_DynaTAC'),
  },

  // --- Nature and animals
  // Months. also: https://de.wikipedia.org/wiki/Giraffen (14 to 15, and the fact) https://de.wikipedia.org/wiki/Schwangerschaft (268 days) https://de.wikipedia.org/wiki/Hauskaninchen (31 days)
  {
    kind: 'order', id: 'order-pregnancy', by: 'pregnancy', text: 'Sortiere danach, wie lange die Schwangerschaft dauert', ends: ['am längsten', 'am kürzesten'],
    things: [
      { name: 'Giraffe', value: 14.5, shown: '14 bis 15 Monate' },
      { name: 'Mensch', value: 9, shown: '9 Monate' },
      { name: 'Löwe', value: 4, shown: 'rund 4 Monate' },
      { name: 'Kaninchen', value: 1, shown: '1 Monat' },
    ],
    fact: 'Giraffen bekommen ihr Junges im Stehen. Es fällt bei der Geburt zwei Meter tief auf den Boden.',
    source: wiki('Löwe'),
  },
  // also: https://de.wikipedia.org/wiki/Karpfen (1.5 million) https://de.wikipedia.org/wiki/Suppenschildkröte (100) https://de.wikipedia.org/wiki/Kaiserpinguin (1) https://en.wikipedia.org/wiki/Emperor_penguin (the fact)
  {
    kind: 'order', id: 'order-eggs', by: 'eggs', text: 'Sortiere danach, wie viele Eier sie auf einmal legen', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Karpfen', value: 1_500_000, shown: '1,5 Millionen' },
      { name: 'Meeresschildkröte', value: 100, shown: 'rund 100' },
      { name: 'Blaumeise', value: 9, shown: '6 bis 12' },
      { name: 'Kaiserpinguin', value: 1, shown: '1' },
    ],
    fact: 'Beim Kaiserpinguin brütet der Vater, mit dem Ei auf den Füßen. Er frisst dabei wochenlang nichts.',
    source: wiki('Blaumeise'),
  },
  // At rest. All four: https://de.wikipedia.org/wiki/Herzfrequenz (800 to 1000, 600, 170, 25 to 30). also: https://de.wikipedia.org/wiki/Herz (the giraffe is an exception) https://en.wikipedia.org/wiki/Giraffe (the fact)
  {
    kind: 'order', id: 'order-heartbeat', by: 'heartbeats', text: 'Sortiere danach, wie schnell das Herz in Ruhe schlägt', ends: ['am schnellsten', 'am langsamsten'],
    things: [
      { name: 'Kanarienvogel', value: 900, shown: '900 pro Minute' },
      { name: 'Maus', value: 600, shown: '600 pro Minute' },
      { name: 'Giraffe', value: 170, shown: '170 pro Minute' },
      { name: 'Elefant', value: 28, shown: '28 pro Minute' },
    ],
    fact: 'Das Herz der Giraffe wiegt elf Kilo. Es muss das Blut den ganzen langen Hals hinaufdrücken.',
    source: wiki('Herzfrequenz'),
  },

  // --- The body
  // Kilograms. also: https://en.wikipedia.org/wiki/Human_brain (1.2 to 1.4, and the fact) https://de.wikipedia.org/wiki/Herz (0.3) https://de.wikipedia.org/wiki/Auge_des_Menschen (0.0075)
  {
    kind: 'order', id: 'order-body-weight', by: 'weight', text: 'Sortiere diese Teile vom Menschen nach dem Gewicht', ends: ['am schwersten', 'am leichtesten'],
    things: [
      { name: 'Haut', value: 4.5, shown: '4 bis 5 Kilo' },
      { name: 'Gehirn', value: 1.3, shown: '1,3 Kilo' },
      { name: 'Herz', value: 0.3, shown: '300 Gramm' },
      { name: 'Auge', value: 0.0075, shown: '7,5 Gramm' },
    ],
    fact: 'Das Gehirn ist der größte Fresser im Körper: Es verbraucht bis zu einem Fünftel der ganzen Energie.',
    source: wiki('Haut'),
  },
  // also: https://www.pbs.org/wgbh/nova/heart/heartfacts.html (100,000) https://www.lung.org/blog/how-your-lungs-work (17,000) https://de.wikipedia.org/wiki/Atemfrequenz (15 to 18 a minute, 21,600 to 26,000)
  // https://www.niddk.nih.gov/health-information/digestive-diseases/gas-digestive-tract/symptoms-causes (8 to 14) https://en.wikipedia.org/wiki/Flatulence (the fact)
  {
    kind: 'order', id: 'order-times-a-day', by: 'times-a-day', text: 'Sortiere danach, wie oft das an einem Tag im Körper passiert', ends: ['am häufigsten', 'am seltensten'],
    things: [
      { name: 'Herzschlag', value: 100_000, shown: '100.000-mal' },
      { name: 'Atemzug', value: 20_000, shown: 'rund 20.000-mal' },
      { name: 'Schlucken', value: 2000, shown: 'rund 2.000-mal' },
      { name: 'Pupsen', value: 11, shown: '8- bis 14-mal' },
    ],
    fact: 'In Frankreich war ein Mann im 19. Jahrhundert mit dem Pupsen berühmt. Er trat damit auf der Bühne auf.',
    source: wiki('Schluckakt'),
  },

  // --- Geography. The distances: great circles between the coordinates that the English Wikipedia has for the cities.
  // Hamburg 53.55 N 10.00 E. also: https://en.wikipedia.org/wiki/Istanbul https://en.wikipedia.org/wiki/Munich https://en.wikipedia.org/wiki/Copenhagen
  // https://de.wikipedia.org/wiki/Hamburg (almost 2,500 bridges) https://de.wikipedia.org/wiki/Venedig (398)
  {
    kind: 'order', id: 'order-from-hamburg', by: 'distance-from-hamburg', text: 'Sortiere nach der Entfernung von Hamburg', ends: ['am weitesten weg', 'am nächsten'],
    things: [
      { name: 'Istanbul', value: 1985, shown: '1.985 Kilometer' },
      { name: 'Stockholm', value: 811, shown: '811 Kilometer' },
      { name: 'München', value: 612, shown: '612 Kilometer' },
      { name: 'Kopenhagen', value: 288, shown: '288 Kilometer' },
    ],
    fact: 'Hamburg hat fast 2.500 Brücken. Venedig kommt gerade einmal auf 398.',
    source: en('Stockholm'),
  },
  // Munich 48.14 N 11.58 E. also: https://en.wikipedia.org/wiki/Athens https://en.wikipedia.org/wiki/Paris https://en.wikipedia.org/wiki/Berlin https://de.wikipedia.org/wiki/Venedig (the fact)
  {
    kind: 'order', id: 'order-from-munich', by: 'distance-from-munich', text: 'Sortiere nach der Entfernung von München', ends: ['am weitesten weg', 'am nächsten'],
    things: [
      { name: 'Athen', value: 1496, shown: '1.496 Kilometer' },
      { name: 'Paris', value: 684, shown: '684 Kilometer' },
      { name: 'Berlin', value: 504, shown: '504 Kilometer' },
      { name: 'Venedig', value: 306, shown: '306 Kilometer' },
    ],
    fact: 'Venedig steht auf Millionen von Holzpfählen. Man hat sie tief in den Schlamm gerammt.',
    source: en('Venice'),
  },
  // New York 40.71 N 74.01 W. also: https://en.wikipedia.org/wiki/Tokyo https://en.wikipedia.org/wiki/London https://en.wikipedia.org/wiki/Los_Angeles https://en.wikipedia.org/wiki/Rome (41.89 N, the fact)
  {
    kind: 'order', id: 'order-from-new-york', by: 'distance-from-new-york', text: 'Sortiere nach der Entfernung von New York', ends: ['am weitesten weg', 'am nächsten'],
    things: [
      { name: 'Tokio', value: 10_849, shown: '10.849 km' },
      { name: 'Rio de Janeiro', value: 7758, shown: '7.758 km' },
      { name: 'London', value: 5570, shown: '5.570 km' },
      { name: 'Los Angeles', value: 3936, shown: '3.936 km' },
    ],
    fact: 'New York liegt weiter im Süden als Rom. Die Winter dort sind trotzdem viel kälter.',
    source: en('Rio_de_Janeiro'),
  },
  // also: https://de.wikipedia.org/wiki/Indonesien (17,508) https://de.wikipedia.org/wiki/Philippinen (7,641) https://de.wikipedia.org/wiki/Griechenland (3,054) https://en.wikipedia.org/wiki/List_of_islands_of_Sweden (the fact)
  {
    kind: 'order', id: 'order-islands', by: 'islands', text: 'Sortiere danach, wie viele Inseln zu dem Land gehören', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Schweden', value: 267_570, shown: '267.570 Inseln' },
      { name: 'Indonesien', value: 17_508, shown: '17.508 Inseln' },
      { name: 'Philippinen', value: 7641, shown: '7.641 Inseln' },
      { name: 'Griechenland', value: 3054, shown: '3.054 Inseln' },
    ],
    fact: 'Auf den allermeisten Inseln in Schweden wohnt niemand. Nicht einmal tausend sind bewohnt.',
    source: wiki('Schweden'),
  },

  // --- Food and drink
  // Milligrams: a cup of 200 ml, a can of 330 ml, half a bar of milk chocolate. also: https://www.ages.at/mensch/ernaehrung-lebensmittel/rueckstaende-kontaminanten-von-a-bis-z/koffein https://de.wikipedia.org/wiki/Koffein (the fact)
  {
    kind: 'order', id: 'order-caffeine', by: 'caffeine', text: 'Sortiere danach, wie viel Koffein darin ist', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Tasse Filterkaffee', value: 90, shown: '90 mg' },
      { name: 'Tasse schwarzer Tee', value: 45, shown: '45 mg' },
      { name: 'Dose Cola', value: 35, shown: '35 mg' },
      { name: 'Milchschokolade, 50 g', value: 10, shown: '10 mg' },
    ],
    fact: 'Das „Tein“ im Tee ist nichts Eigenes. Es ist genau derselbe Stoff wie das Koffein im Kaffee.',
    source: 'https://www.bfr.bund.de/veroeffentlichung/fragen-und-antworten-zu-koffein-und-koffeinhaltigen-lebensmitteln-einschliesslich-energy-drinks/',
  },
  // Grams in 100 g. also: https://en.wikipedia.org/wiki/Honey (82) https://de.wikipedia.org/wiki/Nutella (56.3) https://www.coca-cola.com/gb/en/brands/coca-cola-original-taste (10.6) https://en.wikipedia.org/wiki/Ketchup (the fact)
  // Ketchup: Heinz, the best-known one. Others have less: https://www.t-online.de/leben/id_85632734/stiftung-warentest-dieser-marken-ketchup-enthaelt-den-meisten-zucker.html
  {
    kind: 'order', id: 'order-sugar', by: 'sugar', text: 'Sortiere nach dem Zucker, wenn man von allem gleich viel isst', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Honig', value: 82, shown: '82 g je 100 g' },
      { name: 'Nutella', value: 56.3, shown: '56 g je 100 g' },
      { name: 'Ketchup', value: 22.8, shown: '23 g je 100 g' },
      { name: 'Cola', value: 10.6, shown: '11 g je 100 g' },
    ],
    fact: 'Ketchup war nicht immer aus Tomaten. Früher machte man ihn aus Pilzen, Austern oder Walnüssen.',
    source: 'https://www.wikifit.de/kalorientabelle/saucen-dressing/heinz-tomato-ketchup-4',
  },

  // --- Everyday life
  // One MET is 1 kcal for each kilogram in an hour (https://pacompendium.com/), here for 70 kg: running at 6 mph 9.3, mowing with a power mower 5.0, slow waltz 3.0, ironing 1.8.
  // also: https://pacompendium.com/running/ https://pacompendium.com/dancing/ https://pacompendium.com/home-activities/ https://pacompendium.com/inactivity/ (sleeping 1.0: 8 hours are 560, the fact)
  {
    kind: 'order', id: 'order-burning', by: 'calories', text: 'Sortiere danach, wie viele Kalorien man in einer Stunde verbraucht', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Joggen', value: 650, shown: '650 Kalorien' },
      { name: 'Rasen mähen', value: 350, shown: '350 Kalorien' },
      { name: 'Langsamer Walzer', value: 210, shown: '210 Kalorien' },
      { name: 'Bügeln', value: 126, shown: '126 Kalorien' },
    ],
    fact: 'Acht Stunden Schlaf verbrauchen mehr als eine Stunde Rasen mähen.',
    source: 'https://pacompendium.com/lawn-garden/',
  },
  // Liters, the average of the world, with the rain on the fields. All four in the table of the source.
  {
    kind: 'order', id: 'order-water', by: 'water', text: 'Sortiere danach, wie viel Wasser man für die Herstellung braucht', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: '1 Kilo Rindfleisch', value: 15_500, shown: '15.500 Liter' },
      { name: 'Hemd aus Baumwolle', value: 2700, shown: '2.700 Liter' },
      { name: 'Tasse Kaffee', value: 140, shown: '140 Liter' },
      { name: 'Blatt Papier', value: 10, shown: '10 Liter' },
    ],
    fact: 'Das Rind trinkt nur wenig davon selbst. Fast alles braucht sein Futter, um zu wachsen.',
    source: 'https://ayhoekstra.nl/pubs/Hoekstra-2010-TheEnvironmentalist-01March-Issue93.pdf',
  },

  // --- Language and games
  // also: https://en.wikipedia.org/wiki/Russian_alphabet (33) https://de.wikipedia.org/wiki/Griechisches_Alphabet (24) https://en.wikipedia.org/wiki/Hawaiian_alphabet (13) https://en.wikipedia.org/wiki/Reef_triggerfish (the fact)
  {
    kind: 'order', id: 'order-alphabets', by: 'letters', text: 'Sortiere danach, wie viele Buchstaben das Alphabet hat', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Slowakisch', value: 46, shown: '46 Buchstaben' },
      { name: 'Russisch', value: 33, shown: '33 Buchstaben' },
      { name: 'Griechisch', value: 24, shown: '24 Buchstaben' },
      { name: 'Hawaiisch', value: 13, shown: '13 Buchstaben' },
    ],
    fact: 'Lange Wörter gibt es auf Hawaii trotzdem. Ein Fisch heißt dort Humuhumunukunukuapuaa.',
    source: en('Slovak_orthography'),
  },
  // Millions. also: https://en.wikipedia.org/wiki/List_of_languages_by_number_of_native_speakers (988, 487, 60) https://de.wikipedia.org/wiki/Italienische_Sprache (65)
  {
    kind: 'order', id: 'order-speakers', by: 'speakers', text: 'Sortiere danach, wie viele Menschen das als Muttersprache haben', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Chinesisch', value: 988, shown: '990 Millionen' },
      { name: 'Spanisch', value: 487, shown: '490 Millionen' },
      { name: 'Portugiesisch', value: 240, shown: '240 Millionen' },
      { name: 'Italienisch', value: 65, shown: '65 Millionen' },
    ],
    fact: 'Die meisten Menschen, die Portugiesisch sprechen, leben nicht in Portugal, sondern in Brasilien.',
    source: wiki('Portugiesische_Sprache'),
  },
  // also: https://de.wikipedia.org/wiki/Scrabble (102 in German, 100 in English) https://de.wikipedia.org/wiki/Schach (32) https://de.wikipedia.org/wiki/Dame_(Spiel) (12 for each of the two)
  {
    kind: 'order', id: 'order-pieces', by: 'pieces', text: 'Sortiere danach, wie viele Steine oder Figuren zum Spiel gehören', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Mahjong', value: 144, shown: '144' },
      { name: 'Scrabble', value: 100, shown: 'rund 100' },
      { name: 'Schach', value: 32, shown: '32' },
      { name: 'Dame', value: 24, shown: '24' },
    ],
    fact: 'Mahjong kommt aus China. Der alte Name des Spiels bedeutet „Spatz“.',
    source: en('Mahjong'),
  },

  // --- Weather and the earth
  // Millimeters a year, one is a liter on each square meter. also: https://en.wikipedia.org/wiki/Hong_Kong (2,431) https://en.wikipedia.org/wiki/Munich (940) https://en.wikipedia.org/wiki/Cairo (25, and the fact)
  {
    kind: 'order', id: 'order-rain', by: 'rain', text: 'Sortiere danach, wie viel Regen im Jahr fällt', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Hongkong', value: 2431, shown: '2.431 Liter/m²' },
      { name: 'München', value: 940, shown: '940 Liter/m²' },
      { name: 'London', value: 627, shown: '627 Liter/m²' },
      { name: 'Kairo', value: 25, shown: '25 Liter/m²' },
    ],
    fact: 'In Kairo braucht man im Sommer keinen Schirm: Von Juni bis September regnet es so gut wie nie.',
    source: en('Climate_of_London'),
  },
  // also: https://de.wikipedia.org/wiki/Freier_Fall (200) https://de.wikipedia.org/wiki/Hagel (70 with a diameter of 2 cm, and the fact)
  {
    kind: 'order', id: 'order-falling', by: 'speed', text: 'Sortiere danach, wie schnell es vom Himmel fällt', ends: ['am schnellsten', 'am langsamsten'],
    things: [
      { name: 'Mensch ohne Fallschirm', value: 200, shown: '200 km/h' },
      { name: 'Hagelkorn, 2 cm groß', value: 70, shown: '70 km/h' },
      { name: 'Regentropfen', value: 20, shown: '20 km/h' },
      { name: 'Schneeflocke', value: 4, shown: '4 km/h' },
    ],
    fact: 'Das größte Hagelkorn der USA war fast so groß wie ein Fußball. Es fiel 2010 vom Himmel.',
    source: wiki('Schnee'),
  },
  // also: https://de.wikipedia.org/wiki/Mexiko-Stadt (2310) https://de.wikipedia.org/wiki/München (519) https://de.wikipedia.org/wiki/Rom (37) https://en.wikipedia.org/wiki/Mexico_City (the fact)
  {
    kind: 'order', id: 'order-high-cities', by: 'altitude', text: 'Sortiere danach, wie hoch die Stadt über dem Meer liegt', ends: ['am höchsten', 'am niedrigsten'],
    things: [
      { name: 'Mexiko-Stadt', value: 2310, shown: '2.310 Meter' },
      { name: 'Madrid', value: 657, shown: '657 Meter' },
      { name: 'München', value: 519, shown: '519 Meter' },
      { name: 'Rom', value: 37, shown: '37 Meter' },
    ],
    fact: 'Mexiko-Stadt sinkt langsam ab. Manche Viertel liegen heute neun Meter tiefer als früher.',
    source: wiki('Madrid'),
  },

  // --- Traffic and travel
  // Hours. Columbus: 3 August to 12 October 1492, with a stop on the Canary Islands. Apollo 11: from the launch to the landing, 102:46 hours.
  // also: https://de.wikipedia.org/wiki/Christoph_Kolumbus https://en.wikipedia.org/wiki/Spirit_of_St._Louis (33:30) https://en.wikipedia.org/wiki/Concorde (just under 3.5) https://en.wikipedia.org/wiki/Charles_Lindbergh (the fact)
  {
    kind: 'order', id: 'order-journeys', by: 'travel-time', text: 'Sortiere danach, wie lange die Reise gedauert hat', ends: ['am längsten', 'am kürzesten'],
    things: [
      { name: 'Kolumbus nach Amerika', value: 1680, shown: '70 Tage' },
      { name: 'Apollo 11 zum Mond', value: 102.8, shown: '4 Tage' },
      { name: 'Lindbergh nach Paris', value: 33.5, shown: '33,5 Stunden' },
      { name: 'Concorde nach New York', value: 3.5, shown: '3,5 Stunden' },
    ],
    fact: 'Lindbergh flog 1927 ganz allein über den Atlantik. Schon in der Nacht davor hatte er nicht geschlafen.',
    source: en('Apollo_11'),
  },
  // also: https://en.wikipedia.org/wiki/RMS_Titanic (2,453 passengers) https://en.wikipedia.org/wiki/Boeing_747 (366 in three classes, the 747-400 416) https://en.wikipedia.org/wiki/Concorde (92 to 128, and the fact)
  {
    kind: 'order', id: 'order-seats', by: 'seats', text: 'Sortiere danach, für wie viele Fahrgäste Platz ist', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Titanic', value: 2453, shown: '2.453' },
      { name: 'ICE mit 13 Wagen', value: 918, shown: '918' },
      { name: 'Jumbo-Jet', value: 400, shown: 'rund 400' },
      { name: 'Concorde', value: 100, shown: 'rund 100' },
    ],
    fact: 'Beim Fliegen wurde die Concorde so heiß, dass sie sich ausdehnte: Sie war dann bis zu 30 cm länger.',
    source: wiki('ICE_4'),
  },
];
