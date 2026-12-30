import type { OrderQuestion } from '../types';

const wiki = (page: string) => `https://de.wikipedia.org/wiki/${encodeURI(page)}`;
const en = (page: string) => `https://en.wikipedia.org/wiki/${encodeURI(page)}`;

/** Sport, music, film, people, travel, countries, money, books, games, records and stories. `source` proves the thing nobody expects, the lines with "also" the other values and the fact. */
export const moreOrders3: OrderQuestion[] = [
  // --- Sport
  // The gold medal: 529 g. also: https://de.wikipedia.org/wiki/Kugelstoßen (7.26 kg) https://de.wikipedia.org/wiki/Speerwurf (800 g) https://en.wikipedia.org/wiki/Tennis_ball (56 to 59.4 g) https://en.wikipedia.org/wiki/2024_Summer_Olympics (the fact)
  {
    kind: 'order', id: 'order-sport-gear', by: 'weight', text: 'Sortiere diese Dinge aus dem Sport nach dem Gewicht', ends: ['am schwersten', 'am leichtesten'],
    things: [
      { name: 'Kugel beim Kugelstoßen', value: 7260, shown: '7,3 Kilo' },
      { name: 'Speer beim Speerwurf', value: 800, shown: '800 Gramm' },
      { name: 'Goldmedaille Paris 2024', value: 529, shown: '529 Gramm' },
      { name: 'Tennisball', value: 58, shown: '58 Gramm' },
    ],
    fact: 'In jeder Medaille von Paris 2024 steckt ein kleines Stück Eisen. Es stammt vom Eiffelturm.',
    source: 'https://www.kitco.com/news/article/2024-07-26/paris-olympics-gold-medals-contain-only-six-grams-gold',
  },
  // The race of the men with all four on board, 630 kg at most. also: https://en.wikipedia.org/wiki/Ōrora_Satoshi (292.6 kg, the heaviest one ever) https://en.wikipedia.org/wiki/MotoGP (157 kg, minimum) https://en.wikipedia.org/wiki/Racing_bicycle (6.8 kg, minimum) https://en.wikipedia.org/wiki/Sumo (the fact)
  {
    kind: 'order', id: 'order-sumo', by: 'weight', text: 'Sortiere diese vier aus dem Sport nach dem Gewicht', ends: ['am schwersten', 'am leichtesten'],
    things: [
      { name: 'Viererbob, voll besetzt', value: 630, shown: '630 Kilo' },
      { name: 'Schwerster Sumoringer', value: 292.6, shown: '293 Kilo' },
      { name: 'Rennmotorrad', value: 157, shown: '157 Kilo' },
      { name: 'Rennrad', value: 6.8, shown: '6,8 Kilo' },
    ],
    fact: 'Bei den Profis im Sumo gibt es keine Gewichtsklassen. Der Gegner kann also auch nur halb so schwer sein.',
    source: en('Ōrora_Satoshi'),
  },
  // also: https://de.wikipedia.org/wiki/Biathlon (50 m) https://en.wikipedia.org/wiki/Penalty_kick_(association_football) (11 m) https://de.wikipedia.org/wiki/Darts (2.37 m) https://de.wikipedia.org/wiki/Bogenschießen (122 cm, the fact)
  {
    kind: 'order', id: 'order-target-distance', by: 'target-distance', text: 'Sortiere danach, wie weit weg das Ziel ist', ends: ['am weitesten', 'am nächsten'],
    things: [
      { name: 'Bogenschießen (Olympia)', value: 70, shown: '70 Meter' },
      { name: 'Schießen beim Biathlon', value: 50, shown: '50 Meter' },
      { name: 'Elfmeter beim Fußball', value: 11, shown: '11 Meter' },
      { name: 'Darts', value: 2.37, shown: '2,37 Meter' },
    ],
    fact: 'Die Scheibe beim Bogenschießen ist 1,22 Meter breit. Der Kreis für zehn Punkte ist nur so groß wie eine CD.',
    source: en('Archery_at_the_Summer_Olympics'),
  },
  // 12 rounds of 3 minutes and 11 breaks of one minute; 58 to 59 seconds in Beijing in 2022. Free skating: four minutes, 10 seconds more or less. also: https://en.wikipedia.org/wiki/Free_skating https://en.wikipedia.org/wiki/Professional_boxing https://en.wikipedia.org/wiki/Bobsleigh_at_the_2022_Winter_Olympics_–_Four-man
  {
    kind: 'order', id: 'order-sport-duration', by: 'duration', text: 'Sortiere danach, wie lange es dauert', ends: ['am längsten', 'am kürzesten'],
    things: [
      { name: 'Boxkampf über 12 Runden', value: 2820, shown: '47 Minuten' },
      { name: 'Kür beim Eiskunstlauf', value: 240, shown: '4 Minuten' },
      { name: 'Fahrt im Viererbob', value: 59, shown: 'rund 1 Minute' },
      { name: 'Ritt auf einem Stier', value: 8, shown: '8 Sekunden' },
    ],
    fact: 'Acht Sekunden muss man beim Rodeo oben bleiben. Wer den Stier mit der freien Hand berührt, bekommt keine Punkte.',
    source: en('Bull_riding'),
  },
  // Champions, because women boxed in 1904 already, but only as a demonstration. The 800 m came back in 1960: https://en.wikipedia.org/wiki/Athletics_at_the_1928_Summer_Olympics_–_Women's_800_metres
  // also: https://de.wikipedia.org/wiki/Leichtathletik_bei_den_Olympischen_Sommerspielen_1928 https://en.wikipedia.org/wiki/Women's_boxing (2012) https://en.wikipedia.org/wiki/Charlotte_Cooper_(tennis) (1900)
  {
    kind: 'order', id: 'order-women-olympics', by: 'year', text: 'Sortiere danach, wann es die erste Olympiasiegerin gab', ends: ['zuerst', 'zuletzt'],
    things: [
      { name: 'Tennis', value: 1900, shown: '1900' },
      { name: '100-Meter-Lauf', value: 1928, shown: '1928' },
      { name: 'Marathon', value: 1984, shown: '1984' },
      { name: 'Boxen', value: 2012, shown: '2012' },
    ],
    fact: '1928 liefen Frauen auch 800 Meter. Danach hieß es, das sei zu anstrengend für sie. Erst 1960 durften sie es wieder.',
    source: en('Athletics_at_the_1984_Summer_Olympics_–_Women\'s_marathon'),
  },
  // The Circus Maximus: 150,000 at least, Pliny says 250,000, https://www.guinnessworldrecords.com/world-records/113985-largest-ancient-stadium 255,000.
  // The opera: 1,709 seats, https://www.wiener-staatsoper.at/fileadmin/Spielzeit_2022_23/Saalplan.pdf and places to stand, 567 in https://en.wikipedia.org/wiki/Vienna_State_Opera or a few less
  // also: https://en.wikipedia.org/wiki/Westfalenstadion (81,365) https://en.wikipedia.org/wiki/Centre_Court (14,979) https://de.wikipedia.org/wiki/Circus_Maximus (the fact)
  {
    kind: 'order', id: 'order-spectators', by: 'spectators', text: 'Sortiere danach, wie viele Zuschauer Platz haben', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Wagenrennen im alten Rom', value: 150000, shown: 'rund 150.000' },
      { name: 'Stadion in Dortmund', value: 81365, shown: '81.365' },
      { name: 'Tennis in Wimbledon', value: 14979, shown: '14.979' },
      { name: 'Staatsoper in Wien', value: 2276, shown: 'über 2.000' },
    ],
    fact: 'Der Circus Maximus in Rom war über 600 Meter lang. Heute ist er ein Park, und manchmal gibt es dort Konzerte.',
    source: en('Circus_Maximus'),
  },

  // --- Music
  // The main tube without the valves, B flat tuba 18 ft, horn in F 12 ft, trombone 9 ft, trumpet 4.5 ft. also: https://en.wikipedia.org/wiki/Alphorn (3.7 m in F, the fact)
  {
    kind: 'order', id: 'order-tubes', by: 'length', text: 'Sortiere nach der Länge, wenn man das Rohr gerade biegen würde', ends: ['am längsten', 'am kürzesten'],
    things: [
      { name: 'Tuba', value: 5.5, shown: '5,5 Meter' },
      { name: 'Waldhorn', value: 3.7, shown: '3,7 Meter' },
      { name: 'Posaune', value: 2.7, shown: '2,7 Meter' },
      { name: 'Trompete', value: 1.4, shown: '1,4 Meter' },
    ],
    fact: 'Das Waldhorn ist ungefähr so lang wie ein Alphorn. Es ist nur aufgerollt.',
    source: en('Pitch_of_brass_instruments'),
  },
  // 41 keys on the right and 120 buttons on the left. also: https://de.wikipedia.org/wiki/Klaviatur (88) https://en.wikipedia.org/wiki/Telephone_keypad (12) https://en.wikipedia.org/wiki/Trumpet (3 valves)
  {
    kind: 'order', id: 'order-keys', by: 'keys', text: 'Sortiere danach, wie viele Tasten und Knöpfe man drücken kann', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Großes Akkordeon', value: 161, shown: '161' },
      { name: 'Klavier', value: 88, shown: '88' },
      { name: 'Telefon mit Tasten', value: 12, shown: '12' },
      { name: 'Trompete', value: 3, shown: '3' },
    ],
    fact: 'Beim Akkordeon hat allein die linke Hand 120 Knöpfe. Beim Spielen sieht man sie nicht einmal.',
    source: en('Piano_accordion'),
  },
  // Beats a minute. also: https://en.wikipedia.org/wiki/Techno (120 to 150) https://en.wikipedia.org/wiki/Stayin'_Alive (103, and the fact) https://en.wikipedia.org/wiki/Imagine_(song) (75)
  {
    kind: 'order', id: 'order-beats', by: 'beats', text: 'Sortiere diese Musik nach dem Tempo', ends: ['am schnellsten', 'am langsamsten'],
    things: [
      { name: 'Wiener Walzer', value: 180, shown: '180 Schläge' },
      { name: 'Techno', value: 135, shown: 'rund 135 Schläge' },
      { name: 'Stayin’ Alive, Bee Gees', value: 103, shown: '103 Schläge' },
      { name: 'Imagine, John Lennon', value: 75, shown: '75 Schläge' },
    ],
    fact: 'Gezählt sind die Schläge in der Minute. Der langsame Walzer hat nur halb so viele wie der Wiener.',
    source: en('Viennese_waltz'),
  },
  // also: https://en.wikipedia.org/wiki/Der_Ring_des_Nibelungen (about 15 hours, four evenings) https://en.wikipedia.org/wiki/Symphony_No._9_(Beethoven) (65 to 70 minutes) https://en.wikipedia.org/wiki/Boléro (about 15 minutes)
  {
    kind: 'order', id: 'order-music-duration', by: 'duration', text: 'Sortiere diese Musik danach, wie lange sie dauert', ends: ['am längsten', 'am kürzesten'],
    things: [
      { name: 'Langsames Orgelstück', value: 335865600, shown: '639 Jahre' },
      { name: 'Der „Ring“ von Wagner', value: 900, shown: '15 Stunden' },
      { name: 'Beethovens Neunte', value: 68, shown: 'gut eine Stunde' },
      { name: 'Der „Boléro“ von Ravel', value: 15, shown: 'rund 15 Minuten' },
    ],
    fact: '„So langsam wie möglich“ schrieb John Cage dazu. Eine Orgel in Halberstadt spielt das Stück seit 2001 und bis 2640.',
    source: en('As_Slow_as_Possible'),
  },
  // Haydn 106 with two early ones, 104 with a number; Mozart 41 with a number. also: https://de.wikipedia.org/wiki/Sinfonie https://en.wikipedia.org/wiki/Symphony_No._45_(Haydn) (the fact)
  {
    kind: 'order', id: 'order-symphonies', by: 'symphonies', text: 'Sortiere danach, wie viele Sinfonien sie geschrieben haben', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Joseph Haydn', value: 104, shown: 'über 100' },
      { name: 'Mozart', value: 41, shown: 'über 40' },
      { name: 'Beethoven', value: 9, shown: '9' },
      { name: 'Johannes Brahms', value: 4, shown: '4' },
    ],
    fact: 'In Haydns „Abschiedssinfonie“ hört ein Musiker nach dem anderen auf, löscht seine Kerze und geht.',
    source: en('Joseph_Haydn'),
  },
  // The first run of the musicals (Cats and My Fair Lady came back later, the order stays), The Phantom of the Opera and The Mousetrap still go on: 16,000 and 30,700 at the end of 2026. also: https://en.wikipedia.org/wiki/List_of_the_longest-running_West_End_shows https://en.wikipedia.org/wiki/Cats_(musical) https://en.wikipedia.org/wiki/My_Fair_Lady (2,281)
  {
    kind: 'order', id: 'order-performances', by: 'performances', text: 'Sortiere danach, wie oft es bis jetzt in London gespielt wurde', ends: ['am häufigsten', 'am seltensten'],
    things: [
      { name: 'Die Mausefalle', value: 30000, shown: 'über 30.000-mal' },
      { name: 'Phantom der Oper', value: 15500, shown: 'über 15.000-mal' },
      { name: 'Cats', value: 8949, shown: 'über 8.900-mal' },
      { name: 'My Fair Lady', value: 2281, shown: 'über 2.200-mal' },
    ],
    fact: '„Die Mausefalle“ ist ein Krimi und läuft seit 1952. Am Ende bittet man die Zuschauer, den Mörder nicht zu verraten.',
    source: en('The_Mousetrap'),
  },

  // --- Film
  // Disney 22 and four honorary ones. also: https://en.wikipedia.org/wiki/Titanic_(1997_film) (11) https://en.wikipedia.org/wiki/The_Godfather (3) https://en.wikipedia.org/wiki/Psycho_(1960_film) (none) https://en.wikipedia.org/wiki/Snow_White_and_the_Seven_Dwarfs_(1937_film) (the fact)
  {
    kind: 'order', id: 'order-oscars', by: 'oscars', text: 'Sortiere danach, wie viele Oscars es gab', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Für Walt Disney', value: 26, shown: '26 Oscars' },
      { name: 'Für den Film „Titanic“', value: 11, shown: '11 Oscars' },
      { name: 'Für „Der Pate“', value: 3, shown: '3 Oscars' },
      { name: 'Für „Psycho“', value: 0, shown: 'kein einziger' },
    ],
    fact: 'Für „Schneewittchen“ bekam Disney einen Oscar in normaler Größe und dazu sieben ganz kleine.',
    source: en('Walt_Disney'),
  },
  // also: https://en.wikipedia.org/wiki/Apollo_program ($25.4 billion) https://en.wikipedia.org/wiki/Titanic_(1997_film) ($200 million) https://en.wikipedia.org/wiki/Empire_State_Building ($40.9 million). The fact is in the source: 120 to 150 million in dollars of 1997.
  {
    kind: 'order', id: 'order-cost', by: 'cost', text: 'Sortiere danach, was es damals gekostet hat', ends: ['am teuersten', 'am billigsten'],
    things: [
      { name: 'Flüge zum Mond, Apollo', value: 25400, shown: '25 Mrd. Dollar' },
      { name: 'Der Film „Titanic“', value: 200, shown: '200 Mio. Dollar' },
      { name: 'Empire State Building', value: 40.9, shown: '41 Mio. Dollar' },
      { name: 'Das Schiff Titanic', value: 7.5, shown: '7,5 Mio. Dollar' },
    ],
    fact: 'Der Film war auch umgerechnet teurer: Im Geld von 1997 hätte das Schiff höchstens 150 Millionen Dollar gekostet.',
    source: 'https://nofilmschool.com/movie-myth-monday-titanic',
  },

  // --- People and history
  // also: https://en.wikipedia.org/wiki/Soviet_Union (1922 to 1991) https://en.wikipedia.org/wiki/Berlin_Wall (1961 to 1989) https://en.wikipedia.org/wiki/The_Beatles (1960 to 1970). The telegraph on 24 October 1861, the end on the 26th.
  {
    kind: 'order', id: 'order-existed', by: 'existence', text: 'Sortiere danach, wie lange es das gab', ends: ['am längsten', 'am kürzesten'],
    things: [
      { name: 'Die Sowjetunion', value: 69, shown: '69 Jahre' },
      { name: 'Die Berliner Mauer', value: 28, shown: '28 Jahre' },
      { name: 'Die Beatles', value: 10, shown: '10 Jahre' },
      { name: 'Der Pony-Express, USA', value: 1.5, shown: '18 Monate' },
    ],
    fact: 'Den Pony-Express hat der Telegraf besiegt: Zwei Tage nachdem die Leitung fertig war, hörten die Reiter auf.',
    source: en('Pony_Express'),
  },
  // Solomon in the Bible, 1 Kings 11. also: https://de.wikipedia.org/wiki/Salomo (700 and 300 more) https://en.wikipedia.org/wiki/Zsa_Zsa_Gabor (9, one of them annulled, so some count 8) https://en.wikipedia.org/wiki/Wives_of_Henry_VIII (6)
  {
    kind: 'order', id: 'order-marriages', by: 'marriages', text: 'Sortiere danach, wie viele Ehepartner sie hatten', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'König Salomo (Bibel)', value: 700, shown: '700 Frauen' },
      { name: 'Zsa Zsa Gabor', value: 9, shown: '9 Männer' },
      { name: 'König Heinrich VIII.', value: 6, shown: '6 Frauen' },
      { name: 'Casanova', value: 0, shown: 'nie verheiratet' },
    ],
    fact: 'Zum Schluss war Casanova Bibliothekar in einem Schloss in Böhmen. Dort schrieb er seine Erinnerungen auf.',
    source: wiki('Giacomo_Casanova'),
  },
  // Paintings only. also: https://en.wikipedia.org/wiki/Vincent_van_Gogh (860 in oil) https://en.wikipedia.org/wiki/Rembrandt (about 300) https://en.wikipedia.org/wiki/Leonardo_da_Vinci (fewer than 25)
  {
    kind: 'order', id: 'order-paintings', by: 'paintings', text: 'Sortiere danach, wie viele Gemälde von ihnen bekannt sind', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Bob Ross aus dem TV', value: 30000, shown: 'rund 30.000' },
      { name: 'Vincent van Gogh', value: 860, shown: 'rund 860' },
      { name: 'Rembrandt', value: 300, shown: 'rund 300' },
      { name: 'Leonardo da Vinci', value: 20, shown: 'keine 25' },
    ],
    fact: 'Für fast jede Sendung malte Bob Ross dasselbe Bild dreimal: einmal vorher, einmal vor der Kamera und einmal danach.',
    source: en('Bob_Ross'),
  },
  // also: https://en.wikipedia.org/wiki/Thomas_Edison (1,093 in the USA) https://en.wikipedia.org/wiki/Alfred_Nobel (355) https://arxiv.org/abs/1709.00666 (Einstein, about 50, with others) https://spectrum.ieee.org/albert-einsteinrefrigerator-technician (45 of them for refrigerators)
  {
    kind: 'order', id: 'order-patents', by: 'patents', text: 'Sortiere danach, wie viele Patente sie hatten', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Thomas Edison', value: 1093, shown: '1.093' },
      { name: 'Alfred Nobel', value: 355, shown: '355' },
      { name: 'Albert Einstein', value: 50, shown: 'rund 50' },
      { name: 'Michael Jackson', value: 1, shown: '1' },
    ],
    fact: 'Jacksons Patent sind Schuhe, die am Boden einrasten. So konnte er sich auf der Bühne ganz weit nach vorn lehnen.',
    source: en('Michael_Jackson'),
  },
  // also: https://en.wikipedia.org/wiki/Charles_III https://en.wikipedia.org/wiki/Elizabeth_II https://en.wikipedia.org/wiki/Louis_XIV (four). Mary was born on 8 December 1542 and crowned on 9 September 1543.
  {
    kind: 'order', id: 'order-throne-age', by: 'age', text: 'Sortiere danach, wie alt sie waren, als sie auf den Thron kamen', ends: ['am ältesten', 'am jüngsten'],
    things: [
      { name: 'König Charles III.', value: 73, shown: '73 Jahre' },
      { name: 'Königin Elisabeth II.', value: 25, shown: '25 Jahre' },
      { name: 'König Ludwig XIV.', value: 4, shown: '4 Jahre' },
      { name: 'Maria Stuart', value: 0.016, shown: '6 Tage' },
    ],
    fact: 'Mit neun Monaten wurde Maria Stuart gekrönt. Königin von Schottland war sie da schon fast ihr ganzes Leben.',
    source: en('Mary,_Queen_of_Scots'),
  },
  // Armor for the field. For tournaments it could weigh 50 kg, the order stays.
  // The suit of Apollo 14 with the backpack. also: https://artsandculture.google.com/asset/pressure-suit-a7-l-shepard-apollo-14-flown/4QHS3kbGMFbScQ (82 kg) https://en.wikipedia.org/wiki/Mask_of_Tutankhamun (10.2 kg) https://en.wikipedia.org/wiki/St_Edward's_Crown (2.23 kg)
  {
    kind: 'order', id: 'order-worn', by: 'weight', text: 'Sortiere danach, wie schwer es ist, wenn man es trägt', ends: ['am schwersten', 'am leichtesten'],
    things: [
      { name: 'Anzug für den Mond', value: 82, shown: '82 Kilo' },
      { name: 'Rüstung eines Ritters', value: 20, shown: '15 bis 25 Kilo' },
      { name: 'Maske von Tutanchamun', value: 10.2, shown: '10 Kilo' },
      { name: 'Krone von König Charles', value: 2.23, shown: '2,2 Kilo' },
    ],
    fact: 'Eine Rüstung war gut am Körper verteilt. Ein Ritter konnte darin rennen und springen.',
    source: en('Plate_armour'),
  },
  // Faust 1772 to 1831, The Lord of the Rings 1937 to 1949, the ceiling 1508 to 1512, Messiah in 24 days. also: https://en.wikipedia.org/wiki/Goethe's_Faust https://en.wikipedia.org/wiki/The_Lord_of_the_Rings https://en.wikipedia.org/wiki/Sistine_Chapel_ceiling https://en.wikipedia.org/wiki/Hallelujah_Chorus (the fact)
  {
    kind: 'order', id: 'order-making', by: 'making-time', text: 'Sortiere danach, wie lange daran gearbeitet wurde', ends: ['am längsten', 'am kürzesten'],
    things: [
      { name: 'Goethes „Faust“', value: 60, shown: 'rund 60 Jahre' },
      { name: '„Der Herr der Ringe“', value: 12, shown: '12 Jahre' },
      { name: 'Michelangelos Deckenbild', value: 4, shown: '4 Jahre' },
      { name: 'Händels „Messias“', value: 0.066, shown: '24 Tage' },
    ],
    fact: 'Zum „Messias“ gehört das berühmte „Halleluja“. Viele Zuhörer stehen dabei bis heute auf.',
    source: en('Messiah_(Handel)'),
  },
  // also: https://news.un.org/en/node/1145647 (269 minutes in 1960) https://en.wikipedia.org/wiki/I_Have_a_Dream https://okra.stanford.edu/link/document630828-113 (17.7) https://www.loc.gov/exhibits/gettysburg-address/ (two minutes)
  {
    kind: 'order', id: 'order-speeches', by: 'duration', text: 'Sortiere diese Reden nach der Länge', ends: ['am längsten', 'am kürzesten'],
    things: [
      { name: 'Fidel Castro vor der UNO', value: 16140, shown: '4,5 Stunden' },
      { name: '„I Have a Dream“', value: 1060, shown: '17 Minuten' },
      { name: 'Lincoln in Gettysburg', value: 120, shown: '2 Minuten' },
      { name: 'Hitchcocks Oscar-Rede', value: 6, shown: '6 Sekunden' },
    ],
    fact: 'Hitchcock sagte 1968 nur „Thank you“, machte eine Pause und sagte dann noch „very much indeed“.',
    source: 'https://www.mentalfloss.com/entertainment/movies/10-oscar-winners-whose-speeches-were-under-11-words',
  },

  // --- Travel and cities
  // Wall Street: 605 m, the German Wikipedia has about 800, the order is the same.
  // Broadway in Manhattan only. also: https://en.wikipedia.org/wiki/Broadway_(Manhattan) (13 mi) https://en.wikipedia.org/wiki/Champs-Élysées (1.9 km) https://en.wikipedia.org/wiki/Las_Vegas_Strip (4.2 mi, and the fact)
  {
    kind: 'order', id: 'order-streets', by: 'length', text: 'Sortiere diese berühmten Straßen nach der Länge', ends: ['am längsten', 'am kürzesten'],
    things: [
      { name: 'Broadway in Manhattan', value: 20.9, shown: '21 Kilometer' },
      { name: 'Strip in Las Vegas', value: 6.8, shown: '6,8 Kilometer' },
      { name: 'Champs-Élysées, Paris', value: 1.9, shown: '1,9 Kilometer' },
      { name: 'Wall Street, New York', value: 0.605, shown: 'rund 600 Meter' },
    ],
    fact: 'An der Wall Street stand früher wirklich ein Wall aus Holz. Er schützte die Stadt, als sie noch holländisch war.',
    source: en('Wall_Street'),
  },
  // Manneken Pis: 55.5 cm, the German Wikipedia has 61.
  // The figures without their pedestals. also: https://en.wikipedia.org/wiki/Christ_the_Redeemer_(statue) https://en.wikipedia.org/wiki/David_(Michelangelo) https://en.wikipedia.org/wiki/The_Little_Mermaid_(statue)
  {
    kind: 'order', id: 'order-statues', by: 'height', text: 'Sortiere diese Figuren nach der Größe', ends: ['am größten', 'am kleinsten'],
    things: [
      { name: 'Christus in Rio', value: 30, shown: '30 Meter' },
      { name: 'David in Florenz', value: 5.17, shown: '5,17 Meter' },
      { name: 'Meerjungfrau, Kopenhagen', value: 1.25, shown: '1,25 Meter' },
      { name: 'Manneken Pis in Brüssel', value: 0.555, shown: 'rund 60 cm' },
    ],
    fact: 'Manneken Pis hat rund tausend Kostüme. Für die gibt es in Brüssel sogar ein eigenes Museum.',
    source: en('Manneken_Pis'),
  },
  // also: https://en.wikipedia.org/wiki/The_Last_Supper_(Leonardo) (880 cm) https://en.wikipedia.org/wiki/The_Night_Watch (437 cm) https://en.wikipedia.org/wiki/Mona_Lisa (53 cm)
  {
    kind: 'order', id: 'order-painting-width', by: 'width', text: 'Sortiere diese Gemälde danach, wie breit sie sind', ends: ['am breitesten', 'am schmalsten'],
    things: [
      { name: 'Leonardos „Abendmahl“', value: 880, shown: '8,80 Meter' },
      { name: 'Rembrandts „Nachtwache“', value: 437, shown: '4,37 Meter' },
      { name: 'Mona Lisa', value: 53, shown: '53 cm' },
      { name: 'Dalís weiche Uhren', value: 33, shown: '33 cm' },
    ],
    fact: 'Auf die weichen Uhren kam Dalí nach eigenen Worten durch einen Camembert, der in der Sonne zerlief.',
    source: en('The_Persistence_of_Memory'),
  },
  // also: https://en.wikipedia.org/wiki/Paris (105.4) https://en.wikipedia.org/wiki/Manhattan https://en.wikipedia.org/wiki/Capri (10.4) https://en.wikipedia.org/wiki/Blue_Mustang (the fact)
  {
    kind: 'order', id: 'order-area-cities', by: 'area', text: 'Sortiere danach, wie viel Fläche es hat', ends: ['am größten', 'am kleinsten'],
    things: [
      { name: 'Flughafen von Denver', value: 135.7, shown: '136 km²' },
      { name: 'Paris ohne Vororte', value: 105.4, shown: '105 km²' },
      { name: 'Manhattan in New York', value: 59, shown: '59 km²' },
      { name: 'Die Insel Capri', value: 10.4, shown: '10 km²' },
    ],
    fact: 'Vor dem Flughafen steht ein blaues Pferd, fast zehn Meter hoch. Nachts leuchten seine Augen rot.',
    source: en('Denver_International_Airport'),
  },
  // also: https://en.wikipedia.org/wiki/Walt_Disney_World (109, others 101 to 113) https://en.wikipedia.org/wiki/Monaco (2.08) https://en.wikipedia.org/wiki/Vatican_City (0.44 or 0.49)
  {
    kind: 'order', id: 'order-area-small', by: 'area', text: 'Sortiere danach, wie groß die Fläche ist', ends: ['am größten', 'am kleinsten'],
    things: [
      { name: 'Disney World in Florida', value: 109, shown: 'rund 110 km²' },
      { name: 'Central Park, New York', value: 3.41, shown: '3,4 km²' },
      { name: 'Monaco', value: 2.08, shown: '2,1 km²' },
      { name: 'Vatikan', value: 0.49, shown: 'knapp 0,5 km²' },
    ],
    fact: 'Der Central Park sieht aus wie Natur. Aber sogar die Seen darin sind künstlich angelegt.',
    source: en('Central_Park'),
  },
  // The year it was finished or opened. also: https://en.wikipedia.org/wiki/White_House https://en.wikipedia.org/wiki/London_Underground https://en.wikipedia.org/wiki/Golden_Gate_Bridge
  {
    kind: 'order', id: 'order-older-building', by: 'year', text: 'Sortiere diese Bauwerke nach dem Alter', ends: ['am ältesten', 'am jüngsten'],
    things: [
      { name: 'Das Weiße Haus', value: 1800, shown: 'fertig 1800' },
      { name: 'U-Bahn in London', value: 1863, shown: 'eröffnet 1863' },
      { name: 'Schloss Neuschwanstein', value: 1886, shown: 'eröffnet 1886' },
      { name: 'Golden Gate Bridge', value: 1937, shown: 'eröffnet 1937' },
    ],
    fact: 'Nur 172 Tage hat König Ludwig II. in Neuschwanstein gewohnt. Kurz nach seinem Tod kamen schon die ersten Besucher.',
    source: en('Neuschwanstein_Castle'),
  },

  // --- Countries
  // Europe and Africa, not Spain and Morocco: those two have a border on land, in Ceuta and Melilla.
  // The Diomede islands 3.8 km apart. also: https://en.wikipedia.org/wiki/Straits_of_Florida (150 km) https://en.wikipedia.org/wiki/Strait_of_Dover (33 km) https://en.wikipedia.org/wiki/Strait_of_Gibraltar (14.2 km)
  {
    kind: 'order', id: 'order-gaps', by: 'gap', text: 'Sortiere danach, wie breit das Meer dazwischen mindestens ist', ends: ['am breitesten', 'am schmalsten'],
    things: [
      { name: 'USA und Kuba', value: 150, shown: '150 Kilometer' },
      { name: 'England und Frankreich', value: 33, shown: '33 Kilometer' },
      { name: 'Europa und Afrika', value: 14.2, shown: '14 Kilometer' },
      { name: 'USA und Russland', value: 3.8, shown: '4 Kilometer' },
    ],
    fact: 'So nah sind sich zwei Inseln vor Alaska. Zwischen ihnen liegt die Datumsgrenze: Drüben ist schon morgen.',
    source: en('Diomede_Islands'),
  },
  // Million square kilometers. also: https://en.wikipedia.org/wiki/Africa (30.3) https://en.wikipedia.org/wiki/Russia (17.1) https://en.wikipedia.org/wiki/Australia (7.7) https://en.wikipedia.org/wiki/Greenland (2.2)
  {
    kind: 'order', id: 'order-area-world', by: 'area', text: 'Sortiere danach, wie groß die Fläche wirklich ist', ends: ['am größten', 'am kleinsten'],
    things: [
      { name: 'Afrika', value: 30.3, shown: '30 Mio. km²' },
      { name: 'Russland', value: 17.1, shown: '17 Mio. km²' },
      { name: 'Australien', value: 7.7, shown: '7,7 Mio. km²' },
      { name: 'Grönland', value: 2.17, shown: '2,2 Mio. km²' },
    ],
    fact: 'Auf vielen Weltkarten sehen Grönland und Afrika gleich groß aus. In Wahrheit passt Grönland 14-mal hinein.',
    source: en('Mercator_projection'),
  },
  // With everything overseas, without the claims in Antarctica. Britain has 8 as soon as the Chagos Islands belong to Mauritius, the order stays. also: https://en.wikipedia.org/wiki/Time_in_China
  // Tahiti is 11 hours behind Paris, 12 in summer.
  {
    kind: 'order', id: 'order-time-zones', by: 'time-zones', text: 'Sortiere nach der Zahl der Zeitzonen, mit allen Inseln', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Frankreich', value: 12, shown: '12 Zeitzonen' },
      { name: 'Großbritannien', value: 9, shown: '9 Zeitzonen' },
      { name: 'Brasilien', value: 4, shown: '4 Zeitzonen' },
      { name: 'China', value: 1, shown: '1 Zeitzone' },
    ],
    fact: 'Zu Frankreich gehören Inseln auf der ganzen Welt. Isst man in Paris zu Mittag, ist auf Tahiti tiefe Nacht.',
    source: en('List_of_time_zones_by_country'),
  },
  // also: https://en.wikipedia.org/wiki/Languages_of_South_Africa (12, and the fact) https://en.wikipedia.org/wiki/Languages_of_Switzerland (4) https://en.wikipedia.org/wiki/Languages_of_Brazil (1)
  {
    kind: 'order', id: 'order-languages', by: 'languages', text: 'Sortiere danach, wie viele Amtssprachen das Land hat', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Bolivien', value: 37, shown: '37 Sprachen' },
      { name: 'Südafrika', value: 12, shown: '12 Sprachen' },
      { name: 'Schweiz', value: 4, shown: '4 Sprachen' },
      { name: 'Brasilien', value: 1, shown: '1 Sprache' },
    ],
    fact: 'In Bolivien zählen die Sprachen der Ureinwohner mit. In Südafrika ist auch die Gebärdensprache eine Amtssprache.',
    source: en('Languages_of_Bolivia'),
  },
  // also: https://en.wikipedia.org/wiki/Flag_of_the_United_States (50) https://en.wikipedia.org/wiki/Flag_of_Europe (12) https://en.wikipedia.org/wiki/Flag_of_China (5)
  {
    kind: 'order', id: 'order-stars', by: 'stars', text: 'Sortiere danach, wie viele Sterne auf der Flagge sind', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'USA', value: 50, shown: '50 Sterne' },
      { name: 'Brasilien', value: 27, shown: '27 Sterne' },
      { name: 'Europa', value: 12, shown: '12 Sterne' },
      { name: 'China', value: 5, shown: '5 Sterne' },
    ],
    fact: 'Die Flagge von Brasilien zeigt den Himmel über Rio de Janeiro am 15. November 1889. Da wurde das Land Republik.',
    source: en('Flag_of_Brazil'),
  },
  // The poem has 158, officially the anthem is only the first two. That is why the text says "alle mitgezählt".
  // also: https://en.wikipedia.org/wiki/Wilhelmus (15) https://en.wikipedia.org/wiki/The_Star-Spangled_Banner (4) https://en.wikipedia.org/wiki/Marcha_Real (no official words)
  {
    kind: 'order', id: 'order-anthem-verses', by: 'verses', text: 'Sortiere danach, wie viele Strophen die Hymne hat, alle mitgezählt', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Griechenland', value: 158, shown: '158 Strophen' },
      { name: 'Niederlande', value: 15, shown: '15 Strophen' },
      { name: 'USA', value: 4, shown: '4 Strophen' },
      { name: 'Spanien', value: 0, shown: 'gar kein Text' },
    ],
    fact: 'Keine Angst: In Griechenland singt man nur die ersten zwei Strophen. Dieselbe Hymne gilt auch auf Zypern.',
    source: en('Hymn_to_Liberty'),
  },
  // also: https://en.wikipedia.org/wiki/Canada–United_States_border (8,891) https://en.wikipedia.org/wiki/France–Germany_border (450) https://en.wikipedia.org/wiki/Borders_of_Vatican_City (3.2) https://en.wikipedia.org/wiki/French_Guiana (the fact)
  {
    kind: 'order', id: 'order-borders', by: 'border', text: 'Sortiere danach, wie lang die gemeinsame Grenze ist', ends: ['am längsten', 'am kürzesten'],
    things: [
      { name: 'USA und Kanada', value: 8891, shown: '8.891 km' },
      { name: 'Frankreich, Brasilien', value: 730, shown: '730 km' },
      { name: 'Frankreich, Deutschland', value: 450, shown: '450 km' },
      { name: 'Italien und Vatikan', value: 3.2, shown: '3,2 km' },
    ],
    fact: 'Ein Stück von Südamerika gehört zu Frankreich: Französisch-Guayana. Dort bezahlt man mit dem Euro.',
    source: en('Brazil–French_Guiana_border'),
  },

  // --- Money
  // All in dollars, with the fees. also: https://www.npr.org/2024/07/17/nx-s1-5043576/apex-the-stegosaurus-sells-on-auction-for-record-44-6-million https://group.mercedes-benz.com/company/news/uhlenhaut-coupe.html (135 million euros in 2022, $143 million) https://www.rollingstone.com/culture/culture-news/marilyn-monroes-happy-birthday-mr-president-dress-sells-for-4-8-million-113128/
  {
    kind: 'order', id: 'order-auction', by: 'price', text: 'Sortiere danach, was bei einer Auktion dafür bezahlt wurde', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Mercedes von 1955', value: 143, shown: '143 Mio. Dollar' },
      { name: 'Skelett vom Dinosaurier', value: 44.6, shown: '45 Mio. Dollar' },
      { name: 'Eine alte Briefmarke', value: 8.3, shown: '8,3 Mio. Dollar' },
      { name: 'Kleid von Marilyn Monroe', value: 4.8, shown: '4,8 Mio. Dollar' },
    ],
    fact: 'Die Briefmarke kommt aus Britisch-Guayana und kostete einmal einen Cent. Es gibt auf der ganzen Welt nur diese eine.',
    source: en('British_Guiana_1c_magenta'),
  },
  // also: https://www.cbsnews.com/news/diego-maradona-hand-of-god-jersey-auction-record ($9.3 million) https://www.ksl.com/article/50794440/hat-worn-by-napoleon-sold-for-21m-at-auction-of-french-emperors-belongings ($2.1 million) https://www.cbsnews.com/news/princess-diana-black-sheep-sweater-auction-1-143-million
  {
    kind: 'order', id: 'order-celebrity-things', by: 'price', text: 'Sortiere nach dem Preis, den Sammler dafür bezahlt haben', ends: ['am teuersten', 'am billigsten'],
    things: [
      { name: 'Trikot von Maradona', value: 9300000, shown: '9,3 Mio. Dollar' },
      { name: 'Hut von Napoleon', value: 2100000, shown: '2,1 Mio. Dollar' },
      { name: 'Pullover von Lady Di', value: 1143000, shown: '1,1 Mio. Dollar' },
      { name: 'Zigarre von Churchill', value: 12000, shown: '12.000 Dollar' },
    ],
    fact: 'Die Zigarre war schon halb geraucht. Churchill hatte sie 1947 bei einer Reise nach Paris im Mund.',
    source: 'https://www.ksl.com/article/46137898/half-smoked-winston-churchill-cigar-sells-for-12000',
  },
  // Net wages in West Germany, figures of the IW: 339 or 352 hours for the television, 14:29, 3:30 and 0:39. also: https://www.t-online.de/finanzen/id_41469174/si_0/kaufkraft-wie-lange-sie-fuer-brot-bier-und-butter-arbeiten-muessen.html (shoes, butter, television) https://de.wikipedia.org/wiki/Zweites_Deutsches_Fernsehen (the fact)
  {
    kind: 'order', id: 'order-work-1960', by: 'working-time', text: 'Sortiere danach, wie lange man 1960 dafür arbeiten musste', ends: ['am längsten', 'am kürzesten'],
    things: [
      { name: 'Fernseher, schwarz-weiß', value: 339, shown: 'über 300 Stunden' },
      { name: 'Ein Paar Damenschuhe', value: 14.5, shown: '14,5 Stunden' },
      { name: 'Ein Pfund Kaffee', value: 3.5, shown: '3,5 Stunden' },
      { name: 'Ein halbes Pfund Butter', value: 0.65, shown: '39 Minuten' },
    ],
    fact: 'So war es im Durchschnitt in Westdeutschland. Für das Pfund Kaffee reichten im Jahr 2018 schon 20 Minuten.',
    source: 'https://www.iwkoeln.de/studien/christoph-schroeder-mit-einer-stunde-arbeit-deutlich-mehr-im-einkaufskorb-als-frueher-399337.html',
  },

  // --- Language and books
  // also: https://en.wikipedia.org/wiki/The_Adventures_of_Pinocchio (260) https://de.wikipedia.org/wiki/Asterix (120) https://en.wikipedia.org/wiki/Harry_Potter_in_translation (85, and the fact)
  {
    kind: 'order', id: 'order-translations', by: 'translations', text: 'Sortiere danach, in wie viele Sprachen es übersetzt wurde', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Der kleine Prinz', value: 600, shown: 'rund 600' },
      { name: 'Pinocchio', value: 260, shown: 'rund 260' },
      { name: 'Asterix', value: 120, shown: 'rund 120' },
      { name: 'Harry Potter', value: 85, shown: 'rund 85' },
    ],
    fact: 'Dialekte sind mitgezählt. Harry Potter gibt es sogar auf Latein und auf Altgriechisch.',
    source: en('The_Little_Prince'),
  },
  // Goethe: the words in his writings, 90,000. A grown-up: 12,000 to 16,000 in use. The budgie Puck: 1,728 in the Guinness book. No child of two: from 50 to 350, and it understands many more than it says. also: https://www.guinnessworldrecords.com/world-records/70967-largest-vocabulary-for-a-bird-ever https://en.hadw-bw.de/gwb https://www.duden.de/sprachwissen/sprachratgeber/Zum-Umfang-des-deutschen-Wortschatzes
  {
    kind: 'order', id: 'order-vocabulary', by: 'vocabulary', text: 'Sortiere danach, wer die meisten Wörter kann', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Goethe', value: 90000, shown: 'rund 90.000' },
      { name: 'Erwachsener im Alltag', value: 14000, shown: 'rund 14.000' },
      { name: 'Wellensittich mit Rekord', value: 1728, shown: '1.728' },
      { name: 'Hund mit dem Rekord', value: 1022, shown: '1.022' },
    ],
    fact: 'Die Hündin hieß Chaser. Sie kannte 1.022 Spielzeuge beim Namen und brachte das richtige.',
    source: en('Chaser_(dog)'),
  },
  // also: https://en.wikipedia.org/wiki/Jules_Maigret (75) https://en.wikipedia.org/wiki/Hercule_Poirot (33) https://en.wikipedia.org/wiki/Miss_Marple (12)
  {
    kind: 'order', id: 'order-detectives', by: 'novels', text: 'Sortiere die Detektive nach der Zahl der Romane mit ihnen', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Kommissar Maigret', value: 75, shown: '75 Romane' },
      { name: 'Hercule Poirot', value: 33, shown: '33 Romane' },
      { name: 'Miss Marple', value: 12, shown: '12 Romane' },
      { name: 'Sherlock Holmes', value: 4, shown: '4 Romane' },
    ],
    fact: 'Gezählt sind nur die Romane der Erfinder. Die meisten Fälle von Sherlock Holmes sind Kurzgeschichten, 56 Stück.',
    source: en('Canon_of_Sherlock_Holmes'),
  },
  // also: https://en.wikipedia.org/wiki/Agatha_Christie (66) https://en.wikipedia.org/wiki/Charles_Dickens (15) https://en.wikipedia.org/wiki/Jane_Austen (6) https://www.deseret.com/2000/5/28/19509245/chapter-closes-on-an-era-of-romance-br-prolific-author-barbara-cartland-dies-at-age-98/ (the fact)
  // https://theweek.com/culture-life/books/the-great-dictator-drily-hilarious-biography-of-barbara-cartland (the secretary). 723 or 724 titles, it depends on the source.
  {
    kind: 'order', id: 'order-novelists', by: 'novels', text: 'Sortiere danach, wie viele Romane sie geschrieben haben', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Cartland, Liebesromane', value: 723, shown: 'über 700 Romane' },
      { name: 'Agatha Christie, Krimis', value: 66, shown: '66 Romane' },
      { name: 'Charles Dickens', value: 15, shown: '15 Romane' },
      { name: 'Jane Austen', value: 6, shown: '6 Romane' },
    ],
    fact: 'Barbara Cartland schrieb nicht selbst. Sie lag auf dem Sofa und diktierte ihre Liebesromane einer Sekretärin.',
    source: en('Barbara_Cartland'),
  },

  // --- Games and toys, companies
  // A Greek bowl in Berlin from about 440 BC, John Spilsbury around 1760. also: https://en.wikipedia.org/wiki/Jigsaw_puzzle (and the fact) https://en.wikipedia.org/wiki/Teddy_bear https://en.wikipedia.org/wiki/Barbie
  {
    kind: 'order', id: 'order-old-toys', by: 'year', text: 'Sortiere danach, wie lange es dieses Spielzeug schon gibt', ends: ['am längsten', 'am kürzesten'],
    things: [
      { name: 'Jo-Jo', value: 2460, shown: 'rund 2.500 Jahre' },
      { name: 'Puzzle', value: 265, shown: 'seit rund 1760' },
      { name: 'Teddybär', value: 124, shown: 'seit 1902' },
      { name: 'Barbie', value: 67, shown: 'seit 1959' },
    ],
    fact: 'Die ersten Puzzles waren zersägte Landkarten aus Holz. Kinder sollten damit Erdkunde lernen.',
    source: en('Yo-yo'),
  },
  // also: https://en.wikipedia.org/wiki/Barbie https://de.wikipedia.org/wiki/Playmobil (7.5 cm, and the fact) https://de.wikipedia.org/wiki/Zauberwürfel (5.7 cm) https://en.wikipedia.org/wiki/Lego_minifigure (4 cm)
  {
    kind: 'order', id: 'order-toy-size', by: 'height', text: 'Sortiere dieses Spielzeug nach der Größe', ends: ['am größten', 'am kleinsten'],
    things: [
      { name: 'Barbie', value: 29, shown: '29 cm' },
      { name: 'Figur von Playmobil', value: 7.5, shown: '7,5 cm' },
      { name: 'Zauberwürfel', value: 5.7, shown: '5,7 cm' },
      { name: 'Figur von Lego', value: 4, shown: '4 cm' },
    ],
    fact: 'Die Größe von Playmobil ist kein Zufall: Mit 7,5 Zentimetern passt die Figur genau in eine Kinderhand.',
    source: wiki('Playmobil'),
  },
  // also: https://en.wikipedia.org/wiki/Lottery_mathematics (13,983,816) https://en.wikipedia.org/wiki/List_of_poker_hands (2,598,960). At the first move 16 with the pawns and 4 with the knights.
  {
    kind: 'order', id: 'order-possibilities', by: 'possibilities', text: 'Sortiere danach, wie viele Möglichkeiten es gibt', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Zauberwürfel verdrehen', value: 43252003274489860000, shown: '43 Trillionen' },
      { name: 'Lotto, 6 aus 49', value: 13983816, shown: '14 Millionen' },
      { name: '5 Karten beim Poker', value: 2598960, shown: '2,6 Millionen' },
      { name: 'Erster Zug beim Schach', value: 20, shown: '20' },
    ],
    fact: 'Den Zauberwürfel kann man trotzdem immer lösen, egal wie er verdreht ist: Mehr als 20 Züge braucht es nie.',
    source: en('Rubik\'s_Cube'),
  },
  // also: https://en.wikipedia.org/wiki/Levi_Strauss_&_Co. https://en.wikipedia.org/wiki/Haribo https://en.wikipedia.org/wiki/Adidas https://en.wikipedia.org/wiki/Hanafuda (the fact)
  {
    kind: 'order', id: 'order-companies', by: 'year', text: 'Sortiere diese Firmen nach ihrem Alter', ends: ['am ältesten', 'am jüngsten'],
    things: [
      { name: 'Levi’s, Jeans', value: 1853, shown: 'seit 1853' },
      { name: 'Nintendo, Videospiele', value: 1889, shown: 'seit 1889' },
      { name: 'Haribo, Gummibärchen', value: 1920, shown: 'seit 1920' },
      { name: 'Adidas, Schuhe', value: 1949, shown: 'seit 1949' },
    ],
    fact: 'Nintendo hat mit Spielkarten angefangen, von Hand gemacht. Karten verkauft die Firma in Japan bis heute.',
    source: en('Nintendo'),
  },

  // --- Records
  // All ten nails together, 1,306.58 cm in 2022, https://www.guinnessworldrecords.com/world-records/longest-fingernails-(female)-ever
  // also: https://en.wikipedia.org/wiki/Hans_Langseth (5.33 m, and the fact) https://en.wikipedia.org/wiki/Robert_Wadlow (2.72 m) https://en.wikipedia.org/wiki/Chandra_Bahadur_Dangi (54.6 cm)
  {
    kind: 'order', id: 'order-body-records', by: 'length', text: 'Sortiere diese Weltrekorde nach der Länge', ends: ['am längsten', 'am kürzesten'],
    things: [
      { name: 'Alle zehn Fingernägel', value: 13.07, shown: '13 Meter' },
      { name: 'Längster Bart', value: 5.33, shown: '5,33 Meter' },
      { name: 'Größter Mann', value: 2.72, shown: '2,72 Meter' },
      { name: 'Kleinster Mann', value: 0.546, shown: '55 cm' },
    ],
    fact: 'Der Bart gehörte einem Norweger, der nach Amerika ausgewandert war. Heute liegt er in einem Museum in Washington.',
    source: en('Nail_(anatomy)'),
  },
  // The breath with pure oxygen beforehand, 14 June 2025. also: https://www.guinnessworldrecords.com/news/2023/1/whats-the-limit-to-how-long-a-human-can-stay-awake-733188 (453 hours 40 minutes in 1986) https://en.wikipedia.org/wiki/Isner–Mahut_match_at_the_2010_Wimbledon_Championships (11:05) https://www.guinnessworldrecords.com/world-records/longest-time-breath-held-voluntarily-(male) (29:03)
  {
    kind: 'order', id: 'order-endurance', by: 'endurance', text: 'Sortiere danach, wie lange jemand das geschafft hat', ends: ['am längsten', 'am kürzesten'],
    things: [
      { name: 'Wach bleiben', value: 453.7, shown: 'fast 19 Tage' },
      { name: 'Küssen ohne Pause', value: 58.6, shown: '58 Stunden' },
      { name: 'Ein Tennisspiel', value: 11.1, shown: '11 Stunden' },
      { name: 'Die Luft anhalten', value: 0.484, shown: '29 Minuten' },
    ],
    fact: 'Beim Wachbleiben und beim Küssen ohne Pause zählt Guinness nicht mehr mit: So lange ohne Schlaf ist zu gefährlich.',
    source: 'https://www.guinnessworldrecords.com/news/2024/11/rested-guinness-world-records-titles-and-why-we-no-longer-monitor-them',
  },

  // --- Fairy tales and stories
  // also: https://en.wikipedia.org/wiki/Sleeping_Beauty https://en.wikipedia.org/wiki/Odysseus (and the fact) https://en.wikipedia.org/wiki/Around_the_World_in_Eighty_Days
  {
    kind: 'order', id: 'order-story-time', by: 'duration', text: 'Sortiere danach, wie lange es in der Geschichte dauert', ends: ['am längsten', 'am kürzesten'],
    things: [
      { name: 'Dornröschen schläft', value: 100, shown: '100 Jahre' },
      { name: 'Robinson auf der Insel', value: 28, shown: '28 Jahre' },
      { name: 'Odysseus will nach Hause', value: 10, shown: '10 Jahre' },
      { name: 'Jules Verne: um die Welt', value: 0.22, shown: '80 Tage' },
    ],
    fact: 'Mit dem Krieg war Odysseus sogar 20 Jahre weg. Als er zurückkam, erkannte ihn nur einer sofort: sein alter Hund.',
    source: en('Robinson_Crusoe'),
  },
  // Papa Smurf: 542, 546 or 553, it depends on the source. also: https://en.wikipedia.org/wiki/The_Smurfs (the fact) https://en.wikipedia.org/wiki/Methuselah https://en.wikipedia.org/wiki/Bilbo_Baggins (his birthday in "The Lord of the Rings") https://en.wikipedia.org/wiki/Pippi_Longstocking
  {
    kind: 'order', id: 'order-story-age', by: 'age', text: 'Sortiere danach, wie alt sie in der Geschichte sind', ends: ['am ältesten', 'am jüngsten'],
    things: [
      { name: 'Methusalem (Bibel)', value: 969, shown: '969 Jahre' },
      { name: 'Papa Schlumpf', value: 542, shown: 'über 540 Jahre' },
      { name: 'Bilbo, Herr der Ringe', value: 111, shown: '111 Jahre' },
      { name: 'Pippi Langstrumpf', value: 9, shown: '9 Jahre' },
    ],
    fact: 'Auch die anderen Schlümpfe sind älter, als sie aussehen: Die meisten sind rund 100 Jahre alt.',
    source: en('Papa_Smurf'),
  },
  // The Santa María: 19 m, the German Wikipedia has 23.6. also: https://en.wikipedia.org/wiki/Queen_Mary_2 (345 m) https://en.wikipedia.org/wiki/Titanic (269 m) https://en.wikipedia.org/wiki/Noah's_Ark (300 cubits, about 134 m)
  {
    kind: 'order', id: 'order-ships', by: 'length', text: 'Sortiere diese Schiffe nach der Länge', ends: ['am längsten', 'am kürzesten'],
    things: [
      { name: '„Queen Mary 2“', value: 345, shown: '345 Meter' },
      { name: 'Titanic', value: 269, shown: '269 Meter' },
      { name: 'Arche Noah (Bibel)', value: 134, shown: 'rund 134 Meter' },
      { name: 'Schiff von Kolumbus', value: 20, shown: 'rund 20 Meter' },
    ],
    fact: 'Die „Santa María“ lief an Weihnachten auf Grund. Aus ihrem Holz bauten die Männer eine kleine Festung.',
    source: en('Santa_María_(ship)'),
  },
];
