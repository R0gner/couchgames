import type { CloseQuestion } from '../types';

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;
const wiki = (page: string) => `https://de.wikipedia.org/wiki/${encodeURI(page)}`;

/** Something from everyday life, seen from very near. The page of the photo (origin) says what it is, the source proves the fact. */
export const closeups: CloseQuestion[] = [
  {
    kind: 'close', id: 'close-avocado', text: 'Was ist das, ganz aus der Nähe?', answer: 'Avocado',
    options: ['Avocado', 'Krokodilleder', 'Brombeere', 'Dattel'],
    fact: 'Botanisch ist sie eine Beere. Früher hieß sie auch Alligatorbirne.',
    source: wiki('Avocado'),
    picture: { file: 'avocado', author: 'Ivar Leidus', license: 'CC BY-SA 4.0', origin: commons('Avocado_Hass_-_single_and_halved.jpg') },
  },
  {
    kind: 'close', id: 'close-nagel', text: 'Was ist hier so nah vor der Kamera?', answer: 'Rostiger Nagel',
    options: ['Waffeleisen', 'Rostiger Nagel', 'Gullydeckel', 'Fleischklopfer'],
    fact: 'Nägel waren einst so teuer, dass Leute in Virginia beim Umzug ihr Haus anzündeten, um sie zu retten. Das wurde verboten.',
    source: 'https://en.wikipedia.org/wiki/Nail_(fastener)',
    picture: { file: 'nagel', author: 'Dietmar Rabich', license: 'CC BY-SA 4.0', origin: commons('Rostige_N%C3%A4gel_--_2021_--_4236.jpg') },
  },
  {
    kind: 'close', id: 'close-igel', text: 'Was sieht aus der Nähe so aus?', answer: 'Igel',
    options: ['Stachelschwein', 'Kaktus', 'Igel', 'Schuhbürste'],
    fact: 'Seine Stacheln sind hohle Haare. Bei der Geburt sind sie noch weich, zum Glück für die Mutter.',
    source: wiki('Igel'),
    picture: { file: 'igel', author: 'George Chernilevsky', license: 'Public domain', origin: commons('Erinaceus_roumanicus_2020_G2.jpg') },
  },
  {
    kind: 'close', id: 'close-waschmaschine', text: 'Was ist das, ganz aus der Nähe?', answer: 'Waschmaschine',
    options: ['Käsereibe', 'Nudelsieb', 'Duschkopf', 'Waschmaschine'],
    fact: 'Im Jahr 1949 gab es eine Waschmaschine, die mit Lochkarten gesteuert wurde.',
    source: wiki('Waschmaschine'),
    picture: { file: 'waschmaschine', author: 'Petar Milošević', license: 'CC BY-SA 4.0', origin: commons('Drum_of_a_washing_machine_%28Bosch_Maxx_WFO_2440%29.jpg') },
  },
  {
    kind: 'close', id: 'close-kokosnuss', text: 'Was haben wir hier unter der Lupe?', answer: 'Kokosnuss',
    options: ['Baumrinde', 'Kokosnuss', 'Fußmatte', 'Kiwi'],
    fact: 'Sie kann 100 Tage lang im Meer treiben, und danach wächst immer noch eine Palme aus ihr.',
    source: wiki('Kokospalme'),
    picture: { file: 'kokosnuss', author: 'Ivar Leidus', license: 'CC BY-SA 4.0', origin: commons('Coconuts_-_single_and_cracked_open.jpg') },
  },
  {
    kind: 'close', id: 'close-fueller', text: 'Zu welchem Ding gehört das?', answer: 'Füller',
    options: ['Taschenuhr', 'Schere', 'Füller', 'Taschenmesser'],
    fact: 'Den Füller gibt es schon lange: Zwei Reisende aus Holland sahen 1656 einen in Paris.',
    source: wiki('Füllfederhalter'),
    picture: { file: 'fueller', author: 'ElooKoN', license: 'CC BY-SA 4.0', origin: commons('Two-Tone_Fountain_Pen_Nib-Plum.jpg') },
  },
  {
    kind: 'close', id: 'close-schildkroete', text: 'Was ist das, ganz aus der Nähe?', answer: 'Schildkröte',
    options: ['Schildkröte', 'Muschel', 'Schneckenhaus', 'Kuhhorn'],
    fact: 'Die Schildkröte Timothy wurde etwa 160 Jahre alt. Erst 1926 merkte man: Er war ein Weibchen.',
    source: wiki('Timothy_(Schildkröte)'),
    picture: { file: 'schildkroete', author: 'Charles J. Sharp', license: 'CC BY-SA 4.0', origin: commons('Tunisian_tortoise_%28Testudo_graeca_nabeulensis%29_male_Cap_Bon_2.jpg') },
  },
  {
    kind: 'close', id: 'close-feuerwehrschlauch', text: 'Was sieht aus der Nähe so aus?', answer: 'Feuerwehrschlauch',
    options: ['Lauch', 'Schilf', 'Bambus', 'Feuerwehrschlauch'],
    fact: 'Ein Maler machte ihn bekannt: Jan van der Heyden war auch Brandmeister und baute ab 1673 Schläuche für die Feuerwehr.',
    source: wiki('Feuerwehrschlauch'),
    picture: { file: 'feuerwehrschlauch', author: 'CEphoto, Uwe Aranas', license: 'CC BY-SA 3.0', origin: commons('Cologne_Germany_Hose-Coil-01.jpg') },
  },
  {
    kind: 'close', id: 'close-kaffeebohne', text: 'Was haben wir hier unter dem Mikroskop?', answer: 'Kaffeebohne',
    options: ['Brotkruste', 'Kaffeebohne', 'Dattelkern', 'Walnuss'],
    fact: 'Eine Bohne ist sie gar nicht, sondern der Kern einer roten Frucht. Die heißt Kaffeekirsche.',
    source: wiki('Kaffeebohne'),
    picture: { file: 'kaffeebohne', author: 'Heiti Paves', license: 'CC BY 4.0', origin: commons('From_coffee_bean_to_instant_coffee_01.jpg') },
  },
  {
    kind: 'close', id: 'close-rasierer', text: 'Zu welchem Gerät gehört das?', answer: 'Rasierapparat',
    options: ['Armbanduhr', 'Angelrolle', 'Rasierapparat', 'Küchenmixer'],
    fact: 'Der erste Trockenrasierer von 1915 brauchte keinen Strom. Man musste ihn aufziehen wie eine Uhr.',
    source: wiki('Trockenrasierer'),
    picture: { file: 'rasierer', author: 'Colin / Wikimedia Commons', license: 'CC BY-SA 4.0', origin: commons('Philips_Series_7000_shaver_head.jpg') },
  },
  {
    kind: 'close', id: 'close-sonnenblume', text: 'Was ist das, ganz aus der Nähe?', answer: 'Sonnenblume',
    options: ['Koralle', 'Sonnenblume', 'Löwenzahn', 'Ananas'],
    fact: 'Sie ist keine einzelne Blüte, sondern ein ganzer Strauß: Oft sind es mehr als tausend winzige Blüten.',
    source: 'https://www.livescience.com/40560-sunflower-photos.html',
    picture: { file: 'sonnenblume', author: 'George Chernilevsky', license: 'CC BY 4.0', origin: commons('Sunflower_head_2026_G1.jpg') },
  },
  {
    kind: 'close', id: 'close-wolle', text: 'Was leuchtet hier so bunt?', answer: 'Wollknäuel',
    options: ['Wollknäuel', 'Hängematte', 'Teppich', 'Zuckerwatte'],
    fact: 'Im 16. Jahrhundert war Stricken Männersache. Man lernte es sechs Jahre lang und strickte am Ende einen Teppich.',
    source: wiki('Stricken'),
    picture: { file: 'wolle', author: 'Lusi Lindwurm', license: 'CC BY-SA 4.0', origin: commons('Rainbow_yarn_for_knitting%2C_display_in_front_of_a_needlework_shop_in_Graz%2C_Austria%2C_GW23-100.jpg') },
  },
];
