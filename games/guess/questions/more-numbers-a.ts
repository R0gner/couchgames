import type { NumberQuestion } from '../types';

const wiki = (page: string) => (page.startsWith('https://') ? page : `https://de.wikipedia.org/wiki/${encodeURI(page)}`);

/** id, text, answer, unit, fact, page (German Wikipedia or a whole address), and for percentages how far away is half the points */
type Row = [id: string, text: string, answer: number, unit: string, fact: string, page: string, span?: number];

/**
 * Animals, the body, the kitchen, the house, the earth, space and things of everyday life.
 * Every number and every fact was read on the page named with it, in December 2026. Ids stay as they are for ever.
 */
const rows: Row[] = [
  // Animals and plants
  ['woodpecker-beats', 'Wie oft kann ein Specht in einer einzigen Sekunde gegen den Baum klopfen?', 20, 'Mal',
    'Jeder Schlag ist für ihn, als würde er mit 25 km/h gegen eine Wand fliegen.', 'Spechte'],
  // The dynasty: https://en.wikipedia.org/wiki/Ming_(clam)
  ['age-clam', 'Wie alt war die älteste Muschel, die man je gefunden hat?', 507, 'Jahre',
    'Man nannte sie Ming. Als sie klein war, regierten in China noch die Ming-Kaiser.', 'Islandmuschel'],
  ['owl-head', 'Um wie viel Grad kann eine Eule ihren Kopf drehen?', 270, 'Grad',
    'Sie muss es auch. Ihre Augen sitzen fest, sie kann nicht zur Seite schielen.', 'Eulen'],
  ['toys-chaser', 'Wie viele Spielzeuge kannte die Hündin Chaser beim Namen?', 1022, 'Spielzeuge',
    'Hörte sie einen fremden Namen, brachte sie einfach das Spielzeug, das sie noch nicht kannte.', 'https://en.wikipedia.org/wiki/Chaser_(dog)'],
  ['days-godwit', 'Wie viele Tage flog 2022 ein Vogel ohne Pause von Alaska bis nach Tasmanien?', 11, 'Tage',
    'Er war erst fünf Monate alt. Am Ende hatte er 13.560 Kilometer hinter sich.', 'Pfuhlschnepfe'],
  // The secret place: https://en.wikipedia.org/wiki/Methuselah_(pine_tree)
  ['age-methuselah', 'In Kalifornien steht die Kiefer „Methuselah“. Wie alt ist sie ungefähr?', 4850, 'Jahre',
    'Aus Angst um den Baum hielten die Förster jahrelang geheim, welcher es ist.', 'Langlebige_Kiefer'],
  ['wool-shrek', 'Das Schaf Shrek drückte sich sechs Jahre vor der Schur. Wie viel Wolle trug es?', 27, 'Kilogramm',
    'Es hatte sich in Neuseeland in Höhlen versteckt. Die Wolle reichte für 20 Anzüge.', 'https://en.wikipedia.org/wiki/Shrek_(sheep)'],
  // How it was found: https://www.guinnessworldrecords.com/world-records/longest-beaver-dam
  ['length-beaver-dam', 'Wie lang ist der längste Biberdamm der Welt, ungefähr?', 800, 'Meter',
    'Er liegt in Kanada, mitten in der Wildnis. Entdeckt hat ihn 2007 ein Forscher auf Satellitenbildern.', 'https://parks.canada.ca/pn-np/nt/woodbuffalo/nature/beaver_gallery'],
  ['age-goldfish', 'Wie alt wurde der älteste Goldfisch der Welt?', 43, 'Jahre',
    'Ein Junge gewann ihn 1956 auf dem Jahrmarkt. Im Alter wurden seine Schuppen silbern.', 'https://guinnessworldrecords.com/news/2023/8/oldest-goldfish-ever-lived-so-long-his-scales-turned-silver-756781'],
  ['eyes-dragonfly', 'Aus wie vielen winzigen Einzelaugen kann ein Auge einer Libelle bestehen?', 30000, 'Einzelaugen',
    'Und das ist noch nicht alles: Oben auf dem Kopf hat sie drei weitere kleine Augen.', 'Libellen'],

  // The body and what we do every day
  ['bones-hand', 'Wie viele Knochen hat eine Hand?', 27, 'Knochen',
    'In unseren beiden Händen steckt damit ungefähr ein Viertel aller Knochen, die wir haben.', 'Hand'],
  ['sleep-gardner', 'Ein Schüler blieb 1964 elf Tage lang wach. Wie viele Stunden schlief er danach?', 15, 'Stunden',
    'Am zehnten Tag soll er noch einen Schlafforscher am Flipper besiegt haben.', 'https://en.wikipedia.org/wiki/Randy_Gardner_sleep_deprivation_experiment'],
  ['seconds-yawn', 'Wie viele Sekunden dauert einmal Gähnen im Durchschnitt?', 6, 'Sekunden',
    'Ungeborene Kinder gähnen auch schon. Das sieht man im Ultraschall.', 'Gähnen'],
  ['bacteria-kiss', 'Wie viele Millionen Bakterien wechseln bei einem langen Kuss den Mund?', 80, 'Millionen',
    'Gemessen wurde nach zehn Sekunden Küssen. Wer sich oft küsst, hat ähnliche Bakterien im Mund.', 'https://www.sciencedaily.com/releases/2014/11/141116211033.htm'],
  ['diapers-baby', 'Wie viele Windeln braucht ein Baby, bis es trocken ist, ungefähr?', 5500, 'Windeln',
    'Mit Wegwerfwindeln kommt für ein einziges Kind etwa eine Tonne Müll zusammen.', 'https://www.zdfheute.de/ratgeber/stoffwindeln-nachhaltig-wickeln-100.html'],
  ['touch-face', 'Wie oft in der Stunde fassten sich Studenten in einer Studie ins Gesicht?', 23, 'Mal',
    'Es waren angehende Ärzte. Fast jedes zweite Mal ging es an Mund, Nase oder Augen.', 'https://pubmed.ncbi.nlm.nih.gov/25637115/'],
  // The liters: https://www.planet-wissen.de/natur/anatomie_des_menschen/blut_saft_des_lebens/pwiekreislaufpulsundblutdruckmessung100.html
  ['seconds-blood', 'In wie vielen Sekunden fließt unser Blut einmal durch den Körper, wenn wir ruhig sitzen?', 60, 'Sekunden',
    'In Ruhe pumpt das Herz rund 5 Liter in der Minute, bei Spitzensportlern unter Last bis zu 35.', 'https://www.medi-karriere.de/wiki/blutkreislauf/'],
  // The cave: https://en.wikipedia.org/wiki/Handedness
  ['left-handers', 'Wie viel Prozent der Menschen sind Linkshänder, ungefähr?', 10, 'Prozent',
    'In einer uralten Höhle in Argentinien sind trotzdem fast alle gemalten Hände linke. Gemalt wurde mit rechts.', 'Händigkeit', 15],

  // Food and drink
  ['eggs-ostrich', 'Wie viele Hühnereier passen in ein Straußenei?', 24, 'Hühnereier',
    'In Afrika nehmen manche die leere Schale als Trinkgefäß.', 'Afrikanischer_Strauß'],
  ['days-century-egg', 'Wie viele Tage braucht in China ein „tausendjähriges Ei“, bis es fertig ist?', 90, 'Tage',
    'Es liegt in einem Brei mit Kalk und Holzasche. Danach ist das Eigelb grün.', 'Tausendjährige_Eier'],
  ['bottles-nebuchadnezzar', 'Wie viele normale Flaschen Champagner passen in die Riesenflasche „Nebukadnezar“?', 20, 'Flaschen',
    'Die großen Flaschen heißen gern nach Königen aus der Bibel. Dieser herrschte in Babylon.', 'Champagner'],
  ['fish-fingers-2017', 'Wie viele Fischstäbchen aß jeder Deutsche 2017 im Durchschnitt?', 27, 'Fischstäbchen',
    '2003 waren es erst 19. Anscheinend schmecken sie nicht nur Kindern.', 'Fischstäbchen'],
  ['speed-ketchup', 'Wie viele Meter darf Ketchup von Heinz höchstens in einer Stunde fließen?', 45, 'Meter',
    'Das ist gut ein Zentimeter in der Sekunde. Da hilft nur Geduld.', 'https://heinz.com/en-IN/sustainability'],
  ['gold-bears-2025', 'Wie viele Millionen Goldbären machte Haribo 2025 an einem einzigen Tag?', 200, 'Millionen',
    'Zwanzig Jahre vorher war es erst halb so viel.', 'Haribo'],
  ['heat-popcorn', 'Wie heiß muss ein Maiskorn werden, damit es als Popcorn aufplatzt?', 180, 'Grad',
    'Im Korn steckt etwas Wasser. Als Dampf sprengt es die Schale, und alles wird 40-mal so groß.', 'Popcorn'],
  ['cakes-sacher', 'Wie viele Original Sacher-Torten werden in einem Jahr gebacken?', 360000, 'Torten',
    'Dafür trennt man jeden Tag bis zu 8.000 Eier, alle mit der Hand.', 'https://www.sacher.com/de/wp-content/uploads/sites/2/2026/03/medieninformation_die-original-sacher-torte.pdf'],
  ['sap-maple', 'Wie viele Liter Saft aus dem Baum braucht man für einen Liter Ahornsirup?', 40, 'Liter',
    'Den Saft gibt es nur ein paar Wochen im Jahr: wenn es am Tag taut und in der Nacht noch friert.', 'Ahornsirup'],

  // House, garden, clothes, shopping
  ['sheets-hakle-1928', 'Wie viele Blatt hatte 1928 die erste deutsche Rolle Klopapier von Hakle?', 1000, 'Blatt',
    'Sie waren aus Krepppapier. Die Zahl war sogar garantiert.', 'Hakle'],
  ['knots-tie', 'Auf wie viele Arten kann man eine Krawatte binden?', 85, 'Arten',
    'Zwei Forscher haben alle ausgerechnet. Die meisten sehen allerdings unförmig aus.', 'Krawattenknoten'],
  ['fabric-kilt', 'Wie viele Meter Stoff stecken in einem guten Schottenrock?', 7, 'Meter',
    'Eine Hosentasche hat er trotzdem nicht. Darum hängt vorne der kleine Beutel.', 'Kilt'],
  ['stitches-howe', 'Wie viele Stiche schaffte 1845 die Nähmaschine von Elias Howe in einer Minute?', 300, 'Stiche',
    'Eine Näherin schaffte mit der Hand ungefähr 50.', 'Elias_Howe'],
  ['stolen-carts', 'Wie viele Einkaufswagen werden in Deutschland jedes Jahr gestohlen, schätzt man?', 100000, 'Einkaufswagen',
    'Das ist jeder zwanzigste. Ein neuer kostet den Laden rund 100 Euro.', 'Einkaufswagen'],
  ['age-christmas-tree', 'Wie alt ist ein Weihnachtsbaum, der zwei Meter hoch ist, ungefähr?', 10, 'Jahre',
    'Bis Ende der 1950er-Jahre war es in Deutschland fast immer eine Fichte. Die Nordmanntanne kam erst später.', 'Weihnachtsbaum'],
  ['petals-rose-oil', 'Wie viel Kilo Rosenblüten braucht man für einen Liter echtes Rosenöl?', 4000, 'Kilogramm',
    'Gepflückt wird mit der Hand. Früher war Rosenöl sogar teurer als Gold.', 'Rosenöl'],
  // 1901 and the watts: https://www.centennialbulb.org/facts.htm
  ['bulb-livermore', 'In einer Feuerwache in Kalifornien brennt eine uralte Glühbirne. Wie lange 2026 schon?', 125, 'Jahre',
    'Sie leuchtet nur noch ganz schwach. Im Internet kann man ihr dabei zusehen.', 'Centennial_Light'],
  ['catalogue-ikea-2013', 'Wie viele Millionen Kataloge druckte IKEA für das Jahr 2013?', 208, 'Millionen',
    'Bibeln wurden in dieser Zeit nicht einmal halb so viele erwartet.', 'https://en.wikipedia.org/wiki/IKEA_Catalogue'],
  ['yarn-tights', 'Wie viele Kilometer Garn stecken in einer Feinstrumpfhose, ungefähr?', 6, 'Kilometer',
    'Daraus werden rund zwei Millionen Maschen. Und eine einzige reicht für die Laufmasche.', 'Strumpfhose'],

  // Earth, weather, sea
  ['cold-vostok', 'Wie viele Grad unter null waren es 1983 beim Kälterekord in der Antarktis?', 89, 'Grad',
    'Das war im Juli. Am Südpol ist dann tiefster Winter.', 'Wostok-Station'],
  ['depth-ocean', 'Wie tief ist das Weltmeer im Durchschnitt?', 3680, 'Meter',
    'Die Zugspitze würde darin ganz verschwinden.', 'Ozean'],
  ['depth-kola', 'Wie tief ist das tiefste Loch, das Menschen je gebohrt haben?', 12262, 'Meter',
    'Es liegt im Norden von Russland. Unten war es mit 180 Grad viel heißer als gedacht.', 'Kola-Bohrung'],
  ['age-bottle-post', 'Wie alt war die deutsche Flaschenpost, die 2018 in Australien am Strand lag?', 131, 'Jahre',
    'Darin war ein Formular der Seewarte in Hamburg. So erforschte man die Strömungen im Meer.', 'Flaschenpost'],
  ['ducks-1992', 'Ein Schiff verlor 1992 im Sturm Badeenten und andere Badetiere. Wie viele?', 28800, 'Badetiere',
    'Nach acht Monaten kamen die ersten in Alaska an. Andere froren im Eis der Arktis fest.', 'Friendly_Floatees'],
  ['speed-equator', 'Die Erde dreht sich. Wie schnell ist man am Äquator, ohne sich zu bewegen?', 1670, 'Kilometer pro Stunde',
    'In Deutschland sind es noch rund 1.000. Wir merken nichts, weil sich alles mitdreht, auch die Luft.', 'Erdrotation'],
  ['hours-rainbow', 'Wie viele Stunden stand 2017 der Regenbogen mit dem Weltrekord am Himmel?', 9, 'Stunden',
    'Das war in Taiwan. Den Rekord davor hatte ein Regenbogen in England, mit sechs Stunden.', 'https://www.guinnessworldrecords.com/news/2018/4/record-confirmed-for-stunning-taipei-rainbow-that-lasted-for-almost-9-hours-520704'],
  // The weight: https://www.klima-warnsignale.uni-hamburg.de/wp-content/uploads/pdf/de/extremereignisse/warnsignal_klima-extremereignisse-kapitel-6_2.pdf
  ['hailstone-2013', 'Wie breit war 2013 das größte Hagelkorn, das man in Deutschland gemessen hat?', 14, 'Zentimeter',
    'Es fiel auf der Schwäbischen Alb und wog 360 Gramm, so viel wie sechs Hühnereier.', 'Hagel'],
  // No bridge: https://en.wikipedia.org/wiki/Amazon_River
  ['amazon-rhine', 'Der Amazonas hat viel mehr Wasser als der Rhein. Wie viel Mal so viel, ungefähr?', 70, 'Mal',
    'Trotzdem führt keine einzige Brücke ganz über den Amazonas.', 'Amazonas'],
  ['sand-sahara', 'Wie viel Prozent der Sahara sind wirklich Sanddünen?', 20, 'Prozent',
    'Das meiste ist Kies und Geröll. Nur kommt das selten auf die Postkarte.', 'Sahara', 30],
  ['rain-reunion', 'Rekord auf der Insel Réunion: Wie viele Millimeter Regen fielen an einem Tag?', 1825, 'Millimeter',
    'So hoch stünde das Wasser, wenn es nicht abfließt: den meisten bis über den Kopf.', 'Niederschlag'],

  // Space
  // The initials: https://de.wikipedia.org/wiki/Eugene_Cernan
  ['people-moon', 'Wie viele Menschen betraten zwischen 1969 und 1972 den Mond?', 12, 'Menschen',
    'Der letzte malte die Anfangsbuchstaben seiner Tochter in den Staub.', 'Mond'],
  ['minutes-moonwalk', 'Wie viele Minuten dauerte 1969 der erste Spaziergang auf dem Mond?', 151, 'Minuten',
    'Buzz Aldrin kam erst 20 Minuten nach Neil Armstrong aus der Fähre.', 'Apollo_11'],
  ['distance-opportunity', 'Wie viele Kilometer fuhr der Roboter „Opportunity“ in 14 Jahren auf dem Mars?', 45, 'Kilometer',
    'Geplant war er für 90 Tage. Erst ein Staubsturm legte ihn lahm.', 'Opportunity'],
  ['weight-moon-car', 'Wie viel wiegt das Mondauto der Astronauten auf der Erde?', 210, 'Kilogramm',
    'Einmal ging ein Kotflügel kaputt. Repariert wurde er mit Klebeband und Landkarten vom Mond.', 'Lunar_Roving_Vehicle'],
  // What he said: https://www.usga.org/content/usga/home-page/articles/2021/02/shepard-moon-club-50th-anniversary-usga-museum.html
  ['golf-moon', 'Alan Shepard spielte 1971 auf dem Mond Golf. Wie weit flog sein bester Ball?', 37, 'Meter',
    'Er selbst rief begeistert: „Meilen und Meilen und Meilen!“ Erst neue Bilder verrieten ihn.', 'https://www.space.com/apollo-14-moon-landing-golf-shot-analysis'],
  ['languages-voyager', 'Eine Schallplatte fliegt seit 1977 durchs All. In wie vielen Sprachen grüßt sie?', 55, 'Sprachen',
    'Auf Deutsch hört man: „Herzliche Grüße an alle“. Musik von Chuck Berry ist auch darauf.', 'Voyager_Golden_Record'],
  ['tiles-shuttle', 'Wie viele Kacheln schützten ein Space Shuttle vor der Hitze, ungefähr?', 24300, 'Kacheln',
    'Jede hatte ihre eigene Form und musste nach jedem Flug geprüft werden.', 'Space_Shuttle'],
  ['days-polyakov', 'Wie viele Tage war Waleri Poljakow ohne Pause im All, so lange wie kein anderer?', 437, 'Tage',
    'Nach der Landung 1995 ließ er sich nicht tragen. Er ging selbst zum Stuhl.', 'https://en.wikipedia.org/wiki/Valeri_Polyakov'],
  ['years-pluto', 'Wie viele Jahre braucht Pluto einmal um die Sonne?', 248, 'Jahre',
    'Entdeckt hat man ihn 1930. Seitdem hat er noch nicht einmal eine halbe Runde geschafft.', 'Pluto'],

  // Technology and materials
  ['weight-microwave', 'Wie schwer war 1947 die erste Mikrowelle, die man kaufen konnte?', 340, 'Kilogramm',
    'Sie war fast 1,80 Meter hoch und musste mit Wasser gekühlt werden.', 'https://en.wikipedia.org/wiki/Microwave_oven'],
  ['seconds-digital-camera', 'Wie viele Sekunden brauchte 1975 die erste Digitalkamera für ein Bild?', 23, 'Sekunden',
    'Sie speicherte es auf einer Tonbandkassette, und nur in Schwarz-Weiß.', 'https://en.wikipedia.org/wiki/Steven_Sasson'],
  // The tires: https://de.wikipedia.org/wiki/Airbus_A380
  ['wheels-a380', 'Auf wie vielen Rädern rollt der Airbus A380, das größte Passagierflugzeug?', 22, 'Räder',
    'Jeder Reifen kann bis zu 33 Tonnen tragen.', 'https://en.wikipedia.org/wiki/Airbus_A380'],
  ['hours-bulb-cartel', 'Hersteller sprachen sich 1925 ab: Wie viele Stunden soll eine Glühbirne halten?', 1000, 'Stunden',
    'Wessen Birnen länger brannten, der musste Strafe zahlen.', 'Phoebuskartell'],
  ['weight-can', 'Wie viel wog eine leere Getränkedose in den 1930er-Jahren, ungefähr?', 100, 'Gramm',
    'Heute sind es nur noch etwa 16 Gramm, und es passt sogar mehr hinein.', 'Getränkedose'],
  // The weights: https://en.wikipedia.org/wiki/EUR-pallet
  ['nails-pallet', 'Wie viele Nägel halten eine Europalette zusammen?', 78, 'Nägel',
    'Sie selbst wiegt nur um die 25 Kilo. Tragen darf sie 1.500.', 'Europalette'],
  ['refill-bottle', 'Wie oft kann man eine Pfandflasche aus Glas höchstens neu füllen?', 50, 'Mal',
    'Eine Pfandflasche aus Plastik schafft bis zu 20 Runden.', 'https://www.umweltbundesamt.de/umwelttipps-fuer-den-alltag/essen-trinken/mehrwegflaschen'],
  ['heat-candle', 'Wie heiß wird die Flamme einer Kerze an ihrer heißesten Stelle?', 1400, 'Grad',
    'Dem Wachs reichen schon etwa 60 Grad, dann schmilzt es.', 'Kerze'],
];

