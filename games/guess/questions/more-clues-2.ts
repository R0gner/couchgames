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
    kind: 'year', id: 'clues-running-legs', about: 'band-beatles', year: 1970,
    text: 'Die Beatles trennen sich, am Sonntag läuft der allererste „Tatort“, und in Deutschland darf man jetzt mit achtzehn wählen. Wann war das?',
    fact: 'Die Beine im Vorspann gehören dem Schauspieler Horst Lettenmayer. Dafür bekam er ein einziges Mal 400 Mark.',
    source: wiki('The_Beatles'),
  },
  // also: https://www.muenchenwiki.de/wiki/McDonald's (4 December) https://www.hdg.de/lemo/jahreschronik/1971.html (the mouse, 7 March, the show got its name a year later)
  // en: https://en.wikipedia.org/wiki/Walt_Disney_World https://guinnessworldrecords.com/news/2015/8/60/1971-first-ever-email-392973
  {
    kind: 'year', id: 'clues-late-vote', about: 'first-mcdonalds', year: 1971,
    text: 'In welchem Jahr dürfen die Schweizer Frauen endlich wählen, kommt McDonald’s nach München und die Maus zum ersten Mal ins Fernsehen?',
    fact: 'Im Kanton Appenzell Innerrhoden mussten die Frauen noch fast zwanzig Jahre warten. Dann half ihnen das höchste Gericht.',
    source: wiki('Frauenstimmrecht_in_der_Schweiz'),
  },
  // also: https://www.filmstarts.de/kritiken/1628.html (in German cinemas from 24 August) https://de.motor1.com/news/568238/50-jahre-vw-kaefer-weltmeister/ (17 February)
  // en: https://en.wikipedia.org/wiki/Pong (August, Andy Capp's Tavern) https://en.wikipedia.org/wiki/The_Godfather (March)
  {
    kind: 'year', id: 'clues-dachshund', year: 1972,
    text: 'Ein bunter Dackel wirbt für Olympia, „Der Pate“ kommt ins Kino, und der Käfer ist das meistgebaute Auto der Welt. Welches Jahr war das?',
    fact: 'Der Dackel hieß Waldi. Sogar die Strecke für den Marathon durch München hatte die Form eines Dackels.',
    source: english('Waldi'),
  },
  // also: https://de.wikipedia.org/wiki/Sesamstraße https://en.wikipedia.org/wiki/Martin_Cooper_(inventor) (and the fact)
  // en: https://en.wikipedia.org/wiki/1973_oil_crisis https://en.wikipedia.org/wiki/The_Dark_Side_of_the_Moon
  {
    kind: 'year', id: 'clues-empty-highway', about: 'sesame-street', year: 1973,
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
    kind: 'year', id: 'clues-buckle-up', about: 'the-concorde', year: 1976,
    text: 'Wann muss man sich vorn im Auto auf einmal anschnallen, holt Rosi Mittermaier zweimal Gold und fliegt die Concorde ihre ersten Gäste?',
    fact: 'Wer den Gurt nicht anlegte, musste noch mehr als acht Jahre lang nichts bezahlen. Erst mit dem Bußgeld machten fast alle mit.',
    source: wiki('Gurtpflicht'),
  },
  // also: https://lexetius.com/BGB/1356 (1 July) https://de.wikipedia.org/wiki/Ma_Baker (number one in June)
  // en: https://en.wikipedia.org/wiki/Star_Wars_(film) (May, in German cinemas only in 1978) https://en.wikipedia.org/wiki/Jimmy_Carter (20 January)
  {
    kind: 'year', id: 'clues-golden-record', year: 1977,
    text: 'Eine goldene Platte fliegt ins All, Boney M. singen „Ma Baker“, und laut Gesetz ist der Haushalt nicht mehr Frauensache. Wann war das?',
    fact: 'Auf der Platte sind Grüße in 55 Sprachen, Mozart und Chuck Berry. Falls da draußen jemand zuhört.',
    source: wiki('Voyager_Golden_Record'),
  },
  // also: https://de.wikipedia.org/wiki/Schmach_von_Córdoba https://de.wikipedia.org/wiki/Sigmund_Jähn
  // https://www.volksstimme.de/deutschland-und-welt/als-ddr-pilot-sigmund-jahn-ins-weltall-flog-919458 (the fact)
  // en: https://en.wikipedia.org/wiki/Grease_(film) https://en.wikipedia.org/wiki/Garfield (and the fact)
  {
    kind: 'year', id: 'clues-three-popes', about: 'new-pope', year: 1978,
    text: 'In welchem Jahr hat Rom drei Päpste, Österreich einen Grund zum Jubeln in Córdoba und Deutschland den ersten Mann im All?',
    fact: 'Jähn hatte ein Sandmännchen dabei. Im All wurde es zum Spaß mit der russischen Puppe Mascha verheiratet.',
    source: wiki('Dreipäpstejahr'),
  },
  // also: https://de.wikipedia.org/wiki/Dschinghis_Khan_(Lied) https://de.wikipedia.org/wiki/Walkman
  // en: https://en.wikipedia.org/wiki/Margaret_Thatcher (4 May)
  {
    kind: 'year', id: 'clues-sewing-machine', about: 'balloon-escape', year: 1979,
    text: 'Zwei Familien fliegen im selbst genähten Ballon aus der DDR, Dschinghis Khan tanzt beim Grand Prix, und es gibt den Walkman. Wann war das?',
    fact: 'So viel Stoff fiel auf. Darum sagten die Familien beim Einkaufen, sie wären in einem Segelclub.',
    source: wiki('Ballonflucht'),
  },
  // also: https://de.wikipedia.org/wiki/Bündnis_90/Die_Grünen https://de.wikipedia.org/wiki/Fußball-Europameisterschaft_1980
  // en: https://en.wikipedia.org/wiki/Pac-Man https://en.wikipedia.org/wiki/1980_United_States_presidential_election https://en.wikipedia.org/wiki/Who_shot_J.R.%3F (and the fact)
  {
    kind: 'year', id: 'clues-one-hour', about: 'person-reagan', year: 1980,
    text: 'Deutschland stellt die Uhren auf Sommerzeit, in Karlsruhe entstehen die Grünen, und Horst Hrubesch schießt uns zum EM-Titel. Wann war das?',
    fact: 'Die Schweiz machte noch nicht mit. Einen Sommer lang musste man an der Grenze die Uhr umstellen.',
    source: wiki('Sommerzeit'),
  },
  // also: https://de.wikipedia.org/wiki/Wetten,_dass_..%3F https://de.wikipedia.org/wiki/IBM_Personal_Computer
  // https://en.wikipedia.org/wiki/Wedding_of_Prince_Charles_and_Lady_Diana_Spencer (the fact)
  // en: https://en.wikipedia.org/wiki/MTV
  {
    kind: 'year', id: 'clues-mixed-up', about: 'person-charles', year: 1981,
    text: 'Diana heiratet Prinz Charles, im Fernsehen heißt es zum ersten Mal „Wetten, dass..?“, und IBM verkauft den ersten PC. Wann war das?',
    fact: 'Vor dem Altar brachte Diana die Vornamen durcheinander. Sie sagte „Philip Charles“ statt „Charles Philip“.',
    source: wiki('Hochzeit_von_Charles,_Prince_of_Wales,_und_Lady_Diana_Spencer'),
  },
  // also: https://de.wikipedia.org/wiki/Helmut_Kohl https://www.digitalfernsehen.de/news/technik/tech/40-jahre-cd-aus-hannover-langenhagen-in-die-welt-610878/
  // https://en.wikipedia.org/wiki/Ein_bi%C3%9Fchen_Frieden (the fact)
  // en: https://en.wikipedia.org/wiki/E.T._the_Extra-Terrestrial (and the fact) https://en.wikipedia.org/wiki/1982_FIFA_World_Cup
  {
    kind: 'year', id: 'clues-silver-disc', about: 'person-kohl', year: 1982,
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
  // also: https://de.wikipedia.org/wiki/Last_Christmas (3 December) https://de.wikipedia.org/wiki/Sat.1 (and the fact)
  // en: https://en.wikipedia.org/wiki/Ghostbusters https://en.wikipedia.org/wiki/Carl_Lewis
  // https://www.musicweek.com/news/read/wham-finally-reach-no-1-with-last-christmas-after-36-years/082304 (the fact)
  {
    kind: 'year', id: 'clues-hand-in-hand', about: 'person-kohl', year: 1984,
    text: 'Welches Jahr ist das: Kohl und Mitterrand stehen Hand in Hand, Wham! singen „Last Christmas“, und bei uns beginnt das Privatfernsehen?',
    fact: 'Das neue Fernsehen kam am Neujahrsmorgen aus einem Keller in Ludwigshafen. Später wurde daraus Sat.1.',
    source: wiki('Helmut_Kohl'),
  },
  // also: https://de.wikipedia.org/wiki/Rock_Me_Amadeus (and the fact) https://de.wikipedia.org/wiki/Halleyscher_Komet (February)
  // en: https://en.wikipedia.org/wiki/Halley's_Comet (the fact)
  {
    kind: 'year', id: 'clues-comet', year: 1986,
    text: 'Maradona trifft mit der „Hand Gottes“, Falco ist in Amerika die Nummer eins, und der Halleysche Komet kommt vorbei. Wann war das?',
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
    kind: 'year', id: 'clues-cat-lover', about: 'person-reagan', year: 1988,
    text: 'Alf stürzt in die Garage und hat Appetit auf Katzen, Steffi Graf gewinnt einfach alles, und Reagan besucht Moskau. Welches Jahr ist es?',
    fact: 'Im Endspiel von Paris gewann Steffi Graf 6:0 und 6:0. Nach 34 Minuten war alles vorbei.',
    source: wiki('Alf_(Fernsehserie)'),
  },
  // also: https://en.wikipedia.org/wiki/Looking_for_Freedom_(song) (number one that spring) https://de.wikipedia.org/wiki/Langer_Donnerstag (5 October)
  // en: https://en.wikipedia.org/wiki/The_Simpsons (and the fact) https://en.wikipedia.org/wiki/Game_Boy https://en.wikipedia.org/wiki/14th_Dalai_Lama
  {
    kind: 'year', id: 'clues-half-sentence', about: 'opening-hours', year: 1989,
    text: 'Genscher steht in Prag auf dem Balkon, Hasselhoff singt „Looking for Freedom“, und donnerstags sind die Läden länger auf. Wann war das?',
    fact: 'Genscher kam nur bis zu den Worten „Ihre Ausreise“. Der Rest des Satzes ging im Jubel unter.',
    source: wiki('Hans-Dietrich_Genscher'),
  },
  // also: https://de.wikipedia.org/wiki/Nelson_Mandela https://en.wikipedia.org/wiki/McDonald's_in_Russia (and the fact)
  // en: https://en.wikipedia.org/wiki/Home_Alone
  {
    kind: 'year', id: 'clues-long-line', about: 'first-mcdonalds', year: 1990,
    text: 'Matthias Reim singt „Verdammt, ich lieb’ dich“, Nelson Mandela kommt frei, und Moskau hat seinen ersten McDonald’s. Welches Jahr war das?',
    fact: 'Am ersten Tag warteten rund 38.000 Leute stundenlang auf ihren Burger. So viele waren noch bei keiner Eröffnung.',
    source: wiki('Verdammt,_ich_lieb’_Dich'),
  },
  // also: https://de.wikipedia.org/wiki/Ötzi (and the fact) https://de.wikipedia.org/wiki/Wind_of_Change
  // en: https://en.wikipedia.org/wiki/Dissolution_of_the_Soviet_Union https://en.wikipedia.org/wiki/Smells_Like_Teen_Spirit
  {
    kind: 'year', id: 'clues-new-name', about: 'the-scorpions', year: 1991,
    text: 'Raider heißt jetzt Twix, in den Alpen taut ein Mann aus dem Eis, und die Scorpions pfeifen „Wind of Change“. Welches Jahr war das?',
    fact: 'Erst dachten alle, der Mann im Eis wäre ein verunglückter Bergsteiger. Dabei lag er schon über 5000 Jahre dort.',
    source: wiki('Twix'),
  },
  // also: https://de.wikipedia.org/wiki/Fußball-Europameisterschaft_1992 https://de.wikipedia.org/wiki/Bill_Clinton
  // https://www.uefa.com/uefaeuro/history/news/0253-0d8135486170-021098663126-1000--snap-shot-denmark-s-92-winners (the fact)
  // en: https://en.wikipedia.org/wiki/1992_United_States_men's_Olympic_basketball_team https://en.wikipedia.org/wiki/Neil_Papworth (the fact)
  {
    kind: 'year', id: 'clues-kitchen', year: 1992,
    text: 'Die erste SMS wünscht frohe Weihnachten, Dänemark wird überraschend Europameister, und Bill Clinton gewinnt die Wahl. Wann war das?',
    fact: 'Dänemark durfte erst kurz vorher mitmachen, für Jugoslawien. Der Trainer wollte da eigentlich seine Küche neu machen.',
    source: wiki('Short_Message_Service'),
  },
  // also: https://de.wikipedia.org/wiki/Postleitzahl_(Deutschland) https://de.wikipedia.org/wiki/Tschechoslowakei https://en.wikipedia.org/wiki/Jurassic_Park_(film) (the fact)
  // en: https://en.wikipedia.org/wiki/World_Wide_Web
  {
    kind: 'year', id: 'clues-five-digits', year: 1993,
    text: 'Alle lernen eine neue Postleitzahl, im Kino brechen die Saurier aus, und aus der Tschechoslowakei werden zwei Länder. Welches Jahr war das?',
    fact: 'Die Saurier sieht man im ganzen Film nur 15 Minuten lang. Die meisten davon waren Modelle und nicht aus dem Computer.',
    source: wiki('Jurassic_Park'),
  },
  // also: https://de.wikipedia.org/wiki/Der_König_der_Löwen_(1994) (17 November) https://de.wikipedia.org/wiki/Michael_Schumacher
  // en: https://en.wikipedia.org/wiki/The_Lion_King (June) https://en.wikipedia.org/wiki/Friends
  {
    kind: 'year', id: 'clues-dry-feet', about: 'tv-friends', year: 1994,
    text: 'In welchem Jahr fahren die ersten Züge unter dem Ärmelkanal, kommt „Der König der Löwen“ ins Kino und wird Schumacher Weltmeister?',
    fact: 'Ein Bauarbeiter kam als Erster zu Fuß durch. Die BBC sagte, das habe seit 8000 Jahren keiner mehr geschafft.',
    source: english('Channel_Tunnel'),
  },
  // also: https://de.wikipedia.org/wiki/Schengener_Abkommen (26 March) https://de.wikipedia.org/wiki/James_Bond_007_–_GoldenEye
  // en: https://en.wikipedia.org/wiki/EBay (and the fact) https://en.wikipedia.org/wiki/Toy_Story
  {
    kind: 'year', id: 'clues-wrapped', about: 'james-bond', year: 1995,
    text: 'Der Reichstag ist eingepackt, nach Holland fährt man jetzt ohne Kontrolle, und Pierce Brosnan ist der neue James Bond. Wann war das?',
    fact: 'Christo und Jeanne-Claude hatten 24 Jahre lang darum gekämpft. Am Ende stimmte sogar der Bundestag darüber ab.',
    source: wiki('Verhüllter_Reichstag'),
  },
  // also: https://de.wikipedia.org/wiki/Fußball-Europameisterschaft_1996 https://de.wikipedia.org/wiki/Ladenschluss (1 November) https://en.wikipedia.org/wiki/Dolly_(sheep) (the fact)
  // en: https://en.wikipedia.org/wiki/Tamagotchi https://en.wikipedia.org/wiki/Macarena_(song)
  {
    kind: 'year', id: 'clues-sheep', about: 'opening-hours', year: 1996,
    text: 'Schaf Dolly kommt zur Welt, Oliver Bierhoff schießt das Golden Goal, und die Läden dürfen abends bis acht Uhr öffnen. Wann war das?',
    fact: 'Dolly entstand aus einer Zelle vom Euter. Darum bekam sie den Namen der Sängerin Dolly Parton.',
    source: wiki('Dolly_(Schaf)'),
  },
  // also: https://de.wikipedia.org/wiki/Gerhard_Schröder https://de.wikipedia.org/wiki/Reform_der_deutschen_Rechtschreibung_von_1996 (1 August)
  // en: https://en.wikipedia.org/wiki/Google (and the fact) https://en.wikipedia.org/wiki/70th_Academy_Awards https://en.wikipedia.org/wiki/Good_Friday_Agreement
  {
    kind: 'year', id: 'clues-double-s', year: 1998,
    text: 'Guildo Horn hat uns alle lieb, Gerhard Schröder wird Kanzler, und „daß“ schreibt man auf einmal „dass“. In welchem Jahr war das?',
    fact: 'Das Lied für Guildo Horn war von Stefan Raab. Er nannte sich dafür „Alf Igel“, ein Scherz auf den Schlagerkönig Ralph Siegel.',
    source: wiki('Guildo_hat_euch_lieb!'),
  },
  // also: https://de.wikipedia.org/wiki/Deutscher_Bundestag https://de.wikipedia.org/wiki/UEFA_Champions_League_1998/99
  // https://inside.fifa.com/news/united-stun-bayern-in-camp-nou-comeback-2343860 (the fact)
  // en: https://en.wikipedia.org/wiki/SpongeBob_SquarePants (and the fact) https://en.wikipedia.org/wiki/The_Matrix https://en.wikipedia.org/wiki/Euro
  {
    kind: 'year', id: 'clues-elevator', about: 'euro-money', year: 1999,
    text: 'Der Bundestag zieht nach Berlin, Günther Jauch sucht die ersten Millionäre, und Bayern verliert in der Nachspielzeit. Wann war das?',
    fact: 'Der Chef der UEFA war gerade im Aufzug. Unten sah er dann: Die Sieger weinen, und die Verlierer tanzen.',
    source: 'https://de.wikipedia.org/wiki/Wer_wird_Million%C3%A4r%3F',
  },
  // also: https://de.wikipedia.org/wiki/Olympische_Sommerspiele_2000 https://de.wikipedia.org/wiki/Internationale_Raumstation
  // https://www.nasa.gov/history/space-station-20th-expedition-1-arrives-at-the-international-space-station/ (the fact)
  // en: https://en.wikipedia.org/wiki/Year_2000_problem
  {
    kind: 'year', id: 'clues-container', year: 2000,
    text: 'Zlatko zieht in den „Big Brother“-Container, drei Männer ziehen in die Raumstation ISS, und Sydney feiert Olympia. Welches Jahr war das?',
    fact: 'Als Erstes schalteten die drei im All zwei wichtige Dinge ein: das heiße Wasser und das Klo.',
    source: wiki('Big_Brother_(Fernsehshow)'),
  },
  // also: https://de.wikipedia.org/wiki/Der_Schuh_des_Manitu https://de.wikipedia.org/wiki/Starterkit (17 December, and the fact)
  // en: https://en.wikipedia.org/wiki/Harry_Potter_and_the_Philosopher's_Stone_(film) https://en.wikipedia.org/wiki/IPod https://en.wikipedia.org/wiki/Dennis_Tito (and the fact)
  {
    kind: 'year', id: 'clues-four-minutes', about: 'harry-potter', year: 2001,
    text: 'Wann ist Schalke vier Minuten lang Meister, lachen alle über den „Schuh des Manitu“ und verkauft die Bank Beutel mit Euromünzen?',
    fact: 'In jedem Beutel waren 20 Münzen für 20 Mark. Sie waren genau einen Pfennig mehr wert, und den zahlte der Staat.',
    source: wiki('FC_Schalke_04'),
  },
  // also: https://de.wikipedia.org/wiki/Fußball-Weltmeisterschaft_2002 https://en.wikipedia.org/wiki/The_Ketchup_Song_(Aserejé) (and the fact)
  // en: https://en.wikipedia.org/wiki/Euro_banknotes https://en.wikipedia.org/wiki/Spider-Man_(2002_film)
  {
    kind: 'year', id: 'clues-nonsense-song', about: 'euro-money', year: 2002,
    text: 'Die Schweiz tritt der UNO bei, alle tanzen zum „Ketchup Song“, und Deutschland verliert das WM-Finale in Japan. Wann war das?',
    fact: 'Im „Ketchup Song“ singt einer ein englisches Lied mit und kann kein Englisch. Darum ist der Refrain nur Unsinn.',
    source: 'https://hls-dhs-dss.ch/de/articles/026469/2013-01-10/',
  },
  // also: https://de.wikipedia.org/wiki/Arnold_Schwarzenegger https://de.wikipedia.org/wiki/Fußball-Weltmeisterschaft_der_Frauen_2003
  // https://de.wikipedia.org/wiki/Fußball-Europameisterschaft_der_Frauen_1989 (the fact)
  // en: https://en.wikipedia.org/wiki/Concorde (24 October, and the fact) https://en.wikipedia.org/wiki/Finding_Nemo
  {
    kind: 'year', id: 'clues-coffee-set', about: 'the-concorde', year: 2003,
    text: 'In welchem Jahr kosten Dosen auf einmal Pfand, wird Arnold Schwarzenegger Gouverneur und werden unsere Fußballerinnen Weltmeister?',
    fact: 'Es war ihr erster WM-Titel. Für ihren ersten Sieg bei einer EM hatten sie noch ein Kaffeeservice bekommen.',
    source: wiki('Einwegpfand'),
  },
  // also: https://de.wikipedia.org/wiki/Praxisgebühr https://de.wikipedia.org/wiki/Dragostea_din_tei (and the fact)
  // en: https://en.wikipedia.org/wiki/Facebook (and the fact) https://en.wikipedia.org/wiki/2004_enlargement_of_the_European_Union https://en.wikipedia.org/wiki/Friends
  {
    kind: 'year', id: 'clues-linden-tree', about: 'tv-friends', year: 2004,
    text: 'Welches Jahr ist das: Otto Rehhagel holt mit Griechenland den EM-Titel, beim Arzt zahlt man zehn Euro, und alle singen „Dragostea din tei“?',
    fact: 'Kaum jemand verstand das Lied, denn es ist auf Rumänisch. Der Titel heißt wörtlich „Liebe aus dem Lindenbaum“.',
    source: wiki('Otto_Rehhagel'),
  },
  // also: https://de.wikipedia.org/wiki/Benedikt_XVI. https://en.wikipedia.org/wiki/Me_at_the_zoo (23 April, and the fact)
  // en: https://en.wikipedia.org/wiki/March_of_the_Penguins
  {
    kind: 'year', id: 'clues-long-trunks', about: 'new-pope', year: 2005,
    text: 'Schnappi, das kleine Krokodil, ist die Nummer eins, ein Bayer wird Papst, und bei YouTube gibt es das erste Video. Wann war das?',
    fact: 'Das erste Video dauert 19 Sekunden. Ein junger Mann steht im Zoo und sagt, dass die Elefanten lange Rüssel haben.',
    source: english('Schnappi,_das_kleine_Krokodil'),
  },
  // also: https://de.wikipedia.org/wiki/Pluto https://de.wikipedia.org/wiki/Zinédine_Zidane
  // en: https://en.wikipedia.org/wiki/Twitter https://americandialect.org/plutoed_voted_2006_word_of_the_year/ (the fact)
  {
    kind: 'year', id: 'clues-lost-planet', year: 2006,
    text: 'Pluto ist kein Planet mehr, Bruno der Bär spaziert durch Bayern, und Zidane verliert im Endspiel die Nerven. In welchem Jahr war das?',
    fact: 'Bärenjäger aus Finnland suchten Bruno mit ihren Hunden. Nach knapp zwei Wochen gaben sie auf.',
    source: wiki('JJ1'),
  },
  // also: https://de.wikipedia.org/wiki/Usain_Bolt https://de.wikipedia.org/wiki/Siegessäule_(Berlin) (24 July) https://en.wikipedia.org/wiki/Usain_Bolt (the fact)
  // en: https://en.wikipedia.org/wiki/Mamma_Mia!_(film) https://en.wikipedia.org/wiki/2008_United_States_presidential_election
  {
    kind: 'year', id: 'clues-shoelace', about: 'band-abba', year: 2008,
    text: 'Das Rauchverbot in Kneipen gilt nun in jedem Bundesland, Usain Bolt läuft allen davon, und Obama spricht an der Siegessäule. Wann war das?',
    fact: 'Beim Weltrekord in Peking war Bolts Schnürsenkel offen. Und gejubelt hat er schon vor dem Ziel.',
    source: wiki('Nichtraucherschutzgesetze_in_Deutschland'),
  },
  // also: https://en.wikipedia.org/wiki/US_Airways_Flight_1549 https://de.wikipedia.org/wiki/Avatar_–_Aufbruch_nach_Pandora (17 December) https://www.nbcnews.com/news/amp/wbna28984884 (the fact)
  // en: https://en.wikipedia.org/wiki/Susan_Boyle https://en.wikipedia.org/wiki/WhatsApp
  {
    kind: 'year', id: 'clues-library-book', year: 2009,
    text: 'Für alte Autos gibt der Staat Geld, ein Flugzeug landet auf dem Fluss in New York, und im Kino läuft „Avatar“. Welches Jahr war das?',
    fact: 'Im Flugzeug blieb ein Buch aus der Bücherei zurück. Der Pilot bat um Aufschub, und die Bücherei verzieh ihm alles.',
    source: wiki('Umweltprämie'),
  },
  // also: https://de.wikipedia.org/wiki/Satellite_(Lied) https://de.wikipedia.org/wiki/IPad
  // en: https://en.wikipedia.org/wiki/2010_Copiapó_mining_accident
  {
    kind: 'year', id: 'clues-eight-arms', year: 2010,
    text: 'Ein Krake weiß die Fußballergebnisse schon vorher, Lena gewinnt mit „Satellite“, und Apple bringt das erste iPad heraus. Wann war das?',
    fact: 'Krake Paul wählte immer zwischen zwei Kisten mit Futter. Bei der WM lag er achtmal hintereinander richtig.',
    source: wiki('Paul_(Krake)'),
  },
  // also: https://de.wikipedia.org/wiki/Wehrpflicht_in_Deutschland https://de.wikipedia.org/wiki/Harry_Potter_und_die_Heiligtümer_des_Todes_–_Teil_2
  // en: https://en.wikipedia.org/wiki/Siri https://en.wikipedia.org/wiki/Harry_Potter_and_the_Deathly_Hallows_–_Part_2
  {
    kind: 'year', id: 'clues-second-cake', about: 'harry-potter', year: 2011,
    text: 'Wann heiratet William seine Kate, muss in Deutschland keiner mehr zum Bund und zaubert Harry Potter zum letzten Mal im Kino?',
    fact: 'William wünschte sich noch einen zweiten Kuchen, aus Schokolade und Keksen. Das Rezept kam aus der Königsfamilie.',
    source: english('Wedding_of_Prince_William_and_Catherine_Middleton'),
  },
  // also: https://de.wikipedia.org/wiki/UEFA_Champions_League_2012/13 https://en.wikipedia.org/wiki/Resignation_of_Pope_Benedict_XVI (and the fact)
  // en: https://en.wikipedia.org/wiki/Selfie https://en.wikipedia.org/wiki/Frozen_(2013_film)
  {
    kind: 'year', id: 'clues-latin', about: 'new-pope', year: 2013,
    text: 'In der Lasagne steckt Pferdefleisch, der Papst tritt zurück, und in Wembley spielt Bayern gegen Dortmund. In welchem Jahr war das?',
    fact: 'Der Papst sagte es auf Latein. Eine Reporterin konnte Latein und hatte die Nachricht als Erste.',
    source: wiki('Pferdefleischskandal_in_Europa_2013'),
  },
  // also: https://de.wikipedia.org/wiki/Conchita_Wurst https://de.wikipedia.org/wiki/Referendum_über_die_Unabhängigkeit_Schottlands_2014
  // https://en.wikipedia.org/wiki/Ice_Bucket_Challenge (the fact)
  // en: https://en.wikipedia.org/wiki/Brazil_v_Germany_(2014_FIFA_World_Cup)
  {
    kind: 'year', id: 'clues-cold-shower', about: 'ice-bucket', year: 2014,
    text: 'Alle kippen sich Eiswasser über den Kopf, Conchita Wurst gewinnt den Grand Prix, und die Schotten bleiben bei den Briten. Wann war das?',
    fact: 'Das Eiswasser brachte Geld gegen die Krankheit ALS. Damit fand man sogar ein Gen, das sie auslösen kann.',
    source: wiki('Ice_Bucket_Challenge'),
  },
  // also: https://de.wikipedia.org/wiki/EU-Mitgliedschaftsreferendum_im_Vereinigten_Königreich_2016 https://en.wikipedia.org/wiki/Viking_clap
  // https://www.echo24.de/sport/fussball-em-ere25906/em-2016-island-em-wahn-zr-6506324.html (the fact)
  // en: https://en.wikipedia.org/wiki/2016_Nobel_Prize_in_Literature https://www.pbs.org/newshour/arts/bob-dylan-think-twice-decides-skip-nobel-ceremony-stockholm (the fact)
  {
    kind: 'year', id: 'clues-one-in-ten', about: 'pokemon-go', year: 2016,
    text: 'Auf der Straße jagen die Leute Pokémon, die Briten stimmen für den Brexit, und ganz Island ruft beim Fußball „Hu“. Welches Jahr war das?',
    fact: 'Rund 30.000 Isländer fuhren zur EM nach Frankreich. Das war fast jeder Zehnte im ganzen Land.',
    source: english('Pokémon_Go'),
  },
  // also: https://de.wikipedia.org/wiki/Fidget_Spinner https://de.wikipedia.org/wiki/Despacito
  // en: https://en.wikipedia.org/wiki/89th_Academy_Awards (and the fact)
  {
    kind: 'year', id: 'clues-spinning', year: 2017,
    text: 'Wann eröffnet Hamburg endlich seine Elbphilharmonie, drehen alle einen Fidget Spinner und läuft im Radio nur noch „Despacito“?',
    fact: 'Das Konzerthaus sollte sieben Jahre früher fertig sein. Und es kostete mehr als elfmal so viel wie zuerst gedacht.',
    source: wiki('Elbphilharmonie'),
  },
  // also: https://de.wikipedia.org/wiki/Hochzeit_von_Prinz_Harry_und_Meghan_Markle https://de.wikipedia.org/wiki/Fußball-Weltmeisterschaft_2018
  // en: https://en.wikipedia.org/wiki/Bohemian_Rhapsody_(film)
  {
    kind: 'year', id: 'clues-shredder', year: 2018,
    text: 'Ein Bild von Banksy schreddert sich selbst, Harry heiratet Meghan, und Deutschland scheidet bei der WM in der Vorrunde aus. Wann war das?',
    fact: 'Der Schredder blieb auf halbem Weg stecken. Drei Jahre später kostete das Bild fast achtzehnmal so viel.',
    source: english('Love_Is_in_the_Bin'),
  },
  // also: https://de.wikipedia.org/wiki/Elektrokleinstfahrzeuge-Verordnung https://de.wikipedia.org/wiki/Game_of_Thrones https://en.wikipedia.org/wiki/The_Last_of_the_Starks (the fact)
  // en: https://en.wikipedia.org/wiki/Comedian_(artwork) https://en.wikipedia.org/wiki/Messier_87
  // https://www.cbsnews.com/miami/news/man-eats-art-basel-banana-duct-taped-to-wall/ (the fact)
  {
    kind: 'year', id: 'clues-paper-cup', year: 2019,
    text: 'Freitags streiken die Schüler, auf den Gehwegen stehen E-Scooter herum, und „Game of Thrones“ geht zu Ende. In welchem Jahr war das?',
    fact: 'In einer Folge stand aus Versehen ein moderner Kaffeebecher auf dem Tisch. Zwei Tage später war er aus dem Bild gelöscht.',
    source: wiki('Fridays_for_Future'),
  },
  // also: https://de.wikipedia.org/wiki/SpX-DM2 (30 May) https://de.wikipedia.org/wiki/Jerusalema
  // https://www.berliner-zeitung.de/article/ber-flughafen-laesst-750-unbenutzte-monitore-austauschen-28585 (the fact)
  // en: https://en.wikipedia.org/wiki/Sourdough https://en.wikipedia.org/wiki/Parasite_(2019_film) (won in February, and the fact)
  {
    kind: 'year', id: 'clues-old-screens', year: 2020,
    text: 'Berlin bekommt endlich den neuen Flughafen, eine private Firma fliegt Menschen ins All, und alle tanzen zu „Jerusalema“. Wann war das?',
    fact: 'Lange vor der Eröffnung mussten 750 Bildschirme weg. Sie waren schon sechs Jahre lang gelaufen, ohne einen Fluggast.',
    source: wiki('Flughafen_Berlin_Brandenburg'),
  },
  // also: https://en.wikipedia.org/wiki/Voyage_(ABBA_album) https://www.bundesregierung.de/breg-de/themen/nachhaltigkeitspolitik/einwegplastik-wird-verboten-1763390
  // https://www.bundeswehr.de/de/meldungen/grosser-zapfenstreich-musikkorps-schreibt-popmusik-um-5295926 (the fact)
  // en: https://en.wikipedia.org/wiki/Bernie_Sanders https://en.wikipedia.org/wiki/Squid_Game https://abc7.com/post/bernie-mittens-inauguration-day-sanders-biden/9868026/ (the fact)
  {
    kind: 'year', id: 'clues-tuba', about: 'band-abba', year: 2021,
    text: 'Angela Merkel geht zu einem Lied von Nina Hagen, ABBA macht wieder eine Platte, und Strohhalme aus Plastik sind verboten. Wann war das?',
    fact: 'Für das Lied zum Abschied gab es keine Noten. Ein Musiker schrieb sie schnell auf, und die Tuba ersetzte den E-Bass.',
    source: wiki('Du_hast_den_Farbfilm_vergessen'),
  },
  // also: https://de.wikipedia.org/wiki/Layla_(DJ-Robin-und-Schürze-Lied) https://de.wikipedia.org/wiki/Fußball-Weltmeisterschaft_2022
  // https://www.berliner-zeitung.de/article/sylt-punker-geben-protestcamp-auf-266999 (the fact)
  // en: https://en.wikipedia.org/wiki/Top_Gun:_Maverick https://en.wikipedia.org/wiki/2022_FIFA_World_Cup_final https://en.wikipedia.org/wiki/List_of_prime_ministers_of_the_United_Kingdom
  // https://en.wikipedia.org/wiki/Liz_Truss_lettuce (the fact)
  {
    kind: 'year', id: 'clues-cheap-ride', year: 2022,
    text: 'Für neun Euro fährt man einen Monat durchs ganze Land, alle streiten über „Layla“, und die WM endet kurz vor Weihnachten. Wann war das?',
    fact: 'Mit dem Ticket kamen auch Punks auf die feine Insel Sylt. Vor dem Rathaus zelteten sie wochenlang.',
    source: wiki('9-Euro-Ticket'),
  },
  // also: https://de.wikipedia.org/wiki/Atomausstieg (15 April) https://de.wikipedia.org/wiki/Barbie_(Film)
  // https://orf.at/stories/3324835/ (the fact)
  // en: https://en.wikipedia.org/wiki/Chandrayaan-3 (23 August) https://en.wikipedia.org/wiki/2023_Chinese_balloon_incident (and the fact)
  {
    kind: 'year', id: 'clues-big-cat', about: 'barbie-doll', year: 2023,
    text: 'Welches Jahr ist das: Die Polizei sucht bei Berlin eine Löwin, die letzten Atomkraftwerke gehen vom Netz, und „Barbie“ färbt die Kinos rosa?',
    fact: 'Über hundert Polizisten suchten rund 30 Stunden lang. Das Tier auf dem Video war aber wohl nur ein Wildschwein.',
    source: wiki('Kleinmachnow'),
  },
  // also: https://de.wikipedia.org/wiki/Deutsche_Fußballnationalmannschaft https://de.wikipedia.org/wiki/Notre-Dame_de_Paris https://en.wikipedia.org/wiki/Dubai_chocolate (the fact)
  // en: https://en.wikipedia.org/wiki/Rachael_Gunn https://en.wikipedia.org/wiki/Moo_Deng (and the fact)
  {
    kind: 'year', id: 'clues-pistachio', year: 2024,
    text: 'Alle wollen Schokolade aus Dubai, unsere Elf spielt bei der EM in Pink, und in Paris öffnet Notre-Dame wieder. Welches Jahr war das?',
    fact: 'Die Dubai-Schokolade hat sich eine Schwangere ausgedacht. Sie hatte Heißhunger auf Süßes, mit Pistazien und Teigfäden.',
    source: wiki('Dubai-Schokolade'),
  },
  // also: https://en.wikipedia.org/wiki/2025_Louvre_heist https://de.wikipedia.org/wiki/Labubu
  // https://artdependence.com/articles/german-company-launches-ad-campaign-for-lift-used-in-louvre-heist-quiet-as-a-whisper/ (the fact)
  {
    kind: 'year', id: 'clues-furniture-lift', about: 'new-pope', year: 2025,
    text: 'Ein Amerikaner wird Papst, im Louvre verschwinden die Kronjuwelen, und alle wollen kleine Monster namens Labubu. Wann war das?',
    fact: 'Die Diebe kamen mit einem Möbelaufzug aus Deutschland. Der Hersteller machte danach Werbung damit: „leise wie ein Flüstern“.',
    source: wiki('Leo_XIV.'),
  },
];
