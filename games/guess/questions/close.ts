import type { CloseQuestion } from '../types';

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;
const wiki = (page: string) => `https://de.wikipedia.org/wiki/${encodeURI(page)}`;

/** Something from everyday life, seen from very near. crops: where the two nearer pictures are in the whole one. The page of the photo (origin) says what it is, the source proves the fact. */
export const closeups: CloseQuestion[] = [
  {
    kind: 'close', id: 'close-avocado', about: 'closeup-avocado', text: 'Was ist das, ganz aus der Nähe?', answer: 'Avocado',
    options: ['Avocado', 'Krokodilleder', 'Brombeere', 'Dattel'],
    fact: 'Botanisch ist sie eine Beere. Früher hieß sie auch Alligatorbirne.',
    source: wiki('Avocado'),
    crops: [[0.2406, 0.2997, 0.1199], [0.1075, 0.17, 0.3858]],
    picture: { file: 'avocado', author: 'Ivar Leidus', license: 'CC BY-SA 4.0', origin: commons('Avocado_Hass_-_single_and_halved.jpg') },
  },
  {
    kind: 'close', id: 'close-nagel', about: 'closeup-nagel', text: 'Was ist hier so nah vor der Kamera?', answer: 'Rostiger Nagel',
    options: ['Waffeleisen', 'Rostiger Nagel', 'Gullydeckel', 'Fleischklopfer'],
    fact: 'Nägel waren einst so teuer, dass Leute in Virginia beim Umzug ihr Haus anzündeten, um sie zu retten. Das wurde verboten.',
    source: 'https://en.wikipedia.org/wiki/Nail_(fastener)',
    crops: [[0.4444, 0.649, 0.1049], [0.3367, 0.5312, 0.3108]],
    picture: { file: 'nagel', author: 'Dietmar Rabich', license: 'CC BY-SA 4.0', origin: commons('Rostige_N%C3%A4gel_--_2021_--_4236.jpg') },
  },
  {
    kind: 'close', id: 'close-igel', about: 'closeup-igel', text: 'Was sieht aus der Nähe so aus?', answer: 'Igel',
    options: ['Stachelschwein', 'Kaktus', 'Igel', 'Schuhbürste'],
    fact: 'Seine Stacheln sind hohle Haare. Bei der Geburt sind sie noch weich, zum Glück für die Mutter.',
    source: wiki('Igel'),
    crops: [[0.3784, 0.3132, 0.1557], [0.2352, 0.1569, 0.4417]],
    picture: { file: 'igel', author: 'George Chernilevsky', license: 'Public domain', origin: commons('Erinaceus_roumanicus_2020_G2.jpg') },
  },
  {
    kind: 'close', id: 'close-waschmaschine', about: 'closeup-waschmaschine', text: 'Was ist das, ganz aus der Nähe?', answer: 'Waschmaschine',
    options: ['Käsereibe', 'Nudelsieb', 'Duschkopf', 'Waschmaschine'],
    fact: 'Im Jahr 1949 gab es eine Waschmaschine, die mit Lochkarten gesteuert wurde.',
    source: wiki('Waschmaschine'),
    crops: [[0.7953, 0.522, 0.1663], [0.5608, 0.3137, 0.4294]],
    picture: { file: 'waschmaschine', author: 'Petar Milošević', license: 'CC BY-SA 4.0', origin: commons('Drum_of_a_washing_machine_%28Bosch_Maxx_WFO_2440%29.jpg') },
  },
  {
    kind: 'close', id: 'close-kokosnuss', about: 'closeup-kokosnuss', text: 'Was haben wir hier unter der Lupe?', answer: 'Kokosnuss',
    options: ['Baumrinde', 'Kokosnuss', 'Fußmatte', 'Kiwi'],
    fact: 'Sie kann 100 Tage lang im Meer treiben, und danach wächst immer noch eine Palme aus ihr.',
    source: wiki('Kokospalme'),
    crops: [[0.223, 0.2762, 0.1189], [0.1442, 0.1775, 0.3558]],
    picture: { file: 'kokosnuss', author: 'Ivar Leidus', license: 'CC BY-SA 4.0', origin: commons('Coconuts_-_single_and_cracked_open.jpg') },
  },
  {
    kind: 'close', id: 'close-fueller', about: 'closeup-fueller', text: 'Zu welchem Ding gehört das?', answer: 'Füller',
    options: ['Taschenuhr', 'Schere', 'Füller', 'Taschenmesser'],
    fact: 'Den Füller gibt es schon lange: Zwei Reisende aus Holland sahen 1656 einen in Paris.',
    source: wiki('Füllfederhalter'),
    crops: [[0.4179, 0.4367, 0.1823], [0.2967, 0.17, 0.4492]],
    picture: { file: 'fueller', author: 'ElooKoN', license: 'CC BY-SA 4.0', origin: commons('Two-Tone_Fountain_Pen_Nib-Plum.jpg') },
  },
  {
    kind: 'close', id: 'close-schildkroete', about: 'closeup-schildkroete', text: 'Was ist das, ganz aus der Nähe?', answer: 'Schildkröte',
    options: ['Schildkröte', 'Muschel', 'Schneckenhaus', 'Kuhhorn'],
    fact: 'Die Schildkröte Timothy wurde etwa 160 Jahre alt. Erst 1926 merkte man: Er war ein Weibchen.',
    source: wiki('Timothy_(Schildkröte)'),
    crops: [[0.4373, 0.3243, 0.1746], [0.3125, 0.085, 0.4525]],
    picture: { file: 'schildkroete', author: 'Charles J. Sharp', license: 'CC BY-SA 4.0', origin: commons('Tunisian_tortoise_%28Testudo_graeca_nabeulensis%29_male_Cap_Bon_2.jpg') },
  },
  {
    kind: 'close', id: 'close-feuerwehrschlauch', about: 'closeup-feuerwehrschlauch', text: 'Was sieht aus der Nähe so aus?', answer: 'Feuerwehrschlauch',
    options: ['Lauch', 'Schilf', 'Bambus', 'Feuerwehrschlauch'],
    fact: 'Ein Maler machte ihn bekannt: Jan van der Heyden war auch Brandmeister und baute ab 1673 Schläuche für die Feuerwehr.',
    source: wiki('Feuerwehrschlauch'),
    crops: [[0.6394, 0.4282, 0.1491], [0.4185, 0.3198, 0.4417]],
    picture: { file: 'feuerwehrschlauch', author: 'CEphoto, Uwe Aranas', license: 'CC BY-SA 3.0', origin: commons('Cologne_Germany_Hose-Coil-01.jpg') },
  },
  {
    kind: 'close', id: 'close-kaffeebohne', about: 'closeup-kaffeebohne', text: 'Was haben wir hier unter dem Mikroskop?', answer: 'Kaffeebohne',
    options: ['Brotkruste', 'Kaffeebohne', 'Dattelkern', 'Walnuss'],
    fact: 'Eine Bohne ist sie gar nicht, sondern der Kern einer roten Frucht. Die heißt Kaffeekirsche.',
    source: wiki('Kaffeebohne'),
    crops: [[0.4676, 0.2903, 0.1944], [0.3467, 0.1611, 0.6458]],
    picture: { file: 'kaffeebohne', author: 'Heiti Paves', license: 'CC BY 4.0', origin: commons('From_coffee_bean_to_instant_coffee_01.jpg') },
  },
  {
    kind: 'close', id: 'close-rasierer', about: 'closeup-rasierer', text: 'Zu welchem Gerät gehört das?', answer: 'Rasierapparat',
    options: ['Armbanduhr', 'Angelrolle', 'Rasierapparat', 'Küchenmixer'],
    fact: 'Der erste Trockenrasierer von 1915 brauchte keinen Strom. Man musste ihn aufziehen wie eine Uhr.',
    source: wiki('Trockenrasierer'),
    crops: [[0.5417, 0.3744, 0.1567], [0.4558, 0.3312, 0.3908]],
    picture: { file: 'rasierer', author: 'Colin / Wikimedia Commons', license: 'CC BY-SA 4.0', origin: commons('Philips_Series_7000_shaver_head.jpg') },
  },
  {
    kind: 'close', id: 'close-sonnenblume', about: 'closeup-sonnenblume', text: 'Was ist das, ganz aus der Nähe?', answer: 'Sonnenblume',
    options: ['Koralle', 'Sonnenblume', 'Löwenzahn', 'Ananas'],
    fact: 'Sie ist keine einzelne Blüte, sondern ein ganzer Strauß: Oft sind es mehr als tausend winzige Blüten.',
    source: 'https://www.livescience.com/40560-sunflower-photos.html',
    crops: [[0.3912, 0.4684, 0.156], [0.2742, 0.25, 0.39]],
    picture: { file: 'sonnenblume', author: 'George Chernilevsky', license: 'CC BY 4.0', origin: commons('Sunflower_head_2026_G1.jpg') },
  },
  {
    kind: 'close', id: 'close-wolle', about: 'closeup-wolle', text: 'Was leuchtet hier so bunt?', answer: 'Wollknäuel',
    options: ['Wollknäuel', 'Hängematte', 'Teppich', 'Zuckerwatte'],
    fact: 'Im 16. Jahrhundert war Stricken Männersache. Man lernte es sechs Jahre lang und strickte am Ende einen Teppich.',
    source: wiki('Stricken'),
    crops: [[0.346, 0.5086, 0.1563], [0.2028, 0.3208, 0.3907]],
    picture: { file: 'wolle', author: 'Lusi Lindwurm', license: 'CC BY-SA 4.0', origin: commons('Rainbow_yarn_for_knitting%2C_display_in_front_of_a_needlework_shop_in_Graz%2C_Austria%2C_GW23-100.jpg') },
  },
];
