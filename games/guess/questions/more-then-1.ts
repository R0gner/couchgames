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
  // The Channel, 25 July: https://en.wikipedia.org/wiki/Louis_Blériot
  {
    kind: 'year', id: 'year-then-ballons', text: 'In Paris wird alles ausgestellt, was fliegen kann. Welches Jahr schreibt man?', year: 1909,
    fact: 'Zwei Monate vorher war zum ersten Mal ein Flugzeug über den Ärmelkanal geflogen. Jetzt kamen 100.000 Neugierige.',
    source: 'https://en.wikipedia.org/wiki/Paris_Air_Show',
    picture: { file: 'ballons.webp', author: 'Léon Gimpel', license: 'Public domain', origin: 'https://commons.wikimedia.org/wiki/File:LeonGimpelGrandPalais.jpg' },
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
    kind: 'year', id: 'year-then-dauertanz', text: 'Diese Paare tanzen um die Wette, bis keiner mehr kann. Wann war das?', year: 1923,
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
    kind: 'year', id: 'year-then-dauerwelle', text: 'Beim Friseur steht die Maschine für die Dauerwelle bereit. Wann sah es dort so aus?', year: 1939,
    fact: 'Die ersten Kundinnen saßen sechs Stunden still. Ihre zwölf Wickler waren aus Messing, jeder fast ein Kilo schwer.',
    source: 'https://en.wikipedia.org/wiki/Perm_(hairstyle)',
    picture: { file: 'dauerwelle.webp', author: 'Werner Wångström', license: 'Public domain', origin: 'https://commons.wikimedia.org/wiki/File:Damfrisering_1939.jpg' },
  },
  {
    kind: 'year', id: 'year-then-trachtenzug', text: 'Ein Umzug in Tracht durch Zürich. In welchem Sommer standen die Leute hier am Rand?', year: 1939,
    fact: 'In der Stadt war Landesausstellung. Dort fuhren 705.000 Leute im Boot auf einem Bach, mitten durch die Hallen.',
    source: 'https://de.wikipedia.org/wiki/Schweizerische_Landesausstellung_1939',
    picture: { file: 'trachtenzug.webp', author: 'Leo Wehrli', license: 'CC BY-SA 4.0', origin: 'https://commons.wikimedia.org/wiki/File:ETH-BIB-Luzerner-Aufmarsch_30.VII.1939,_Landesausstellung_Z%C3%BCrich-Dia_247-12133.tif' },
  },
  {
    kind: 'year', id: 'year-then-bushaltestelle', text: 'Pendler in Amerika warten im Schnee auf den Bus. Wann wurde das fotografiert?', year: 1941,
    fact: 'Farbe war kostbar: Die Fotografen der Regierung machten rund 175.000 Bilder in Schwarz-Weiß und 1.600 in Farbe.',
    source: 'https://en.wikipedia.org/wiki/Farm_Security_Administration',
    picture: { file: 'bushaltestelle.webp', author: 'Jack Delano / Library of Congress', license: 'Public domain', origin: 'https://commons.wikimedia.org/wiki/File:Commuters,_who_have_just_come_off_the_train,_waiting_for_the_bus_to_go_home,_Lowell,_Mass._LCCN2017877351.jpg' },
  },
  {
    kind: 'year', id: 'year-then-avenue', text: 'Sommer in Detroit, der Stadt der Autos. Aus welchem Jahr ist das Farbfoto?', year: 1942,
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
    kind: 'year', id: 'year-then-rollschuhpaar', text: 'Zu zweit über die Rollschuhbahn in Tennessee. In welchem Jahr liefen die beiden hier?', year: 1945,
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
  // rationing into the 1950s: https://tulli.fi/en/about-us/customs-museum/history-of-finnish-customs/wars-and-times-of-crises
  {
    kind: 'year', id: 'year-then-selbstbedienung', text: 'Einkaufen mit Korb und ohne Verkäufer. Welches Jahr ist es hier in Finnland?', year: 1948,
    fact: 'Vor der Schokolade stecken zwei Schilder: „mit Karte“ und „ohne Karte“. Es gab noch Lebensmittelmarken.',
    source: 'https://commons.wikimedia.org/wiki/File:Self_service_store_1948_(JOKAUAS2_409-1).tif',
    picture: { file: 'selbstbedienung.webp', author: 'U. A. Saarinen', license: 'CC BY 4.0', origin: 'https://commons.wikimedia.org/wiki/File:Self_service_store_1948_(JOKAUAS2_409-1).tif' },
  },
  // 1950 to 1969
  {
    kind: 'year', id: 'year-then-schreibkurs', text: 'Drei Damen an der Schreibmaschine, hier in Stockholm. Wann saßen sie da?', year: 1952,
    fact: 'Sie tippen nur zum Schein. Die drei sind Models, und das Kaufhaus zeigte so, was man im Büro trägt.',
    source: 'https://commons.wikimedia.org/wiki/File:Modellerna_visar_passande_kl%C3%A4desplagg_f%C3%B6r_kontoristen,_februari_1952._Tre_kvinnor_skriver_p%C3%A5_maskin_-_Nordiska_museet_-_NMA.0043609.jpg',
    picture: { file: 'schreibkurs.webp', author: 'Nordiska museet', license: 'CC BY 4.0', origin: 'https://commons.wikimedia.org/wiki/File:Modellerna_visar_passande_kl%C3%A4desplagg_f%C3%B6r_kontoristen,_februari_1952._Tre_kvinnor_skriver_p%C3%A5_maskin_-_Nordiska_museet_-_NMA.0043609.jpg' },
  },
  {
    kind: 'year', id: 'year-then-skizug', text: 'Skifahrer stehen im Wienerwald hinter dem Zaun, ihr Zug ist da. In welchem Jahr?', year: 1956,
    fact: 'Seit fünf Jahren hielt hier eigentlich kein Personenzug mehr. Für ein Skirennen rollten an zwei Tagen 40 Wagen an.',
    source: 'https://commons.wikimedia.org/wiki/File:Bhf._Kaltenleutgeben_Schifahrermenge_1956.jpg',
    picture: { file: 'skizug.webp', author: 'Josef Moser', license: 'CC BY-SA 4.0', origin: 'https://commons.wikimedia.org/wiki/File:Bhf._Kaltenleutgeben_Schifahrermenge_1956.jpg' },
  },
  {
    kind: 'year', id: 'year-then-einkaufsstrasse', text: 'Heute ist Sommerschlussverkauf in Kiel. Aus welchem Jahr ist das Foto?', year: 1957,
    fact: 'Billig wurde es nicht, wann das Kaufhaus wollte. Die zwei Wochen im Sommer schrieb der Staat vor, und zwar bis 2004.',
    source: 'https://de.wikipedia.org/wiki/Schlussverkauf',
    picture: { file: 'einkaufsstrasse.webp', author: 'Friedrich Magnussen / Stadtarchiv Kiel', license: 'CC BY-SA 3.0 de', origin: 'https://commons.wikimedia.org/wiki/File:Sommerschlussverkauf_(SSV)_(Kiel_13.479).jpg' },
  },
  {
    kind: 'year', id: 'year-then-reifen', text: 'Mit Tracht und Reifen am Hafen von Volendam in Holland. Wann kreisten hier die Hüften?', year: 1958,
    fact: 'Das Hüftenschwingen war damals ein Wettkampf. Wer in Holland gewann, durfte sich Reifenkönigin nennen.',
    source: 'https://nl.wikipedia.org/wiki/Hoelahoep',
    picture: { file: 'reifen.webp', author: 'Harry Pot / Anefo', license: 'CC0', origin: 'https://commons.wikimedia.org/wiki/File:Hoelahoep_rage_in_Volendam,_Bestanddeelnr_909-9349.jpg' },
  },
  {
    kind: 'year', id: 'year-then-perueckenkoepfe', text: 'Eine angehende Friseurin kommt in Den Haag zur Schule. Wann war das?', year: 1960,
    fact: 'Die drei Köpfe sind ihre Übungskundinnen. Und das sieht man dem Foto nicht an: Es war ein 29. Februar.',
    source: 'https://commons.wikimedia.org/wiki/File:Opening_van_de_eerste_kappersdagschool_aan_de_Prinses_Mariekestraat_te_Den_Haag_,_Bestanddeelnr_911-0575.jpg',
    picture: { file: 'perueckenkoepfe.webp', author: 'Harry Pot / Anefo', license: 'CC0', origin: 'https://commons.wikimedia.org/wiki/File:Opening_van_de_eerste_kappersdagschool_aan_de_Prinses_Mariekestraat_te_Den_Haag_,_Bestanddeelnr_911-0575.jpg' },
  },
  {
    kind: 'year', id: 'year-then-twist', text: 'Eine Meisterschaft im Twist in Amsterdam. In welchem Jahr ging es hier um den Sieg?', year: 1962,
    fact: 'Das Lied dazu, „The Twist“, war in Amerika zweimal auf Platz eins, mit über einem Jahr Pause dazwischen.',
    source: 'https://en.wikipedia.org/wiki/The_Twist_(song)',
    picture: { file: 'twist.webp', author: 'Wim van Rossem / Anefo', license: 'CC0', origin: 'https://commons.wikimedia.org/wiki/File:Nationale_Twistkampioenschappen_in_Krasnapolski_Amsterdam,_Bestanddeelnr_913-5712.jpg' },
  },
  {
    kind: 'year', id: 'year-then-teddys', text: 'Zwei Damen haben auf einer Hausfrauenmesse gut eingekauft. In welchem Jahr?', year: 1963,
    fact: 'Die Dame mit dem Papierhut war Politikerin: Ida Hinz, stellvertretende Stadtpräsidentin von Kiel.',
    source: 'https://commons.wikimedia.org/wiki/File:5._Hauswirtschftliche_Landesausstellung_des_Deutschen_Hausfrauenbundes_(Kiel_30.251).jpg',
    picture: { file: 'teddys.webp', author: 'Friedrich Magnussen / Stadtarchiv Kiel', license: 'CC BY-SA 3.0 de', origin: 'https://commons.wikimedia.org/wiki/File:5._Hauswirtschftliche_Landesausstellung_des_Deutschen_Hausfrauenbundes_(Kiel_30.251).jpg' },
  },
  // The lamp, and that the first ones were in the cars of doctors: https://www.wftw.nl/semafoon.html
  {
    kind: 'year', id: 'year-then-piepser', text: 'Ein Arzt in Holland hat etwas ganz Neues im Auto. Welches Jahr ist es?', year: 1964,
    fact: 'Es ist ein Piepser, groß wie ein Köfferchen. Leuchtete die Lampe, musste der Arzt das nächste Telefon suchen.',
    source: 'https://nl.wikipedia.org/wiki/Semafoon',
    picture: { file: 'piepser.webp', author: 'Eric Koch / Anefo', license: 'CC0', origin: 'https://commons.wikimedia.org/wiki/File:Introductie_van_de_semafoon_(1964).jpg' },
  },
  {
    kind: 'year', id: 'year-then-fuenf-jungs', text: 'Diese fünf haben gerade einen Band-Wettbewerb in Kiel gewonnen. In welchem Jahr?', year: 1965,
    fact: 'Auf der Wand hinter ihnen steht „Yeah!“. Die Beatles sangen das sogar auf Deutsch: „Sie liebt dich, yeah, yeah, yeah“.',
    source: 'https://en.wikipedia.org/wiki/Sie_liebt_dich',
    picture: { file: 'fuenf-jungs.webp', author: 'Friedrich Magnussen / Stadtarchiv Kiel', license: 'CC BY-SA 3.0 de', origin: 'https://commons.wikimedia.org/wiki/File:Musikband_%22The_Five_Beats%22_(Kiel_34.630).jpg' },
  },
  {
    kind: 'year', id: 'year-then-rolltreppe', text: 'Mit der Rolltreppe durch ein Pariser Kaufhaus. Wann stand der Fotograf hier?', year: 1965,
    fact: 'So gelassen war man nicht immer. Als Harrods in London 1898 so eine Treppe bekam, gab es oben Weinbrand für die Nerven.',
    source: 'https://en.wikipedia.org/wiki/Harrods',
    picture: { file: 'rolltreppe.webp', author: 'Willem van de Poll / Nationaal Archief', license: 'CC0', origin: 'https://commons.wikimedia.org/wiki/File:Op_de_roltrap_van_een_groot_warenhuis,_Bestanddeelnr_254-0506.jpg' },
  },
  {
    kind: 'year', id: 'year-then-zettel', text: 'Im Auto liegt ein Brief an die Polizei. In welchem Jahr parkte es so in Kiel?', year: 1966,
    fact: 'Da steht: „Sehr geehrter Herr Wachtmeister! Der Wagen steht richtig, das Schild steht falsch!“',
    source: 'https://commons.wikimedia.org/wiki/File:Selbstgeschriebenes_Schild_eines_Parkers_am_Auto_(Kiel_39.011).jpg',
    picture: { file: 'zettel.webp', author: 'Friedrich Magnussen / Stadtarchiv Kiel', license: 'CC BY-SA 3.0 de', origin: 'https://commons.wikimedia.org/wiki/File:Selbstgeschriebenes_Schild_eines_Parkers_am_Auto_(Kiel_39.011).jpg' },
  },
  {
    kind: 'year', id: 'year-then-farbfernseher', text: 'Zwei Herren stehen im Kaufhaus vor dem Neuesten vom Neuen. Wann war das?', year: 1967,
    fact: 'Die Preise kann man lesen: 385 Mark für Schwarz-Weiß und 1790 Mark für Farbe.',
    source: 'https://commons.wikimedia.org/wiki/File:Karstadt_pr%C3%A4sentiert_erste_Farbfernsehger%C3%A4te_(Kiel_19.077).jpg',
    picture: { file: 'farbfernseher.webp', author: 'Friedrich Magnussen / Stadtarchiv Kiel', license: 'CC BY-SA 3.0 de', origin: 'https://commons.wikimedia.org/wiki/File:Karstadt_pr%C3%A4sentiert_erste_Farbfernsehger%C3%A4te_(Kiel_19.077).jpg' },
  },
  {
    kind: 'year', id: 'year-then-kinderwagen', text: 'Eine Messe nur für Kinderwagen. In welchem Jahr waren diese hier das Neueste?', year: 1967,
    fact: 'Im selben Jahr baute man in England die ersten Buggys zum Zusammenklappen. Der Erfinder war Flugzeugkonstrukteur.',
    source: 'https://de.wikipedia.org/wiki/Kinderwagen',
    picture: { file: 'kinderwagen.webp', author: 'Friedrich Magnussen / Stadtarchiv Kiel', license: 'CC BY-SA 3.0 de', origin: 'https://commons.wikimedia.org/wiki/File:Kinderwagen-Mustermesse_(Kiel_41.492).jpg' },
  },
  {
    kind: 'year', id: 'year-then-schuelerlotsin', text: 'Eine Schülerlotsin bringt die Kleinen über die Straße. Wann war das?', year: 1968,
    fact: 'Die Verkehrswacht zählte nach: Wo Lotsen standen, gab es in Deutschland in 60 Jahren keinen tödlichen Unfall.',
    source: 'https://de.wikipedia.org/wiki/Schülerlotse',
    picture: { file: 'schuelerlotsin.webp', author: 'Friedrich Magnussen / Stadtarchiv Kiel', license: 'CC BY-SA 3.0 de', origin: 'https://commons.wikimedia.org/wiki/File:Sch%C3%BClerlotsinnen_geleiten_ABC-Sch%C3%BCtzen_der_Schule_am_Sonderburger_Platz_%C3%BCber_die_Holtenauer_Stra%C3%9Fe_(Kiel_42.539).jpg' },
  },
  // 1970 to 1989
  {
    kind: 'year', id: 'year-then-stewardessen', text: 'Vier Stewardessen in Neuseeland führen ihre neue Uniform vor. Wann war das?', year: 1970,
    fact: 'Die Uniform hatte den Spitznamen „Lollipop“. Sie sollte junge Leute ins Flugzeug locken.',
    source: 'https://nzfashionmuseum.org.nz/n/nac-lollipop-uniform',
    picture: { file: 'stewardessen.webp', author: 'Archives New Zealand', license: 'CC BY-SA 2.0', origin: 'https://commons.wikimedia.org/wiki/File:Air_Hostess_Uniform_1970_Lollipop_003_(9626670334).jpg' },
  },
  {
    kind: 'year', id: 'year-then-weihnachtsmann', text: 'Der Weihnachtsmann kommt heute mit dem Hubschrauber. In welchem Jahr?', year: 1970,
    fact: 'Hinter dem Bart steckt Arnim Dahl, ein berühmter Stuntman. Er hat sich im Leben über hundert Knochen gebrochen.',
    source: 'https://de.wikipedia.org/wiki/Arnim_Dahl',
    picture: { file: 'weihnachtsmann.webp', author: 'Friedrich Magnussen / Stadtarchiv Kiel', license: 'CC BY-SA 3.0 de', origin: 'https://commons.wikimedia.org/wiki/File:Er%C3%B6ffnung_der_Texaco-Tankstelle_an_der_Adelheidstra%C3%9Fe_13-19_mit_Arnim_Dahl_(Kiel_47.813).jpg' },
  },
  {
    kind: 'year', id: 'year-then-elefanten', text: 'Elefanten marschieren durch Kiel, und die Autos müssen warten. Wann war das?', year: 1970,
    fact: 'Zwanzig waren es, alle vom Zirkus. Ganz vorne hält sich der zweite mit dem Rüssel am Schwanz des ersten fest.',
    source: 'https://commons.wikimedia.org/wiki/File:Die_20_Elefanten_des_Cirkus_Althoff_marschieren_auf_dem_Westring_(Kiel_47.479).jpg',
    picture: { file: 'elefanten.webp', author: 'Friedrich Magnussen / Stadtarchiv Kiel', license: 'CC BY-SA 3.0 de', origin: 'https://commons.wikimedia.org/wiki/File:Die_20_Elefanten_des_Cirkus_Althoff_marschieren_auf_dem_Westring_(Kiel_47.479).jpg' },
  },
  {
    kind: 'year', id: 'year-then-wohnschau', text: 'So sollten wir einmal wohnen. In welchem Jahr zeigte eine Sparkasse dieses Modell?', year: 1970,
    fact: 'Die Ausstellung hieß „Wohnen im Jahre 2000“. Hinten sieht man noch den Schalter, an dem man fremdes Geld bekam.',
    source: 'https://commons.wikimedia.org/wiki/File:Ausstellung_der_Landesbausparkasse_%22Wohnen_im_Jahre_2000%22_in_der_Kieler_Spar-_und_Leihkasse_(Kiel_46.558).jpg',
    picture: { file: 'wohnschau.webp', author: 'Friedrich Magnussen / Stadtarchiv Kiel', license: 'CC BY-SA 3.0 de', origin: 'https://commons.wikimedia.org/wiki/File:Ausstellung_der_Landesbausparkasse_%22Wohnen_im_Jahre_2000%22_in_der_Kieler_Spar-_und_Leihkasse_(Kiel_46.558).jpg' },
  },
  {
    kind: 'year', id: 'year-then-schaufensterpuppen', text: 'Ein Herr schaut kurz ins Schaufenster und geht lieber weiter. Wann kam er hier vorbei?', year: 1972,
    fact: 'In der Scheibe spiegelt sich eine Straßenbahn. In Kiel, wo das Foto entstand, fuhr die letzte 1985.',
    source: 'https://de.wikipedia.org/wiki/Straßenbahn_Kiel',
    picture: { file: 'schaufensterpuppen.webp', author: 'Friedrich Magnussen / Stadtarchiv Kiel', license: 'CC BY-SA 3.0 de', origin: 'https://commons.wikimedia.org/wiki/File:Schaufensterpuppen_im_Kaufhaus_DEFAKA_an_der_Holstenstra%C3%9Fe_(Kiel_54.011).jpg' },
  },
  {
    kind: 'year', id: 'year-then-ladenschilder', text: 'In Holland hängen plötzlich Schilder im Supermarkt. Welches Jahr ist es?', year: 1973,
    fact: 'Auf Deutsch: „Bleiben Sie normal. Kaufen Sie, was Sie immer kaufen.“ In der Ölkrise wurde nämlich gehamstert.',
    source: 'https://nl.wikipedia.org/wiki/Oliecrisis_van_1973',
    picture: { file: 'ladenschilder.webp', author: 'Rob Croes / Anefo', license: 'CC0', origin: 'https://commons.wikimedia.org/wiki/File:De_borden_boven_de_winkelpaden,_Bestanddeelnr_926-8842.jpg' },
  },
  // also: https://de.wikipedia.org/wiki/Daktari
  {
    kind: 'year', id: 'year-then-affe', text: 'Hoher Besuch bei einer Zeitung in Kiel. Welches Jahr ist es?', year: 1973,
    fact: 'Die Schimpansin heißt Judy und war ein Fernsehstar. Man kannte sie aus „Daktari“, wo auch Clarence mitspielte, der schielende Löwe.',
    source: 'https://commons.wikimedia.org/wiki/File:Affe_Judy_bei_den_Kieler_Nachrichten_(Kiel_55.665).jpg',
    picture: { file: 'affe.webp', author: 'Friedrich Magnussen / Stadtarchiv Kiel', license: 'CC BY-SA 3.0 de', origin: 'https://commons.wikimedia.org/wiki/File:Affe_Judy_bei_den_Kieler_Nachrichten_(Kiel_55.665).jpg' },
  },
  {
    kind: 'year', id: 'year-then-kimonos', text: 'Zwei Frauen aus Japan führen auf einer Messe in Amsterdam Radios vor. Wann war das?', year: 1974,
    fact: 'Die Kassette, die da hineinkommt, war eine holländische Erfindung. Sie kam von Philips.',
    source: 'https://de.wikipedia.org/wiki/Compact_Cassette',
    picture: { file: 'kimonos.webp', author: 'Hans Peters / Anefo', license: 'CC0', origin: 'https://commons.wikimedia.org/wiki/File:Firato_74_in_de_RAI_Japanse_meisjes_tonen_radio-cassettercorders,_Bestanddeelnr_927-4174.jpg' },
  },
  {
    kind: 'year', id: 'year-then-tankstelle-shop', text: 'Selbst tanken, billiger tanken! In welchem Jahr hing das an dieser Tankstelle?', year: 1974,
    fact: '72,9 Pfennig kostet der Liter. Am nächsten Tag sollte es teurer werden, und trotzdem steht keiner Schlange.',
    source: 'https://commons.wikimedia.org/wiki/File:Shell-Tankstelle_im_Knooper_Weg,_Ecke_Beselerallee_(Kiel_56.242).jpg',
    picture: { file: 'tankstelle-shop.webp', author: 'Friedrich Magnussen / Stadtarchiv Kiel', license: 'CC BY-SA 3.0 de', origin: 'https://commons.wikimedia.org/wiki/File:Shell-Tankstelle_im_Knooper_Weg,_Ecke_Beselerallee_(Kiel_56.242).jpg' },
  },
  {
    kind: 'year', id: 'year-then-spielhalle', text: 'Der eine spielt, der andere wartet mit der Pfeife. Aus welchem Jahr ist das Foto?', year: 1980,
    fact: 'Im Spiel sitzt man im Flugzeug. Die echten stehen gleich nebenan, denn das hier ist der Flughafen von Amsterdam.',
    source: 'https://commons.wikimedia.org/wiki/File:Speelautomaten_op_Schiphol,_Bestanddeelnr_930-6276.jpg',
    picture: { file: 'spielhalle.webp', author: 'Hans van Dijk / Anefo', license: 'CC0', origin: 'https://commons.wikimedia.org/wiki/File:Speelautomaten_op_Schiphol,_Bestanddeelnr_930-6276.jpg' },
  },
  {
    kind: 'year', id: 'year-then-schreibmaschine', text: 'Eine Studentin hilft in New Orleans bei einem Radiosender aus. In welchem Jahr?', year: 1982,
    fact: 'Unter dem Sender lag ein Musikclub. Für Live-Konzerte ließ man ein Mikrofon durch ein Loch im Fußboden hinunter.',
    source: 'https://en.wikipedia.org/wiki/WWOZ',
    picture: { file: 'schreibmaschine.webp', author: 'Infrogmation of New Orleans', license: 'CC BY-SA 4.0', origin: 'https://commons.wikimedia.org/wiki/File:Loyola_Student_at_Typewriter_New_Orleans_1982.jpg' },
  },
  // also: https://en.wikipedia.org/wiki/Tartu_Ülikool_350
  {
    kind: 'year', id: 'year-then-zauberwuerfel', text: 'Bergsteiger im Pamirgebirge, und einer hat keinen Blick für die Berge. Wann war das?', year: 1982,
    fact: 'Auf dieser Reise standen die Esten als Erste auf einem Gipfel, über 6200 Meter hoch. Sie benannten ihn nach ihrer Universität.',
    source: 'https://et.wikipedia.org/wiki/Tartu_ülikool_350',
    picture: { file: 'zauberwuerfel.webp', author: 'Jaan Künnap', license: 'CC BY-SA 4.0', origin: 'https://commons.wikimedia.org/wiki/File:1982_expedition_to_Tartu_%C3%9Clikool_350_(23).jpg' },
  },
  {
    kind: 'year', id: 'year-then-punks', text: 'Punks machen Pause in Amsterdam. In welchem Jahr traf der Fotograf sie dort?', year: 1983,
    fact: 'Solche Stacheln heißen auf Englisch „liberty spikes“, nach der Krone der Freiheitsstatue.',
    source: 'https://en.wikipedia.org/wiki/Liberty_spikes',
    picture: { file: 'punks.webp', author: 'Rob Croes / Anefo', license: 'CC0', origin: 'https://commons.wikimedia.org/wiki/File:Jongelui_met_vreemdsoortige_haardracht_in_Amsterdam,_Bestanddeelnr_932-6783.jpg' },
  },
  {
    kind: 'year', id: 'year-then-messestand', text: 'Die neueste Bürotechnik auf der Messe in Hannover. In welchem Jahr?', year: 1983,
    fact: 'Auf der Säule steht „Fernschreiber für Telex“. Das Netz dafür lief in Deutschland noch bis 2007.',
    source: 'https://de.wikipedia.org/wiki/Fernschreiber',
    picture: { file: 'messestand.webp', author: 'JWBE', license: 'CC BY-SA 3.0', origin: 'https://commons.wikimedia.org/wiki/File:CeBIT_1983_01.JPG' },
  },
  // 1990 until today
  {
    kind: 'year', id: 'year-then-postamt', text: 'Rast vor einem Postamt in der Nähe von Wernigerode. Wann hing dieses Wappen so da?', year: 1990,
    fact: 'Jemand hat es aus einer DDR-Fahne geschnitten. Viele Fahnen wehten damals einfach mit einem Loch in der Mitte weiter.',
    source: 'https://commons.wikimedia.org/wiki/File:Village_post_office,_Wernigerode_area,_DDR._May_1_1990_(3421420073).jpg',
    picture: { file: 'postamt.webp', author: 'Sludge G', license: 'CC BY-SA 2.0', origin: 'https://commons.wikimedia.org/wiki/File:Village_post_office,_Wernigerode_area,_DDR._May_1_1990_(3421420073).jpg' },
  },
  {
    kind: 'year', id: 'year-then-matroschkas', text: 'Ein Marktstand in Berlin. Die größten Puppen verraten viel: Welches Jahr ist es?', year: 1993,
    fact: 'Links ist Gorbatschow der Größte, daneben schon Jelzin. Und der Kleinste ist in beiden Reihen Lenin.',
    source: 'https://commons.wikimedia.org/wiki/File:Berlin-Russenmarkt-10-Politiker-Matrjoschkas-1993-gje.jpg',
    picture: { file: 'matroschkas.webp', author: 'Gerd Eichmann', license: 'CC BY-SA 4.0', origin: 'https://commons.wikimedia.org/wiki/File:Berlin-Russenmarkt-10-Politiker-Matrjoschkas-1993-gje.jpg' },
  },
  {
    kind: 'year', id: 'year-then-strassenparty', text: 'So viele Leute, und alle tanzen durch Berlin. In welchem Sommer war das?', year: 1998,
    fact: 'Auf dem Papier war das eine Demonstration. Darum musste die Stadt den Müll wegräumen und bezahlen.',
    source: 'https://de.wikipedia.org/wiki/Loveparade',
    picture: { file: 'strassenparty.webp', author: 'Ago76', license: 'Public domain', origin: 'https://commons.wikimedia.org/wiki/File:Berlino_Love_Parade_1998.jpg' },
  },
  {
    kind: 'year', id: 'year-then-fotoautomaten', text: 'In Südkorea steht man für lustige Fotos am Automaten an. Wann war das?', year: 2001,
    fact: 'Die Idee hatte eine Angestellte in Japan, und die Firma wollte sie erst nicht. Später brachte sie eine Milliarde Dollar.',
    source: 'https://en.wikipedia.org/wiki/Photo_sticker_booth',
    picture: { file: 'fotoautomaten.webp', author: 'Alex C', license: 'CC BY 2.0', origin: 'https://commons.wikimedia.org/wiki/File:Photo_booth_in_South_Korea,_2001.jpg' },
  },
  {
    kind: 'year', id: 'year-then-bildschirme', text: 'Eine dunkle Halle in Schweden, und überall wird gespielt. In welchem Jahr?', year: 2004,
    fact: 'Jeder hatte seinen eigenen Computer mitgeschleppt. 5.852 Geräte hingen an einem Netz, das war Weltrekord.',
    source: 'https://de.wikipedia.org/wiki/DreamHack',
    picture: { file: 'bildschirme.webp', author: 'Toffelginkgo', license: 'CC BY-SA 3.0', origin: 'https://commons.wikimedia.org/wiki/File:Winter_2004_DreamHack_LAN_Party.jpg' },
  },
  {
    kind: 'year', id: 'year-then-fahrkarten', text: 'Vier kaufen Fahrkarten, eine muss warten. Wann war das am Bahnhof in Heidelberg?', year: 2006,
    fact: 'Der Kasten links lädt Geld auf die Geldkarte, für kleine Beträge. Ende 2024 war damit Schluss.',
    source: 'https://de.wikipedia.org/wiki/GeldKarte',
    picture: { file: 'fahrkarten.webp', author: 'Gideon', license: 'CC BY 2.0', origin: 'https://commons.wikimedia.org/wiki/File:Fahrkarten_(197401485).jpg' },
  },
  {
    kind: 'year', id: 'year-then-vuvuzela', text: 'So klang der Fußball in Südafrika. In welchem Jahr hörte es die ganze Welt?', year: 2010,
    fact: 'Gegen den Lärm gab es dort eigene Ohrstöpsel, die Vuvu-Stopper. Sie waren oft ausverkauft.',
    source: 'https://de.wikipedia.org/wiki/Vuvuzela',
    picture: { file: 'vuvuzela.webp', author: 'Andrew Moore', license: 'CC BY-SA 2.0', origin: 'https://commons.wikimedia.org/wiki/File:Fans_with_Vuvuzelas_-_Flickr_-_andryn2006.jpg' },
  },
  {
    kind: 'year', id: 'year-then-brille', text: 'Der General probiert eine ganz besondere Brille aus. Welches Jahr ist es?', year: 2012,
    fact: 'Die Brille von Google kann filmen. Eine Bar in Seattle verbot sie schon, bevor man sie überhaupt kaufen konnte.',
    source: 'https://www.nbcnews.com/tech/tech-news/no-google-glasses-allowed-declares-dive-bar-flna1c8781187',
    picture: { file: 'brille.webp', author: 'D. Myles Cullen', license: 'Public domain', origin: 'https://commons.wikimedia.org/wiki/File:Gen._Martin_E._Dempsey_receives_a_demonstration_of_Google_Glasses,_July_2012.jpg' },
  },
  {
    kind: 'year', id: 'year-then-eiswasser', text: 'Ein Eimer Eiswasser über den Kopf, und alle machen mit. Welcher Sommer war das?', year: 2014,
    fact: 'Es ging um Geld für Menschen mit der Krankheit ALS. In einem Monat kamen in den USA 100 Millionen Dollar zusammen.',
    source: 'https://en.wikipedia.org/wiki/Ice_Bucket_Challenge',
    picture: { file: 'eiswasser.webp', author: 'slgckgc', license: 'CC BY 2.0', origin: 'https://commons.wikimedia.org/wiki/File:Doing_the_ALS_Ice_Bucket_Challenge_(14927191426).jpg' },
  },
  {
    kind: 'year', id: 'year-then-selfie', text: 'Bitte lächeln, hier in Hongkong! Aus welchem Jahr ist das Foto?', year: 2015,
    fact: 'Zwanzig Jahre vorher stand so ein Stab in einem japanischen Buch, und zwar unter den unnützen Erfindungen.',
    source: 'https://en.wikipedia.org/wiki/Selfie_stick',
    picture: { file: 'selfie.webp', author: 'cloud.shepherd', license: 'CC BY 2.0', origin: 'https://commons.wikimedia.org/wiki/File:Hong_Kong_selfie_(19721363943).jpg' },
  },
  {
    kind: 'year', id: 'year-then-handyjagd', text: 'Eine Brücke in Düsseldorf, und alle schauen aufs Handy. Welches Jahr ist es?', year: 2016,
    fact: 'Sie fangen Pokémon. Es kamen so viele, dass die Stadt die Brücke für Autos sperrte und Toiletten aufstellte.',
    source: 'https://de.wikipedia.org/wiki/Pokémon_Go',
    picture: { file: 'handyjagd.webp', author: '-wuppertaler', license: 'CC BY-SA 4.0', origin: 'https://commons.wikimedia.org/wiki/File:GER_D%C3%BCsseldorf_K%C3%B6nigsallee_001_2016.jpg' },
  },
  {
    kind: 'year', id: 'year-then-moebelhaus', text: 'Diese Leute wollen nur ins Möbelhaus. Wann musste man dafür so anstehen?', year: 2020,
    fact: 'Im März waren weltweit rund 300 der 380 Häuser geschlossen. Jetzt durfte man wieder, aber bitte mit Abstand.',
    source: 'https://news.cision.com/ingka-group/r/covid-19--ikea-stores-begin-to-safely-re-open,c3101905',
    picture: { file: 'moebelhaus.webp', author: 'Ralf Lotys', license: 'CC BY 4.0', origin: 'https://commons.wikimedia.org/wiki/File:2020-05_Nova_(03)_Ikea.jpg' },
  },
];
