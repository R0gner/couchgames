import type { YearQuestion } from '../types';

/** Photos to read like a detective: clothes, cars, hair, signs. Every year is the one the archive names on the page of the picture, looked at in December 2026. No year is readable in a picture, some are cropped for that. */
export const moreThen: YearQuestion[] = [
  // Before 1920
  {
    kind: 'year', id: 'year-then-kantine', text: 'Soldaten holen sich in ihrer Kaserne etwas zu trinken. Welches Jahr ist es?', year: 1898,
    fact: 'Über dem Regal steht „Grogk“ und gleich daneben „Gratulationskarten“. Die Geburtstagspost gab es also auch hier.',
    source: 'https://commons.wikimedia.org/wiki/File:Waldemar_Titzenthaler_Kantine_Kaserne_1898.jpg',
    picture: { file: 'kantine.webp', author: 'Waldemar Titzenthaler', license: 'Public domain', origin: 'https://commons.wikimedia.org/wiki/File:Waldemar_Titzenthaler_Kantine_Kaserne_1898.jpg' },
  },
  {
    kind: 'year', id: 'year-then-speisewagen', text: 'Ein Speisewagen wird auf Schienen durch Paris gezogen. Wann war das?', year: 1900,
    fact: 'Er blieb in Paris stehen. Man stieg ein, draußen zog gemalte Landschaft vorbei, und nach einer Stunde war man in Peking.',
    source: 'https://en.wikipedia.org/wiki/Trans-Siberian_Railway_Panorama',
    picture: { file: 'speisewagen.webp', author: 'Jules Beau', license: 'Public domain', origin: 'https://commons.wikimedia.org/wiki/File:Trans-siberian-carriage-expo-paris-1900.jpg' },
  },
  {
    kind: 'year', id: 'year-then-blumenwagen', text: 'Eine Karnevalskönigin fährt mit Schwänen durch Paris. In welchem Jahr?', year: 1903,
    fact: 'Die Schwäne ziehen nichts, und Pferde braucht der Wagen auch nicht. Er ist ein Elektroauto.',
    source: 'https://commons.wikimedia.org/wiki/File:Mi-Car%C3%AAme_1903_1.jpg',
    picture: { file: 'blumenwagen.webp', author: 'Jules Beau', license: 'Public domain', origin: 'https://commons.wikimedia.org/wiki/File:Mi-Car%C3%AAme_1903_1.jpg' },
  },
  {
    kind: 'year', id: 'year-then-schleuse', text: 'Der Schleusenwärter hier ist 84 Jahre alt. Aus welchem Jahr ist das Farbfoto?', year: 1909,
    fact: 'Es sind drei Fotos nacheinander, durch rotes, grünes und blaues Glas. Das Wasser floss dabei weiter, darum schillert es.',
    source: 'https://en.wikipedia.org/wiki/Sergey_Prokudin-Gorsky',
    picture: { file: 'schleuse.webp', author: 'Sergei Prokudin-Gorskii', license: 'Public domain', origin: 'https://commons.wikimedia.org/wiki/File:Pinkhus_Karlinskii._Eighty-four_years_(old)._Sixty-six_years_of_service._Supervisor_of_Chernigov_floodgate._-03900-03966v.jpg' },
  },
  {
    kind: 'year', id: 'year-then-trachten', text: 'Zwei Frauen aus der Bretagne neben ihrem Fischkorb. Wann wurden sie fotografiert?', year: 1909,
    fact: 'Später wurden die Hauben dort immer höher, jedes Jahr einen Zentimeter. Am Ende maßen sie mehr als 30.',
    source: 'https://fr.wikipedia.org/wiki/Coiffe_bigoudène',
    picture: { file: 'trachten.webp', author: 'Léon Gimpel', license: 'Public domain', origin: 'https://commons.wikimedia.org/wiki/File:Pont-l%27Abb%C3%A9_1909.jpg' },
  },
  {
    kind: 'year', id: 'year-then-rollschuhe-riesig', text: 'Rollschuhe mit Speichenrädern! In welchem Jahr stellte sich der junge Mann damit auf?', year: 1910,
    fact: 'Sie heißen Takypod und haben Pedale. Der Erfinder aus Schweden versprach, man sei damit so schnell wie mit dem Rad.',
    source: 'https://sv.wikipedia.org/wiki/Takypod',
    picture: { file: 'rollschuhe-riesig.webp', author: 'Bain News Service / Library of Congress', license: 'Public domain', origin: 'https://commons.wikimedia.org/wiki/File:Roller_skating,_Nov._8,_1910_LCCN2004676514.jpg' },
  },
  {
    kind: 'year', id: 'year-then-rollschuhbahn', text: 'Rollschuhlaufen mit Hut und langem Rock, hier in Barcelona. Welches Jahr war das?', year: 1912,
    fact: 'Die Bahn gehörte zu einem Vergnügungspark. Heute ist dort ein stiller Stadtpark mit einem Teich voller Seerosen.',
    source: 'https://ca.wikipedia.org/wiki/Turó_Park',
    picture: { file: 'rollschuhbahn.webp', author: 'Juandó', license: 'Public domain', origin: 'https://commons.wikimedia.org/wiki/File:Pista_de_patinatge_al_Tur%C3%B3_Park_1_-_1912.jpg' },
  },
  {
    kind: 'year', id: 'year-then-ostende', text: 'Badetag in Ostende an der Nordsee. In welchem Sommer kamen diese Leute ans Wasser?', year: 1913,
    fact: 'Das Häuschen ist eine Umkleide auf Rädern. Pferde zogen es ins Meer, dann ging es über die Treppe gleich ins Wasser.',
    source: 'https://en.wikipedia.org/wiki/Bathing_machine',
    picture: { file: 'ostende.webp', author: 'Bain News Service / Library of Congress', license: 'Public domain', origin: 'https://commons.wikimedia.org/wiki/File:Bather_posing_for_photo_-_Ostend_LCCN2014693159.jpg' },
  },
  // 1920 to 1949
  {
    kind: 'year', id: 'year-then-dauertanz', text: 'Diese Paare tanzen um die Wette, bis keiner mehr kann. Welches Jahr ist es?', year: 1923,
    fact: 'Ein paar Wochen vorher tanzte eine New Yorkerin 27 Stunden am Stück. Sie brauchte dafür sechs Männer.',
    source: 'https://en.wikipedia.org/wiki/Dance_marathon',
    picture: { file: 'dauertanz.webp', author: 'National Photo Company / Library of Congress', license: 'Public domain', origin: 'https://commons.wikimedia.org/wiki/File:Dance_marathon,_1923.jpg' },
  },
  {
    kind: 'year', id: 'year-then-studentinnen', text: 'Drei Studentinnen in der Uniform ihrer Berliner Hochschule. Wann war das?', year: 1928,
    fact: 'Selbstverständlich war das nicht: Erst zwanzig Jahre vorher durften in Preußen alle Frauen an die Universität.',
    source: 'https://de.wikipedia.org/wiki/Frauenstudium_im_deutschen_Sprachraum',
    picture: { file: 'studentinnen.webp', author: 'Spaarnestad Photo', license: 'Public domain', origin: 'https://commons.wikimedia.org/wiki/File:Drie_meisjesstudenten_gekleed_in_het_college-uniform_van_een_Hogeschool,_SFA022819489.jpg' },
  },
  {
    kind: 'year', id: 'year-then-oper', text: 'Autos und rote Busse vor der Oper in Stockholm. Aus welchem Jahr ist dieses Farbfoto?', year: 1934,
    fact: 'In Schweden fuhr man damals links. Das Lenkrad war bei den meisten Autos trotzdem auf der linken Seite.',
    source: 'https://en.wikipedia.org/wiki/Dagen_H',
    picture: { file: 'oper.webp', author: 'Gustaf Cronquist', license: 'Public domain', origin: 'https://commons.wikimedia.org/wiki/File:Gustaf_Adolfs_torg_1934.jpg' },
  },
  {
    kind: 'year', id: 'year-then-dauerwelle', text: 'Beim Friseur steht die Maschine für die Dauerwelle bereit. Welches Jahr ist es?', year: 1939,
    fact: 'Die ersten Kundinnen saßen sechs Stunden still. Ihre zwölf Wickler waren aus Messing, jeder fast ein Kilo schwer.',
    source: 'https://en.wikipedia.org/wiki/Perm_(hairstyle)',
    picture: { file: 'dauerwelle.webp', author: 'Werner Wångström', license: 'Public domain', origin: 'https://commons.wikimedia.org/wiki/File:Damfrisering_1939.jpg' },
  },
  {
    kind: 'year', id: 'year-then-bushaltestelle', text: 'Pendler in Amerika warten im Schnee auf den Bus. Wann wurde das fotografiert?', year: 1941,
    fact: 'Farbe war kostbar: Die Fotografen der Regierung machten rund 175.000 Bilder in Schwarz-Weiß und 1.600 in Farbe.',
    source: 'https://en.wikipedia.org/wiki/Farm_Security_Administration',
    picture: { file: 'bushaltestelle.webp', author: 'Jack Delano / Library of Congress', license: 'Public domain', origin: 'https://commons.wikimedia.org/wiki/File:Commuters,_who_have_just_come_off_the_train,_waiting_for_the_bus_to_go_home,_Lowell,_Mass._LCCN2017877351.jpg' },
  },
  {
    kind: 'year', id: 'year-then-avenue', text: 'Sommer in Detroit, der Stadt der Autos. Welches Jahr ist es?', year: 1942,
    fact: 'Im Februar war hier der letzte neue Wagen vom Band gelaufen. Seitdem bauten die Fabriken nur noch für den Krieg.',
    source: 'https://macsmotorcitygarage.com/the-year-in-cars-1942/',
    picture: { file: 'avenue.webp', author: 'Arthur S. Siegel / Library of Congress', license: 'Public domain', origin: 'https://commons.wikimedia.org/wiki/File:Woodward_Ave_Detroit_1942.jpg' },
  },
  {
    kind: 'year', id: 'year-then-mittagspause', text: 'Mittagspause bei der Eisenbahn in Iowa. In welchem Jahr saßen die Frauen hier?', year: 1943,
    fact: 'Links mit dem roten Kopftuch sitzt Marcella Hart, Mutter von drei Kindern. Sie putzte Dampflokomotiven.',
    source: 'https://flashbak.com/?p=361352',
    picture: { file: 'mittagspause.webp', author: 'Jack Delano / Library of Congress', license: 'Public domain', origin: 'https://commons.wikimedia.org/wiki/File:Women_workers_employed_as_wipers_in_the_roundhouse_having_lunch_in_their_rest_room,_C._&_N.W._R.R.,_Clinton,_Iowa_(LOC).jpg' },
  },
  {
    kind: 'year', id: 'year-then-rollschuhpaar', text: 'Volles Haus auf der Rollschuhbahn in Tennessee. Welches Jahr ist es?', year: 1945,
    fact: 'Die Stadt stand auf keiner Karte. Fast keiner der 75.000 Einwohner wusste, dass man hier an der Atombombe baute.',
    source: 'https://www.atlasobscura.com/articles/how-to-build-secret-nuclear-city',
    picture: { file: 'rollschuhpaar.webp', author: 'Ed Westcott / US Department of Energy', license: 'Public domain', origin: 'https://commons.wikimedia.org/wiki/File:Roller_Skating_Rink_1945_Oak_Ridge.jpg' },
  },
  {
    kind: 'year', id: 'year-then-lochkarten', text: 'Sie tippt Lochkarten für das Rote Kreuz in Genf. In welchem Jahr?', year: 1946,
    fact: 'So suchte man Vermisste und Gefangene. Eine Maschine sortierte 24.000 Karten in der Stunde.',
    source: 'https://en.wikipedia.org/wiki/International_Committee_of_the_Red_Cross_archives',
    picture: { file: 'lochkarten.webp', author: 'Willem van de Poll / Nationaal Archief', license: 'CC0', origin: 'https://commons.wikimedia.org/wiki/File:Ponstypiste_aan_het_werk,_Bestanddeelnr_254-2224.jpg' },
  },
];
