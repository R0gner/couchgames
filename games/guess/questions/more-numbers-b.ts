import type { NumberQuestion } from '../types';

const wiki = (page: string) => (page.startsWith('https://') ? page : `https://de.wikipedia.org/wiki/${encodeURI(page)}`);
const en = (page: string) => `https://en.wikipedia.org/wiki/${encodeURI(page)}`;

type Row = [id: string, text: string, answer: number, unit: string, fact: string, page: string];

/** Every number and every fact was read on the page named with it, in December 2026. Ids stay as they are for ever. The soft hyphens let the longest word break on a phone. */
const rows: Row[] = [
  // Sport
  ['weight-world-cup', 'Wie schwer ist der goldene Pokal der Fußball-Weltmeister?', 6175, 'Gramm',
    'Er ist innen hohl. Ganz aus Gold wäre er 70 bis 80 Kilo schwer, und keiner könnte ihn hochheben.', 'FIFA-WM-Pokal'], // The fact: https://en.wikipedia.org/wiki/FIFA_World_Cup_Trophy
  ['pingpong-point-1936', 'Tischtennis-WM 1936: Wie viele Minuten dauerte der Kampf um einen einzigen Punkt?', 132, 'Minuten',
    'Der Schiedsrichter musste ausgetauscht werden, weil ihm vom Hin- und Herschauen der Hals wehtat.', en('Alojzy_Ehrlich')], // also: https://de.wikipedia.org/wiki/Alojzy_Ehrlich
  ['marathon-1912', 'Ein Japaner lief 1912 beim Marathon los. Nach wie vielen Jahren kam er ins Ziel?', 54, 'Jahre',
    'Er war unterwegs in ein Gartenfest geraten und dann still heimgefahren. In Schweden galt er lange als vermisst.', en('Shizo_Kanakuri')],
  ['oldest-gold-medal', 'Wie alt war der älteste Mensch, der bei Olympia Gold gewann?', 64, 'Jahre',
    'Der Schwede Oscar Swahn war Sportschütze. Mit 72 holte er dann noch einmal Silber.', 'Oscar_Swahn'],
  ['boxing-1893', 'Wie viele Runden dauerte 1893 der längste Boxkampf mit Handschuhen?', 110, 'Runden',
    'Er ging über sieben Stunden. Manche Zuschauer sollen auf ihren Plätzen eingeschlafen sein. Einen Sieger gab es nicht.', 'https://www.guinnessworldrecords.com/world-records/64545-longest-boxing-match-duration'], // The spectators: https://en.wikipedia.org/wiki/Andy_Bowen
  ['speed-shuttlecock', 'Wie schnell war 2023 der schnellste Federball der Welt, direkt nach dem Schlag?', 565, 'Kilometer pro Stunde',
    'Das war im Labor. In einem richtigen Spiel sind es bis zu 450.', 'Badminton'],
  ['balls-wimbledon', 'Wie viele Tennisbälle braucht man in Wimbledon für ein ganzes Turnier, ungefähr?', 54250, 'Bälle',
    'Bis zum Spiel lagern sie bei genau 20 Grad. Ein paar gebrauchte wurden zu Häuschen für Zwergmäuse.', 'Wimbledon_Championships'], // The mice: https://www.goodgoodgood.co/articles/wimbledon-tennis-ball-mice
  ['athletes-1896', 'Wie viele Sportler machten bei den allerersten Olympischen Spielen der Neuzeit mit?', 241, 'Sportler',
    'Wer gewann, bekam keine goldene Medaille, sondern eine aus Silber. Und der Dritte ging leer aus.', 'Olympische_Sommerspiele_1896'], // The third: https://en.wikipedia.org/wiki/1896_Summer_Olympics
  ['goals-madagascar', 'Wie viele Tore fielen 2002 in Madagaskar in einem einzigen Fußballspiel?', 149, 'Tore',
    'Eine Mannschaft schoss absichtlich lauter Eigentore. Sie war wütend auf einen Schiedsrichter.', en('AS_Adema_149–0_SO_l\'Emyrne')],

  // Music, film, television, art
  ['beans-beethoven', 'Beethoven zählte seine Kaffeebohnen ab, erzählte sein Sekretär. Wie viele pro Tasse?', 60, 'Bohnen',
    'Gekocht hat er den Kaffee meistens selbst. Und besonders genau zählte er, wenn Gäste da waren.', 'https://bibliolore.org/2018/03/22/beethovens-coffee/'],
  ['weight-oscar', 'Wie schwer ist ein Oscar, der Filmpreis?', 3850, 'Gramm',
    'Der Name des Gewinners kommt erst nach der Verleihung in den Sockel.', 'Oscar'],
  ['extras-gandhi', 'Wie viele Menschen spielten im Film „Gandhi“ beim großen Trauerzug mit?', 300000, 'Menschen',
    'Rund 200.000 von ihnen kamen freiwillig und ohne Lohn. Gefilmt wurde mit elf Kamerateams.', 'Gandhi_(Film)'],
  ['costumes-evita', 'Wie oft zieht sich Madonna im Film „Evita“ um?', 85, 'Mal',
    'Dazu gehörten 39 Hüte, 45 Paar Schuhe und 42 verschiedene Frisuren.', 'https://www.guinnessworldrecords.com/world-records/69815-most-costume-changes-in-a-film-for-a-character'], // also: https://en.wikipedia.org/wiki/Evita_(1996_film)
  ['spots-pongo', 'Wie viele Flecken hat Pongo, der Hundevater aus „101 Dalmatiner“?', 72, 'Flecken',
    'Seine Perdita hat 68. Im ganzen Film sind es zusammen über sechs Millionen.', 'https://d23.com/painting-of-spots-huge-job-in-producing-disneys-dalmatians/'],
  ['instruments-stradivari', 'Wie viele Instrumente von Antonio Stradivari gibt es heute noch, ungefähr?', 650, 'Instrumente',
    'Er baute 71 Jahre lang, bis er etwa 90 war. Fast tausend Geigen und andere Streichinstrumente wurden es.', 'Antonio_Stradivari'],
  ['players-berlin-philharmonic', 'Wie viele feste Plätze für Musiker haben die Berliner Philharmoniker?', 128, 'Plätze',
    'Gegründet wurden sie im Streit: Ihr alter Chef wollte sie in der vierten Klasse nach Warschau fahren lassen.', 'Berliner_Philharmoniker'],

  // History and famous people
  ['days-nellie-bly', 'Eine Reporterin reiste 1889 einmal um die Welt. Wie viele Tage brauchte sie?', 72, 'Tage',
    'Nellie Bly wollte schneller sein als im Roman „In 80 Tagen um die Welt“. Unterwegs besuchte sie Jules Verne.', 'Nellie_Bly'], // The visit: https://en.wikipedia.org/wiki/Nellie_Bly
  ['days-longest-year', 'Caesar ordnete den Kalender neu. Wie viele Tage hatte das Jahr davor?', 445, 'Tage',
    'Das ganze Jahr wurde verlängert, bis der Kalender wieder zur Sonne passte.', 'Julianischer_Kalender'], // The reason: https://en.wikipedia.org/wiki/Julian_calendar
  ['months-pope', 'Wie viele Monate dauerte im Mittelalter die längste Papstwahl?', 33, 'Monate',
    'Man sperrte die Kardinäle ein, gab ihnen nur Wasser und Brot und deckte ihnen sogar das Dach ab.', en('1268–1271_papal_election')],
  ['coffin-tutankhamun', 'Der innerste Sarg von Tutanchamun ist aus reinem Gold. Wie schwer ist er?', 110, 'Kilogramm',
    'Er steckte in zwei anderen Särgen. Insgesamt holte man über 5000 Dinge aus dem Grab.', 'KV62'],
  ['bibles-gutenberg', 'Wie viele Bibeln druckte Gutenberg, ungefähr?', 180, 'Bibeln',
    'Ein Zeitgenosse schrieb, sie seien alle verkauft gewesen, noch bevor sie fertig waren.', 'Gutenberg-Bibel'],
  ['age-niagara', 'Wie alt war die Frau, die 1901 als Erste in einem Fass die Niagarafälle hinunterfuhr?', 63, 'Jahre',
    'Es war ihr Geburtstag. Ein paar Tage davor hatte sie das Fass mit einer Katze ausprobiert.', 'Annie_Taylor'],
  ['train-diana', 'Wie lang war die Schleppe am Brautkleid von Prinzessin Diana?', 762, 'Zentimeter',
    'In der Kutsche war kaum Platz dafür. Als sie ausstieg, war das Kleid ganz zerknittert.', en('Wedding_dress_of_Lady_Diana_Spencer')],
  ['age-adenauer-end', 'Wie alt war Konrad Adenauer, als er als Bundeskanzler aufhörte?', 87, 'Jahre',
    'Am Anfang hatte sein Arzt gemeint, ein oder zwei Jahre könne er das schon machen. Es wurden vierzehn.', 'Konrad_Adenauer'],

  // Travel, buildings, cities
  ['swiss-guards', 'Aus wie vielen Männern soll die Schweizergarde des Papstes seit 2018 bestehen?', 135, 'Männer',
    'Wer mitmachen will, muss aus der Schweiz kommen und mindestens 1,74 Meter groß sein.', 'Päpstliche_Schweizergarde'],
  ['people-jumbo-1991', 'Ein Jumbo-Jet brachte 1991 so viele Menschen in Sicherheit wie nie. Wie viele ungefähr?', 1088, 'Menschen',
    'Sitze gab es keine an Bord. Zwei der Passagiere kamen erst während des Fluges zur Welt.', en('Operation_Solomon')], // also: https://www.guinnessworldrecords.com/world-records/most-passengers-on-an-aircraft/
  ['seconds-shortest-flight', 'Der kürzeste Linienflug der Welt: Wie viele Sekunden dauerte er beim Rekord?', 53, 'Sekunden',
    'Er verbindet zwei Inseln in Schottland. Die Strecke ist nur so lang wie die Startbahn vom Flughafen Edinburgh.', en('Loganair_Westray_to_Papa_Westray_route')],
  ['streets-london-taxi', 'Wie viele Straßen muss ein Londoner Taxifahrer auswendig können?', 25000, 'Straßen',
    'Dazu kommen rund 20.000 Hotels, Theater, Parks und andere Orte. Das Lernen dauert im Schnitt drei Jahre.', 'https://www.levc.com/company/the-knowledge/'], // also: https://www.nationalgeographic.com/culture/article/140808-london-cabbies-knowledge-cabs-hansom-uber-hippocampus-livery
  ['hand-big-ben', 'Wie lang ist der große Zeiger an der Turmuhr von Big Ben in London?', 430, 'Zentimeter',
    '1949 setzten sich so viele Stare auf den Zeiger, dass die Uhr über vier Minuten nachging.', 'Big_Ben'], // The starlings: https://en.wikipedia.org/wiki/Big_Ben
  ['heads-rushmore', 'Wie hoch ist jeder der vier Köpfe am Mount Rushmore in Amerika?', 18, 'Meter',
    'Der Kopf von Jefferson war schon angefangen, da war der Stein schlecht. Man sprengte ihn weg und begann daneben neu.', 'Mount_Rushmore_National_Memorial'], // The fact: https://en.wikipedia.org/wiki/Mount_Rushmore
  ['traffic-jam-1980', 'Wie lang war 1980 der längste Stau der Welt, zwischen Paris und Lyon?', 176, 'Kilometer',
    'In der Stadt São Paulo standen 2009 an einem Abend sogar 293 Kilometer, aber auf viele Straßen verteilt.', 'Verkehrsstau'],
  ['passengers-icon', 'Wie viele Passagiere passen höchstens auf das Schiff „Icon of the Seas“ von 2024?', 7600, 'Passagiere',
    'Dazu kommen 2350 Leute Besatzung. An Bord gibt es sieben Schwimmbecken und sechs Wasserrutschen.', en('Icon_of_the_Seas')],
  ['years-sydney-opera', 'Wie viele Jahre baute man an der Oper von Sydney, der mit den weißen Segeln?', 14, 'Jahre',
    'Der Architekt ging mittendrin im Streit. Er kam nie wieder nach Australien und stand nie in der fertigen Oper.', 'Sydney_Opera_House'],

  // Money, prices, work
  ['cube-gold', 'Alles Gold der Welt, zu einem Würfel gegossen: Wie lang wäre eine Seite ungefähr?', 22, 'Meter',
    'Gerecht verteilt bekäme jeder Mensch auf der Erde rund 27 Gramm.', 'Gold'],
  ['price-apple-share', 'Der dritte Gründer von Apple stieg 1976 gleich wieder aus. Was bekam er für seinen Anteil?', 800, 'Dollar',
    '2020 wäre der Anteil über 200 Milliarden Dollar wert gewesen. Er sagt, er bereut es nicht.', 'Ronald_Wayne'],
  ['marks-left-2026', 'Wie viele Milliarden D-Mark waren 2026 immer noch nicht umgetauscht?', 12, 'Milliarden',
    'Mehr als die Hälfte davon sind Münzen. Die Bundesbank tauscht alles bis heute um, ohne Frist.', 'Deutsche_Mark'],
  ['price-hamburger-1971', 'Was kostete 1971 in München ein Hamburger im ersten deutschen McDonald’s?', 95, 'Pfennig',
    'Viel Auswahl gab es nicht: Cheeseburger, Pommes, Cola, Limo und Kaffee, das war alles.', 'https://www.nau.ch/news/europa/50-jahre-mcdonalds-in-deutschland-66059443'],
  ['price-barbie-1959', 'Was kostete die allererste Barbie, vor über 60 Jahren in Amerika?', 3, 'Dollar',
    'Das waren damals rund 12 Mark. Ihr Vorbild war eine deutsche Puppe: die „Bild-Lilli“ aus der Bild-Zeitung.', 'Barbie'],

  // Language, books, school
  ['letters-beef-law', 'Rind\u00ADfleisch\u00ADetikettierungs... und so weiter: Wie viele Buchstaben hatte das Gesetz?', 63, 'Buchstaben',
    'Rind\u00ADfleisch\u00ADetikettierungs\u00ADüberwachungs\u00ADaufgaben\u00ADübertragungs\u00ADgesetz. So hieß es wirklich, in Mecklenburg-Vorpommern.', 'Rindfleischetikettierungsüberwachungsaufgabenübertragungsgesetz'],
  ['copies-harry-potter', 'Wie viele gebundene Bücher vom ersten „Harry Potter“ druckte man 1997 zuerst?', 500, 'Bücher',
    'Die Tochter vom Chef des Verlags hatte es vorher gelesen. Sie war acht und fand es besser als alles andere.', en('Harry_Potter_and_the_Philosopher\'s_Stone')],
  ['years-grimm-dictionary', 'Die Brüder Grimm fingen ein Wörterbuch an. Nach wie vielen Jahren war es fertig?', 123, 'Jahre',
    'Jacob Grimm starb beim Buchstaben F, mitten in der Arbeit am Wort „Frucht“.', 'Deutsches_Wörterbuch'],
  ['languages-new-guinea', 'Wie viele Sprachen spricht man allein in Papua-Neuguinea, ungefähr?', 839, 'Sprachen',
    'In ganz Europa sind es höchstens 280 Sprachen.', 'Papua-Neuguinea'], // The fact: https://de.wikipedia.org/wiki/Einzelsprache
  ['languages-bible-2026', 'In wie vielen Sprachen gab es 2026 die ganze Bibel?', 799, 'Sprachen',
    'Einzelne Teile davon gibt es sogar in mehr als 4000 Sprachen.', 'Bibelübersetzung'],
  ['letter-e', 'Von tausend Buchstaben in einem deutschen Text: Wie viele sind ein E?', 174, 'Buchstaben',
    'Auf Platz zwei kommt das N, mit nur 98.', 'Buchstabenhäufigkeit'],
  ['pupils-lucknow-2023', 'Wie viele Schüler hatte 2023 die größte Schule der Welt, in Indien?', 61345, 'Schüler',
    'Angefangen hat sie in einem einzigen Zimmer, mit fünf Kindern.', en('City_Montessori_School')],
  ['age-first-grader', 'Wie alt war der älteste Erstklässler der Welt, 2004 in Kenia?', 84, 'Jahre',
    'Er wurde sogar Schulsprecher. Und zum ersten Mal in seinem Leben stieg er in ein Flugzeug, nach New York.', en('Kimani_Maruge')],
  ['book-overdue', 'Nach wie vielen Jahren kam in Cambridge ein ausgeliehenes Buch in die Bücherei zurück?', 288, 'Jahre',
    'Ein Forscher fand es 1956 in einem Herrenhaus. Strafe zahlen musste niemand.', 'https://www.guinnessworldrecords.com/world-records/67353-most-overdue-library-book'], // also: https://www.sid.cam.ac.uk/life/lib/most_overdue_book

  // Games, toys, companies, curious records
  ['bears-steiff-1903', 'Wie viele Teddybären bestellte 1903 ein Amerikaner bei Margarete Steiff?', 3000, 'Teddybären',
    'Auf der Messe wollte den Bären zuerst kaum jemand haben. Vier Jahre später nähte man fast eine Million.', 'Margarete_Steiff'],
  ['ways-lego', 'Auf wie viele Millionen Arten kann man sechs gleiche Achter-Steine von Lego verbinden?', 915, 'Millionen',
    'Der Computer rechnete eine Woche daran. Davor hatte man jahrzehntelang nur 103 Millionen gezählt.', en('Lego')], // The fact: https://www.mentalfloss.com/fun/lego/how-many-combinations-are-possible-using-6-lego-bricks
  ['age-tetris-2023', 'Wie alt war der erste Mensch, der das alte „Tetris“ bis zum Ende spielte, 2023?', 13, 'Jahre',
    'Nach etwa 40 Minuten stürzte das Spiel ab. Weiter war noch nie jemand gekommen.', en('Tetris')], // The age: https://de.wikipedia.org/wiki/Tetris
  ['glasses-coca-cola', 'Wie viele Gläser Coca-Cola wurden im ersten Jahr am Tag verkauft?', 9, 'Gläser',
    'Der Apotheker, der sie erfunden hatte, verkaufte seine Anteile nach und nach. Den großen Erfolg ahnte er nicht.', 'https://www.coca-colacompany.com/about-us/history/the-birth-of-a-refreshing-idea'],
  ['flight-paper-plane', 'Wie weit flog 2025 ein Papierflieger, so weit wie noch keiner davor?', 98, 'Meter',
    'Der größte Papierflieger kam aus Braunschweig. Er war über 18 Meter breit.', 'https://www.guinnessworldrecords.com/world-records/farthest-flight-by-a-paper-aircraft'], // The biggest: https://de.wikipedia.org/wiki/Papierflieger
  ['height-snowwoman', 'Wie hoch war 2008 die größte Schneefrau der Welt, in Amerika?', 37, 'Meter',
    'Ihre Wimpern waren alte Skier und ihre roten Lippen angemalte Autoreifen.', en('Snowman')], // The fact: https://foxnews.com/story/topping-122-feet-snowman-in-maine-vies-for-world-record.amp
  ['folds-paper', 'Wie oft konnte eine Schülerin ein sehr langes Stück Papier in der Mitte falten?', 12, 'Mal',
    'Es war Klopapier, über einen Kilometer lang. Davor hieß es immer, mehr als acht Mal geht nicht.', en('Britney_Gallivan')],
  ['hoops-1958', 'Wie viele Millionen Hula-Hoop-Reifen kauften die Amerikaner in den ersten vier Monaten?', 25, 'Millionen',
    'Abgeschaut war die Idee bei Kindern in Australien. Die spielten mit Reifen aus Bambus.', en('Hula_hoop')],
];