/** The year of those that belong to one: when it was built, flown or measured. What is true today or always is not here. */
const eras: Readonly<Record<string, number>> = {
  'stitches-howe': 1845, 'hours-bulb-cartel': 1925, 'sheets-hakle-1928': 1928, 'weight-can': 1935, 'weight-microwave': 1947, 'sleep-gardner': 1964,
  'rain-reunion': 1966, 'minutes-moonwalk': 1969, 'people-moon': 1969, 'golf-moon': 1971, 'weight-moon-car': 1971, 'seconds-digital-camera': 1975,
  'languages-voyager': 1977, 'tiles-shuttle': 1981, 'cold-vostok': 1983, 'depth-kola': 1989, 'ducks-1992': 1992, 'days-polyakov': 1995,
  'age-goldfish': 1999, 'toys-chaser': 2004, 'wool-shrek': 2004, 'wheels-a380': 2005, 'catalogue-ikea-2013': 2013, 'hailstone-2013': 2013,
  'fish-fingers-2017': 2017, 'hours-rainbow': 2017, 'age-bottle-post': 2018, 'distance-opportunity': 2018, 'days-godwit': 2022, 'gold-bears-2025': 2025,
};

export const moreNumbersA: NumberQuestion[] = rows.map(([id, text, answer, unit, fact, page, span]) => (
  { kind: 'number', id, era: eras[id], text, answer, unit, scale: span ? { span } : 'ratio', fact, source: wiki(page).replace('?', '%3F') }));
