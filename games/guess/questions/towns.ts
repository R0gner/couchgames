import type { PlaceQuestion } from '../types';

/** Where is this town? Without a photo, on the map of Germany. The coordinates are those of Wikipedia. */
export const towns: PlaceQuestion[] = [
  {
    kind: 'place', id: 'town-kassel', map: 'germany', text: 'Wo liegt Kassel?', name: 'Kassel', lat: 51.317, lon: 9.500,
    fact: 'Alle fünf Jahre kommt mit der documenta eine der größten Kunstausstellungen der Welt hierher.',
    source: 'https://de.wikipedia.org/wiki/Kassel',
  },
  {
    kind: 'place', id: 'town-hamburg', map: 'germany', text: 'Wo liegt Hamburg?', name: 'Hamburg', lat: 53.551, lon: 9.993,
    fact: 'Hamburg hat mehr Brücken als Venedig, nämlich rund 2500.',
    source: 'https://de.wikipedia.org/wiki/Hamburg',
  },
  {
    kind: 'place', id: 'town-muenchen', map: 'germany', text: 'Wo liegt München?', name: 'München', lat: 48.140, lon: 11.574,
    fact: 'Die Frauenkirche hat zwei Türme, die nicht ganz gleich hoch sind.',
    source: 'https://de.wikipedia.org/wiki/M%C3%BCnchen',
  },
  {
    kind: 'place', id: 'town-berlin', map: 'germany', text: 'Wo liegt Berlin?', name: 'Berlin', lat: 52.519, lon: 13.408,
    fact: 'Mehr als ein Drittel der Stadt besteht aus Wald, Parks und Wasser.',
    source: 'https://de.wikipedia.org/wiki/Berlin',
  },
  {
    kind: 'place', id: 'town-koeln', map: 'germany', text: 'Wo liegt Köln?', name: 'Köln', lat: 50.943, lon: 6.959,
    fact: 'Schon die Römer hatten hier eine Stadt. Aus ihrem Namen „Colonia“ wurde Köln.',
    source: 'https://de.wikipedia.org/wiki/K%C3%B6ln',
  },
  {
    kind: 'place', id: 'town-frankfurt-am-main', map: 'germany', text: 'Wo liegt Frankfurt am Main?', name: 'Frankfurt am Main', lat: 50.111, lon: 8.682,
    fact: 'Hier kam 1749 Johann Wolfgang Goethe zur Welt.',
    source: 'https://de.wikipedia.org/wiki/Frankfurt_am_Main',
  },
  {
    kind: 'place', id: 'town-stuttgart', map: 'germany', text: 'Wo liegt Stuttgart?', name: 'Stuttgart', lat: 48.776, lon: 9.183,
    fact: 'Der Fernsehturm von 1956 war das Vorbild für viele andere in der ganzen Welt.',
    source: 'https://de.wikipedia.org/wiki/Stuttgart',
  },
  {
    kind: 'place', id: 'town-dresden', map: 'germany', text: 'Wo liegt Dresden?', name: 'Dresden', lat: 51.049, lon: 13.738,
    fact: 'Der Striezelmarkt, einer der ältesten Weihnachtsmärkte, wurde 1434 zum ersten Mal erwähnt.',
    source: 'https://de.wikipedia.org/wiki/Dresden',
  },
  {
    kind: 'place', id: 'town-leipzig', map: 'germany', text: 'Wo liegt Leipzig?', name: 'Leipzig', lat: 51.340, lon: 12.375,
    fact: 'Johann Sebastian Bach war hier 27 Jahre lang Thomaskantor.',
    source: 'https://de.wikipedia.org/wiki/Leipzig',
  },
  {
    kind: 'place', id: 'town-hannover', map: 'germany', text: 'Wo liegt Hannover?', name: 'Hannover', lat: 52.374, lon: 9.739,
    fact: 'Von 1714 bis 1837 waren die Herrscher von Hannover zugleich Könige von Großbritannien.',
    source: 'https://de.wikipedia.org/wiki/Hannover',
  },
  {
    kind: 'place', id: 'town-nuernberg', map: 'germany', text: 'Wo liegt Nürnberg?', name: 'Nürnberg', lat: 49.456, lon: 11.079,
    fact: 'Von hier fuhr 1835 die erste deutsche Eisenbahn mit Dampf. Sie fuhr nach Fürth.',
    source: 'https://de.wikipedia.org/wiki/N%C3%BCrnberg',
  },
  {
    kind: 'place', id: 'town-bremen', map: 'germany', text: 'Wo liegt Bremen?', name: 'Bremen', lat: 53.076, lon: 8.807,
    fact: 'Der steinerne Roland steht seit 1404 auf dem Marktplatz.',
    source: 'https://de.wikipedia.org/wiki/Bremen',
  },
  {
    kind: 'place', id: 'town-freiburg-im-breisgau', map: 'germany', text: 'Wo liegt Freiburg im Breisgau?', name: 'Freiburg im Breisgau', lat: 47.995, lon: 7.850,
    fact: 'Wer hier in ein Bächle tritt, heiratet angeblich jemanden aus Freiburg.',
    source: 'https://de.wikipedia.org/wiki/Freiburg_im_Breisgau',
  },
  {
    kind: 'place', id: 'town-rostock', map: 'germany', text: 'Wo liegt Rostock?', name: 'Rostock', lat: 54.088, lon: 12.135,
    fact: 'Die Universität wurde 1419 gegründet und ist die älteste im Ostseeraum.',
    source: 'https://de.wikipedia.org/wiki/Rostock',
  },
  {
    kind: 'place', id: 'town-kiel', map: 'germany', text: 'Wo liegt Kiel?', name: 'Kiel', lat: 54.323, lon: 10.140,
    fact: 'Der Nord-Ostsee-Kanal beginnt hier. Er gehört zu den meistbefahrenen künstlichen Wasserstraßen der Welt.',
    source: 'https://de.wikipedia.org/wiki/Kiel',
  },
  {
    kind: 'place', id: 'town-luebeck', map: 'germany', text: 'Wo liegt Lübeck?', name: 'Lübeck', lat: 53.868, lon: 10.685,
    fact: 'Das Holstentor war früher auf der Rückseite der 50-Mark-Scheine zu sehen.',
    source: 'https://de.wikipedia.org/wiki/L%C3%BCbeck',
  },
  {
    kind: 'place', id: 'town-flensburg', map: 'germany', text: 'Wo liegt Flensburg?', name: 'Flensburg', lat: 54.783, lon: 9.436,
    fact: 'Hier werden die Punkte der Autofahrer gesammelt.',
    source: 'https://de.wikipedia.org/wiki/Flensburg',
  },
  {
    kind: 'place', id: 'town-muenster', map: 'germany', text: 'Wo liegt Münster?', name: 'Münster', lat: 51.963, lon: 7.629,
    fact: 'Hier gibt es mehr Fahrräder als Einwohner.',
    source: 'https://de.wikipedia.org/wiki/M%C3%BCnster',
  },
  {
    kind: 'place', id: 'town-aachen', map: 'germany', text: 'Wo liegt Aachen?', name: 'Aachen', lat: 50.775, lon: 6.084,
    fact: 'Karl der Große liegt im Dom begraben.',
    source: 'https://de.wikipedia.org/wiki/Aachen',
  },
  {
    kind: 'place', id: 'town-trier', map: 'germany', text: 'Wo liegt Trier?', name: 'Trier', lat: 49.760, lon: 6.644,
    fact: 'Die Porta Nigra ist ein Stadttor der Römer und rund 1850 Jahre alt.',
    source: 'https://de.wikipedia.org/wiki/Trier',
  },
  {
    kind: 'place', id: 'town-saarbruecken', map: 'germany', text: 'Wo liegt Saarbrücken?', name: 'Saarbrücken', lat: 49.233, lon: 6.996,
    fact: 'Das Saarland gehört erst seit 1957 zur Bundesrepublik, die D-Mark kam 1959.',
    source: 'https://de.wikipedia.org/wiki/Saarbr%C3%BCcken',
  },
  {
    kind: 'place', id: 'town-heidelberg', map: 'germany', text: 'Wo liegt Heidelberg?', name: 'Heidelberg', lat: 49.410, lon: 8.697,
    fact: 'Im Keller des Schlosses liegt ein Fass, in das rund 220.000 Liter Wein passen.',
    source: 'https://de.wikipedia.org/wiki/Heidelberg',
  },
  {
    kind: 'place', id: 'town-karlsruhe', map: 'germany', text: 'Wo liegt Karlsruhe?', name: 'Karlsruhe', lat: 49.014, lon: 8.404,
    fact: 'Die Straßen laufen wie ein Fächer auf das Schloss zu.',
    source: 'https://de.wikipedia.org/wiki/Karlsruhe',
  },
  {
    kind: 'place', id: 'town-ulm', map: 'germany', text: 'Wo liegt Ulm?', name: 'Ulm', lat: 48.401, lon: 9.987,
    fact: 'Der Turm des Münsters war mit 161,5 Metern lange der höchste Kirchturm der Welt.',
    source: 'https://de.wikipedia.org/wiki/Ulm',
  },
  {
    kind: 'place', id: 'town-augsburg', map: 'germany', text: 'Wo liegt Augsburg?', name: 'Augsburg', lat: 48.372, lon: 10.898,
    fact: 'In der Fuggerei kostet die Miete noch immer weniger als einen Euro im Jahr, ohne Nebenkosten.',
    source: 'https://de.wikipedia.org/wiki/Augsburg',
  },
  {
    kind: 'place', id: 'town-regensburg', map: 'germany', text: 'Wo liegt Regensburg?', name: 'Regensburg', lat: 49.015, lon: 12.102,
    fact: 'Die Steinerne Brücke über die Donau wurde im 12. Jahrhundert gebaut.',
    source: 'https://de.wikipedia.org/wiki/Regensburg',
  },
  {
    kind: 'place', id: 'town-passau', map: 'germany', text: 'Wo liegt Passau?', name: 'Passau', lat: 48.573, lon: 13.457,
    fact: 'Hier treffen sich drei Flüsse: Donau, Inn und Ilz.',
    source: 'https://de.wikipedia.org/wiki/Passau',
  },
  {
    kind: 'place', id: 'town-wuerzburg', map: 'germany', text: 'Wo liegt Würzburg?', name: 'Würzburg', lat: 49.794, lon: 9.929,
    fact: 'Wilhelm Conrad Röntgen entdeckte hier 1895 die Strahlen, die nach ihm heißen.',
    source: 'https://de.wikipedia.org/wiki/W%C3%BCrzburg',
  },
  {
    kind: 'place', id: 'town-bamberg', map: 'germany', text: 'Wo liegt Bamberg?', name: 'Bamberg', lat: 49.892, lon: 10.892,
    fact: 'Das Alte Rathaus steht mitten im Fluss.',
    source: 'https://de.wikipedia.org/wiki/Bamberg',
  },
  {
    kind: 'place', id: 'town-bayreuth', map: 'germany', text: 'Wo liegt Bayreuth?', name: 'Bayreuth', lat: 49.947, lon: 11.578,
    fact: 'Richard Wagner ließ hier ein Opernhaus nur für seine eigenen Werke bauen.',
    source: 'https://de.wikipedia.org/wiki/Bayreuth',
  },
  {
    kind: 'place', id: 'town-erfurt', map: 'germany', text: 'Wo liegt Erfurt?', name: 'Erfurt', lat: 50.978, lon: 11.029,
    fact: 'Die Krämerbrücke ist auf ganzer Länge mit Häusern bebaut, und in ihnen wird gewohnt.',
    source: 'https://de.wikipedia.org/wiki/Erfurt',
  },
  {
    kind: 'place', id: 'town-weimar', map: 'germany', text: 'Wo liegt Weimar?', name: 'Weimar', lat: 50.979, lon: 11.330,
    fact: 'Goethe und Schiller stehen hier gemeinsam auf einem Sockel, vor dem Theater.',
    source: 'https://de.wikipedia.org/wiki/Weimar',
  },
  {
    kind: 'place', id: 'town-jena', map: 'germany', text: 'Wo liegt Jena?', name: 'Jena', lat: 50.927, lon: 11.586,
    fact: 'Carl Zeiss eröffnete hier 1846 seine Werkstatt für Mikroskope.',
    source: 'https://de.wikipedia.org/wiki/Jena',
  },
  {
    kind: 'place', id: 'town-magdeburg', map: 'germany', text: 'Wo liegt Magdeburg?', name: 'Magdeburg', lat: 52.133, lon: 11.617,
    fact: 'Otto von Guericke zeigte mit zwei Halbkugeln, dass 16 Pferde ein Vakuum nicht auseinanderziehen.',
    source: 'https://de.wikipedia.org/wiki/Magdeburg',
  },
  {
    kind: 'place', id: 'town-halle-an-der-saale', map: 'germany', text: 'Wo liegt Halle an der Saale?', name: 'Halle an der Saale', lat: 51.483, lon: 11.970,
    fact: 'Hier wurde 1685 Georg Friedrich Händel geboren.',
    source: 'https://de.wikipedia.org/wiki/Halle_(Saale)',
  },
  {
    kind: 'place', id: 'town-chemnitz', map: 'germany', text: 'Wo liegt Chemnitz?', name: 'Chemnitz', lat: 50.832, lon: 12.924,
    fact: 'Von 1953 bis 1990 hieß die Stadt Karl-Marx-Stadt.',
    source: 'https://de.wikipedia.org/wiki/Chemnitz',
  },
  {
    kind: 'place', id: 'town-goerlitz', map: 'germany', text: 'Wo liegt Görlitz?', name: 'Görlitz', lat: 51.153, lon: 14.987,
    fact: 'Es ist die östlichste Stadt Deutschlands. Am anderen Ufer der Neiße beginnt Polen.',
    source: 'https://de.wikipedia.org/wiki/G%C3%B6rlitz',
  },
  {
    kind: 'place', id: 'town-cottbus', map: 'germany', text: 'Wo liegt Cottbus?', name: 'Cottbus', lat: 51.761, lon: 14.334,
    fact: 'Im Park von Branitz steht eine Pyramide aus Erde. Darin liegt Fürst Pückler begraben.',
    source: 'https://de.wikipedia.org/wiki/Cottbus',
  },
  {
    kind: 'place', id: 'town-schwerin', map: 'germany', text: 'Wo liegt Schwerin?', name: 'Schwerin', lat: 53.629, lon: 11.415,
    fact: 'Es ist die kleinste aller Landeshauptstädte.',
    source: 'https://de.wikipedia.org/wiki/Schwerin',
  },
  {
    kind: 'place', id: 'town-stralsund', map: 'germany', text: 'Wo liegt Stralsund?', name: 'Stralsund', lat: 54.314, lon: 13.090,
    fact: 'Von hier führt seit 1936 der Rügendamm auf die Insel Rügen.',
    source: 'https://de.wikipedia.org/wiki/Stralsund',
  },
  {
    kind: 'place', id: 'town-goettingen', map: 'germany', text: 'Wo liegt Göttingen?', name: 'Göttingen', lat: 51.534, lon: 9.936,
    fact: 'Das Gänseliesel auf dem Marktbrunnen wird von frischgebackenen Doktoren geküsst.',
    source: 'https://de.wikipedia.org/wiki/G%C3%B6ttingen',
  },
  {
    kind: 'place', id: 'town-braunschweig', map: 'germany', text: 'Wo liegt Braunschweig?', name: 'Braunschweig', lat: 52.269, lon: 10.521,
    fact: 'Von hier kommt die genaue Zeit für die Funkuhren im ganzen Land.',
    source: 'https://de.wikipedia.org/wiki/Braunschweig',
  },
  {
    kind: 'place', id: 'town-wolfsburg', map: 'germany', text: 'Wo liegt Wolfsburg?', name: 'Wolfsburg', lat: 52.423, lon: 10.787,
    fact: 'Die Stadt wurde erst 1938 gegründet, für die Arbeiter der Autofabrik.',
    source: 'https://de.wikipedia.org/wiki/Wolfsburg',
  },
  {
    kind: 'place', id: 'town-osnabrueck', map: 'germany', text: 'Wo liegt Osnabrück?', name: 'Osnabrück', lat: 52.279, lon: 8.043,
    fact: 'Hier und in Münster wurde 1648 der Westfälische Friede geschlossen.',
    source: 'https://de.wikipedia.org/wiki/Osnabr%C3%BCck',
  },
  {
    kind: 'place', id: 'town-bielefeld', map: 'germany', text: 'Wo liegt Bielefeld?', name: 'Bielefeld', lat: 52.022, lon: 8.535,
    fact: 'Im Scherz heißt es seit den Neunzigern, dass es diese Stadt gar nicht gibt.',
    source: 'https://de.wikipedia.org/wiki/Bielefeld',
  },
  {
    kind: 'place', id: 'town-paderborn', map: 'germany', text: 'Wo liegt Paderborn?', name: 'Paderborn', lat: 51.719, lon: 8.757,
    fact: 'Die Pader ist mit rund vier Kilometern einer der kürzesten Flüsse Deutschlands.',
    source: 'https://de.wikipedia.org/wiki/Paderborn',
  },
  {
    kind: 'place', id: 'town-dortmund', map: 'germany', text: 'Wo liegt Dortmund?', name: 'Dortmund', lat: 51.514, lon: 7.464,
    fact: 'Das Stadion ist mit über 81.000 Plätzen das größte in Deutschland.',
    source: 'https://de.wikipedia.org/wiki/Dortmund',
  },
  {
    kind: 'place', id: 'town-solingen', map: 'germany', text: 'Wo liegt Solingen?', name: 'Solingen', lat: 51.171, lon: 7.083,
    fact: 'Messer dürfen sich nur „Solingen“ nennen, wenn sie wirklich von hier kommen.',
    source: 'https://de.wikipedia.org/wiki/Solingen',
  },
  {
    kind: 'place', id: 'town-koblenz', map: 'germany', text: 'Wo liegt Koblenz?', name: 'Koblenz', lat: 50.357, lon: 7.594,
    fact: 'Am Deutschen Eck fließt die Mosel in den Rhein.',
    source: 'https://de.wikipedia.org/wiki/Koblenz',
  },
  {
    kind: 'place', id: 'town-ruedesheim-am-rhein', map: 'germany', text: 'Wo liegt Rüdesheim am Rhein?', name: 'Rüdesheim am Rhein', lat: 49.979, lon: 7.923,
    fact: 'Die berühmte Drosselgasse ist nur 144 Meter lang.',
    source: 'https://de.wikipedia.org/wiki/R%C3%BCdesheim_am_Rhein',
  },
  {
    kind: 'place', id: 'town-buxtehude', map: 'germany', text: 'Wo liegt Buxtehude?', name: 'Buxtehude', lat: 53.477, lon: 9.701,
    fact: 'Im Märchen laufen hier der Hase und der Igel um die Wette.',
    source: 'https://de.wikipedia.org/wiki/Buxtehude',
  },
  {
    kind: 'place', id: 'town-cuxhaven', map: 'germany', text: 'Wo liegt Cuxhaven?', name: 'Cuxhaven', lat: 53.862, lon: 8.694,
    fact: 'Bei Ebbe kann man von hier zu Fuß zur Insel Neuwerk laufen.',
    source: 'https://de.wikipedia.org/wiki/Cuxhaven',
  },
  {
    kind: 'place', id: 'town-wanne-eickel', map: 'germany', text: 'Wo liegt Wanne-Eickel?', name: 'Wanne-Eickel', lat: 51.532, lon: 7.162,
    fact: '1962 besang Friedel Hensch den Mond von Wanne-Eickel. Heute gehört der Ort zu Herne.',
    source: 'https://de.wikipedia.org/wiki/Wanne-Eickel',
  },
  {
    kind: 'place', id: 'town-oer-erkenschwick', map: 'germany', text: 'Wo liegt Oer-Erkenschwick?', name: 'Oer-Erkenschwick', lat: 51.642, lon: 7.251,
    fact: 'Bis 1926 waren es noch getrennte Orte: Oer, Erkenschwick und Rapen.',
    source: 'https://de.wikipedia.org/wiki/Oer-Erkenschwick',
  },
  {
    kind: 'place', id: 'town-garmisch-partenkirchen', map: 'germany', text: 'Wo liegt Garmisch-Partenkirchen?', name: 'Garmisch-Partenkirchen', lat: 47.494, lon: 11.105,
    fact: 'Für die Olympischen Winterspiele von 1936 wurden zwei Orte zu einem gemacht.',
    source: 'https://de.wikipedia.org/wiki/Garmisch-Partenkirchen',
  },
  {
    kind: 'place', id: 'town-rothenburg-ob-der-tauber', map: 'germany', text: 'Wo liegt Rothenburg ob der Tauber?', name: 'Rothenburg ob der Tauber', lat: 49.377, lon: 10.179,
    fact: 'Auf der alten Stadtmauer kann man noch heute spazieren gehen.',
    source: 'https://de.wikipedia.org/wiki/Rothenburg_ob_der_Tauber',
  },
  {
    kind: 'place', id: 'town-konstanz', map: 'germany', text: 'Wo liegt Konstanz?', name: 'Konstanz', lat: 47.663, lon: 9.176,
    fact: 'Im Zweiten Weltkrieg ließ man hier nachts das Licht an, damit Bomber es für die Schweiz hielten.',
    source: 'https://de.wikipedia.org/wiki/Konstanz',
  },
  {
    kind: 'place', id: 'town-oberammergau', map: 'germany', text: 'Wo liegt Oberammergau?', name: 'Oberammergau', lat: 47.599, lon: 11.064,
    fact: 'Wegen eines Gelübdes von 1633 spielt das Dorf alle zehn Jahre die Passion Christi.',
    source: 'https://de.wikipedia.org/wiki/Oberammergau',
  },
  {
    kind: 'place', id: 'town-eisenach', map: 'germany', text: 'Wo liegt Eisenach?', name: 'Eisenach', lat: 50.983, lon: 10.316,
    fact: 'Auf der Wartburg über der Stadt übersetzte Martin Luther das Neue Testament.',
    source: 'https://de.wikipedia.org/wiki/Eisenach',
  },
  {
    kind: 'place', id: 'town-hameln', map: 'germany', text: 'Wo liegt Hameln?', name: 'Hameln', lat: 52.105, lon: 9.357,
    fact: 'Der Rattenfänger soll hier 1284 mit 130 Kindern verschwunden sein.',
    source: 'https://de.wikipedia.org/wiki/Hameln',
  },
];