/** The year of those that belong to one: when it was paid, built or won, or when somebody was on everybody's lips. What is true today or always is not here. */
const eras: Readonly<Record<string, number>> = {
  'months-pope': 1270, 'bibles-gutenberg': 1454,
  'beans-beethoven': 1810, 'glasses-coca-cola': 1886, 'days-nellie-bly': 1889,
  'boxing-1893': 1893, 'athletes-1896': 1896, 'age-niagara': 1901, 'bears-steiff-1903': 1903, 'oldest-gold-medal': 1912, 'marathon-1912': 1912,
  'pingpong-point-1936': 1936, 'hoops-1958': 1958, 'price-barbie-1959': 1959, 'spots-pongo': 1961, 'years-grimm-dictionary': 1961, 'age-adenauer-end': 1963,
  'price-hamburger-1971': 1971, 'years-sydney-opera': 1973, 'price-apple-share': 1976, 'traffic-jam-1980': 1980, 'train-diana': 1981, 'extras-gandhi': 1982,
  'people-jumbo-1991': 1991, 'costumes-evita': 1996, 'copies-harry-potter': 1997, 'letters-beef-law': 2000, 'goals-madagascar': 2002, 'folds-paper': 2002, 'age-first-grader': 2004,
  'height-snowwoman': 2008, 'speed-shuttlecock': 2023,
  'pupils-lucknow-2023': 2023, 'age-tetris-2023': 2023, 'passengers-icon': 2024, 'flight-paper-plane': 2025, 'marks-left-2026': 2026, 'languages-bible-2026': 2026,
};

/** Others ask about the same, and one of the texts would give the other one away */
const abouts: Readonly<Record<string, string>> = {
  'train-diana': 'person-diana', 'age-adenauer-end': 'person-adenauer', 'price-hamburger-1971': 'first-mcdonalds', 'price-barbie-1959': 'barbie-doll', 'copies-harry-potter': 'harry-potter',
  'hoops-1958': 'hula-hoop', 'costumes-evita': 'person-madonna', 'extras-gandhi': 'person-gandhi',
};

export const moreNumbersB: NumberQuestion[] = rows.map(([id, text, answer, unit, fact, page]) => (
  { kind: 'number', id, era: eras[id], about: abouts[id], text, answer, unit, scale: 'ratio', fact, source: wiki(page) }));
