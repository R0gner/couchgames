import type { YearQuestion } from '../types';

const de = (page: string) => `https://de.wikipedia.org/wiki/${encodeURI(page)}`;
const en = (page: string) => `https://en.wikipedia.org/wiki/${encodeURI(page)}`;

/**
 * Three things from the same calendar year, all years up to 1969. `source` proves one of them, the lines with "also" the other two and the fact.
 * Every one of these pages was opened in December 2026.
 */
export const moreClues1: YearQuestion[] = [
  // Before 1900

  // also: https://de.wikipedia.org/wiki/Michelangelo (6 March) https://de.wikipedia.org/wiki/Vatikanische_Apostolische_Bibliothek (15 June) https://www.landshuter-hochzeit.de/ (every four years)
  {
    kind: 'year', id: 'clues-chickens', year: 1475,
    text: 'Landshut feiert Hochzeit und brät 40.000 Hühner, der Papst gründet eine Bibliothek, und Michelangelo ist ein Baby. Welches Jahr ist das?',
    fact: 'Dazu gab es 323 Ochsen und 75.000 Krebse. Bis heute spielen die Landshuter das Fest alle vier Jahre nach.',
    source: 'https://www.historisches-lexikon-bayerns.de/Lexikon/Landshuter_Hochzeit,_1475',
  },
  // also: https://de.wikipedia.org/wiki/Karl_V._(HRR) (born in February 1500, king from 1516) https://de.wikipedia.org/wiki/Reinheitsgebot (23 April)
  {
    kind: 'year', id: 'clues-utopia', year: 1516,
    text: 'Bayern bestimmt, was ins Bier darf, ein 16-Jähriger wird König von Spanien, und ein Buch erzählt von der Insel Utopia. Wann war das?',
    fact: 'Auf der Insel Utopia arbeitet jeder nur sechs Stunden am Tag. Ausgedacht hat sie sich ein englischer Politiker.',
    source: de('Utopia_(Roman)'),
  },
  // also: https://de.wikipedia.org/wiki/William_Shakespeare (baptized 26 April) https://de.wikipedia.org/wiki/Galileo_Galilei (15 February)
  // The edict itself says January 1563, in the fourth year of a king who came to the throne in December 1560. That is January 1564 today, the year still began
  // at Easter. Confirmed on 9 August 1564: https://www.imcce.fr/newsletter/docs/2017_01_Note_Le_Noble.pdf
  {
    kind: 'year', id: 'clues-first-january', year: 1564,
    text: 'Shakespeare und Galilei kommen zur Welt, und in Frankreich befiehlt der König: Das Jahr fängt am 1. Januar an! Welches Jahr ist das?',
    fact: 'Vorher begann das neue Jahr je nach Gegend an Weihnachten, im März oder erst an Ostern.',
    source: 'https://fr.wikipedia.org/wiki/%C3%89dit_de_Roussillon',
  },
  // also: https://en.wikipedia.org/wiki/St._Peter's_Basilica (18 November) https://en.wikipedia.org/wiki/Duel https://de.wikipedia.org/wiki/Nieuw_Amsterdam (the fact)
  {
    kind: 'year', id: 'clues-sixty-guilders', year: 1626,
    text: 'Holländer kaufen Manhattan für 60 Gulden, Frankreichs König verbietet Duelle, und in Rom wird der Petersdom geweiht. Welches Jahr war das?',
    fact: 'Bezahlt wurde mit Waren. Die kleine Stadt auf der Insel hieß Neu-Amsterdam, erst die Engländer nannten sie New York.',
    source: en('Peter_Minuit'),
  },
  // also: https://en.wikipedia.org/wiki/Great_Fire_of_London (2 to 5 September) https://de.wikipedia.org/wiki/Antonio_Stradivari https://de.wikipedia.org/wiki/Der_Menschenfeind (4 June)
  {
    kind: 'year', id: 'clues-parmesan', year: 1666,
    text: 'In welchem Jahr brennt London vier Tage lang, lacht Paris über ein neues Stück von Molière und klebt Stradivari seinen Namen in eine Geige?',
    fact: 'Als das Feuer näher kam, vergrub der Beamte Samuel Pepys schnell seinen Wein und seinen Parmesan im Garten.',
    source: 'https://www.pepysdiary.com/diary/1666/09/04/',
  },
  // also: https://en.wikipedia.org/wiki/Great_Frost_of_1709 https://de.wikipedia.org/wiki/Johann_Maria_Farina_gegenüber_dem_Jülichs-Platz (13 July)
  {
    kind: 'year', id: 'clues-real-robinson', year: 1709,
    text: 'Der echte Robinson wird von seiner Insel gerettet, in Venedig friert die Lagune zu, und Farina gründet in Köln seine Firma. Wann war das?',
    fact: 'Über vier Jahre war der Seemann dort allein. Nachts bissen ihn die Ratten, bis er wilde Katzen zähmte.',
    source: de('Alexander_Selkirk'),
  },
  // also: https://en.wikipedia.org/wiki/Messiah_(Handel) (13 April) https://de.wikipedia.org/wiki/Staatsoper_Unter_den_Linden (7 December)
  {
    kind: 'year', id: 'clues-hundred-degrees', year: 1742,
    text: 'Herr Celsius denkt sich seine Grade aus, Dublin hört zum ersten Mal Händels „Halleluja“, und Berlin bekommt eine Oper. Welches Jahr war das?',
    fact: 'Bei Celsius war es noch umgekehrt: Wasser kochte bei 0 Grad und gefror bei 100.',
    source: de('Anders_Celsius'),
  },
  // also: https://de.wikipedia.org/wiki/Katharina_II. (9 July) https://www.wordorigins.org/big-list-entries/sandwich (first written down) https://de.wikipedia.org/wiki/Wolfgang_Amadeus_Mozart (13 October)
  {
    kind: 'year', id: 'clues-on-her-lap', year: 1762,
    text: 'Der kleine Mozart spielt vor der Kaiserin in Wien, Katharina die Große wird Zarin, und London lernt das Wort „Sandwich“. Wann war das?',
    fact: 'Nach dem Spielen sprang der Sechsjährige der Kaiserin auf den Schoß, umarmte sie und gab ihr Küsse.',
    source: de('Schloss_Schönbrunn'),
  },
  // also: https://de.wikipedia.org/wiki/James_Cook (28 April) https://de.wikipedia.org/wiki/Ludwig_van_Beethoven (baptized 17 December) https://en.wikipedia.org/wiki/Eraser
  {
    kind: 'year', id: 'clues-eraser', year: 1770,
    text: 'Kapitän Cook ist in Australien, Beethoven liegt in der Wiege, und in London gibt es Radiergummis zu kaufen. Welches Jahr schreiben wir?',
    fact: 'Bis dahin radierte man mit Brotkrümeln. Der Verkäufer hatte, wie er sagte, aus Versehen nach einem Stück Gummi gegriffen.',
    source: en('Edward_Nairne'),
  },
  // also: https://en.wikipedia.org/wiki/Lawn_mower (31 August) https://de.wikipedia.org/wiki/Liverpool_and_Manchester_Railway (15 September)
  {
    kind: 'year', id: 'clues-night-at-the-opera', year: 1830,
    text: 'In Brüssel beginnt nach der Oper eine Revolution, in England rattert der erste Rasenmäher, und nach Manchester fährt die Bahn. Wann war das?',
    fact: 'Nach der Vorstellung zog das Publikum auf die Straße. Am Ende gab es ein neues Land: Belgien.',
    source: de('Belgische_Revolution'),
  },
  // also: https://en.wikipedia.org/wiki/Christmas_card https://de.wikipedia.org/wiki/Tivoli_(Kopenhagen) (15 August) https://de.wikipedia.org/wiki/Eine_Weihnachtsgeschichte
  {
    kind: 'year', id: 'clues-scrooge', year: 1843,
    text: 'Welches Jahr schenkt uns den Geizhals Scrooge, die erste Weihnachtskarte und den Tivoli in Kopenhagen?',
    fact: 'Auf der Weihnachtskarte trank ein kleines Kind Wein. Darüber regten sich einige Leute auf.',
    source: en('John_Callcott_Horsley'),
  },
  // also: https://de.wikipedia.org/wiki/Reise_um_die_Erde_in_80_Tagen (6 November) https://de.wikipedia.org/wiki/Yellowstone-Nationalpark (1 March) https://en.wikipedia.org/wiki/Susan_B._Anthony (November, only in English)
  {
    kind: 'year', id: 'clues-around-the-world', year: 1872,
    text: 'Phileas Fogg reist um die Welt, Amerika bekommt den ersten Nationalpark, und Schottland spielt das erste Länderspiel. Wann war das?',
    fact: 'Es ging gegen England 0:0 aus. Alle elf Schotten spielten sonst im selben Verein.',
    source: en('1872_Scotland_v_England_football_match'),
  },
  // also: https://de.wikipedia.org/wiki/Wilhelm_II._(Deutsches_Reich) (15 June) https://de.wikipedia.org/wiki/Sonnenblumen_(van_Gogh) (August)
  {
    kind: 'year', id: 'clues-football-pump', year: 1888,
    text: 'Wilhelm II. wird Kaiser, van Gogh malt Sonnenblumen, und ein Tierarzt meldet den Luftreifen zum Patent an. Welches Jahr ist das?',
    fact: 'Der Tierarzt hieß Dunlop. Den ersten Reifen bekam das Dreirad von seinem Sohn, aufgeblasen mit einer Fußballpumpe.',
    source: de('John_Boyd_Dunlop'),
  },
  // also: https://de.wikipedia.org/wiki/Wilhelm_Conrad_Röntgen (22 December) https://de.wikipedia.org/wiki/Brüder_Lumière (28 December)
  {
    kind: 'year', id: 'clues-see-through', about: 'first-xray', year: 1895,
    text: 'Röntgen sieht seiner Frau durch die Hand, die Brüder Lumière zeigen Filme, und ein Sportlehrer erfindet Volleyball. Welches Jahr war das?',
    fact: 'Volleyball hieß zuerst „Mintonette“. Gedacht war es für Leute, denen Basketball zu anstrengend war.',
    source: en('Volleyball'),
  },

  // 1900 to 1949

  // also: https://de.wikipedia.org/wiki/Der_Zauberer_von_Oz https://de.wikipedia.org/wiki/Deutscher_Fußball-Bund (28 January)
  {
    kind: 'year', id: 'clues-tires', year: 1900,
    text: 'Dorothy landet beim Zauberer von Oz, in Leipzig entsteht der Deutsche Fußball-Bund, und Michelin verschenkt einen Reiseführer. Wann war das?',
    fact: 'In ganz Frankreich gab es damals keine 3000 Autos. Das Buch sollte Lust aufs Fahren machen, denn Michelin verkaufte Reifen.',
    source: en('Michelin_Guide'),
  },
  // also: https://de.wikipedia.org/wiki/Die_Reise_zum_Mond https://de.wikipedia.org/wiki/Die_Geschichte_von_Peter_Hase https://de.wikipedia.org/wiki/Eduard_VII.
  {
    kind: 'year', id: 'clues-cigar', year: 1902,
    text: 'Im Kino fliegt eine Rakete dem Mond ins Auge, Peter Hase klaut Gemüse, und Englands König muss vor der Krönung zum Arzt. Wann war das?',
    fact: 'Es war der Blinddarm. Am Tag nach der Operation saß der König schon wieder im Bett und rauchte eine Zigarre.',
    source: en('Edward_VII'),
  },
  // also: https://de.wikipedia.org/wiki/Die_wunderbare_Reise_des_kleinen_Nils_Holgersson_mit_den_Wildgänsen https://en.wikipedia.org/wiki/Kellogg's (19 February)
  {
    kind: 'year', id: 'clues-false-captain', about: 'false-captain', year: 1906,
    text: 'Ein falscher Hauptmann verhaftet einen Bürgermeister, Nils Holgersson fliegt davon, und Kellogg verkauft Cornflakes. Wann war das?',
    fact: 'Vier Jahre sollte der Hauptmann von Köpenick sitzen. Schon nach zwei Jahren begnadigte ihn der Kaiser.',
    source: de('Hauptmann_von_Köpenick'),
  },
  // also: https://de.wikipedia.org/wiki/Puyi (2 December) https://de.wikipedia.org/wiki/Ford_Modell_T
  {
    kind: 'year', id: 'clues-tiny-emperor', year: 1908,
    text: 'China bekommt einen Kaiser, der erst zwei ist, Ford baut das Modell T, und ein Marathon ist erstmals 42,195 Kilometer lang. Wann war das?',
    fact: 'Die krumme Zahl kommt aus London: vom Schloss Windsor bis vor die Loge der Königsfamilie im Stadion.',
    source: de('Marathonlauf'),
  },
  // also: https://de.wikipedia.org/wiki/Le_sacre_du_printemps (29 May) https://de.wikipedia.org/wiki/Aldi (10 April)
  {
    kind: 'year', id: 'clues-back-again', about: 'mona-lisa', year: 1913,
    text: 'Die gestohlene Mona Lisa ist wieder da, in Paris endet ein Ballett im Tumult, und in Essen öffnet der Laden, aus dem Aldi wird. Wann war’s?',
    fact: 'Der Dieb hatte die Mona Lisa in ein Loch in der Wand gesteckt. Seine Wohnung lag gleich beim Louvre.',
    source: de('Mona_Lisa'),
  },
  // also: https://en.wikipedia.org/wiki/The_Tramp https://de.wikipedia.org/wiki/Weihnachtsfrieden_(Erster_Weltkrieg)
  {
    kind: 'year', id: 'clues-canal-swimmer', year: 1914,
    text: 'Chaplin setzt die Melone auf, Schiffe fahren quer durch Panama, und im Krieg feiern Feinde zusammen Weihnachten. Welches Jahr war das?',
    fact: 'Später schwamm ein Amerikaner durch den Panamakanal. Er musste zahlen wie ein Schiff, nach Größe: 36 Cent.',
    source: de('Panamakanal'),
  },
  // also: https://de.wikipedia.org/wiki/Prohibition_in_den_Vereinigten_Staaten https://de.wikipedia.org/wiki/Haribo (13 December) https://de.wikipedia.org/wiki/Olympische_Ringe
  {
    kind: 'year', id: 'clues-stolen-flag', year: 1920,
    text: 'Amerika verbietet den Alkohol, in Bonn entsteht Haribo, und bei Olympia weht zum ersten Mal die Fahne mit den Ringen. Welches Jahr war das?',
    fact: 'Ein Turmspringer klaute die Fahne zum Spaß. Erst im Jahr 2000 gab er sie zurück, da war er 103.',
    source: en('Hal_Haig_Prieste'),
  },
  // also: https://www.historisches-lexikon-bayerns.de/Lexikon/Inflation,_1914-1923 https://de.wikipedia.org/wiki/Türkei (29 October)
  {
    kind: 'year', id: 'clues-uncles-garage', year: 1923,
    text: 'In Berlin kostet ein Brot Milliarden, die Türkei wird Republik, und zwei Brüder namens Disney gründen eine Firma. In welchem Jahr war das?',
    fact: 'Los ging es in der Garage des Onkels. Den Zeichentisch baute Walt Disney selbst, die Kamera war geliehen.',
    source: de('The_Walt_Disney_Company'),
  },
  // also: https://de.wikipedia.org/wiki/Elisabeth_II. (21 April) https://de.wikipedia.org/wiki/John_Logie_Baird (26 January)
  {
    kind: 'year', id: 'clues-vanished', about: 'person-christie', year: 1926,
    text: 'Wo ist Agatha Christie? Im selben Jahr wird die spätere Queen geboren, und ein Schotte führt einen Fernseher vor. Welches Jahr war das?',
    fact: 'Nach elf Tagen fand man sie in einem Hotel. Angemeldet war sie mit dem Nachnamen der Geliebten ihres Mannes.',
    source: en('Disappearance_of_Agatha_Christie'),
  },
  // also: https://de.wikipedia.org/wiki/Vatikanstadt (11 February) https://en.wikipedia.org/wiki/LZ_127_Graf_Zeppelin (August) https://de.wikipedia.org/wiki/Popeye (17 January)
  {
    kind: 'year', id: 'clues-magic-hen', year: 1929,
    text: 'Der Vatikan wird ein eigener Staat, ein Zeppelin fliegt um die Welt, und in der Zeitung taucht der Matrose Popeye auf. Welches Jahr war das?',
    fact: 'Am Anfang half ihm noch nicht der Spinat, sondern ein Zauberhuhn. Man musste ihm den Kopf streicheln.',
    source: en('Popeye'),
  },
  // also: https://de.wikipedia.org/wiki/Salzmarsch https://de.wikipedia.org/wiki/Der_blaue_Engel https://en.wikipedia.org/wiki/Clarence_Birdseye (the Inuit in Labrador)
  {
    kind: 'year', id: 'clues-frozen-peas', about: 'person-gandhi', year: 1930,
    text: 'Gandhi wandert zum Meer und holt Salz, Marlene Dietrich ist der „Blaue Engel“, und Amerika kauft Gemüse aus der Tiefkühltruhe. Wann war das?',
    fact: 'Gelernt hatte es der Erfinder in Kanada bei den Inuit. Ihr Fisch gefror bei minus 40 Grad sofort und blieb frisch.',
    source: de('Clarence_Birdseye'),
  },
  // also: https://en.wikipedia.org/wiki/Tarzan_the_Ape_Man_(1932_film) https://en.wikipedia.org/wiki/Mars_bar
  {
    kind: 'year', id: 'clues-no-turning', year: 1932,
    text: 'Von Köln nach Bonn führt die erste Autobahn, im Kino brüllt Tarzan, und in England gibt es den ersten Mars-Riegel. Welches Jahr war das?',
    fact: 'Auf der neuen Straße musste man einiges erst verbieten: Wenden, Halten und Parken.',
    source: de('Bundesautobahn_555'),
  },
  // also: https://de.wikipedia.org/wiki/Höhle_von_Lascaux (12 September) https://de.wikipedia.org/wiki/McDonald’s (15 May)
  {
    kind: 'year', id: 'clues-cat-and-mouse', about: 'first-mcdonalds', year: 1940,
    text: 'Vier Jungen finden eine Höhle voller uralter Bilder, Tom jagt zum ersten Mal Jerry, und die Brüder McDonald öffnen ein Lokal. Wann war das?',
    fact: 'Im ersten Film hieß der Kater noch Jasper, und die Maus hatte gar keinen Namen.',
    source: en('Puss_Gets_the_Boot'),
  },
  // also: https://de.wikipedia.org/wiki/Zuse_Z3 (12 May) https://en.wikipedia.org/wiki/Dumbo https://de.wikipedia.org/wiki/Lili_Marleen (every evening from 18 August)
  {
    kind: 'year', id: 'clues-every-evening', year: 1941,
    text: 'Konrad Zuse führt seinen Computer vor, Dumbo lernt fliegen, und ein Soldatensender spielt jeden Abend „Lili Marleen“. Wann war das?',
    fact: 'Vorher waren nur rund 700 Platten davon verkauft. Dann hörten Soldaten auf beiden Seiten der Front das Lied.',
    source: en('Lili_Marleen'),
  },
  // also: https://de.wikipedia.org/wiki/Ingvar_Kamprad https://de.wikipedia.org/wiki/LSD https://en.wikipedia.org/wiki/Albert_Hofmann (19 April) https://en.wikipedia.org/wiki/Lassie_Come_Home
  {
    kind: 'year', id: 'clues-good-dog', year: 1943,
    text: 'Ein 17-Jähriger gründet Ikea, Lassie läuft im Kino nach Hause, und ein Schweizer radelt im LSD-Rausch heim. Welches Jahr suchen wir?',
    fact: 'Die treue Hündin Lassie war in Wirklichkeit ein Rüde. Er hieß Pal.',
    source: en('Pal_(dog)'),
  },
  // also: https://de.wikipedia.org/wiki/Eiserner_Vorhang (5 March) https://de.wikipedia.org/wiki/Vespa (23 April)
  {
    kind: 'year', id: 'clues-upside-down', year: 1946,
    text: 'Churchill spricht vom „Eisernen Vorhang“, Italien baut die erste Vespa, und Cannes feiert sein erstes Filmfest. In welchem Jahr war das?',
    fact: 'In Cannes ging noch einiges schief. Ein Film stand auf dem Kopf, bei einem anderen war die Reihenfolge verkehrt.',
    source: en('1946_Cannes_Film_Festival'),
  },
  // also: https://de.wikipedia.org/wiki/Indien (15 August) https://de.wikipedia.org/wiki/Christian_Dior (12 February) https://en.wikipedia.org/wiki/Kon-Tiki_expedition
  {
    kind: 'year', id: 'clues-raft', year: 1947,
    text: 'Sechs Männer treiben auf einem Floß über den Pazifik, Indien wird unabhängig, und alle reden über die Mode von Dior. Welches Jahr war das?',
    fact: 'Ein Fachmann hatte gemeint, so ein Floß geht nach zwei Wochen unter. Die „Kon-Tiki“ hielt 101 Tage durch.',
    source: de('Kon-Tiki'),
  },
  // also: https://en.wikipedia.org/wiki/Cluedo https://de.wikipedia.org/wiki/Der_dritte_Mann
  {
    kind: 'year', id: 'clues-one-vote', year: 1949,
    text: 'Adenauer wird Kanzler, mit einer Stimme Mehrheit. „Der dritte Mann“ flieht durch Wien, und „Cluedo“ kommt heraus. Welches Jahr war das?',
    fact: 'Hatte er sich selbst gewählt? „Selbstverständlich“, sagte Adenauer, alles andere wäre ihm wie Heuchelei vorgekommen.',
    source: 'https://www.bundestag.de/dokumente/textarchiv/1949-09-15-adenauer-erster-bundeskanzler-1016592',
  },

  // 1950 to 1969

  // also: https://de.wikipedia.org/wiki/Die_Peanuts (2 October) https://www.bpb.de/izpb/10124/gesellschaftliche-entwicklung?p=all (the ration cards) https://en.wikipedia.org/wiki/Diners_Club_International (8 February, only in English)
  {
    kind: 'year', id: 'clues-silent-stadium', year: 1950,
    text: 'Westdeutschland schafft die Lebensmittelkarten ab, Charlie Brown kommt in die Zeitung, und Brasilien weint im eigenen Stadion. Wann war das?',
    fact: 'Brasilien war Gastgeber der Fußball-WM. Im letzten Spiel hätte ein Unentschieden gereicht, aber Uruguay siegte 2:1.',
    source: en('Uruguay_v_Brazil_(1950_FIFA_World_Cup)'),
  },
  // also: https://de.wikipedia.org/wiki/Soraya_Esfandiary_Bakhtiary (12 February) https://de.wikipedia.org/wiki/Airbag (6 October) https://de.wikipedia.org/wiki/Der_Fänger_im_Roggen (16 July, only in English)
  {
    kind: 'year', id: 'clues-first-miss', year: 1951,
    text: 'Der Schah heiratet Soraya, ein Münchner meldet einen Airbag zum Patent an, und London wählt die erste Miss World. Welches Jahr war das?',
    fact: 'Miss Schweden trug bei der Krönung einen Bikini. Das gab es danach nie wieder.',
    source: en('Miss_World_1951'),
  },
  // also: https://de.wikipedia.org/wiki/Elisabeth_II. (6 February) https://de.wikipedia.org/wiki/Bild_(Zeitung) (24 June) https://en.wikipedia.org/wiki/The_Mousetrap (25 November, only in English)
  {
    kind: 'year', id: 'clues-puddles', year: 1952,
    text: 'Elisabeth schläft in Afrika im Baumhotel und ist plötzlich Königin, Gene Kelly singt im Regen, und die „Bild“ erscheint. Wann war das?',
    fact: 'Gene Kelly hatte fast 40 Grad Fieber, als er durch die Pfützen tanzte. Und sein Wollanzug lief ein.',
    source: en("Singin'_in_the_Rain"),
  },
  // also: https://de.wikipedia.org/wiki/Mount_Everest (29 May) https://de.wikipedia.org/wiki/Treppenstraße (9 November)
  {
    kind: 'year', id: 'clues-bird-expert', about: 'james-bond', year: 1953,
    text: 'Zwei Männer stehen auf dem Mount Everest, James Bond bekommt sein erstes Buch, und Kassel baut eine Straße nur für Fußgänger. Wann war das?',
    fact: 'Den Namen James Bond hatte ein Vogelkundler. Der Autor fand ihn schön kurz und kein bisschen romantisch.',
    source: en('Casino_Royale_(novel)'),
  },
  // also: https://de.wikipedia.org/wiki/Rosa_Parks (1 December) https://en.wikipedia.org/wiki/Guinness_World_Records (27 August)
  {
    kind: 'year', id: 'clues-goddess', year: 1955,
    text: 'Rosa Parks bleibt im Bus einfach sitzen, Guinness druckt ein Buch voller Rekorde, und Citroën zeigt die „Göttin“. Welches Jahr war das?',
    fact: 'Das Auto hieß DS, und das klingt auf Französisch wie „Göttin“. In der ersten Viertelstunde wurden 743 Stück bestellt.',
    source: en('Citroën_DS'),
  },
  // also: https://de.wikipedia.org/wiki/Grace_Kelly (18 April) https://www.bpb.de/themen/zeit-kulturgeschichte/jugendkulturen-in-deutschland/36159/bravo/ (26 August) https://en.wikipedia.org/wiki/Elvis_Presley (5 June, only in English)
  {
    kind: 'year', id: 'clues-first-contest', year: 1956,
    text: 'In welchem Jahr heiratet Grace Kelly einen Fürsten, liegt die erste „Bravo“ am Kiosk und singen sieben Länder um den Grand Prix?',
    fact: 'Wer beim ersten Grand Prix wie viele Punkte bekam, blieb geheim. Verraten wurde nur: Die Schweiz hat gewonnen.',
    source: de('Eurovision_Song_Contest_1956'),
  },
  // also: https://de.wikipedia.org/wiki/Saarland (1 January) https://de.wikipedia.org/wiki/West_Side_Story (26 September) https://en.wikipedia.org/wiki/Frisbee (June, only in English)
  {
    kind: 'year', id: 'clues-spaghetti-tree', year: 1957,
    text: 'Das Saarland kommt zu Deutschland, in New York läuft die „West Side Story“, und die BBC zeigt, wie man Spaghetti erntet. Wann war das?',
    fact: 'Aprilscherz! Wer auch so einen Baum wollte, bekam den Rat: Nudel in eine Dose Tomatensoße stecken und hoffen.',
    source: en('Spaghetti-tree_hoax'),
  },
  // also: https://de.wikipedia.org/wiki/Pelé https://de.wikipedia.org/wiki/Hula-Hoop
  {
    kind: 'year', id: 'clues-hips', about: 'hula-hoop', year: 1958,
    text: 'Wann wird der 17-jährige Pelé Weltmeister, während überall Hula-Hoop-Reifen kreisen und in Brüssel das Atomium steht?',
    fact: 'Das Atomium war nur für sechs Monate gebaut. Es gefiel den Leuten so gut, dass man es stehen ließ.',
    source: en('Atomium'),
  },
  // also: https://de.wikipedia.org/wiki/Fidel_Castro https://en.wikipedia.org/wiki/Mini
  {
    kind: 'year', id: 'clues-three-words', year: 1959,
    text: 'Castro siegt auf Kuba, der erste Mini rollt vom Band, und Marilyn Monroe reist mit zwei Männern in Frauenkleidern. Welches Jahr war das?',
    fact: 'In „Manche mögen’s heiß“ hatte sie einen Satz mit drei Wörtern. Bis er stimmte, brauchte sie 47 Versuche.',
    source: en('Some_Like_It_Hot'),
  },
  // also: https://de.wikipedia.org/wiki/Afrikanisches_Jahr https://de.wikipedia.org/wiki/The_Beatles (August) https://en.wikipedia.org/wiki/Abebe_Bikila (the shoes)
  {
    kind: 'year', id: 'clues-barefoot', about: 'band-beatles', year: 1960,
    text: 'In Rom gewinnt einer barfuß den Olympia-Marathon, 17 Länder in Afrika werden unabhängig, und in Hamburg spielen die Beatles. Wann war das?',
    fact: 'Dem Äthiopier Abebe Bikila passten die Schuhe nicht. Vier Jahre später gewann er wieder, diesmal mit Schuhen.',
    source: de('Abebe_Bikila'),
  },
  // also: https://de.wikipedia.org/wiki/Berliner_Mauer (13 August) https://en.wikipedia.org/wiki/Breakfast_at_Tiffany's_(film) (5 October)
  {
    kind: 'year', id: 'clues-brother-and-sister', about: 'barbie-doll', year: 1961,
    text: 'Welches Jahr bringt Berlin die Mauer, Barbie ihren Ken und Audrey Hepburn ein Frühstück bei Tiffany?',
    fact: 'Barbie und Ken heißen nach den Kindern der Erfinderin. Im echten Leben waren die beiden also Geschwister.',
    source: en('Ken_(doll)'),
  },
  // also: https://de.wikipedia.org/wiki/Happy_Birthday,_Mr._President (19 May) https://de.wikipedia.org/wiki/Telstar (July) https://de.wikipedia.org/wiki/Love_Me_Do (the fact)
  {
    kind: 'year', id: 'clues-same-day', about: 'james-bond', year: 1962,
    text: 'Marilyn singt Kennedy ein Ständchen, das Fernsehen kommt über einen Satelliten, und James Bond jagt im Kino Dr. No. Welches Jahr war das?',
    fact: 'Am selben Tag wie der erste Bond-Film kam in England die erste Single der Beatles heraus, am 5. Oktober.',
    source: en('Dr._No_(film)'),
  },
  // also: https://de.wikipedia.org/wiki/Mary_Poppins_(Film) (27 August) https://de.wikipedia.org/wiki/Nutella (20 April)
  {
    kind: 'year', id: 'clues-moped', year: 1964,
    text: 'Der millionste Gastarbeiter bekommt ein Moped, Mary Poppins schwebt durchs Kino, und jemand füllt das erste Glas Nutella. Wann war das?',
    fact: 'Fahren durfte der Portugiese Armando Rodrigues sein Moped hier gar nicht. Er hatte keinen Führerschein.',
    source: de('Armando_Rodrigues_de_Sá'),
  },
  // also: https://www.bundesarchiv.de/themen-entdecken/online-entdecken/themenbeitraege/queen-elizabeth-ii-in-berlin/ (May) https://en.wikipedia.org/wiki/(I_Can't_Get_No)_Satisfaction
  {
    kind: 'year', id: 'clues-too-big', year: 1965,
    text: 'Die Queen reist elf Tage durch Deutschland, die Stones singen „Satisfaction“, und ein Russe schwebt als Erster frei im All. Wann war das?',
    fact: 'Sein Anzug blähte sich so auf, dass er nicht mehr zurück in die Luke kam. Er musste erst Luft herauslassen.',
    source: en('Alexei_Leonov'),
  },
  // also: https://de.wikipedia.org/wiki/Indira_Gandhi (January) https://de.wikipedia.org/wiki/Raumschiff_Enterprise (8 September)
  {
    kind: 'year', id: 'clues-knots', year: 1966,
    text: 'Captain Kirk fliegt durchs amerikanische Fernsehen, Indira Gandhi regiert Indien, und bei „Twister“ verknoten sich alle. Wann war das?',
    fact: 'Eigentlich sollte das Spiel „Pretzel“ heißen, also Brezel. Aber so hieß schon ein Spielzeughund.',
    source: en('Twister_(game)'),
  },
  // also: https://de.wikipedia.org/wiki/Dagen_H (3 September) https://de.wikipedia.org/wiki/Das_Dschungelbuch_(1967) (18 October)
  {
    kind: 'year', id: 'clues-red-button', year: 1967,
    text: 'Willy Brandt macht das Fernsehen bunt, Schweden fährt ab sofort rechts, und Balu tanzt durchs „Dschungelbuch“. In welchem Jahr war das?',
    fact: 'Brandts roter Knopf war nur eine Attrappe. Das Bild wurde schon farbig, bevor er gedrückt hatte.',
    source: de('Farbfernsehen'),
  },
  // also: https://de.wikipedia.org/wiki/Jacqueline_Kennedy_Onassis (20 October) https://en.wikipedia.org/wiki/The_Mother_of_All_Demos (9 December)
  {
    kind: 'year', id: 'clues-apes-at-lunch', year: 1968,
    text: 'Jackie Kennedy heiratet Onassis, in Amerika führt jemand eine Computermaus vor, und im Kino regieren die Affen. Welches Jahr war das?',
    fact: 'Auch in den Pausen saßen beim Film die Schimpansen bei den Schimpansen und die Gorillas bei den Gorillas.',
    source: en('Planet_of_the_Apes_(1968_film)'),
  },
  // also: https://de.wikipedia.org/wiki/Bed-in (March) https://de.wikipedia.org/wiki/Willy_Brandt (21 October) https://de.wikipedia.org/wiki/Sesamstraße (10 November)
  {
    kind: 'year', id: 'clues-in-bed', about: 'sesame-street', year: 1969,
    text: 'John Lennon und Yoko Ono bleiben für den Frieden im Bett, Brandt wird Kanzler, und Amerika bekommt die Sesamstraße. Welches Jahr war das?',
    fact: 'Oscar aus der Mülltonne war am Anfang orange. Grün wurde er erst in der zweiten Staffel.',
    source: en('Oscar_the_Grouch'),
  },
];
