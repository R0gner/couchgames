import type { OrderQuestion } from '../types';

const wiki = (page: string) => `https://de.wikipedia.org/wiki/${encodeURI(page)}`;

/** Four things in order, what is asked for first: the heaviest, the fastest, the most. `source` proves the thing nobody expects, the lines with "also" the other values and the fact. */
export const orders: OrderQuestion[] = [
  // also: https://de.wikipedia.org/wiki/Elefanten (6.6 t) https://de.wikipedia.org/wiki/Blauwal (190 t, the largest one measured) https://de.wikipedia.org/wiki/Eiffelturm
  {
    kind: 'order', id: 'order-cloud', by: 'weight', text: 'Sortiere nach dem Gewicht', ends: ['am schwersten', 'am leichtesten'],
    things: [
      { name: 'Eiffelturm', value: 10100, shown: '10.100 Tonnen' },
      { name: 'Wolke, 1 km groß', value: 500, shown: '500 Tonnen' },
      { name: 'Blauwal', value: 190, shown: '190 Tonnen' },
      { name: 'Elefant', value: 6.6, shown: '6,6 Tonnen' },
    ],
    fact: 'Gezählt ist nur das Wasser der Wolke. Es schwebt in winzigen Tröpfchen, und die Luft darunter trägt es.',
    source: 'https://www.usgs.gov/special-topics/water-science-school/science/how-much-does-cloud-weigh',
  },
  // Millimeters a day. also: https://en.wikipedia.org/wiki/Nail_(anatomy) (3.5 mm a month) https://en.wikipedia.org/wiki/Human_hair_growth (1 cm a month) https://en.wikipedia.org/wiki/Bamboo https://en.wikipedia.org/wiki/Antler (the fact)
  {
    kind: 'order', id: 'order-growing', by: 'growth', text: 'Sortiere danach, wie schnell es wachsen kann', ends: ['am schnellsten', 'am langsamsten'],
    things: [
      { name: 'Bambus', value: 910, shown: '91 cm am Tag' },
      { name: 'Geweih vom Hirsch', value: 28, shown: '2,8 cm am Tag' },
      { name: 'Haare auf dem Kopf', value: 0.33, shown: '0,3 mm am Tag' },
      { name: 'Fingernagel', value: 0.115, shown: '0,1 mm am Tag' },
    ],
    fact: 'Der Hirsch wirft sein Geweih jedes Jahr ab. Dann fängt er wieder ganz von vorn an.',
    source: wiki('Geweih'),
  },
  // The wind turbine: average of all that were built in Germany in 2024, up to the tip of the blade, page 12 ("mittlere Gesamthöhe von 216 Metern").
  // "Normal" because of a single one with 365 m, in Schipkau since 2026: https://de.wikipedia.org/wiki/Schipkau
  // also: https://de.wikipedia.org/wiki/Schiefer_Turm_von_Pisa https://de.wikipedia.org/wiki/Kölner_Dom https://de.wikipedia.org/wiki/Eiffelturm (and the fact)
  {
    kind: 'order', id: 'order-towers', by: 'height', text: 'Sortiere nach der Höhe', ends: ['am höchsten', 'am niedrigsten'],
    things: [
      { name: 'Eiffelturm', value: 330, shown: '330 Meter' },
      { name: 'Normales neues Windrad', value: 216, shown: '216 Meter' },
      { name: 'Kölner Dom', value: 157, shown: '157 Meter' },
      { name: 'Schiefer Turm von Pisa', value: 56, shown: '56 Meter' },
    ],
    fact: 'Im Sommer wird der Eiffelturm noch größer. In der Sonne dehnt sich das Eisen um mehrere Zentimeter aus.',
    source: 'https://lee-nds-hb.de/wp-content/uploads/2025/01/Status_des_Windenergieausbaus_an_Land_Jahr_2024.pdf',
  },
  // also: https://de.wikipedia.org/wiki/Marathonlauf https://de.wikipedia.org/wiki/Panamakanal https://de.wikipedia.org/wiki/Grand_Canyon
  {
    kind: 'order', id: 'order-long-way', by: 'length', text: 'Sortiere nach der Länge', ends: ['am längsten', 'am kürzesten'],
    things: [
      { name: 'Grand Canyon', value: 450, shown: '450 Kilometer' },
      { name: 'Berliner Mauer', value: 155, shown: '155 Kilometer' },
      { name: 'Panamakanal', value: 82, shown: '82 Kilometer' },
      { name: 'Marathonlauf', value: 42, shown: '42 Kilometer' },
    ],
    fact: 'Die Mauer ging einmal rund um West-Berlin. Nur 43 Kilometer davon standen zwischen Ost- und West-Berlin.',
    source: wiki('Berliner_Mauer'),
  },
  // also: https://en.wikipedia.org/wiki/Apple_I https://de.wikipedia.org/wiki/Alaska_Purchase https://de.wikipedia.org/wiki/Salvator_Mundi_(Leonardo_da_Vinci)
  {
    kind: 'order', id: 'order-bargains', by: 'price', text: 'Sortiere danach, wie viel Geld dafür bezahlt wurde', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Ein Bild von Leonardo', value: 450_300_000, shown: '450 Mio. Dollar' },
      { name: 'Ganz Alaska', value: 7_200_000, shown: '7,2 Mio. Dollar' },
      { name: 'Der erste Apple-Computer', value: 666.66, shown: '666,66 Dollar' },
      { name: 'Das Logo von Nike', value: 35, shown: '35 Dollar' },
    ],
    fact: 'Das Logo zeichnete eine Studentin. Später bekam sie zum Dank noch einen goldenen Ring und Aktien.',
    source: 'https://en.wikipedia.org/wiki/Swoosh',
  },
  // The oldest one known of each. also: https://genomics.senescence.info/species/entry.php?species=Mesocricetus_auratus (3.9)
  // https://www.mdpi.com/2076-2615/13/4/626 (the hedgehog, 16, published in 2023) https://genomics.senescence.info/species/entry.php?species=Elephas_maximus (79.6)
  {
    kind: 'order', id: 'order-oldest-animal', by: 'lifespan', text: 'Sortiere danach, wie alt sie werden können', ends: ['lebt am längsten', 'lebt am kürzesten'],
    things: [
      { name: 'Elefant', value: 79.6, shown: 'fast 80 Jahre' },
      { name: 'Ameisenkönigin', value: 28, shown: '28 Jahre' },
      { name: 'Igel', value: 16, shown: '16 Jahre' },
      { name: 'Hamster', value: 3.9, shown: 'fast 4 Jahre' },
    ],
    fact: 'Die Arbeiterinnen der Königin haben es schwerer: Sie werden meistens nur ein bis zwei Jahre alt.',
    source: 'https://genomics.senescence.info/species/entry.php?species=Lasius_niger',
  },
  // also: https://de.wikipedia.org/wiki/Pizza_Napoletana (430 to 480, and the fact) https://de.wikipedia.org/wiki/Lava https://de.wikipedia.org/wiki/Sonne (5772 K)
  {
    kind: 'order', id: 'order-hot', by: 'temperature', text: 'Sortiere danach, wie heiß es dort ist', ends: ['am heißesten', 'am wenigsten heiß'],
    things: [
      { name: 'In einem Blitz', value: 30000, shown: '30.000 Grad' },
      { name: 'Außen auf der Sonne', value: 5500, shown: '5.500 Grad' },
      { name: 'In der Lava', value: 1200, shown: '1.200 Grad' },
      { name: 'Im Pizzaofen', value: 480, shown: '480 Grad' },
    ],
    fact: 'Im Ofen reicht es auch so: Eine Pizza aus Neapel ist darin nach 60 bis 90 Sekunden fertig.',
    source: wiki('Blitz'),
  },
  // also: https://webharvest.gov/peth04/20041014234556/http:/www.nidcd.nih.gov/health/education/decibel/decibel_text.asp (refrigerator 40, conversation 50 to 65, lawnmower 85 to 90)
  // https://noiseawareness.org/info-center/common-noise-levels/ (conversation 60)
  {
    kind: 'order', id: 'order-loud', by: 'loudness', text: 'Sortiere nach der Lautstärke', ends: ['am lautesten', 'am leisesten'],
    things: [
      { name: 'Löwe', value: 114, shown: '114 Dezibel' },
      { name: 'Rasenmäher', value: 90, shown: '90 Dezibel' },
      { name: 'Gespräch am Tisch', value: 60, shown: '60 Dezibel' },
      { name: 'Kühlschrank', value: 40, shown: '40 Dezibel' },
    ],
    fact: 'In der Savanne hört man einen Löwen noch, wenn er acht Kilometer weit weg ist.',
    source: 'https://nationalzoo.si.edu/animals/news/do-lions-actually-purr-and-other-questions-answered',
  },
  // also: https://de.wikipedia.org/wiki/Coca-Cola https://en.wikipedia.org/wiki/Avocado (German Wikipedia has 221, the order is the same)
  // https://www.haribo.com/de-de/produkte/haribo/goldbaeren https://de.wikipedia.org/wiki/Gummibär (the fact)
  {
    kind: 'order', id: 'order-calories', by: 'calories', text: 'Sortiere nach den Kalorien, wenn man von allem gleich viel isst', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Walnüsse', value: 654, shown: '654 je 100 g' },
      { name: 'Gummibärchen', value: 343, shown: '343 je 100 g' },
      { name: 'Avocado', value: 160, shown: '160 je 100 g' },
      { name: 'Cola', value: 42, shown: '42 je 100 g' },
    ],
    fact: 'Den Gummibären gibt es seit 1922. Hans Riegel hat ihn erfunden und zuerst als „Tanzbär“ verkauft.',
    source: 'https://en.wikipedia.org/wiki/Walnut',
  },
  // also: https://de.wikipedia.org/wiki/Grönland https://de.wikipedia.org/wiki/Island https://de.wikipedia.org/wiki/Australien https://en.wikipedia.org/wiki/Transport_in_Greenland (the fact)
  {
    kind: 'order', id: 'order-people', by: 'population', text: 'Sortiere danach, wie viele Menschen dort wohnen', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'In und um Tokio', value: 36_954_512, shown: '37 Millionen' },
      { name: 'In ganz Australien', value: 27_800_000, shown: '28 Millionen' },
      { name: 'In ganz Island', value: 394_324, shown: '394.000' },
      { name: 'In ganz Grönland', value: 56_740, shown: '57.000' },
    ],
    fact: 'In Grönland gibt es fast keine Straßen von Ort zu Ort. Man fliegt oder nimmt das Boot.',
    source: 'https://en.wikipedia.org/wiki/Greater_Tokyo_Area',
  },
  // also: https://de.wikipedia.org/wiki/Loch_Ness https://de.wikipedia.org/wiki/RMS_Titanic (3803) https://de.wikipedia.org/wiki/Marianengraben
  {
    kind: 'order', id: 'order-deep', by: 'depth', text: 'Sortiere danach, wie tief es hinuntergeht', ends: ['am tiefsten', 'am flachsten'],
    things: [
      { name: 'Im Marianengraben', value: 11000, shown: '11.000 Meter' },
      { name: 'Zum Wrack der Titanic', value: 3803, shown: '3.803 Meter' },
      { name: 'Eine Robbe beim Tauchen', value: 2388, shown: '2.388 Meter' },
      { name: 'Im Loch Ness', value: 230, shown: '230 Meter' },
    ],
    fact: 'Die Robbe war ein See-Elefant. Diese Tiere können über 100 Minuten lang die Luft anhalten.',
    source: 'https://en.wikipedia.org/wiki/Elephant_seal',
  },
  // also: https://de.wikipedia.org/wiki/Zahn https://de.wikipedia.org/wiki/Haushund https://seaworld.org/animals/all-about/bottlenose-dolphin/characteristics/
  {
    kind: 'order', id: 'order-teeth', by: 'teeth', text: 'Sortiere danach, wie viele Zähne sie haben', ends: ['am meisten', 'am wenigsten'],
    things: [
      { name: 'Schnecke', value: 22000, shown: 'rund 22.000' },
      { name: 'Delfin', value: 88, shown: '72 bis 104' },
      { name: 'Hund', value: 42, shown: '42' },
      { name: 'Mensch', value: 32, shown: '32' },
    ],
    fact: 'Die Zähne der Schnecke sitzen auf ihrer Zunge. Damit raspelt sie ihr Futter ab.',
    source: 'https://www.uni-hamburg.de/newsroom/forschung/2019/0725-raspelzunge-schnecke.html',
  },
  // also: https://de.wikipedia.org/wiki/Kugelstoßen https://de.wikipedia.org/wiki/Speerwurf (104.80 with the old javelin in 1984, 98.48 with the one of today)
  // https://en.wikipedia.org/wiki/Long_drive https://en.wikipedia.org/wiki/Mike_Austin_(golfer) (the wind). In a competition: outside of one it was 291 m on skis and 530 m in golf.
  {
    kind: 'order', id: 'order-far', by: 'distance', text: 'Sortiere diese Sportarten nach dem weitesten Rekord', ends: ['am weitesten', 'am kürzesten'],
    things: [
      { name: 'Golf, ein Abschlag', value: 471, shown: '471 Meter' },
      { name: 'Skifliegen', value: 254.5, shown: '254,5 Meter' },
      { name: 'Speerwurf', value: 104.8, shown: '104,80 Meter' },
      { name: 'Kugelstoßen', value: 23.56, shown: '23,56 Meter' },
    ],
    fact: 'Rekorde aus Wettkämpfen bis 2025. Der Golfspieler war schon 64 Jahre alt, und der Wind half kräftig mit.',
    source: wiki('Skifliegen'),
  },
  // also: https://de.wikipedia.org/wiki/Mond https://de.wikipedia.org/wiki/Mars_(Planet) https://de.wikipedia.org/wiki/Erde https://science.nasa.gov/dwarf-planets/pluto/facts/ (the fact)
  {
    kind: 'order', id: 'order-space', by: 'diameter', text: 'Sortiere danach, wie groß sie sind', ends: ['am größten', 'am kleinsten'],
    things: [
      { name: 'Erde', value: 12700, shown: '12.700 km breit' },
      { name: 'Mars', value: 6800, shown: '6.800 km breit' },
      { name: 'Unser Mond', value: 3475, shown: '3.475 km breit' },
      { name: 'Pluto', value: 2374, shown: '2.374 km breit' },
    ],
    fact: 'Den Namen Pluto hat sich ein Mädchen aus England ausgedacht, beim Frühstück. Sie war elf.',
    source: wiki('Pluto'),
  },
];
