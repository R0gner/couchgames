import type { BluffQuestion } from '../types';

const wiki = (page: string) => `https://de.wikipedia.org/wiki/${encodeURI(page)}`;

type Row = [id: string, text: string, truth: string, also: string[], lies: [string, string, string], fact: string, page: string];

/**
 * Every truth and every fact was read on the page of the German Wikipedia named with it, in December 2026. Ids stay as they are for ever.
 * The article is in the sentence or in all answers, otherwise the truth is recognised by it.
 */
const rows: Row[] = [
  // Animals
  ['wombat', 'Der Kot des australischen Wombats hat die Form von ...', 'Würfeln', ['Quadern', 'viereckig'], ['Sternen', 'Brezeln', 'Bohnen'],
    'Jeden Tag kommen 80 bis 100 Stück davon zusammen.', 'Wombats'],
  ['emu', '1932 rückte die australische Armee mit Maschinengewehren gegen ... aus.', 'Emus', ['Vögel', 'Laufvögel'], ['Kaninchen', 'Kängurus', 'Heuschrecken'],
    'Rund 20.000 Emus zertrampelten den Weizen. Die meisten liefen den Soldaten einfach davon.', 'Emu_War'],
  ['penguin', 'Ein Generalmajor der königlichen Garde von Norwegen ist ...', 'ein Pinguin', ['Königspinguin'], ['ein Rentier', 'ein Elch', 'ein Eisbär'],
    'Er heißt Nils Olav, lebt im Zoo von Edinburgh und wurde sogar zum Ritter geschlagen.', 'Nils_Olav'],
  ['bear', 'Im Zweiten Weltkrieg half den polnischen Soldaten ... beim Tragen der Munition.', 'ein Bär', ['Braunbär'], ['ein Kamel', 'ein Elefant', 'ein Lama'],
    'Er hieß Wojtek und bekam von den Soldaten Bier und Zigaretten.', 'Wojtek_(Bär)'],
  ['stationmaster', '... war jahrelang Vorsteher am Bahnhof Kishi in Japan.', 'eine Katze', ['Kater'], ['ein Schaf', 'ein Roboter', 'ein Papagei'],
    'Tama hatte eine eigene Dienstmütze. Ihr Lohn war Katzenfutter.', 'Tama_(Katze)'],
  ['headless', 'Der Hahn Mike wurde in den USA berühmt: Er lebte 18 Monate lang ohne ...', 'Kopf', ['Hirn'], ['Federn', 'Beine', 'Schnabel'],
    'Gefüttert wurde er mit einer Pipette. Er nahm dabei sogar über ein Kilo zu.', 'Mike_(Hahn)'],
  ['hippo', 'Die Haut der Flusspferde gibt eine rötliche Flüssigkeit ab. Sie wirkt als ...', 'Sonnenschutz', ['Sonnencreme', 'Sonnenmilch', 'UV-Schutz', 'Schutz vor der Sonne', '=Sonne'], ['Parfüm', 'Mückenschutz', 'Klebstoff'],
    'Sie hilft auch noch gegen Krankheitserreger.', 'Flusspferd'],
  ['balloon', '1783 flogen die ersten Passagiere im Heißluftballon: ein Hammel, ein Hahn und ...', 'eine Ente', [], ['ein Affe', 'ein Hund', 'eine Ziege'],
    'Der König von Frankreich schaute zu. Zwei Monate später flogen dann auch Menschen.', 'Montgolfière'],
  ['pigeon', 'Ein Apotheker aus dem Taunus schnallte seinen Brieftauben ... um.', 'Kameras', ['Fotoapparate', 'Fotokameras', 'Medikamente', 'Medizin', 'Rezepte', 'Arznei'], ['Glöckchen', 'Fallschirme', 'Taschenlampen'],
    'So entstanden Luftbilder. 1909 gab es sie in Dresden gleich als Postkarten.', 'Brieftaubenfotografie'],
  ['dolly', 'Das Klonschaf Dolly bekam seinen Namen nach einer ...', 'Countrysängerin', ['Sängerin', 'Dolly Parton', 'Musikerin'], ['Puppenfirma', 'Wetterfrau', 'Bäuerin'],
    'Die Zelle stammte aus einem Euter. Da dachten die Forscher an Dolly Parton.', 'Dolly_(Schaf)'],

  // Food
  ['maggots', 'Der Käse Casu Marzu aus Sardinien wird gegessen mit lebenden ...', 'Maden', ['Larven', 'Würmern', 'Fliegenmaden'], ['Ameisen', 'Schnecken', 'Grillen'],
    'Die Maden machen den Käse schön cremig. Verkauft werden darf er in der EU nicht.', 'Casu_Marzu'],
  ['mite', 'In Würchwitz in Sachsen-Anhalt steht ein Denkmal für ...', 'eine Käsemilbe', ['Milbe'], ['eine Kartoffel', 'einen Regenwurm', 'ein Spiegelei'],
    'Ohne sie gäbe es den Milbenkäse nicht. 10.000 Milben flogen sogar zur Raumstation.', 'Milbenkäse'],
  ['fanta', 'Als Fanta 1940 erfunden wurde, bestand sie vor allem aus Apfelresten und ...', 'Molke', ['Milch'], ['Malz', 'Rübensirup', 'Essig'],
    'Sie war ein Ersatz für Cola. Der Name kommt von „Fantasie“.', 'Fanta'],
  ['candyfloss', 'Eine Maschine für Zuckerwatte ließen sich 1897 zwei Männer patentieren: ein Konditor und ein ...', 'Zahnarzt', ['Dentist', 'Kieferorthopäde'], ['Pfarrer', 'Friseur', 'Weber'],
    'Der Zahnarzt hieß William Morrison. 1904 stand die Maschine auf der Weltausstellung.', 'Zuckerwatte'],
  ['vegemite', 'In manchen Gefängnissen ist der Brotaufstrich Vegemite verboten. Man könnte daraus ... machen.', 'Alkohol', ['Schnaps', 'Bier', 'Wein'], ['Klebstoff', 'Sprengstoff', 'Tinte'],
    'Das gilt im australischen Victoria. Er lenkt dort auch die Drogenspürhunde ab.', 'Vegemite'],
  ['carrying', 'Wer in Finnland die WM im Frauentragen gewinnt, bekommt so viel ..., wie die Frau wiegt.', 'Bier', ['Freibier', 'Alkohol'], ['Wurst', 'Lachs', 'Käse'],
    'Ist die Frau leichter als 49 Kilo, muss sie noch einen Rucksack tragen.', 'Frauentragen'],

  // History and law
  ['beard', 'Der russische Zar Peter der Große erhob eine Steuer auf ...', 'Bärte', ['Vollbärte', 'Schnurrbärte', 'Bartträger'], ['Glatzen', 'Regenschirme', 'Perücken'],
    'Reiche Kaufleute zahlten 100 Rubel und bekamen dafür eine Steuermarke.', 'Bartsteuer'],
  ['sparrows', '1789 musste in Württemberg jeder im Jahr zwölf lebende ... abliefern.', 'Spatzen', ['Sperlinge', 'Vögel'], ['Mäuse', 'Frösche', 'Schnecken'],
    'Wer das nicht schaffte, zahlte zwölf Kreuzer Spatzensteuer.', 'Spatzensteuer'],
  ['windows', 'In England mauerten viele Hausbesitzer früher ihre ... zu, um Steuern zu sparen.', 'Fenster', [], ['Haustüren', 'Balkone', 'Keller'],
    'Ab 1696 musste man dort für jedes Haus nach der Zahl der Fenster zahlen.', 'Fenstersteuer'],
  ['coffee-noses', 'Friedrich der Große ließ 400 ehemalige Soldaten in ganz Preußen nach ... schnüffeln.', 'Kaffee', ['Bohnenkaffee', 'Kaffeebohnen', 'Kaffeeduft'], ['Tabak', 'Schnaps', 'Knoblauch'],
    'Privat Kaffee zu rösten war verboten. Die Leute nannten die Männer Kaffeeriecher.', 'Kaffeeriecher'],
  ['pig', '1859 gerieten die USA und Großbritannien aneinander, weil ein Bauer ... erschossen hatte.', 'ein Schwein', ['Hausschwein', 'Sau', 'Eber', 'Ferkel'], ['einen Postboten', 'eine Kuh', 'einen Hund'],
    'Es war ihm in den Garten gelaufen. Das Schwein blieb das einzige Opfer.', 'Schweinekonflikt'],
  ['bucket', '1325 nahmen die Sieger aus Modena ihren Feinden aus Bologna als Beute ... ab.', 'einen Eimer', ['Holzeimer', 'Wassereimer', 'Kübel'], ['eine Kirchenglocke', 'eine Badewanne', 'einen Käse'],
    'Der hölzerne Eimer wird bis heute im Rathaus von Modena aufbewahrt.', 'Eimerkrieg'],
  ['dancing', '1518 konnten viele Menschen in Straßburg nicht mehr aufhören zu ...', 'tanzen', ['Tanz'], ['lachen', 'niesen', 'singen'],
    'Man nennt das die Tanzwut. Müde fühlten sie sich dabei nicht.', 'Tanzwut'],
  ['consul', 'Der römische Kaiser Caligula soll geplant haben, ... zum Konsul zu machen.', 'sein Pferd', ['Lieblingspferd', 'Rennpferd', 'Hengst', 'Gaul'], ['seinen Koch', 'seinen Hund', 'seinen Friseur'],
    'Das Rennpferd hieß Incitatus und soll einen eigenen Palast gehabt haben.', 'Incitatus'],
  ['eiffel', 'Der Betrüger Victor Lustig verkaufte einem Schrotthändler ...', 'den Eiffelturm', ['Eifelturm'], ['die Titanic', 'die Freiheitsstatue', 'ein U-Boot'],
    'Er lud sechs Händler in ein vornehmes Hotel ein und suchte sich den unsichersten aus.', 'Victor_Lustig'],
  ['schiller', 'Friedrich Schiller hatte im Schreibtisch immer eine Schublade voller ...', 'fauler Äpfel', ['Äpfel', 'Apfel', '=Obst'], ['alter Socken', 'Liebesbriefe', 'toter Käfer'],
    'Der Geruch tat ihm gut. Goethe wurde davon übel.', 'Friedrich_Schiller'],
  ['beethoven', 'Beethoven zählte für jeden Morgen genau 60 ... ab.', 'Kaffeebohnen', ['Bohnen'], ['Schritte', 'Rosinen', 'Haferflocken'],
    'So viele kamen in seine Kaffeemaschine.', 'Ludwig_van_Beethoven'],
  ['nickname', 'Der Adler im Bonner Bundestag hatte den Spitznamen ...', 'Fette Henne', ['Henne', 'fettes Huhn', 'dickes Huhn'], ['Müder Geier', 'Bonner Gockel', 'Grauer Otto'],
    'Der Künstler Ludwig Gies hatte ihn 1953 etwas füllig gestaltet.', 'Bundeswappen_Deutschlands'],
  ['bielefeld', 'Die Stadt Bielefeld versprach 2019 eine Million Euro für den Beweis, dass ...', 'es Bielefeld nicht gibt', ['Bielefeld nicht existiert', 'die Stadt nicht existiert', 'es die Stadt nicht gibt', 'sie nicht existiert'], ['es Außerirdische gibt', 'dort nie die Sonne scheint', 'das Fahrrad von dort kommt'],
    'Über 2000 Leute versuchten es. Geschafft hat es keiner.', 'Bielefeld-Verschwörung'],
  ['stone-louse', 'Seit 1983 steht in einem medizinischen Wörterbuch ein Tier, das es nicht gibt: die ...', 'Steinlaus', ['Laus'], ['Gallenmücke', 'Nierenspinne', 'Fiebermotte'],
    'Loriot hat sie erfunden. Angeblich hilft sie gegen Nierensteine.', 'Steinlaus'],

  // Sport and space
  ['tyre', 'Vor dem Flug ins All pinkeln russische Kosmonauten nach alter Tradition an ...', 'den Reifen vom Bus', ['Reifen', 'Busreifen', 'Hinterreifen', 'Autoreifen', 'Bus', 'Rad'], ['die Startrampe', 'eine Birke', 'das Lenin-Denkmal'],
    'Juri Gagarin musste 1961 dringend. Seitdem machen es alle so.', 'Juri_Alexejewitsch_Gagarin'],
  ['moon', 'Der Astronaut Alan Shepard spielte auf dem Mond ...', 'Golf', ['Minigolf'], ['Frisbee', 'Mundharmonika', 'Federball'],
    'Im steifen Raumanzug musste er einhändig schlagen. Zuerst schlug er daneben.', 'Alan_Shepard'],
  ['tug', 'Von 1900 bis 1920 gab es bei den Olympischen Spielen auch Medaillen im ...', 'Tauziehen', ['Seilziehen'], ['Sackhüpfen', 'Armdrücken', 'Kirschkernspucken'],
    'Es gehörte damals zur Leichtathletik oder zur Schwerathletik.', 'Tauziehen'],
  ['marathon', 'Beim Olympia-Marathon 1904 kam ein Läufer als Sieger ins Ziel. Er war aber ein Stück ...', 'mit dem Auto gefahren', ['Auto genommen', 'Auto mitgenommen', 'mit dem Wagen gefahren', '=Auto', '=Wagen', '=Fahrzeug', '=PKW'], ['auf einem Pferd geritten', 'mit der Straßenbahn gefahren', 'von Freunden getragen worden'],
    'Er sagte, es sei nur ein Scherz gewesen. Im Jahr darauf gewann er ehrlich in Boston.', 'Olympische_Sommerspiele_1904/Leichtathletik_–_Marathon_(Männer)'],
  ['basketball', 'Beim ersten Basketballspiel dienten als Körbe einfache ...', 'Pfirsichkörbe', ['Obstkörbe', 'Körbe für Pfirsiche', 'Pfirsich'], ['Papierkörbe', 'Blumentöpfe', 'Wäschekörbe'],
    'Der Ball musste jedes Mal mit einem Stock wieder herausgeholt werden.', 'Basketball'],
  ['ironing', 'Bei einer Extremsportart klettern Leute auf Berge oder tauchen und ... dabei.', 'bügeln', ['=Wäsche', '=Hemden'], ['stricken', 'kochen', 'jodeln'],
    'Das Extrembügeln hatte sogar schon eine Weltmeisterschaft.', 'Extrembügeln'],

  // Inventions
  ['bluetooth', 'Bluetooth, der Funk im Handy, ist benannt nach einem ...', 'dänischen König', ['König', 'Wikinger', 'Wikingerkönig', 'Blauzahn', 'Harald'], ['blauen Haifisch', 'Zahnarzt aus Amerika', 'norwegischen Kapitän'],
    'Harald Blauzahn herrschte über Teile von Dänemark und Norwegen. Das Zeichen sind seine Runen.', 'Bluetooth'],
  ['frisbee', 'Die Frisbee-Scheibe hat ihren Namen von einer amerikanischen ...', 'Bäckerei', ['Kuchenfirma', 'Tortenfirma', 'Kuchenbäckerei', 'Konditorei', 'Bäckerin'], ['Hunderasse', 'Raumsonde', 'Kleinstadt'],
    'Die Bäckerei Frisbie verkaufte Torten in runden Formen, und die flogen gut.', 'Frisbee'],
  ['post-it', 'Klebezettel gibt es, weil einem Mann ständig die Lesezeichen aus ... fielen.', 'den Notenheften', ['Noten', 'Gesangbuch', 'Liederbuch', 'Notenbuch', 'Gesangsbuch'], ['dem Kochbuch', 'der Bibel', 'dem Telefonbuch'],
    'Er sang im Kirchenchor. Der Kleber war ein misslungener Superkleber eines Kollegen.', 'Klebezettel'],
  ['microwave', 'Die Mikrowelle wurde entdeckt, weil einem Techniker ... in der Tasche schmolz.', 'ein Schokoriegel', ['Schokolade', 'Schokoladenriegel', 'Schokoladentafel', 'Riegel'], ['ein Stück Butter', 'ein Kaugummi', 'eine Kerze'],
    'Er arbeitete gerade an einem Radargerät.', 'Mikrowellenherd'],
  ['nintendo', 'Als die Firma Nintendo 1889 gegründet wurde, stellte sie ... her.', 'Spielkarten', ['=Karten', 'Kartenspiele'], ['Regenschirme', 'Puppen', 'Fächer'],
    'Später versuchte sie es auch noch mit Reis und mit einem Taxiunternehmen.', 'Nintendo'],
  ['bubble-wrap', 'Die Luftpolsterfolie war 1957 eigentlich gedacht als ...', 'Tapete', ['Wandbelag', 'Wandverkleidung'], ['Badematte', 'Duschvorhang', 'Regenmantel'],
    'Man sollte sie leicht abwaschen können. Zum Einpacken war sie dann viel besser.', 'Luftpolsterfolie'],
  ['karaoke', 'Das japanische Wort Karaoke bedeutet übersetzt: ...', 'leeres Orchester', ['Orchester'], ['schiefer Vogel', 'mutige Stimme', 'singender Fisch'],
    '„Kara“ heißt leer, und „oke“ ist die Kurzform von Orchester.', 'Karaoke'],
  ['holy-water', 'Den ältesten Automaten mit Münzeinwurf beschrieb ein Grieche vor fast 2000 Jahren. Es gab darin ...', 'Weihwasser', ['Wasser'], ['Wein', 'Olivenöl', 'Parfüm'],
    'Die Münze drückte mit ihrem Gewicht das Wasser durch ein Rohr nach oben.', 'Heron_von_Alexandria'],
  ['webcam', 'Die erste Webcam der Welt war gerichtet auf ...', 'eine Kaffeemaschine', ['Kaffeekanne', 'Kaffee'], ['ein Goldfischglas', 'einen Parkplatz', 'einen Hamster'],
    'An der Universität Cambridge wollte niemand umsonst zur leeren Kanne laufen.', 'Trojan-Room-Kaffeemaschine'],
  ['barcode', '1974 wurde in einem Supermarkt der erste Strichcode gescannt. Er war auf einer Packung ...', 'Kaugummi', ['Kaugummis'], ['Zigaretten', 'Waschpulver', 'Haferflocken'],
    'Das war in Troy im US-Staat Ohio, und es war eine Zehnerpackung.', 'Strichcode'],
  ['ebay', 'Der erste Artikel, der je bei eBay verkauft wurde, war ein kaputter ...', 'Laserpointer', ['Laser', 'Laserzeiger'], ['Toaster', 'Gartenzwerg', 'Regenschirm'],
    'Er brachte 14,83 Dollar. Der Käufer sammelte kaputte Laserpointer.', 'EBay'],
  ['moth', 'In den 1940er Jahren machte ein früher Computer Fehler. Schuld daran war ...', 'eine Motte', ['Falter', 'Nachtfalter', 'Schmetterling', 'Insekt'], ['ein Kaugummi', 'eine Maus', 'ein Haar'],
    'Sie steckte in einem Relais. Man klebte sie ins Logbuch, und da ist sie noch heute.', 'Programmfehler'],
];

export const first: BluffQuestion[] = rows.map(([id, text, truth, also, lies, fact, page]) => ({
  id: `bluff-${id}`, text, truth, also, lies, fact, source: wiki(page),
}));
