import type { PlaceQuestion } from '../types';

const wiki = (page: string) => (page.startsWith('https://') ? page : `https://de.wikipedia.org/wiki/${encodeURI(page)}`);
const en = (page: string) => `https://en.wikipedia.org/wiki/${encodeURI(page)}`;

/** The page proves the fact, the coordinates are those of Wikipedia for the place. Every page was read in December 2026, and what is in a comment beside it is a second one. Ids stay as they are for ever. */
type Row = [id: string, text: string, name: string, lat: number, lon: number, fact: string, page: string, about?: string];

/** More of what riddles.ts asks: something to work out first, then to find on the map. */
const germany: Row[] = [
  // Films, series and children's heroes
  // The film was made there: Drei Haselnüsse für Aschenbrödel
  ['moritzburg', 'Jedes Jahr an Weihnachten verliert Aschenbrödel im Fernsehen auf der Treppe ihren Schuh. Wo steht das Schloss?', 'Moritzburg, bei Dresden', 51.1676, 13.6796,
    'Zum Schloss gehört ein Leuchtturm, weit weg vom Meer. Dort spielte man früher Seeschlachten nach.', 'Schloss_Moritzburg_(Sachsen)'],
  // The dragon that can be ridden: Fuchur
  ['fuchur', 'Der Glücksdrache Fuchur ist weiß und sieht aus wie ein Hund. Im Filmstudio darf man auf ihm reiten. Wo ist das?', 'Bavaria Filmstadt, bei München', 48.0654, 11.554,
    'Michael Ende, der „Die unendliche Geschichte“ geschrieben hat, mochte den Film nicht. Sein Name musste aus dem Vorspann.', 'Die_unendliche_Geschichte_(Film)'],
  // The words of Frau Stockl: Die Rosenheim-Cops
  ['rosenheim', '„Es gaabat a Leich!“, ruft Frau Stockl im Fernsehen, und schon fahren die Cops los. In welcher Stadt in Bayern?', 'Rosenheim', 47.8561, 12.1289,
    'Das Polizeipräsidium in der Serie ist in Wirklichkeit das Rathaus. Und davor war es einmal der Bahnhof.', 'Rosenheim'],
  ['erfurt', 'Ein schlecht gelauntes Brot mit kurzen Armen steht hier neben dem Rathaus. In welcher Stadt ist der Kinderkanal zu Hause?', 'Erfurt, in Thüringen', 50.9781, 11.0292,
    '2009 wurde die Figur entführt. Elf Tage später fand man Bernd das Brot in einer verlassenen Kaserne.', 'Bernd_das_Brot'],
  // also: https://www.planet-wissen.de/kultur/theater/geschichte_des_figurentheaters/pwieaugsburgerpuppenkiste100.html
  ['augsburg', 'Jim Knopf, das Urmel und der Kater Mikesch hängen hier alle an Fäden. In welcher Stadt sind sie zu Hause?', 'Puppenkiste, Augsburg', 48.3603, 10.9032,
    'Fast alle hat dieselbe Frau geschnitzt, die Tochter des Gründers. Rund 6000 Puppen waren es am Ende.', 'Hannelore_Marschall-Oehmichen'],

  // Music and sport
  // The stadium: Bochum (Lied)
  ['bochum', '„Tief im Westen, wo die Sonne verstaubt“: Über welche Stadt singt Herbert Grönemeyer da?', 'Bochum, im Ruhrgebiet', 51.4819, 7.2158,
    'Geboren ist er gar nicht dort, sondern in Göttingen. Trotzdem singt vor jedem Heimspiel des VfL das ganze Stadion sein Lied.', 'Herbert_Grönemeyer'],
  // The best German: Hannover
  ['hannover', 'Von hier kommen die Scorpions mit „Wind of Change“, und angeblich spricht man hier das beste Hochdeutsch. Welche Stadt ist das?', 'Hannover', 52.3744, 9.7386,
    'Das Pfeifen war zuerst da, der Text kam später. 1991 lud Gorbatschow die Band dafür sogar in den Kreml ein.', 'Wind_of_Change', 'the-scorpions'],
  // His arrival is on the page about the town as well
  ['bremerhaven', 'Im Herbst 1958 kam hier ein amerikanischer Soldat mit dem Schiff an, und Hunderte Fans warteten: Elvis! In welcher Stadt?', 'Bremerhaven', 53.5419, 8.578,
    '„Elvis wird Deutscher“, schrieb die „Bravo“. Seine Kaserne war dann weit weg vom Meer, in Friedberg in Hessen.', 'Elvis_Presley', 'person-elvis'],
  // How many stand there: Signal Iduna Park
  ['dortmund', 'Fast 25.000 Leute stehen hier beim Fußball auf einer einzigen Tribüne, und alles ist gelb. In welcher Stadt?', 'Dortmund', 51.4927, 7.4518,
    'Der Name Borussia soll von einem Bierschild kommen. Es hing in dem Lokal, in dem der Verein gegründet wurde.', 'Borussia_Dortmund', 'dortmund-stadium'],

  // History
  ['naila', 'Zwei Familien nähten heimlich einen Ballon und flogen damit nachts aus der DDR in den Westen. Bei welcher Stadt landeten sie?', 'Naila, in Oberfranken', 50.331, 11.6704,
    'Nach einer knappen halben Stunde waren sie drüben. Genäht war der Ballon auch aus Stoff für Regenschirme, Zelte und Betten.', 'Ballonflucht', 'balloon-escape'],
  ['glienicke', 'Hier tauschten Ost und West ihre Spione aus, mitten über dem Fluss. Sogar Hollywood hat davon erzählt. Wo war das?', 'Glienicker Brücke, zwischen Berlin und Potsdam', 52.4133, 13.0903,
    'Die Hälften sind bis heute in zwei verschiedenen Grüntönen gestrichen. So sieht man, wo die Grenze war.', 'Glienicker_Brücke'],
  ['koepenick', 'Ein Schuster zog eine Uniform an, befahl ein paar Soldaten mitzukommen und nahm den Bürgermeister fest. Wo war das?', 'Rathaus Köpenick, Berlin', 52.4457, 13.5747,
    'Der Kaiser begnadigte ihn. Vier Tage nach dem Gefängnis stand der Hauptmann schon im Wachsfigurenkabinett.', en('Wilhelm_Voigt'), 'false-captain'],

  // Inventions and food
  ['wuerzburg', 'Ein Professor machte hier ein Bild von der Hand seiner Frau, und man sah nur die Knochen und den Ring. In welcher Stadt?', 'Würzburg', 49.7944, 9.9294,
    'Röntgen hatte kein Abitur. Darum durfte er an derselben Universität viele Jahre vorher nicht Dozent werden.', 'Wilhelm_Conrad_Röntgen', 'first-xray'],
  ['buttenheim', 'Ein Junge aus einem Dorf in Franken ging nach Amerika. Heute trägt die halbe Welt seine Hosen. Wo kam er her?', 'Buttenheim, bei Bamberg', 49.8036, 11.0317,
    'Zu Hause hieß Levi Strauss noch Löb. Die Nieten an den Taschen waren die Idee eines Schneiders.', 'Levi_Strauss', 'levi-strauss'],

  // Curious things, customs, legends
  ['chemnitz', 'Ein riesiger Kopf mit Rauschebart steht hier an der Straße, und die ganze Stadt hieß einmal nach ihm. Welche ist es?', 'Chemnitz', 50.8358, 12.9233,
    'Allein der Kopf von Karl Marx ist sieben Meter hoch. Die Leute sagen „Nischel“ dazu, das heißt dort einfach Kopf.', 'Karl-Marx-Monument'],
  ['wunderland', 'Rund 1200 kleine Züge fahren hier, und jede Viertelstunde wird es Nacht. Wo ist die größte Modelleisenbahn der Welt?', 'Miniatur Wunderland, Hamburg', 53.5439, 9.9889,
    'Die Idee kam einem Mann im Urlaub, in einem Laden für Modellbahnen. Er verkaufte seine Disco und fing an.', 'Miniatur_Wunderland'],
  ['bielefeld', 'Im Internet behaupten Leute seit 1994 zum Spaß, dass es diese Stadt in Westfalen gar nicht gibt. Welche ist es?', 'Bielefeld', 52.0213, 8.5326,
    '2019 bot die Stadt eine Million Euro für den Beweis, dass es sie nicht gibt. Mehr als 2000 Zuschriften kamen, keine gewann.', 'Bielefeld-Verschwörung'],
  ['buesingen', 'Dieses deutsche Dorf ist ringsherum von der Schweiz umgeben. Es hat zwei Postleitzahlen, für jedes Land eine. Wo liegt es?', 'Büsingen, am Hochrhein', 47.6969, 8.6903,
    'Auf die Briefe darf man deutsche oder Schweizer Marken kleben. Früher gab es sogar zwei Telefonzellen nebeneinander.', 'Büsingen_am_Hochrhein'],
  ['oberammergau', 'In der Pest versprach ein Dorf, immer wieder die Geschichte von Jesus zu spielen. Es hält sich bis heute daran. Welches?', 'Oberammergau, in Bayern', 47.5997, 11.0617,
    'Über 2000 Leute aus dem Ort spielen mit. Dass alle Frauen das genauso dürfen, entschied erst 1990 ein Gericht.', 'Oberammergauer_Passionsspiele'],
  ['freiburg', 'Wer hier aus Versehen in ein Bächlein am Straßenrand tritt, heiratet jemanden aus der Stadt, sagt man. Welche ist es?', 'Freiburg im Breisgau', 47.995, 7.85,
    'Bundeskanzler Schröder ist es 2001 passiert, auf dem Weg ins Rathaus mit dem französischen Präsidenten.', 'Freiburger_Bächle'],
  ['buxtehude', 'Bei dieser Stadt lief ein Hase um die Wette, aber der Igel rief jedes Mal: „Ich bin schon da!“ Welche ist es?', 'Buxtehude, bei Hamburg', 53.4769, 9.7014,
    '73 Mal lief der Hase und merkte nichts. Am anderen Ende stand die Frau vom Igel.', 'Der_Hase_und_der_Igel'],
  // His name: https://www.ljn.de/fileadmin/dateien/ljn.de/News/Seehundstation.pdf
  ['norddeich', 'Seehundbabys ohne Mutter werden hier in Ostfriesland aufgepäppelt und dürfen dann zurück ins Meer. In welchem Ort?', 'Seehundstation Norddeich', 53.6125, 7.1594,
    'Man nennt sie Heuler, weil sie nach der Mutter schreien. Der erste hieß Jan und war 1971 nach 100 Tagen wieder frei.', 'Seehundstation_Norddeich'],
];

