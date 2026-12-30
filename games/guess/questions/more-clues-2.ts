import type { YearQuestion } from '../types';

const wiki = (page: string) => `https://de.wikipedia.org/wiki/${encodeURI(page)}`;
const english = (page: string) => `https://en.wikipedia.org/wiki/${encodeURI(page)}`;

/**
 * Three things from the same calendar year, 1970 to 2025. `source` proves the first of them, the lines with "also" the others and the fact.
 * The English version often has other things from that year: their sources are in the lines with "en".
 */
export const clues: YearQuestion[] = [
  // also: https://de.wikipedia.org/wiki/Tatort_(Fernsehreihe) (and the fact) https://de.wikipedia.org/wiki/Wahlalter
  // en: https://en.wikipedia.org/wiki/Boeing_747 (22 January, New York to London, and the fact) https://en.wikipedia.org/wiki/Houston,_we_have_a_problem
  {
    kind: 'year', id: 'clues-running-legs', year: 1970,
    text: 'Die Beatles trennen sich, am Sonntag läuft der allererste „Tatort“, und in Deutschland darf man jetzt mit achtzehn wählen. Wann war das?',
    fact: 'Die Beine im Vorspann gehören dem Schauspieler Horst Lettenmayer. Dafür bekam er ein einziges Mal 400 Mark.',
    source: wiki('The_Beatles'),
  },
  // also: https://de.wikipedia.org/wiki/McDonald’s (4 December, Munich) https://de.wikipedia.org/wiki/Die_Sendung_mit_der_Maus
  // en: https://en.wikipedia.org/wiki/Walt_Disney_World https://en.wikipedia.org/wiki/Imagine_(John_Lennon_song)
  {
    kind: 'year', id: 'clues-late-vote', year: 1971,
    text: 'In welchem Jahr dürfen die Schweizer Frauen endlich wählen, bekommt München den ersten McDonald’s und die Maus ihre eigene Sendung?',
    fact: 'Im Kanton Appenzell Innerrhoden mussten die Frauen noch fast zwanzig Jahre warten. Dann half ihnen das höchste Gericht.',
    source: wiki('Frauenstimmrecht_in_der_Schweiz'),
  },
  // also: https://de.wikipedia.org/wiki/Der_Pate_(Film) https://de.wikipedia.org/wiki/Misstrauensvotum (27 April)
  // en: https://en.wikipedia.org/wiki/Pong (August, Andy Capp's Tavern) https://en.wikipedia.org/wiki/1972_visit_by_Richard_Nixon_to_China
  {
    kind: 'year', id: 'clues-dachshund', year: 1972,
    text: 'Ein bunter Dackel wirbt für Olympia, „Der Pate“ kommt ins Kino, und Willy Brandt übersteht ein Misstrauensvotum. Welches Jahr war das?',
    fact: 'Der Dackel hieß Waldi. Sogar die Strecke für den Marathon durch München hatte die Form eines Dackels.',
    source: english('Waldi'),
  },
  // also: https://de.wikipedia.org/wiki/Sesamstraße https://en.wikipedia.org/wiki/Martin_Cooper_(inventor) (and the fact)
  // en: https://en.wikipedia.org/wiki/1973_oil_crisis https://en.wikipedia.org/wiki/The_Dark_Side_of_the_Moon
  {
    kind: 'year', id: 'clues-empty-highway', year: 1973,
    text: 'Auf der Autobahn gehen Leute spazieren, Ernie und Bert lernen Deutsch, und in New York spricht jemand ins erste Handy. Welches Jahr ist das?',
    fact: 'Der Erfinder rief mit dem Handy zuerst seinen Konkurrenten an. Der arbeitete auch gerade an so einem Telefon.',
    source: wiki('Autofreier_Sonntag'),
  },
  // also: https://de.wikipedia.org/wiki/Volljährigkeit https://en.wikipedia.org/wiki/Bohemian_Rhapsody https://www.nasa.gov/history/45-years-ago-historic-handshake-in-space/ (the fact)
  // en: https://en.wikipedia.org/wiki/Microsoft https://en.wikipedia.org/wiki/Jaws_(film)
  {
    kind: 'year', id: 'clues-toast', year: 1975,
    text: 'Im All geben sich Amerikaner und Russen die Hand, mit achtzehn ist man jetzt volljährig, und Queen singt „Bohemian Rhapsody“. Wann war das?',
    fact: 'Zum Anstoßen hatten die Russen Tuben dabei, auf denen Wodka stand. Drin waren aber Rote-Bete-Suppe und Johannisbeersaft.',
    source: english('Apollo–Soyuz'),
  },
  // also: https://de.wikipedia.org/wiki/Rosi_Mittermaier https://de.wikipedia.org/wiki/Concorde
  // en: https://en.wikipedia.org/wiki/Nadia_Comăneci (and the fact) https://en.wikipedia.org/wiki/Apple_Inc.
  {
    kind: 'year', id: 'clues-buckle-up', year: 1976,
    text: 'Vorn im Auto muss man sich jetzt anschnallen, Rosi Mittermaier holt zweimal Gold, und die Concorde fliegt ihre ersten Gäste. Wann war das?',
    fact: 'Wer den Gurt nicht anlegte, musste noch mehr als acht Jahre lang nichts bezahlen. Erst mit dem Bußgeld machten fast alle mit.',
    source: wiki('Gurtpflicht'),
  },
  // also: https://lexetius.com/BGB/1356 (1 July) https://de.wikipedia.org/wiki/Krieg_der_Sterne https://de.wikipedia.org/wiki/Voyager_Golden_Record (and the fact)
  // en: https://en.wikipedia.org/wiki/Silver_Jubilee_of_Elizabeth_II
  {
    kind: 'year', id: 'clues-golden-record', year: 1977,
    text: 'Eine goldene Platte fliegt ins All, Amerika sieht „Krieg der Sterne“, und laut Gesetz ist der Haushalt nicht mehr Frauensache. Wann war das?',
    fact: 'Auf der Platte sind Grüße in 55 Sprachen, Mozart und Chuck Berry. Falls da draußen jemand zuhört.',
    source: wiki('Voyager_Golden_Record'),
  },
  // also: https://de.wikipedia.org/wiki/Schmach_von_Córdoba https://de.wikipedia.org/wiki/Sigmund_Jähn
  // https://www.volksstimme.de/deutschland-und-welt/als-ddr-pilot-sigmund-jahn-ins-weltall-flog-919458 (the fact)
  // en: https://en.wikipedia.org/wiki/Grease_(film) https://en.wikipedia.org/wiki/Garfield (and the fact)
  {
    kind: 'year', id: 'clues-three-popes', year: 1978,
    text: 'In welchem Jahr hat Rom drei Päpste, Österreich einen Grund zum Jubeln in Córdoba und Deutschland den ersten Mann im All?',
    fact: 'Jähn hatte ein Sandmännchen dabei. Im All wurde es zum Spaß mit der russischen Puppe Mascha verheiratet.',
    source: wiki('Dreipäpstejahr'),
  },
  // also: https://de.wikipedia.org/wiki/Dschinghis_Khan_(Lied) https://de.wikipedia.org/wiki/Walkman
  // en: https://en.wikipedia.org/wiki/Another_Brick_in_the_Wall
  {
    kind: 'year', id: 'clues-sewing-machine', year: 1979,
    text: 'Zwei Familien fliegen im selbst genähten Ballon aus der DDR, Dschinghis Khan tanzt beim Grand Prix, und es gibt den Walkman. Wann war das?',
    fact: 'So viel Stoff fiel auf. Darum sagten sie beim Einkaufen, sie wären in einem Segelclub.',
    source: wiki('Ballonflucht'),
  },
  // also: https://de.wikipedia.org/wiki/Bündnis_90/Die_Grünen https://de.wikipedia.org/wiki/Fußball-Europameisterschaft_1980
  // en: https://en.wikipedia.org/wiki/Pac-Man https://en.wikipedia.org/wiki/1980_United_States_presidential_election https://en.wikipedia.org/wiki/Who_shot_J.R.%3F (and the fact)
  {
    kind: 'year', id: 'clues-one-hour', year: 1980,
    text: 'Deutschland stellt die Uhren auf Sommerzeit, in Karlsruhe entstehen die Grünen, und Horst Hrubesch schießt uns zum EM-Titel. Wann war das?',
    fact: 'Die Schweiz machte noch nicht mit. Einen Sommer lang musste man an der Grenze die Uhr umstellen.',
    source: wiki('Sommerzeit'),
  },
  // also: https://de.wikipedia.org/wiki/Wetten,_dass_..%3F https://de.wikipedia.org/wiki/IBM_Personal_Computer
  // https://en.wikipedia.org/wiki/Wedding_of_Prince_Charles_and_Lady_Diana_Spencer (the fact)
  // en: https://en.wikipedia.org/wiki/MTV
  {
    kind: 'year', id: 'clues-mixed-up', year: 1981,
    text: 'Diana heiratet Prinz Charles, Frank Elstner erfindet „Wetten, dass..?“, und IBM verkauft den ersten PC. Welches Jahr schreiben wir?',
    fact: 'Vor dem Altar brachte Diana die Vornamen durcheinander. Sie sagte „Philip Charles“ statt „Charles Philip“.',
    source: wiki('Hochzeit_von_Charles,_Prince_of_Wales,_und_Lady_Diana_Spencer'),
  },
  // also: https://de.wikipedia.org/wiki/Helmut_Kohl https://www.digitalfernsehen.de/news/technik/tech/40-jahre-cd-aus-hannover-langenhagen-in-die-welt-610878/
  // https://en.wikipedia.org/wiki/Ein_bi%C3%9Fchen_Frieden (the fact)
  // en: https://en.wikipedia.org/wiki/E.T._the_Extra-Terrestrial (and the fact) https://en.wikipedia.org/wiki/William,_Prince_of_Wales
  {
    kind: 'year', id: 'clues-silver-disc', year: 1982,
    text: 'Nicole singt „Ein bisschen Frieden“, Helmut Kohl wird Kanzler, und bei Hannover werden die ersten CDs gepresst. In welchem Jahr war das?',
    fact: 'Nach dem Sieg sang Nicole das Lied noch einmal, und zwar in vier Sprachen: Deutsch, Englisch, Französisch und Holländisch.',
    source: wiki('Ein_bißchen_Frieden'),
  },
  // also: https://de.wikipedia.org/wiki/99_Luftballons https://de.wikipedia.org/wiki/Swatch https://en.wikipedia.org/wiki/Hitler_Diaries (the fact)
  // en: https://en.wikipedia.org/wiki/Moonwalk_(dance)
  {
    kind: 'year', id: 'clues-wrong-letter', year: 1983,
    text: 'Der „Stern“ fällt auf falsche Hitler-Tagebücher herein, Nena singt von Luftballons, und die erste Swatch tickt. Welches Jahr war das?',
    fact: 'Vorn auf einem Buch klebte „FH“ statt „AH“. Der Fälscher hatte aus Versehen den falschen Buchstaben genommen.',
    source: wiki('Hitler-Tagebücher'),
  },
  // also: https://de.wikipedia.org/wiki/Tetris https://de.wikipedia.org/wiki/Sat.1 (and the fact)
  // en: https://en.wikipedia.org/wiki/Ghostbusters https://en.wikipedia.org/wiki/1984_United_States_presidential_election https://en.wikipedia.org/wiki/Alexey_Pajitnov (the fact)
  {
    kind: 'year', id: 'clues-hand-in-hand', year: 1984,
    text: 'Kohl und Mitterrand stehen Hand in Hand, ein Russe erfindet „Tetris“, und in Deutschland beginnt das Privatfernsehen. Wann war das?',
    fact: 'Das neue Fernsehen kam am Neujahrsmorgen aus einem Keller in Ludwigshafen. Später wurde daraus Sat.1.',
    source: wiki('Helmut_Kohl'),
  },
  // also: https://de.wikipedia.org/wiki/Rock_Me_Amadeus (and the fact) https://de.wikipedia.org/wiki/Nuklearkatastrophe_von_Tschernobyl
  // en: https://en.wikipedia.org/wiki/Halley's_Comet (and the fact) https://en.wikipedia.org/wiki/Channel_Tunnel
  {
    kind: 'year', id: 'clues-salad', year: 1986,
    text: 'Maradona trifft mit der „Hand Gottes“, Falco ist in Amerika die Nummer eins, und im Mai mag niemand mehr frischen Salat. Wann war das?',
    fact: '„Rock Me Amadeus“ war das erste Lied auf Deutsch, das in den USA ganz oben in der Hitparade stand.',
    source: wiki('Fußball-Weltmeisterschaft_1986'),
  },
  // also: https://de.wikipedia.org/wiki/Red_Bull https://de.wikipedia.org/wiki/Dirty_Dancing https://en.wikipedia.org/wiki/Mathias_Rust (the fact)
  {
    kind: 'year', id: 'clues-bridge', year: 1987,
    text: 'Ein Achtzehnjähriger landet mit dem Flugzeug am Roten Platz, Österreich trinkt Red Bull, und im Kino läuft „Dirty Dancing“. Wann war das?',
    fact: 'Er landete auf einer Brücke. Die Oberleitung, die sonst darüber hing, war genau an diesem Morgen abgebaut worden.',
    source: wiki('Mathias_Rust'),
  },
  // also: https://de.wikipedia.org/wiki/Alf_(Fernsehserie) https://en.wikipedia.org/wiki/Moscow_Summit_(1988) https://en.wikipedia.org/wiki/Steffi_Graf (the fact)
  // en: https://en.wikipedia.org/wiki/Don't_Worry,_Be_Happy (and the fact)
  {
    kind: 'year', id: 'clues-cat-lover', year: 1988,
    text: 'Alf stürzt in die Garage und hat Appetit auf Katzen, Steffi Graf gewinnt einfach alles, und Reagan besucht Moskau. Welches Jahr ist es?',
    fact: 'Im Endspiel von Paris gewann Steffi Graf 6:0 und 6:0. Nach 34 Minuten war alles vorbei.',
    source: wiki('Alf_(Fernsehserie)'),
  },
  // also: https://de.wikipedia.org/wiki/Wimbledon_Championships_1989 https://de.wikipedia.org/wiki/Langer_Donnerstag
  // en: https://en.wikipedia.org/wiki/The_Simpsons (and the fact) https://en.wikipedia.org/wiki/Game_Boy https://en.wikipedia.org/wiki/14th_Dalai_Lama
  {
    kind: 'year', id: 'clues-half-sentence', year: 1989,
    text: 'Genscher steht in Prag auf dem Balkon, Becker und Graf siegen in Wimbledon, und donnerstags haben die Läden länger auf. Wann war das?',
    fact: 'Genscher kam nur bis zu den Worten „Ihre Ausreise“. Der Rest des Satzes ging im Jubel unter.',
    source: wiki('Hans-Dietrich_Genscher'),
  },
];
