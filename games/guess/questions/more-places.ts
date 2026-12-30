import type { PlaceQuestion } from '../types';

/** More photos: where was it? Pictures are scaled down, some are cropped. */
export const morePlaces: PlaceQuestion[] = [
  {
    kind: 'place', id: 'place-akropolis', text: 'Wo stehen diese alten Tempel?', lat: 37.972, lon: 23.727, name: 'Akropolis, Athen',
    fact: '1687 lag im großen Tempel Schießpulver. Es flog in die Luft und beschädigte ihn schwer.',
    source: 'https://de.wikipedia.org/wiki/Akropolis_(Athen)',
    picture: { file: 'akropolis.webp', author: 'A.Savin', license: 'CC BY-SA 3.0', origin: 'https://commons.wikimedia.org/wiki/File:Attica_06-13_Athens_50_View_from_Philopappos_-_Acropolis_Hill.jpg' },
  },
  {
    kind: 'place', id: 'place-sagrada-familia', text: 'Wo steht diese Kirche?', lat: 41.4036, lon: 2.1744, name: 'Sagrada Família, Barcelona',
    fact: 'Gebaut wird seit 1882. Der Architekt Gaudí sagte dazu nur: „Mein Kunde hat keine Eile.“',
    source: 'https://de.wikipedia.org/wiki/Sagrada_Família',
    picture: { file: 'sagrada-familia.webp', author: 'C messier', license: 'CC BY-SA 4.0', origin: 'https://commons.wikimedia.org/wiki/File:%CE%A3%CE%B1%CE%B3%CF%81%CE%AC%CE%B4%CE%B1_%CE%A6%CE%B1%CE%BC%CE%AF%CE%BB%CE%B9%CE%B1_2941.jpg' },
  },
  {
    kind: 'place', id: 'place-karlsbruecke', text: 'Wo führt diese alte Brücke über den Fluss?', lat: 50.0864, lon: 14.4119, name: 'Karlsbrücke, Prag',
    fact: 'Es heißt, der Mörtel sei mit Eiern angerührt worden. Darüber streiten sich die Forscher noch heute.',
    source: 'https://de.wikipedia.org/wiki/Karlsbrücke',
    picture: { file: 'karlsbruecke.webp', author: 'Diego Delso', license: 'CC BY-SA 4.0', origin: 'https://commons.wikimedia.org/wiki/File:Puente_Carlos,_Praga,_Rep%C3%BAblica_Checa,_2022-07-02,_DD_234-236_HDR.jpg' },
  },
  {
    kind: 'place', id: 'place-matterhorn', text: 'Wo steht dieser Berg?', lat: 45.9764, lon: 7.6586, name: 'Matterhorn, Schweiz',
    fact: 'Er soll der Schokolade Toblerone ihre Form gegeben haben.',
    source: 'https://de.wikipedia.org/wiki/Matterhorn',
    picture: { file: 'matterhorn.webp', author: 'Andrew Bossi', license: 'CC BY-SA 2.5', origin: 'https://commons.wikimedia.org/wiki/File:3818_-_Riffelberg_-_Matterhorn_viewed_from_Gornergratbahn.JPG' },
  },
  {
    kind: 'place', id: 'place-victoriafaelle', text: 'Wo ist dieser Wasserfall?', lat: -17.9245, lon: 25.855, name: 'Victoriafälle, Sambia und Simbabwe',
    fact: 'Die Einheimischen nennen ihn „donnernder Rauch“. Den Sprühnebel sieht man noch 30 Kilometer weit.',
    source: 'https://de.wikipedia.org/wiki/Victoriafälle',
    picture: { file: 'victoriafaelle.webp', author: 'Diego Delso', license: 'CC BY-SA 4.0', origin: 'https://commons.wikimedia.org/wiki/File:Cataratas_Victoria,_Zambia-Zimbabue,_2018-07-27,_DD_06.jpg' },
  },
  {
    kind: 'place', id: 'place-grand-canyon', text: 'Wo ist diese Schlucht?', lat: 36.1, lon: -112.1, name: 'Grand Canyon, USA',
    fact: 'Sie ist etwa 450 Kilometer lang und bis zu 1800 Meter tief.',
    source: 'https://de.wikipedia.org/wiki/Grand_Canyon',
    picture: { file: 'grand-canyon.webp', author: 'Alexander Migl', license: 'CC BY-SA 4.0', origin: 'https://commons.wikimedia.org/wiki/File:Grand_Canyon_South_Rim_Trail_P4140464.jpg' },
  },
  {
    kind: 'place', id: 'place-budapest', text: 'Wo steht dieses Parlament am Fluss?', lat: 47.5068, lon: 19.0456, name: 'Parlament an der Donau, Budapest',
    fact: 'Der Bau ist genau 96 Meter hoch. Das erinnert an das Jahr 896, als die Ungarn ins Land kamen.',
    source: 'https://en.wikipedia.org/wiki/Hungarian_Parliament_Building',
    picture: { file: 'budapest.webp', author: 'Gabinho', license: 'CC BY-SA 4.0', origin: 'https://commons.wikimedia.org/wiki/File:Parliament_of_Hungary_November_2017.jpg' },
  },
  {
    kind: 'place', id: 'place-borobudur', text: 'Wo steht dieser riesige Tempel?', lat: -7.6075, lon: 110.2042, name: 'Borobudur, Java, Indonesien',
    fact: 'Jahrhundertelang lag er vergessen unter Vulkanasche und Urwald, bis er 1814 wieder entdeckt wurde.',
    source: 'https://de.wikipedia.org/wiki/Borobudur',
    picture: { file: 'borobudur.webp', author: 'Gunawan Kartapranata', license: 'Public domain', origin: 'https://commons.wikimedia.org/wiki/File:Borobudur-Nothwest-view.jpg' },
  },
  {
    kind: 'place', id: 'place-geirangerfjord', text: 'Wo fahren Schiffe zwischen solchen Bergen?', lat: 62.1015, lon: 7.094, name: 'Geirangerfjord, Norwegen',
    fact: 'Ein Wasserfall heißt hier „Die sieben Schwestern“, ein anderer „Freier“.',
    source: 'https://de.wikipedia.org/wiki/Geirangerfjord',
    picture: { file: 'geirangerfjord.webp', author: 'Andreas Trepte', license: 'CC BY-SA 2.5', origin: 'https://commons.wikimedia.org/wiki/File:Geirangerfjord_.jpg' },
  },
  {
    kind: 'place', id: 'place-burg-eltz', text: 'Wo steht diese Burg?', lat: 50.205, lon: 7.3367, name: 'Burg Eltz, bei der Mosel',
    fact: 'Sie war auf dem alten 500-Mark-Schein zu sehen und wurde nie gewaltsam erobert.',
    source: 'https://de.wikipedia.org/wiki/Burg_Eltz',
    picture: { file: 'burg-eltz.webp', author: 'kaʁstn Disk / Cat', license: 'CC BY-SA 3.0 de', origin: 'https://commons.wikimedia.org/wiki/File:Wierschem,_Burg_Eltz,_2012-08_CN-01.jpg' },
  },
  {
    kind: 'place', id: 'place-edinburgh', text: 'Wo steht diese Burg über der Stadt?', lat: 55.9486, lon: -3.2008, name: 'Edinburgh Castle, Schottland',
    fact: 'Hier wird jeden Tag außer sonntags um Punkt 13 Uhr eine Kanone abgefeuert.',
    source: 'https://de.wikipedia.org/wiki/Edinburgh_Castle',
    picture: { file: 'edinburgh.webp', author: 'oskar karlin', license: 'CC BY-SA 2.0', origin: 'https://commons.wikimedia.org/wiki/File:Edinburgh_Castle_A255786_037.jpg' },
  },
  {
    kind: 'place', id: 'place-plitvice', text: 'Wo fließt dieses Wasser von See zu See?', lat: 44.8806, lon: 15.6161, name: 'Plitvicer Seen, Kroatien',
    fact: 'Hier wurden Szenen für „Der Schatz im Silbersee“ gedreht, mit Winnetou.',
    source: 'https://de.wikipedia.org/wiki/Nationalpark_Plitvicer_Seen',
    picture: { file: 'plitvice.webp', author: 'Николай Максимович', license: 'CC BY 3.0', origin: 'https://commons.wikimedia.org/wiki/File:Plitvice_Lakes_National_Park,Croatia._%D0%9F%D0%BB%D0%B8%D1%82%D0%B2%D0%B8%D1%86%D0%BA%D0%B8%D0%B5_%D0%BE%D0%B7%D1%91%D1%80%D0%B0,_%D0%A5%D0%BE%D1%80%D0%B2%D0%B0%D1%82%D0%B8%D1%8F_-_panoramio.jpg' },
  },
  {
    kind: 'place', id: 'place-yellowstone', text: 'Wo ist diese heiße Quelle?', lat: 44.525, lon: -110.8382, name: 'Grand Prismatic Spring, Yellowstone, USA',
    fact: 'Die bunten Farben kommen von winzigen Bakterien. Das Wasser ist 71 Grad heiß.',
    source: 'https://de.wikipedia.org/wiki/Grand_Prismatic_Spring',
    picture: { file: 'yellowstone.webp', author: 'Carsten Steger', license: 'CC BY-SA 4.0', origin: 'https://commons.wikimedia.org/wiki/File:Aerial_image_of_Grand_Prismatic_Spring_(view_from_the_south).jpg' },
  },
  {
    kind: 'place', id: 'place-sanssouci', text: 'Wo steht dieses Schloss?', lat: 52.4042, lon: 13.0384, name: 'Schloss Sanssouci, Potsdam',
    fact: 'Auf das Grab von Friedrich dem Großen legen die Besucher Kartoffeln.',
    source: 'https://de.wikipedia.org/wiki/Schloss_Sanssouci',
    picture: { file: 'sanssouci.webp', author: 'Yuropoulos', license: 'CC BY-SA 4.0', origin: 'https://commons.wikimedia.org/wiki/File:Reflection_of_Sanssouci_Palace.jpg' },
  },
  {
    kind: 'place', id: 'place-giants-causeway', text: 'Wo ist die Küste aus solchen Steinen gebaut?', lat: 55.2408, lon: -6.5117, name: 'Giant’s Causeway, Nordirland',
    fact: 'Rund 40.000 Säulen aus Basalt. Die Sage meint, ein Riese habe sich hier einen Weg gebaut.',
    source: 'https://de.wikipedia.org/wiki/Giant’s_Causeway',
    picture: { file: 'giants-causeway.webp', author: 'code poet', license: 'CC BY-SA 2.0', origin: 'https://commons.wikimedia.org/wiki/File:Causeway-code_poet-4.jpg' },
  },
];