const world: Row[] = [
  // Austria and Switzerland
  // The museum in the house where he was born
  ['thal', 'Ein Bub vom Land wurde Mister Universum, Terminator und dann Gouverneur in Amerika. Aus welchem Ort kam er?', 'Thal, bei Graz, Österreich', 47.0783, 15.3542,
    'Im Elternhaus von Arnold Schwarzenegger ist heute ein Museum. Sein altes Bett aus Stahlrohr steht noch da.', 'Thal_(Steiermark)', 'person-schwarzenegger'],
  ['montreux', 'Ein Kasino am See brannte, und der Rauch zog übers Wasser. Daraus wurde „Smoke on the Water“. In welcher Stadt war das?', 'Montreux, am Genfer See, Schweiz', 46.4333, 6.9167,
    'Im Konzert hatte jemand mit einer Leuchtpistole an die Decke geschossen. Deep Purple sah das Feuer vom Hotel aus.', en('Smoke_on_the_Water')],
  ['altdorf', 'Ein Vater schießt seinem Sohn mit der Armbrust einen Apfel vom Kopf. In welchem Ort soll das gewesen sein?', 'Altdorf, Schweiz', 46.8818, 8.6439,
    'Einen zweiten Pfeil hatte Wilhelm Tell auch dabei. Der war für den Landvogt, falls er den Sohn getroffen hätte.', 'Wilhelm_Tell'],
  ['st-bernhard', 'Mönche züchteten hier oben die großen Hunde, die Leute aus dem Schnee holten. Auf welchem Pass in den Alpen?', 'Großer St. Bernhard, Schweiz und Italien', 45.87, 7.1719,
    'Das Schnapsfass am Hals ist nur eine Legende. Aber der Hund Barry soll über 40 Menschen gerettet haben.', 'Bernhardiner'],
  ['cern', 'Ein Forscher wollte, dass seine Kollegen ihre Texte leichter finden. Daraus wurde das World Wide Web. Bei welcher Stadt?', 'CERN, bei Genf, Schweiz', 46.2333, 6.0492,
    '1993 verschenkte man es einfach an die ganze Welt, ohne Patent und ohne einen Franken dafür zu verlangen.', 'World_Wide_Web'],

  // The rest of Europe
  // The doors: Baarle
  ['baarle', 'Die Grenze läuft hier mitten durch Häuser. Zu welchem Land man gehört, sagt die Haustür. In welchem Ort?', 'Baarle, Belgien und Niederlande', 51.4436, 4.93,
    'Früher mussten Lokale in Holland eher schließen als in Belgien. Dann wechselten die Gäste einfach den Tisch, heißt es.', en('Baarle-Hertog')],
  ['kings-cross', 'Zauberschüler laufen hier mit dem Gepäckwagen gegen eine Mauer, und dahinter wartet ihr Zug. In welcher Stadt?', 'Bahnhof King’s Cross, London', 51.531, -0.1233,
    'Die Autorin von „Harry Potter“ gab später zu: Beim Schreiben hatte sie zwei Londoner Bahnhöfe verwechselt.', 'Bahnhof_London_King’s_Cross'],
  ['sherwood', 'Er nahm den Reichen das Geld weg und gab es den Armen. In welchem Wald versteckte sich Robin Hood?', 'Sherwood Forest, bei Nottingham, England', 53.2044, -1.0728,
    'Eine Eiche dort soll sein Versteck gewesen sein. Sie wurde rund tausend Jahre alt, erst 2026 trieb sie nicht mehr aus.', en('Major_Oak')],
  ['gretna-green', 'Junge Paare aus England liefen von zu Hause weg und ließen sich hinter der Grenze von einem Schmied trauen. Wo?', 'Gretna Green, Schottland', 55.0056, -3.0608,
    'Mit einem Hammerschlag auf den Amboss waren sie verheiratet. Ihre Eltern mussten sie dort nicht fragen.', 'Gretna_Green'],
  ['blarney', 'Wer hier kopfüber an der Burgmauer hängt und einen Stein küsst, kann danach wunderbar reden, heißt es. Wo ist das?', 'Blarney Castle, Irland', 51.9289, -8.5708,
    'Früher hielt man die Leute dabei nur an den Füßen fest. Inzwischen ist die Stelle gesichert.', en('Blarney_Stone')],
  ['cornwall', 'Steilküste, Herrenhaus und Herzschmerz: In welcher Gegend spielen die meisten Filme nach Rosamunde Pilcher?', 'Cornwall, England', 50.4, -4.9,
    'Mindestens die Hälfte der Gäste aus dem Ausland spricht dort Deutsch. Man nennt das den „Rosamunde-Pilcher-Effekt“.', 'Rosamunde_Pilcher'],
  ['aelmhult', 'Regale zum Selberbauen, und am Ende bleibt eine Schraube übrig: In welchem Ort öffnete das erste Möbelhaus von Ikea?', 'Älmhult, Schweden', 56.55, 14.1333,
    'Ikea sind vier Anfangsbuchstaben: Ingvar Kamprad vom Hof Elmtaryd im Dorf Agunnaryd.', 'IKEA'],
  // Why the town has to move: Kiruna
  ['kiruna', 'Eine ganze Stadt zieht um, weil das Bergwerk unter ihr alles aushöhlt. Sogar die Kirche kam auf Rädern mit. Wo ist das?', 'Kiruna, Schweden', 67.8547, 20.2228,
    'Die Holzkirche fuhr 2025 in einem Stück fünf Kilometer weit. Das Fernsehen zeigte es live, zwei Tage lang.', en('Kiruna_Church')],
  // The rubber boots: Nokia, the company
  ['nokia', 'Dieses Handy ging nie kaputt, und alle spielten darauf „Snake“. Es heißt wie eine kleine Stadt. Wo liegt sie?', 'Nokia, Finnland', 61.4667, 23.5,
    'Die Firma machte früher Papier und Gummistiefel. Ein Handy wurde in der Stadt nie gebaut.', en('Nokia,_Finland'), 'nokia-phone'],
  ['mont-saint-michel', 'Eine Abtei auf einem Felsen: Bei Ebbe steht sie im Watt, bei Flut kommt das Meer so schnell wie ein Pferd, sagt man. Wo?', 'Mont-Saint-Michel, Frankreich', 48.6358, -1.5106,
    'Nach der Revolution war die Abtei ein Gefängnis. Victor Hugo machte sich für sie stark, und 1863 war Schluss damit.', 'Le_Mont-Saint-Michel', 'mont-saint-michel'],
  // The arches: Pont Saint-Bénézet
  ['avignon', 'Auf dieser Brücke tanzen im Lied alle im Kreis. In Wirklichkeit hört sie mitten im Fluss auf. In welcher Stadt?', 'Avignon, Frankreich', 43.9544, 4.8046,
    'Von 22 Bögen stehen noch vier. Getanzt wurde wohl auch nicht auf der Brücke, sondern darunter.', 'Sur_le_pont_d’Avignon'],
  ['alpe-dhuez', '21 Kehren geht es hinauf, und am Rand jubeln lauter Holländer. Auf welchen Berg quälen sich da im Juli die Radfahrer?', 'Alpe d’Huez, Frankreich', 45.09, 6.07,
    'Acht der ersten 14 Rennen dort hinauf gewannen Holländer. Seitdem kommen ihre Landsleute mit dem Wohnwagen.', en('Alpe_d\'Huez')],
  // Bully's film: Der Schuh des Manitu
  ['tabernas', 'Cowboys und Staub, aber nicht in Amerika: Wo wurden viele Italowestern gedreht und auch „Der Schuh des Manitu“?', 'Wüste von Tabernas, Spanien', 37.0204, -2.4322,
    'Eine Filmstadt von damals ist heute ein Freizeitpark. Dort spielt man noch jeden Tag einen Banküberfall.', en('Mini_Hollywood')],
  // also: https://www.t-online.de/leben/reisen/europa/id_100430324/cabo-de-sao-vicente-eine-bratwurst-mit-kultstatus.html
  ['sao-vicente', '„Letzte Bratwurst vor Amerika“ steht hier auf einem Imbisswagen, neben dem Leuchtturm. An welchem Ende von Europa?', 'Kap São Vicente, Portugal', 37.0226, -8.9967,
    'Zur Wurst gibt es umsonst eine Urkunde, dass man wirklich da war. Den Stand gibt es seit 1996.', 'https://www.letztebratwurst.com/'],
  // The name: en, Corleone
  ['corleone', 'Er streichelt eine Katze und macht Angebote, die keiner ablehnen kann. Nach welcher Stadt heißt der „Pate“ im Film?', 'Corleone, Sizilien, Italien', 37.8167, 13.3,
    'Die Katze war gar nicht geplant. Sie streunte im Studio herum, und der Regisseur gab sie Marlon Brando.', 'Der_Pate_(Film)'],
  // The blessing of the horses: de, Palio di Siena
  ['siena', 'Zweimal im Sommer rasen hier Pferde um den Marktplatz. Gewinnen kann auch eines, das seinen Reiter verloren hat. Wo?', 'Siena, Italien', 43.3184, 11.3315,
    'Vorher wird jedes Pferd in einer Kirche gesegnet. Das Rennen selbst ist nach etwa anderthalb Minuten vorbei.', en('Palio_di_Siena')],
  // The toilet: https://crete.classics.ox.ac.uk/U3S1/U3S1L2.html
  ['knossos', 'Im Labyrinth hauste ein Ungeheuer, halb Mensch, halb Stier. Nur ein Faden führte wieder heraus. Auf welcher Insel?', 'Knossos, auf Kreta, Griechenland', 35.2979, 25.1632,
    'Den Palast gibt es wirklich. Er hatte Hunderte Räume und vor rund 3500 Jahren schon ein Klo mit Wasserspülung.', 'Knossos'],
  ['danzig', 'Ein Elektriker mit dickem Schnauzbart führte 1980 auf einer Werft den Streik an. Später war er Präsident. In welcher Stadt?', 'Danzig, Polen', 54.3762, 18.6488,
    'Den Friedensnobelpreis holte die Frau von Lech Wałęsa ab. Er hatte Angst, dass man ihn nicht mehr ins Land lässt.', 'Lech_Wałęsa'],
  ['sopron', 'Bei einem Picknick im Sommer 1989 ging ein Tor auf, und Hunderte aus der DDR rannten in den Westen. Wo war das?', 'Bei Sopron, Ungarn', 47.7571, 16.6223,
    'Der Offizier an der Grenze sagte seinen Leuten, sie sollten einfach nicht hinsehen. Er riskierte dafür das Gefängnis.', 'Paneuropäisches_Picknick', 'border-picnic'],

  // Far away
  ['alcatraz', 'Drei Männer legten falsche Köpfe in ihre Betten und fuhren in einem Schlauchboot aus Regenmänteln davon. Von welcher Insel?', 'Alcatraz, San Francisco, USA', 37.8267, -122.4233,
    'Die Haare für die Köpfe hatten sie beim Gefängnisfriseur aufgesammelt. Was aus den dreien wurde, weiß bis heute niemand sicher.', en('June_1962_Alcatraz_escape')],
  ['philadelphia', 'Ein Boxer rennt im Film eine breite Treppe hinauf und reißt oben die Arme hoch. In welcher Stadt?', 'Philadelphia, USA', 39.9649, -75.1802,
    'Es sind 72 Stufen, und oben ist ein Kunstmuseum. Bis heute laufen Touristen hinauf und jubeln wie Rocky.', en('Rocky_Steps')],
  ['winnetka', 'Die Familie fliegt an Weihnachten weg und vergisst einen Jungen. Er wehrt sich gegen zwei Einbrecher. Wo steht das Haus?', 'Winnetka, bei Chicago, USA', 42.1061, -87.7378,
    'Das Haus aus „Kevin – Allein zu Haus“ gibt es wirklich. Der überschwemmte Keller nebenan war das leere Schwimmbad einer Schule.', en('Home_Alone')],
  // also: https://about.starbucks.com/stories/2016/who-is-starbucks-siren/
  ['seattle', 'Teurer Kaffee im Pappbecher, mit einer grünen Meerjungfrau darauf: In welcher Stadt machte der erste Laden auf?', 'Seattle, USA', 47.6099, -122.3424,
    'Am Anfang war die Meerjungfrau braun und hatte oben nichts an. Verkauft wurden nur Bohnen, Tee und Gewürze.', en('Starbucks'), 'first-starbucks'],
  // The jail for bears: en, Churchill, Manitoba
  ['churchill', 'Dieser Ort hat ein Gefängnis für Eisbären. Wer zu oft durch die Straßen spaziert, kommt hinein. Wo ist das?', 'Churchill, Kanada', 58.7692, -94.1663,
    'Sobald das Meer zufriert, werden die Bären entlassen. Auf dem Eis können sie dann wieder Robben jagen.', en('Churchill,_Manitoba')],
  ['jamaika', 'Vier Männer von einer heißen Insel fuhren 1988 zu den Olympischen Winterspielen, und zwar im Bob. Von welcher Insel?', 'Jamaika', 18.15, -77.3,
    'Damals stürzten sie. Aber sechs Jahre später waren sie schneller als die Bobs aus den USA und Russland.', en('Jamaica_national_bobsleigh_team')],
  ['belo-horizonte', 'Sieben Tore schoss Deutschland hier im Halbfinale, vier davon in sechs Minuten. In welcher Stadt war das?', 'Belo Horizonte, Brasilien', -19.8659, -43.9711,
    'Nach dem siebten Tor standen sogar die Brasilianer auf und klatschten für die Deutschen.', en('Brazil_v_Germany_(2014_FIFA_World_Cup)')],
  ['copiapo', '33 Bergleute saßen 69 Tage tief unter der Erde fest, und alle kamen lebend wieder heraus. Wo war das?', 'Mine San José, Chile', -27.1602, -70.4968,
    'Nach 17 Tagen kam ein Zettel am Bohrer nach oben: „Uns 33 geht es im Schutzraum gut.“', 'Grubenunglück_von_San_José'],
  ['treetops', 'Eine junge Frau stieg hier als Prinzessin auf einen Baum und kam am Morgen als Königin wieder herunter. Wo war das?', 'Treetops Hotel, Kenia', -0.36, 36.9006,
    'In der Nacht war ihr Vater gestorben, der König. Elizabeth erfuhr es erst, als sie schon wieder unterwegs war.', en('Treetops_Hotel')],
  // Why people live under the ground there: Matmata
  ['matmata', 'Luke Skywalker aus „Krieg der Sterne“ wohnt in einer Höhle in der Wüste. Wo auf der Erde ist sie?', 'Matmata, Tunesien', 33.5458, 9.9669,
    'Die Höhle ist in Wirklichkeit ein Hotel. Viele Leute dort haben ihr Haus unter die Erde gebaut.', en('Matmata,_Tunisia')],
  ['kyoto', 'Super Mario hüpft für diese Firma seit Jahrzehnten: In welcher Stadt ist Nintendo zu Hause?', 'Kyoto, Japan', 34.9697, 135.7562,
    'Bevor die Videospiele kamen, versuchte es die Firma auch einmal mit Taxis und mit Instantreis.', 'Nintendo'],
  // Where he grew up: https://www.chathamhouse.org/2012/12/koreas-south-bank-show
  ['seoul', 'Ein Mann mit Sonnenbrille tanzt, als würde er reiten: „Gangnam Style“. In welcher Stadt liegt dieses Viertel?', 'Seoul, Südkorea', 37.4967, 127.0275,
    'Das Lied macht sich über Leute lustig, die dort reich tun. Der Sänger Psy ist selbst in dem Viertel groß geworden.', 'Gangnam_Style', 'gangnam-style'],
  ['hobbingen', 'Runde Türen im grünen Hügel: Wo steht das Dorf der Hobbits aus dem Film „Der Herr der Ringe“?', 'Hobbingen, bei Matamata, Neuseeland', -37.8575, 175.6797,
    'Es steht auf einer Farm mit 13.000 Schafen. Der große Baum über dem Dorf bekam Blätter aus Kunststoff.', en('Hobbiton_Movie_Set')],
  // The name: Weihnachtsinsel (Australien)
  ['weihnachtsinsel', 'Südlich von Indonesien wandern jedes Jahr Millionen rote Krabben zum Meer. Man sperrt für sie sogar Straßen. Auf welcher Insel?', 'Weihnachtsinsel, Australien', -10.4797, 105.6445,
    'Ein Kapitän kam 1643 dort an, ausgerechnet am 25. Dezember. Daher hat die Insel ihren Namen.', 'Weihnachtsinsel_(Australien)'],
];

const questions = (rows: Row[], map: 'germany' | 'world'): PlaceQuestion[] =>
  rows.map(([id, text, name, lat, lon, fact, page, about]) => ({ kind: 'place', id: `riddle-${id}`, map, text, name, lat, lon, fact, source: wiki(page), ...(about ? { about } : {}) }));

export const moreRiddlesA: PlaceQuestion[] = questions(germany, 'germany').concat(questions(world, 'world'));
