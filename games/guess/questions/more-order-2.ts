import type { OrderQuestion } from '../types';

const wiki = (page: string) => `https://de.wikipedia.org/wiki/${encodeURI(page)}`;
const en = (page: string) => `https://en.wikipedia.org/wiki/${encodeURI(page)}`;

/**
 * Four things to put in order: nature, the body, food, the house, machines, the earth, space and materials.
 * One of the four is never where everybody would expect it. The values were read on the pages named here.
 */
export const moreOrders2: OrderQuestion[] = [
  // --- Nature and animals ---
  // also: https://en.wikipedia.org/wiki/Spider (four pairs) https://en.wikipedia.org/wiki/Bee (two large ones and three small ones)
  {
    kind: 'order', id: 'order-eyes', by: 'eyes', text: 'Sortiere danach, wie viele Augen sie haben', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Jakobsmuschel', value: 200, shown: 'bis zu 200' },
      { name: 'Spinne', value: 8, shown: '8' },
      { name: 'Biene', value: 5, shown: '5' },
      { name: 'Mensch', value: 2, shown: '2' },
    ],
    fact: 'Die Augen der Muschel sitzen in einer Reihe am Rand. Jedes ist nur ungefähr einen Millimeter groß.',
    source: en('Scallop'),
  },
  // The records of horse and rabbit. also: https://en.wikipedia.org/wiki/Bottlenose_dolphin https://en.wikipedia.org/wiki/Rabbit_show_jumping https://en.wikipedia.org/wiki/Flea https://en.wikipedia.org/wiki/High_jump (Javier Sotomayor, 1993)
  {
    kind: 'order', id: 'order-jump-high', by: 'jump-height', text: 'Sortiere danach, wie hoch sie springen können', ends: ['am höchsten', 'am niedrigsten'],
    things: [
      { name: 'Delfin', value: 6, shown: '6 Meter' },
      { name: 'Pferd', value: 2.47, shown: '2,47 Meter' },
      { name: 'Kaninchen', value: 1.07, shown: '1,07 Meter' },
      { name: 'Floh', value: 0.18, shown: '18 cm' },
    ],
    fact: 'Der beste Hochspringer der Welt schaffte 2,45 Meter. Das beste Pferd kam nur zwei Zentimeter höher.',
    source: 'https://www.guinnessworldrecords.com/world-records/highest-jump-by-a-horse',
  },
  // also: https://en.wikipedia.org/wiki/Koala https://en.wikipedia.org/wiki/Horse (the fact)
  {
    kind: 'order', id: 'order-sleep', by: 'sleep', text: 'Sortiere danach, wie viel sie am Tag schlafen', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Koala', value: 20, shown: '20 Stunden' },
      { name: 'Löwe', value: 13.5, shown: '13,5 Stunden' },
      { name: 'Mensch', value: 8, shown: '8 Stunden' },
      { name: 'Pferd', value: 2.9, shown: 'rund 3 Stunden' },
    ],
    fact: 'Pferde können auch im Stehen schlafen. Legen sich einige hin, passen die anderen aus der Herde auf.',
    source: 'https://faculty.washington.edu/chudler/chasleep.html',
  },
  // also: https://de.wikipedia.org/wiki/Pottwal https://de.wikipedia.org/wiki/Biber https://en.wikipedia.org/wiki/Hippopotamus (has to come up at least every six minutes)
  {
    kind: 'order', id: 'order-breath', by: 'breath', text: 'Sortiere danach, wie lange sie die Luft anhalten können', ends: ['am längsten', 'am kürzesten'],
    things: [
      { name: 'Pottwal', value: 100, shown: 'bis 100 Minuten' },
      { name: 'Faultier', value: 40, shown: 'bis 40 Minuten' },
      { name: 'Biber', value: 15, shown: 'bis 15 Minuten' },
      { name: 'Nilpferd', value: 6, shown: 'rund 6 Minuten' },
    ],
    fact: 'Das Faultier wird unter Wasser noch langsamer: Sein Herz schlägt dann nicht einmal ein Drittel so schnell wie sonst.',
    source: en('Sloth'),
  },
  // also: https://en.wikipedia.org/wiki/African_bush_elephant (100 to 120 kg) https://en.wikipedia.org/wiki/Infant https://en.wikipedia.org/wiki/Giant_panda (90 to 130 g)
  {
    kind: 'order', id: 'order-newborn', by: 'weight', text: 'Sortiere danach, wie schwer sie bei der Geburt sind', ends: ['am schwersten', 'am leichtesten'],
    things: [
      { name: 'Elefant', value: 100, shown: '100 Kilo' },
      { name: 'Mensch', value: 3.4, shown: '3,4 Kilo' },
      { name: 'Großer Panda', value: 0.1, shown: 'rund 100 Gramm' },
      { name: 'Känguru', value: 0.0008, shown: '0,8 Gramm' },
    ],
    fact: 'Das Känguru ist dann nur 2,5 Zentimeter lang. Trotzdem krabbelt es ganz allein in den Beutel.',
    source: wiki('Rotes_Riesenkänguru'),
  },
  // The dog is a beagle
  {
    kind: 'order', id: 'order-brains', by: 'weight', text: 'Sortiere danach, wie schwer das Gehirn ist', ends: ['am schwersten', 'am leichtesten'],
    things: [
      { name: 'Elefant', value: 4783, shown: '4,8 Kilo' },
      { name: 'Mensch', value: 1350, shown: '1,3 Kilo' },
      { name: 'Hund', value: 72, shown: '72 Gramm' },
      { name: 'Weißer Hai', value: 34, shown: '34 Gramm' },
    ],
    fact: 'Der Weiße Hai hat kaum mehr Gehirn als eine Katze: Bei ihr sind es 30 Gramm.',
    source: 'https://faculty.washington.edu/chudler/facts.html',
  },
  // also: https://en.wikipedia.org/wiki/Elasmosaurus https://de.wikipedia.org/wiki/Vogelskelett (black swan) https://en.wikipedia.org/wiki/Owl
  {
    kind: 'order', id: 'order-neck-bones', by: 'neck-bones', text: 'Sortiere danach, wie viele Knochen im Hals stecken', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Saurier Elasmosaurus', value: 72, shown: '72' },
      { name: 'Schwarzer Schwan', value: 31, shown: '31' },
      { name: 'Eule', value: 14, shown: '14' },
      { name: 'Giraffe', value: 7, shown: '7' },
    ],
    fact: 'Sieben Halswirbel hat auch der Mensch, und sogar die Maus. Bei der Giraffe ist nur jeder einzelne riesig.',
    source: wiki('Halswirbel'),
  },
  // also: https://en.wikipedia.org/wiki/Orchid https://en.wikipedia.org/wiki/Bird https://en.wikipedia.org/wiki/Mammal
  {
    kind: 'order', id: 'order-species', by: 'species', text: 'Sortiere danach, wie viele Arten es davon gibt', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Käfer', value: 400000, shown: '400.000' },
      { name: 'Orchideen', value: 28000, shown: '28.000' },
      { name: 'Vögel', value: 11000, shown: '11.000' },
      { name: 'Säugetiere', value: 6640, shown: '6.600' },
    ],
    fact: 'Von allen Tierarten, die man kennt, ist ungefähr jede vierte ein Käfer.',
    source: en('Beetle'),
  },
  // also: https://en.wikipedia.org/wiki/Vanilla https://en.wikipedia.org/wiki/Apple (five chambers with one or two each) https://en.wikipedia.org/wiki/Avocado https://hgic.clemson.edu/strawberries-heart-seeded-berries-strewn-about-the-world/ (150 to 200)
  {
    kind: 'order', id: 'order-seeds', by: 'seeds', text: 'Sortiere danach, wie viele Samen oder Kerne darin sind', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Frucht einer Orchidee', value: 1000000, shown: 'über 1 Million' },
      { name: 'Erdbeere', value: 200, shown: 'bis zu 200' },
      { name: 'Apfel', value: 10, shown: '5 bis 10' },
      { name: 'Avocado', value: 1, shown: '1' },
    ],
    fact: 'Auch die Vanille ist eine Orchidee. Die schwarzen Punkte im Vanilleeis können ihre Samen sein.',
    source: en('Orchid'),
  },
  // also: https://en.wikipedia.org/wiki/Tyrannosaurus https://en.wikipedia.org/wiki/Smilodon (at latest 8,200 years ago) https://en.wikipedia.org/wiki/Dodo (last seen in 1662)
  {
    kind: 'order', id: 'order-extinct', by: 'extinct', text: 'Sortiere danach, wie lange sie schon ausgestorben sind', ends: ['am längsten', 'am kürzesten'],
    things: [
      { name: 'Tyrannosaurus Rex', value: 66000000, shown: '66 Mio. Jahre' },
      { name: 'Säbelzahntiger', value: 8200, shown: '8.200 Jahre' },
      { name: 'Mammut', value: 4000, shown: '4.000 Jahre' },
      { name: 'Der Vogel Dodo', value: 364, shown: 'rund 360 Jahre' },
    ],
    fact: 'Die letzten Mammuts lebten auf einer Insel vor Sibirien. Da stand in Ägypten die Cheops-Pyramide schon lange.',
    source: en('Woolly_mammoth'),
  },

  // --- The body ---
  // also: https://en.wikipedia.org/wiki/Small_intestine (in a living person) https://en.wikipedia.org/wiki/Spinal_cord https://en.wikipedia.org/wiki/Esophagus
  {
    kind: 'order', id: 'order-body-length', by: 'length', text: 'Sortiere danach, wie lang das beim Menschen ist', ends: ['am längsten', 'am kürzesten'],
    things: [
      { name: 'Dünndarm', value: 4, shown: '3 bis 5 Meter' },
      { name: 'Erbgut in einer Zelle', value: 2, shown: '2 Meter' },
      { name: 'Rückenmark', value: 0.45, shown: '45 cm' },
      { name: 'Speiseröhre', value: 0.25, shown: '25 cm' },
    ],
    fact: 'Der Faden mit dem Erbgut ist so fein, dass er zusammengeknäuelt in einen Kern passt, den man nicht sehen kann.',
    source: en('Cell_nucleus'),
  },
  // also: https://en.wikipedia.org/wiki/Lung https://en.wikipedia.org/wiki/Table_tennis (2.74 by 1.525 m) https://en.wikipedia.org/wiki/Human_skin The gut: 30 to 40 square meters
  {
    kind: 'order', id: 'order-body-area', by: 'area', text: 'Sortiere nach der Fläche, wenn man alles glatt ausbreitet', ends: ['am größten', 'am kleinsten'],
    things: [
      { name: 'Lunge, von innen', value: 60, shown: '50 bis 75 m²' },
      { name: 'Darm, von innen', value: 35, shown: '30 bis 40 m²' },
      { name: 'Tischtennisplatte', value: 4.2, shown: '4,2 m²' },
      { name: 'Haut vom Menschen', value: 1.8, shown: 'bis zu 2 m²' },
    ],
    fact: 'Früher hieß es, der Darm sei so groß wie ein Tennisplatz. Neu gemessen ist es ein halbes Badmintonfeld.',
    source: 'https://www.sciencedaily.com/releases/2014/04/140423111505.htm',
  },
  // also: https://de.wikipedia.org/wiki/Schweißdrüse https://de.wikipedia.org/wiki/Haar https://en.wikipedia.org/wiki/Bone
  {
    kind: 'order', id: 'order-body-count', by: 'count', text: 'Sortiere danach, wie viele davon ein Mensch hat', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Nervenzellen im Gehirn', value: 90000000000, shown: 'fast 90 Mrd.' },
      { name: 'Schweißdrüsen', value: 2000000, shown: 'rund 2 Millionen' },
      { name: 'Haare auf dem Kopf', value: 100000, shown: 'rund 100.000' },
      { name: 'Knochen', value: 206, shown: '206' },
    ],
    fact: 'Kaum ein Säugetier hat so viele Schweißdrüsen wie wir. Deshalb können wir uns so gut abkühlen.',
    source: wiki('Nervenzelle'),
  },
  // also: https://en.wikipedia.org/wiki/House_dust_mite https://en.wikipedia.org/wiki/Hair%27s_breadth (75 thousandths of a millimeter) https://en.wikipedia.org/wiki/SARS-CoV-2 (60 to 140 nanometers)
  {
    kind: 'order', id: 'order-tiny', by: 'size', text: 'Sortiere danach, wie groß es ist', ends: ['am größten', 'am kleinsten'],
    things: [
      { name: 'Hausstaubmilbe', value: 0.3, shown: '0,3 mm' },
      { name: 'Haar, wie dick es ist', value: 0.075, shown: '0,07 mm' },
      { name: 'Rotes Blutkörperchen', value: 0.007, shown: '0,007 mm' },
      { name: 'Coronavirus', value: 0.0001, shown: '0,0001 mm' },
    ],
    fact: 'Weil die roten Blutkörperchen so klein sind, haben 20 bis 30 Billionen davon in uns Platz.',
    source: en('Red_blood_cell'),
  },
  // Percent of what the body burns at rest, all on one page
  {
    kind: 'order', id: 'order-hungry-organs', by: 'energy-use', text: 'Sortiere danach, wie viel Energie sie beim Ausruhen brauchen', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Leber', value: 27, shown: '27 Prozent' },
      { name: 'Gehirn', value: 19, shown: '19 Prozent' },
      { name: 'Nieren', value: 10, shown: '10 Prozent' },
      { name: 'Herz', value: 7, shown: '7 Prozent' },
    ],
    fact: 'Das Herz schlägt zwar Tag und Nacht, aber die Leber braucht fast viermal so viel. Sie hat rund um die Uhr zu tun.',
    source: en('Basal_metabolic_rate'),
  },

  // --- Food and drink ---
  // In Scoville. also: https://www.tabasco.com/product/original-red-sauce https://de.wikipedia.org/wiki/Scoville-Skala
  {
    kind: 'order', id: 'order-spicy', by: 'hotness', text: 'Sortiere danach, wie scharf es ist', ends: ['am schärfsten', 'am mildesten'],
    things: [
      { name: 'Pfefferspray', value: 500000, shown: 'ab 500.000' },
      { name: 'Habanero-Chili', value: 100000, shown: 'ab 100.000' },
      { name: 'Tabasco-Soße', value: 2500, shown: 'ab 2.500' },
      { name: 'Gemüsepaprika', value: 0, shown: '0' },
    ],
    fact: 'Für diese Zahlen verdünnte man die Schärfe früher mit Zuckerwasser, bis die Tester nichts mehr davon schmeckten.',
    source: en('Scoville_scale'),
  },
  // Milligrams in 100 g. also: https://en.wikipedia.org/wiki/Rose_hip https://en.wikipedia.org/wiki/Lemon https://en.wikipedia.org/wiki/Apple https://www.dge.de/wissenschaft/referenzwerte/vitamin-c/ (110 mg a day)
  {
    kind: 'order', id: 'order-vitamin-c', by: 'vitamin-c', text: 'Sortiere nach dem Vitamin C, wenn man von allem gleich viel isst', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Hagebutte', value: 426, shown: '426 mg' },
      { name: 'Rote Paprika', value: 142, shown: '142 mg' },
      { name: 'Zitrone', value: 53, shown: '53 mg' },
      { name: 'Apfel', value: 4.6, shown: '5 mg' },
    ],
    fact: 'In einer einzigen roten Paprika steckt mehr Vitamin C, als man an einem ganzen Tag braucht.',
    source: en('Bell_pepper'),
  },
  // Grams in 100 g. also: https://en.wikipedia.org/wiki/Peanut https://en.wikipedia.org/wiki/Egg_as_food https://en.wikipedia.org/wiki/Milk
  {
    kind: 'order', id: 'order-protein', by: 'protein', text: 'Sortiere nach dem Eiweiß, wenn man von allem gleich viel isst', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Parmesan', value: 35.75, shown: '36 g je 100 g' },
      { name: 'Erdnüsse', value: 25, shown: '25 g je 100 g' },
      { name: 'Hühnerei', value: 12.6, shown: '13 g je 100 g' },
      { name: 'Milch', value: 3.2, shown: '3 g je 100 g' },
    ],
    fact: 'Erdnüsse sind gar keine Nüsse. Sie gehören zu den Hülsenfrüchten, wie Erbsen und Bohnen.',
    source: en('Parmesan'),
  },
  // also: https://en.wikipedia.org/wiki/Cucumber https://de.wikipedia.org/wiki/Butter https://en.wikipedia.org/wiki/Peanut
  {
    kind: 'order', id: 'order-water-inside', by: 'water-content', text: 'Sortiere danach, wie viel Wasser darin steckt', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Gurke', value: 95, shown: '95 Prozent' },
      { name: 'Hart gekochtes Ei', value: 75, shown: '75 Prozent' },
      { name: 'Butter', value: 16, shown: '16 Prozent' },
      { name: 'Erdnüsse', value: 4, shown: '4 Prozent' },
    ],
    fact: 'Vor allem das Weiße vom Ei ist fast nur Wasser: 88 Prozent. Beim Kochen wird es trotzdem fest.',
    source: en('Egg_as_food'),
  },
  // also: https://de.wikipedia.org/wiki/Eierlikör https://en.wikipedia.org/wiki/Beer https://en.wikipedia.org/wiki/Bread (the fact). https://www.niaaa.nih.gov/alcohols-effects-health/what-standard-drink (wine)
  {
    kind: 'order', id: 'order-alcohol', by: 'alcohol', text: 'Sortiere danach, wie viel Alkohol darin ist', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Eierlikör', value: 20, shown: '20 Prozent' },
      { name: 'Wein', value: 12, shown: '12 Prozent' },
      { name: 'Bier', value: 5, shown: '5 Prozent' },
      { name: 'Burgerbrötchen', value: 1.2, shown: '1,2 Prozent' },
    ],
    fact: 'Die Hefe macht den Teig nicht nur locker, sie macht aus Zucker auch Alkohol. Im Brötchen bleibt ein Rest davon.',
    source: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5421578/',
  },
  // The least that is allowed, for Camembert as it is usually done. also: https://de.wikipedia.org/wiki/Whisky https://de.wikipedia.org/wiki/Parmigiano_Reggiano https://de.wikipedia.org/wiki/Camembert_(Käse)
  {
    kind: 'order', id: 'order-ripening', by: 'ripening', text: 'Sortiere danach, wie lange es mindestens reifen muss', ends: ['am längsten', 'am kürzesten'],
    things: [
      { name: 'Echter alter Balsamico', value: 144, shown: '12 Jahre' },
      { name: 'Whisky', value: 36, shown: '3 Jahre' },
      { name: 'Parmesan', value: 12, shown: '1 Jahr' },
      { name: 'Camembert', value: 0.7, shown: 'rund 3 Wochen' },
    ],
    fact: '„Extra alt“ darf sich dieser Balsamico sogar erst nach 25 Jahren im Fass nennen.',
    source: wiki('Balsamessig'),
  },

  // --- Everyday life and house ---
  // also: https://de.wikipedia.org/wiki/Brille https://de.wikipedia.org/wiki/Konservendose https://en.wikipedia.org/wiki/Can_opener (hammer and chisel) https://en.wikipedia.org/wiki/Zipper (first sold in 1913)
  {
    kind: 'order', id: 'order-can-opener', by: 'invention', text: 'Sortiere danach, wie lange es die Erfindung schon gibt', ends: ['am längsten', 'am kürzesten'],
    things: [
      { name: 'Brille', value: 1285, shown: 'um 1285' },
      { name: 'Konservendose', value: 1810, shown: '1810' },
      { name: 'Dosenöffner', value: 1855, shown: '1855' },
      { name: 'Reißverschluss', value: 1913, shown: '1913' },
    ],
    fact: '45 Jahre lang gab es Dosen, aber keinen Dosenöffner. Man nahm eben Hammer und Meißel.',
    source: wiki('Dosenöffner'),
  },
  // also: https://de.wikipedia.org/wiki/Geschirrspülmaschine (15, by hand 46) https://de.wikipedia.org/wiki/Spülkasten
  {
    kind: 'order', id: 'order-water-use', by: 'water-use', text: 'Sortiere danach, wie viel Wasser man dafür braucht', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Vollbad', value: 150, shown: '150 Liter' },
      { name: 'Waschmaschine, einmal', value: 49, shown: 'rund 50 Liter' },
      { name: 'Spülmaschine, einmal', value: 15, shown: 'rund 15 Liter' },
      { name: 'Klospülung', value: 6, shown: 'rund 6 Liter' },
    ],
    fact: 'Wer das Geschirr aus einer vollen Spülmaschine von Hand spült, braucht im Schnitt dreimal so viel Wasser.',
    source: 'https://consumer.bz.it/de/print/pdf/node/300',
  },
  // All the water it takes to make it, all on one page
  {
    kind: 'order', id: 'order-hidden-water', by: 'water-footprint', text: 'Sortiere danach, wie viel Wasser es braucht, um das herzustellen', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: '1 Kilo Rindfleisch', value: 15000, shown: '15.000 Liter' },
      { name: 'Ein T-Shirt', value: 2000, shown: '2.000 Liter' },
      { name: 'Eine Tasse Kaffee', value: 140, shown: '140 Liter' },
      { name: 'Ein Blatt Papier', value: 10, shown: 'bis zu 10 Liter' },
    ],
    fact: 'Für eine Tasse Kaffee ist das fast eine Badewanne voll. Mitgezählt ist auch der Regen, der auf das Feld fällt.',
    source: wiki('Virtuelles_Wasser'),
  },
  // also: https://www.energie-lexikon.info/wasserkocher.html https://de.wikipedia.org/wiki/Staubsauger (the limit in Europe since 2017) https://en.wikipedia.org/wiki/LED_lamp (17 % of 60 watts)
  {
    kind: 'order', id: 'order-watts', by: 'power', text: 'Sortiere danach, wie viel Watt es braucht', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Wasserkocher', value: 2000, shown: '2.000 Watt' },
      { name: 'Staubsauger', value: 900, shown: 'bis zu 900 Watt' },
      { name: 'Mensch, der ruhig sitzt', value: 100, shown: 'rund 100 Watt' },
      { name: 'LED-Lampe', value: 10, shown: 'rund 10 Watt' },
    ],
    fact: 'Ein Mensch heizt also ungefähr so stark wie eine alte Glühbirne mit 100 Watt.',
    source: 'https://hypertextbook.com/facts/2003/WeiLiangMok.shtml',
  },
  // also: https://de.wikipedia.org/wiki/Glühlampe (1,500 to 3,000) https://en.wikipedia.org/wiki/Clothes_iron (121 to 182) https://en.wikipedia.org/wiki/Sauna (75 to 100)
  {
    kind: 'order', id: 'order-hot-things', by: 'temperature', text: 'Sortiere danach, wie heiß es wird', ends: ['am heißesten', 'am wenigsten heiß'],
    things: [
      { name: 'Draht einer Glühbirne', value: 2500, shown: 'rund 2.500 Grad' },
      { name: 'Flamme einer Kerze', value: 1400, shown: '1.400 Grad' },
      { name: 'Bügeleisen', value: 180, shown: 'rund 180 Grad' },
      { name: 'Sauna', value: 90, shown: 'rund 90 Grad' },
    ],
    fact: 'Am heißesten ist die Kerze nicht oben, wo sie so schön leuchtet, sondern unten am blauen Rand.',
    source: 'https://candles.org/candle-science/',
  },
  // also: https://www.weather.gov/safety/lightning-power https://en.wikipedia.org/wiki/Electric_eel https://en.wikipedia.org/wiki/Static_electricity (little energy, over in less than a microsecond)
  {
    kind: 'order', id: 'order-volts', by: 'voltage', text: 'Sortiere danach, wie viel Volt es hat', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Blitz', value: 300000000, shown: '300 Mio. Volt' },
      { name: 'Schlag an der Türklinke', value: 20000, shown: 'rund 20.000 Volt' },
      { name: 'Zitteraal', value: 860, shown: 'bis zu 860 Volt' },
      { name: 'Steckdose', value: 230, shown: '230 Volt' },
    ],
    fact: 'Der Schlag an der Türklinke hat nur ganz wenig Energie und ist sofort vorbei. Deshalb erschrickt man bloß.',
    source: 'https://livescience.com/4077-shocking-truth-static-electricity.html',
  },

  // --- Technology and machines ---
  // also: https://en.wikipedia.org/wiki/Washing_machine (1,000 to 1,100) https://de.wikipedia.org/wiki/Schallplatte
  {
    kind: 'order', id: 'order-turning', by: 'rotation-speed', text: 'Sortiere danach, wie schnell es sich dreht', ends: ['am schnellsten', 'am langsamsten'],
    things: [
      { name: 'Bohrer beim Zahnarzt', value: 400000, shown: '400.000 je Min.' },
      { name: 'Waschmaschine', value: 1000, shown: '1.000 je Min.' },
      { name: 'Langspielplatte', value: 33, shown: '33 je Min.' },
      { name: 'Minutenzeiger', value: 0.01667, shown: '1 je Stunde' },
    ],
    fact: 'Den schnellen Bohrer treibt meistens Luft an: Sie bläst auf ein winziges Rad im Griff.',
    source: en('Dental_drill'),
  },
  // also: https://en.wikipedia.org/wiki/Wärtsilä-Sulzer_RTA96-C (80,080 kW) https://de.wikipedia.org/wiki/ICE_3 (8,000 kW) https://en.wikipedia.org/wiki/Formula_One_engines
  {
    kind: 'order', id: 'order-horsepower', by: 'horsepower', text: 'Sortiere danach, wie viel PS es schafft', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Großes Containerschiff', value: 108900, shown: '109.000 PS' },
      { name: 'ICE 3', value: 10900, shown: '10.900 PS' },
      { name: 'Formel-1-Auto', value: 1000, shown: 'rund 1.000 PS' },
      { name: 'Pferd', value: 15, shown: '15 PS' },
    ],
    fact: 'Die 15 PS schafft ein Pferd aber nur für ein paar Sekunden. Gemessen hat man das 1925 bei einem Wettziehen.',
    source: en('Horsepower'),
  },
  // also: https://www.archdaily.com/en/879757/which-building-has-the-worlds-fastest-moving-elevator https://de.wikipedia.org/wiki/Pedelec https://de.wikipedia.org/wiki/Fahrtreppe (0.5 meters a second)
  {
    kind: 'order', id: 'order-slow-rides', by: 'speed', text: 'Sortiere danach, wie schnell man damit fährt', ends: ['am schnellsten', 'am langsamsten'],
    things: [
      { name: 'Aufzug in Shanghai', value: 74, shown: '74 km/h' },
      { name: 'E-Bike mit Motorhilfe', value: 25, shown: '25 km/h' },
      { name: 'Rolltreppe', value: 1.8, shown: '1,8 km/h' },
      { name: 'Riesenrad in London', value: 0.9, shown: '0,9 km/h' },
    ],
    fact: 'Das Riesenrad in London ist so langsam, dass es zum Einsteigen meistens gar nicht anhalten muss.',
    source: en('London_Eye'),
  },
  // Without freight and fuel. also: https://en.wikipedia.org/wiki/International_Space_Station (925,335 lb) https://en.wikipedia.org/wiki/Statue_of_Liberty https://en.wikipedia.org/wiki/Airbus_A320_family
  {
    kind: 'order', id: 'order-heavy-machines', by: 'weight', text: 'Sortiere nach dem Gewicht', ends: ['am schwersten', 'am leichtesten'],
    things: [
      { name: 'Bagger im Kohletagebau', value: 14200, shown: '14.200 Tonnen' },
      { name: 'Raumstation ISS', value: 420, shown: '420 Tonnen' },
      { name: 'Freiheitsstatue', value: 204, shown: '204 Tonnen' },
      { name: 'Airbus A320, leer', value: 42.6, shown: '43 Tonnen' },
    ],
    fact: 'Die Freiheitsstatue ist innen hohl. Ihre Haut aus Kupfer ist nur 2,4 Millimeter dick.',
    source: en('Bagger_293'),
  },
  // also: https://en.wikipedia.org/wiki/Diving_cylinder https://en.wikipedia.org/wiki/Tire (32 to 35 psi) https://www.theifab.com/laws/latest/the-ball/ (0.6 to 1.1)
  {
    kind: 'order', id: 'order-pressure', by: 'pressure', text: 'Sortiere danach, wie viel Druck darin ist', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Taucherflasche', value: 200, shown: '200 bar' },
      { name: 'Champagnerflasche', value: 6, shown: '6 bar' },
      { name: 'Autoreifen', value: 2.3, shown: '2,3 bar' },
      { name: 'Fußball', value: 0.9, shown: 'rund 1 bar' },
    ],
    fact: 'Deshalb hält ein kleiner Korb aus Draht den Korken fest. Ohne ihn könnte er von selbst losfliegen.',
    source: en('Champagne'),
  },
  // 1, 0.07, up to 0.01 and 0.0001 millisievert, a CT scan is 1 at least. also: https://en.wikipedia.org/wiki/Orders_of_magnitude_(radiation) (the flight) https://en.wikipedia.org/wiki/Banana_equivalent_dose
  {
    kind: 'order', id: 'order-bananas', by: 'radiation', text: 'Sortiere danach, wie viel Strahlung man dabei abbekommt', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Untersuchung im CT', value: 10000, shown: '10.000 Bananen' },
      { name: 'Flug nach Amerika', value: 700, shown: '700 Bananen' },
      { name: 'Einen Zahn röntgen', value: 100, shown: '100 Bananen' },
      { name: 'Eine Banane essen', value: 1, shown: '1 Banane' },
    ],
    fact: 'Beim Fliegen kommt die Strahlung aus dem Weltall. Und Bananen strahlen wirklich ein wenig, ganz harmlos.',
    source: en('Background_radiation'),
  },

  // --- Weather and the earth ---
  // also: https://www.slf.ch/de/lawinen/lawinenkunde-und-praevention/lawinenarten/ https://en.wikipedia.org/wiki/P-wave (5 to 8 km a second) https://en.wikipedia.org/wiki/Lava
  {
    kind: 'order', id: 'order-forces', by: 'speed', text: 'Sortiere danach, wie schnell es werden kann', ends: ['am schnellsten', 'am langsamsten'],
    things: [
      { name: 'Erdbebenwelle', value: 20000, shown: '20.000 km/h' },
      { name: 'Tsunami auf hoher See', value: 800, shown: '800 km/h' },
      { name: 'Lawine', value: 300, shown: '300 km/h' },
      { name: 'Lava am steilen Hang', value: 100, shown: '100 km/h' },
    ],
    fact: 'Auf hoher See ist ein Tsunami so flach, dass man ihn auf einem Schiff gar nicht bemerkt.',
    source: en('Tsunami'),
  },
  // also: https://www.pronatura-aletsch.ch/de/aletschgletscher https://www.rewe-reisen.de/magazin/slowinski-nationalpark.html https://en.wikipedia.org/wiki/Plate_tectonics (1 to 4 cm in the Atlantic)
  {
    kind: 'order', id: 'order-creeping', by: 'yearly-distance', text: 'Sortiere danach, wie weit es in einem Jahr wandert', ends: ['am weitesten', 'am wenigsten weit'],
    things: [
      { name: 'Aletschgletscher', value: 200, shown: 'bis 200 Meter' },
      { name: 'Wanderdüne in Polen', value: 12, shown: '12 Meter' },
      { name: 'Niagarafälle', value: 0.3, shown: '30 cm' },
      { name: 'Europa', value: 0.025, shown: 'rund 2 cm' },
    ],
    fact: 'Das Wasser nagt am Felsen, und so rücken die Niagarafälle zurück. Früher war es über ein Meter im Jahr.',
    source: en('Niagara_Falls'),
  },
  // also: https://www.antarctica.gov.au/about-antarctica/ice-and-atmosphere/ice-sheet/ https://en.wikipedia.org/wiki/Aletsch_Glacier https://willich.dlrg.de/fileadmin/groups/9240160/Download/Flyer-Eisregeln-Willich-2022.pdf https://en.wikipedia.org/wiki/North_Pole (the fact)
  {
    kind: 'order', id: 'order-ice', by: 'thickness', text: 'Sortiere danach, wie dick das Eis ist', ends: ['am dicksten', 'am dünnsten'],
    things: [
      { name: 'In der Antarktis', value: 2160, shown: 'rund 2 Kilometer' },
      { name: 'Aletschgletscher', value: 900, shown: '900 Meter' },
      { name: 'Am Nordpol', value: 2.5, shown: '2 bis 3 Meter' },
      { name: 'See zum Eislaufen', value: 0.15, shown: '15 cm' },
    ],
    fact: 'Am Nordpol ist unter dem Eis kein Land. Es schwimmt auf dem Meer, und das ist dort 4.000 Meter tief.',
    source: wiki('Meereis'),
  },
  // also: https://en.wikipedia.org/wiki/Angel_Falls https://de.wikipedia.org/wiki/Krimmler_Wasserfälle https://en.wikipedia.org/wiki/Rhine_Falls
  {
    kind: 'order', id: 'order-waterfalls', by: 'height', text: 'Sortiere danach, wie tief das Wasser dort fällt', ends: ['am tiefsten', 'am wenigsten tief'],
    things: [
      { name: 'Salto Ángel, Venezuela', value: 979, shown: '979 Meter' },
      { name: 'Krimml, Österreich', value: 380, shown: '380 Meter' },
      { name: 'Niagarafälle', value: 57, shown: '57 Meter' },
      { name: 'Rheinfall, Schweiz', value: 23, shown: '23 Meter' },
    ],
    fact: 'Die Niagarafälle sind nicht für ihre Höhe berühmt, sondern für die Breite. Der größte Fall ist fast 800 Meter breit.',
    source: en('Niagara_Falls'),
  },
  // Millions of square kilometers. also: https://en.wikipedia.org/wiki/Antarctica https://en.wikipedia.org/wiki/Sahara https://en.wikipedia.org/wiki/Mediterranean_Sea https://en.wikipedia.org/wiki/Asia (44.6)
  {
    kind: 'order', id: 'order-areas', by: 'area', text: 'Sortiere nach der Fläche', ends: ['am größten', 'am kleinsten'],
    things: [
      { name: 'Der ganze Mond', value: 37.9, shown: '38 Mio. km²' },
      { name: 'Antarktis', value: 14.2, shown: '14 Mio. km²' },
      { name: 'Wüste Sahara', value: 9.2, shown: '9 Mio. km²' },
      { name: 'Mittelmeer', value: 2.5, shown: '2,5 Mio. km²' },
    ],
    fact: 'Am Himmel sieht er so groß aus, aber der ganze Mond hat weniger Fläche als Asien.',
    source: en('Moon'),
  },
  // 40 flashes a second, 132 million births, 39 million flights and 16 earthquakes of 7 and more in a year. also: https://ourworldindata.org/births-and-deaths https://www.atag.org/facts-figures https://www.usgs.gov/faqs/why-are-we-having-so-many-earthquakes-has-naturally-occurring-earthquake-activity-been
  {
    kind: 'order', id: 'order-every-day', by: 'times-a-day', text: 'Sortiere danach, wie oft es auf der Erde passiert', ends: ['am häufigsten', 'am seltensten'],
    things: [
      { name: 'Ein Blitz', value: 3456000, shown: '3,5 Mio. am Tag' },
      { name: 'Ein Kind wird geboren', value: 361000, shown: '360.000 am Tag' },
      { name: 'Ein Linienflug', value: 107000, shown: '100.000 am Tag' },
      { name: 'Ein schweres Erdbeben', value: 0.044, shown: 'alle 3 Wochen' },
    ],
    fact: 'In jeder Sekunde blitzt es ungefähr 40-mal. Bevor Satelliten mitzählten, dachte man, es sei 100-mal.',
    source: 'https://www.noaa.gov/jetstream/lightning',
  },
  // also: https://de.wikipedia.org/wiki/Donner (5 to 20 km) https://nationalzoo.si.edu/node/6912 (howler monkey) https://www.guinnessworldrecords.com/world-records/farthest-distance-travelled-by-a-human-voice (so that it can be understood)
  {
    kind: 'order', id: 'order-heard-from-afar', by: 'hearing-distance', text: 'Sortiere danach, wie weit man es hören kann', ends: ['am weitesten', 'am wenigsten weit'],
    things: [
      { name: 'Vulkan Krakatau, 1883', value: 4800, shown: '4.800 Kilometer' },
      { name: 'Donner', value: 20, shown: 'bis 20 Kilometer' },
      { name: 'Brüllaffe', value: 4.8, shown: 'rund 5 Kilometer' },
      { name: 'Mensch, der spricht', value: 0.18, shown: '180 Meter' },
    ],
    fact: 'So weit weg, auf einer Insel im Indischen Ozean, hielt man den Vulkan für Kanonen auf einem Schiff.',
    source: en('1883_eruption_of_Krakatoa'),
  },
  // also: https://en.wikipedia.org/wiki/Outer_space https://en.wikipedia.org/wiki/Vostok_Station (1983) https://en.wikipedia.org/wiki/Refrigerator
  {
    kind: 'order', id: 'order-cold', by: 'temperature', text: 'Sortiere danach, wie kalt es dort ist', ends: ['am kältesten', 'am wenigsten kalt'],
    things: [
      { name: 'Tief im Weltall', value: -270, shown: 'minus 270 Grad' },
      { name: 'Nachts auf dem Mond', value: -133, shown: 'minus 133 Grad' },
      { name: 'Rekord der Antarktis', value: -89.2, shown: 'minus 89 Grad' },
      { name: 'Im Gefrierschrank', value: -18, shown: 'minus 18 Grad' },
    ],
    fact: 'Der Mond hat keine Luft, die ihn warm hält. Am Tag sind es dort 120 Grad, in der Nacht minus 133.',
    source: 'https://science.nasa.gov/moon/weather-on-the-moon/',
  },
  // Direct sunlight 32,000 to 100,000, full moon up to 0.3
  {
    kind: 'order', id: 'order-bright', by: 'brightness', text: 'Sortiere danach, wie hell es ist', ends: ['am hellsten', 'am dunkelsten'],
    things: [
      { name: 'In der prallen Sonne', value: 100000, shown: '100.000 Lux' },
      { name: 'Draußen, trüber Tag', value: 1000, shown: '1.000 Lux' },
      { name: 'Abends im Wohnzimmer', value: 50, shown: '50 Lux' },
      { name: 'Nachts bei Vollmond', value: 0.3, shown: '0,3 Lux' },
    ],
    fact: 'Selbst an einem trüben Tag ist es draußen zwanzigmal so hell wie abends im Wohnzimmer. Das Auge gleicht es aus.',
    source: en('Lux'),
  },
  // also: https://en.wikipedia.org/wiki/Dead_Sea (34 %) https://de.wikipedia.org/wiki/Ostsee (the fact)
  {
    kind: 'order', id: 'order-salty', by: 'salt', text: 'Sortiere danach, wie salzig das Wasser ist', ends: ['am salzigsten', 'am wenigsten'],
    things: [
      { name: 'Totes Meer', value: 30, shown: 'rund 30 Prozent' },
      { name: 'Mittelmeer', value: 3.8, shown: '3,8 Prozent' },
      { name: 'Nordsee', value: 3, shown: '3 Prozent' },
      { name: 'Ostsee', value: 0.8, shown: '0,8 Prozent' },
    ],
    fact: 'In die Ostsee fließen viele Flüsse, aber Salzwasser kommt nur durch ein paar schmale Stellen aus der Nordsee.',
    source: wiki('Meersalz'),
  },

  // --- Space ---
  // One turn seen from the stars. also: https://science.nasa.gov/jupiter/jupiter-facts/ https://science.nasa.gov/moon/facts/ https://science.nasa.gov/mars/facts/
  {
    kind: 'order', id: 'order-one-turn', by: 'rotation', text: 'Sortiere danach, wie lange es für eine Drehung um sich selbst braucht', ends: ['am längsten', 'am kürzesten'],
    things: [
      { name: 'Venus', value: 5832, shown: '243 Tage' },
      { name: 'Mond', value: 655.2, shown: '27 Tage' },
      { name: 'Mars', value: 24.6, shown: '24,6 Stunden' },
      { name: 'Jupiter', value: 9.9, shown: '10 Stunden' },
    ],
    fact: 'Die Venus dreht sich so langsam, dass ihr Jahr schneller vorbei ist: Es hat nur 225 Tage.',
    source: 'https://science.nasa.gov/venus/facts/',
  },
  // also: https://en.wikipedia.org/wiki/International_Space_Station https://en.wikipedia.org/wiki/Meteor (76 to 100 km) https://en.wikipedia.org/wiki/Airliner (about 10,000 meters)
  {
    kind: 'order', id: 'order-above-us', by: 'altitude', text: 'Sortiere danach, wie hoch es über uns ist', ends: ['am höchsten', 'am niedrigsten'],
    things: [
      { name: 'Satellit fürs Fernsehen', value: 35786, shown: '36.000 Kilometer' },
      { name: 'Raumstation ISS', value: 400, shown: '400 Kilometer' },
      { name: 'Sternschnuppe', value: 90, shown: 'rund 90 km' },
      { name: 'Passagierflugzeug', value: 10, shown: 'rund 10 km' },
    ],
    fact: 'Die meisten Sternschnuppen sind nur so groß wie ein Sandkorn. Hell werden sie, weil sie so schnell sind.',
    source: en('Geostationary_orbit'),
  },
  // The average on the ground
  {
    kind: 'order', id: 'order-planet-heat', by: 'temperature', text: 'Sortiere danach, wie warm es dort im Durchschnitt ist', ends: ['am wärmsten', 'am kältesten'],
    things: [
      { name: 'Venus', value: 464, shown: '464 Grad' },
      { name: 'Merkur', value: 167, shown: '167 Grad' },
      { name: 'Erde', value: 15, shown: '15 Grad' },
      { name: 'Mars', value: -65, shown: 'minus 65 Grad' },
    ],
    fact: 'Der Merkur ist näher an der Sonne. Aber die Venus hat eine dichte Lufthülle, und die hält die Wärme fest.',
    source: 'https://science.nasa.gov/solar-system/temperatures-across-our-solar-system/',
  },
  // also: https://hku.hk/press/news_detail_25057.html https://imagine.gsfc.nasa.gov/science/objects/milkyway1.html (100 billion, other estimates up to 400) https://www.un.org/en/global-issues/population
  {
    kind: 'order', id: 'order-how-many', by: 'count', text: 'Sortiere danach, wie viele es davon gibt', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Ameisen auf der Erde', value: 20000000000000000, shown: '20 Billiarden' },
      { name: 'Bäume auf der Erde', value: 3000000000000, shown: '3 Billionen' },
      { name: 'Sterne der Milchstraße', value: 100000000000, shown: 'ab 100 Mrd.' },
      { name: 'Menschen', value: 8000000000, shown: '8 Milliarden' },
    ],
    fact: 'Auf jeden Menschen kommen fast 400 Bäume und rund zweieinhalb Millionen Ameisen.',
    source: 'https://news.yale.edu/2015/09/02/seeing-forest-and-trees-all-3-trillion-them',
  },
  // also: https://science.nasa.gov/neptune/neptune-facts/ (Earth as well) https://science.nasa.gov/jupiter/jupiter-facts/
  {
    kind: 'order', id: 'order-planet-wind', by: 'speed', text: 'Sortiere danach, wie schnell der Wind dort werden kann', ends: ['am schnellsten', 'am langsamsten'],
    things: [
      { name: 'Neptun', value: 2000, shown: '2.000 km/h' },
      { name: 'Jupiter', value: 539, shown: '540 km/h' },
      { name: 'Erde', value: 400, shown: '400 km/h' },
      { name: 'Mars', value: 97, shown: 'rund 100 km/h' },
    ],
    fact: 'Vom Sturm auf dem Mars würde man kaum etwas spüren: Die Luft ist dort hundertmal dünner als bei uns.',
    source: 'https://www.nasa.gov/solar-system/the-fact-and-fiction-of-martian-dust-storms/',
  },

  // --- Materials ---
  // also: https://de.wikipedia.org/wiki/Gold https://de.wikipedia.org/wiki/Zinn https://de.wikipedia.org/wiki/Schokolade
  {
    kind: 'order', id: 'order-melting', by: 'melting-point', text: 'Sortiere danach, wie heiß es werden muss, damit es schmilzt', ends: ['am heißesten', 'am wenigsten heiß'],
    things: [
      { name: 'Gold', value: 1064, shown: '1.064 Grad' },
      { name: 'Kochsalz', value: 801, shown: '801 Grad' },
      { name: 'Zinnfigur', value: 232, shown: '232 Grad' },
      { name: 'Schokolade', value: 34, shown: '34 Grad' },
    ],
    fact: 'Im Mund ist es wärmer als 34 Grad. Darum zergeht Schokolade auf der Zunge, aber nicht im Regal.',
    source: en('Sodium_chloride'),
  },
  // Ten liters. also: https://en.wikipedia.org/wiki/Honey (1.38 to 1.45 kg a liter) https://en.wikipedia.org/wiki/Snow (0.1 when it is dry and new)
  {
    kind: 'order', id: 'order-buckets', by: 'weight', text: 'Sortiere danach, wie schwer ein voller Eimer davon ist', ends: ['am schwersten', 'am leichtesten'],
    things: [
      { name: 'Gold', value: 193, shown: '193 Kilo' },
      { name: 'Honig', value: 14, shown: '14 Kilo' },
      { name: 'Wasser', value: 10, shown: '10 Kilo' },
      { name: 'Frischer Schnee', value: 1, shown: '1 Kilo' },
    ],
    fact: 'Gerechnet ist mit zehn Litern. Den Eimer mit Gold könnte kaum jemand anheben: Er wiegt so viel wie zwei Männer.',
    source: en('Gold'),
  },
  // On the scale of Mohs. also: https://en.wikipedia.org/wiki/Mohs_scale (diamond, quartz, gold)
  {
    kind: 'order', id: 'order-hard', by: 'hardness', text: 'Sortiere danach, wie hart es ist', ends: ['am härtesten', 'am weichsten'],
    things: [
      { name: 'Diamant', value: 10, shown: 'Härte 10' },
      { name: 'Sandkorn aus Quarz', value: 7, shown: 'Härte 7' },
      { name: 'Zahn, ganz außen', value: 5, shown: 'Härte 5' },
      { name: 'Gold', value: 2.5, shown: 'Härte 2,5' },
    ],
    fact: 'Nichts in unserem Körper ist härter als der Zahnschmelz. Ein Sandkorn kann ihn trotzdem zerkratzen.',
    source: en('Tooth_enamel'),
  },
  // 5,120, 3,884, 1,481 and 343 meters a second. also: https://de.wikipedia.org/wiki/Schallgeschwindigkeit (ice)
  {
    kind: 'order', id: 'order-sound-travels', by: 'speed-of-sound', text: 'Sortiere danach, wie schnell der Schall hindurchkommt', ends: ['am schnellsten', 'am langsamsten'],
    things: [
      { name: 'Eisen', value: 18400, shown: '18.400 km/h' },
      { name: 'Eis', value: 14000, shown: '14.000 km/h' },
      { name: 'Wasser', value: 5300, shown: '5.300 km/h' },
      { name: 'Luft', value: 1235, shown: '1.235 km/h' },
    ],
    fact: 'Im Wasser hat man das 1826 im Genfer See gemessen: In einem Boot schlug eine Glocke, im anderen lauschte man.',
    source: en('Speed_of_sound'),
  },
  // also: https://en.wikipedia.org/wiki/TNT (gasoline 47 megajoules) https://de.wikipedia.org/wiki/Sprengstoff (the fact) https://en.wikipedia.org/wiki/Chocolate (2,240 kilojoules in 100 g) https://en.wikipedia.org/wiki/Lithium-ion_battery (up to 250 watt-hours)
  {
    kind: 'order', id: 'order-energy', by: 'energy', text: 'Sortiere danach, wie viele Kalorien in einem Kilo stecken', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Benzin', value: 11000, shown: 'rund 11.000' },
      { name: 'Milchschokolade', value: 5350, shown: 'rund 5.300' },
      { name: 'Sprengstoff TNT', value: 1000, shown: '1.000' },
      { name: 'Akku vom Handy', value: 200, shown: 'rund 200' },
    ],
    fact: 'Gefährlich ist der Sprengstoff nicht, weil so viel Energie darin steckt, sondern weil sie auf einen Schlag herauskommt.',
    source: en('TNT_equivalent'),
  },
  // 4,137, 1,000, 400 to 550 and 200 to 250 newtons on a square millimeter. also: https://en.wikipedia.org/wiki/Spider_silk
  {
    kind: 'order', id: 'order-threads', by: 'strength', text: 'Sortiere danach, wie viel ein Faden davon trägt, alle gleich dick', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Kohlefaser', value: 420, shown: '420 Kilo' },
      { name: 'Spinnenseide', value: 100, shown: '100 Kilo' },
      { name: 'Einfacher Stahl', value: 45, shown: '45 Kilo' },
      { name: 'Menschliches Haar', value: 22, shown: '22 Kilo' },
    ],
    fact: 'So viel trüge ein Spinnfaden, wenn er gut einen Millimeter dick wäre. Im Netz ist er viel dünner als ein Haar.',
    source: en('Ultimate_tensile_strength'),
  },
];
