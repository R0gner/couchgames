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
    fact: 'Mit rund 2500 Brücken gilt sie als eine der brückenreichsten Städte in Europa.',
    source: 'https://de.wikipedia.org/wiki/Hamburg',
  },
  {
    kind: 'place', id: 'town-muenchen', map: 'germany', text: 'Wo liegt München?', name: 'München', lat: 48.140, lon: 11.574,
    fact: 'Die Türme der Frauenkirche sind nicht ganz gleich hoch. Der Unterschied beträgt zwölf Zentimeter.',
    source: 'https://de.wikipedia.org/wiki/Frauenkirche_(M%C3%BCnchen)',
  },
  {
    kind: 'place', id: 'town-berlin', map: 'germany', text: 'Wo liegt Berlin?', name: 'Berlin', lat: 52.519, lon: 13.408,
    fact: 'Mehr als ein Drittel der Stadt besteht aus Grünanlagen und Erholungsflächen.',
    source: 'https://de.wikipedia.org/wiki/Berlin',
  },
  {
    kind: 'place', id: 'town-koeln', map: 'germany', text: 'Wo liegt Köln?', name: 'Köln', lat: 50.943, lon: 6.959,
    fact: 'Schon die Römer hatten hier eine Stadt. Aus ihrem Namen „Colonia“ wurde Köln.',
    source: 'https://de.wikipedia.org/wiki/K%C3%B6ln',
  },
  {
    kind: 'place', id: 'town-frankfurt-am-main', map: 'germany', text: 'Wo liegt Frankfurt am Main?', name: 'Frankfurt am Main', lat: 50.111, lon: 8.682,
    fact: 'Im Tresor der Bundesbank liegt hier mehr als die Hälfte vom Gold der Deutschen.',
    source: 'https://de.wikipedia.org/wiki/Goldreserve',
  },
  {
    kind: 'place', id: 'town-stuttgart', map: 'germany', text: 'Wo liegt Stuttgart?', name: 'Stuttgart', lat: 48.776, lon: 9.183,
    fact: 'Hier steht der erste Fernsehturm der Welt aus Stahlbeton. Er wurde zum Vorbild für viele andere.',
    source: 'https://de.wikipedia.org/wiki/Stuttgart',
  },
  {
    kind: 'place', id: 'town-dresden', map: 'germany', text: 'Wo liegt Dresden?', name: 'Dresden', lat: 51.049, lon: 13.738,
    fact: 'Den Striezelmarkt gibt es seit 1434. Er ist einer der ältesten Weihnachtsmärkte in Deutschland.',
    source: 'https://de.wikipedia.org/wiki/Dresden',
  },
  {
    kind: 'place', id: 'town-leipzig', map: 'germany', text: 'Wo liegt Leipzig?', name: 'Leipzig', lat: 51.340, lon: 12.375,
    fact: 'Johann Sebastian Bach war hier Thomaskantor, von 1723 bis zu seinem Tod 1750.',
    source: 'https://de.wikipedia.org/wiki/Leipzig',
  },
  {
    kind: 'place', id: 'town-hannover', map: 'germany', text: 'Wo liegt Hannover?', name: 'Hannover', lat: 52.374, lon: 9.739,
    fact: 'Von 1714 bis 1837 waren die Herrscher von Hannover zugleich Könige von Großbritannien.',
    source: 'https://de.wikipedia.org/wiki/Hannover',
  },
  {
    kind: 'place', id: 'town-nuernberg', map: 'germany', text: 'Wo liegt Nürnberg?', name: 'Nürnberg', lat: 49.456, lon: 11.079,
    fact: 'Von hier fuhr 1835 die erste deutsche Eisenbahn für Personen. Sie hieß „Adler“ und fuhr nach Fürth.',
    source: 'https://de.wikipedia.org/wiki/N%C3%BCrnberg',
  },
  {
    kind: 'place', id: 'town-bremen', map: 'germany', text: 'Wo liegt Bremen?', name: 'Bremen', lat: 53.076, lon: 8.807,
    fact: 'Der steinerne Roland steht seit 1404 auf dem Marktplatz.',
    source: 'https://de.wikipedia.org/wiki/Bremen',
  },
  {
    kind: 'place', id: 'town-freiburg-im-breisgau', map: 'germany', text: 'Wo liegt Freiburg im Breisgau?', name: 'Freiburg im Breisgau', lat: 47.995, lon: 7.850,
    fact: 'Der Turm vom Münster war schon um 1330 fertig, 116 Meter hoch. In Köln und Ulm dauerte es bis ins 19. Jahrhundert.',
    source: 'https://de.wikipedia.org/wiki/Freiburger_M%C3%BCnster',
  },
  {
    kind: 'place', id: 'town-rostock', map: 'germany', text: 'Wo liegt Rostock?', name: 'Rostock', lat: 54.088, lon: 12.135,
    fact: 'Die Universität wurde 1419 gegründet und ist die älteste im Ostseeraum.',
    source: 'https://de.wikipedia.org/wiki/Rostock',
  },
  {
    kind: 'place', id: 'town-kiel', map: 'germany', text: 'Wo liegt Kiel?', name: 'Kiel', lat: 54.323, lon: 10.140,
    fact: 'Kieler Sprotten kommen meist gar nicht aus Kiel. Gefangen wurden sie vor allem bei Eckernförde.',
    source: 'https://de.wikipedia.org/wiki/Kieler_Sprotte',
  },
  {
    kind: 'place', id: 'town-luebeck', map: 'germany', text: 'Wo liegt Lübeck?', name: 'Lübeck', lat: 53.868, lon: 10.685,
    fact: 'Im Mittelalter nannte man die Stadt „Königin der Hanse“.',
    source: 'https://de.wikipedia.org/wiki/L%C3%BCbeck',
  },
  {
    kind: 'place', id: 'town-flensburg', map: 'germany', text: 'Wo liegt Flensburg?', name: 'Flensburg', lat: 54.783, lon: 9.436,
    fact: 'Reich wurde die Stadt mit Rum. Der Zucker dafür kam mit dem Schiff aus der Karibik.',
    source: 'https://de.wikipedia.org/wiki/Flensburg',
  },
  {
    kind: 'place', id: 'town-muenster', map: 'germany', text: 'Wo liegt Münster?', name: 'Münster', lat: 51.963, lon: 7.629,
    fact: 'Rund 40 Prozent aller Fahrten in der Stadt werden mit dem Fahrrad gemacht.',
    source: 'https://de.wikipedia.org/wiki/M%C3%BCnster',
  },
  {
    kind: 'place', id: 'town-aachen', map: 'germany', text: 'Wo liegt Aachen?', name: 'Aachen', lat: 50.775, lon: 6.084,
    fact: 'Bei den heißen Quellen dürfte sie sich „Bad Aachen“ nennen. Sie hat das aber nie beantragt.',
    source: 'https://de.wikipedia.org/wiki/Aachen',
  },
  {
    kind: 'place', id: 'town-trier', map: 'germany', text: 'Wo liegt Trier?', name: 'Trier', lat: 49.760, lon: 6.644,
    fact: 'Im Stadttor der Römer lebte vor fast 1000 Jahren ein Einsiedler. Danach machte man eine Kirche daraus.',
    source: 'https://de.wikipedia.org/wiki/Porta_Nigra',
  },
  {
    kind: 'place', id: 'town-saarbruecken', map: 'germany', text: 'Wo liegt Saarbrücken?', name: 'Saarbrücken', lat: 49.233, lon: 6.996,
    fact: 'Das Saarland hatte einmal eine eigene Fußballmannschaft. Für die WM 1954 spielte sie sogar gegen Deutschland.',
    source: 'https://de.wikipedia.org/wiki/Fu%C3%9Fballnationalmannschaft_des_Saarlandes',
  },
  {
    kind: 'place', id: 'town-heidelberg', map: 'germany', text: 'Wo liegt Heidelberg?', name: 'Heidelberg', lat: 49.410, lon: 8.697,
    fact: 'Hier ist die älteste Universität in Deutschland. Es gibt sie seit 1386.',
    source: 'https://de.wikipedia.org/wiki/Heidelberg',
  },
  {
    kind: 'place', id: 'town-karlsruhe', map: 'germany', text: 'Wo liegt Karlsruhe?', name: 'Karlsruhe', lat: 49.014, lon: 8.404,
    fact: 'Weil die Straßen wie bei einem Fächer angeordnet sind, heißt sie auch „Fächerstadt“.',
    source: 'https://de.wikipedia.org/wiki/Karlsruhe',
  },
  {
    kind: 'place', id: 'town-ulm', map: 'germany', text: 'Wo liegt Ulm?', name: 'Ulm', lat: 48.401, lon: 9.987,
    fact: '1811 wollte hier ein Schneider über die Donau fliegen. Er fiel hinein, und Fischer zogen ihn heraus.',
    source: 'https://de.wikipedia.org/wiki/Albrecht_Ludwig_Berblinger',
  },
  {
    kind: 'place', id: 'town-augsburg', map: 'germany', text: 'Wo liegt Augsburg?', name: 'Augsburg', lat: 48.372, lon: 10.898,
    fact: 'In der Fuggerei kostet eine Wohnung bis heute 88 Cent Miete im Jahr. Dazu kommen die Nebenkosten.',
    source: 'https://de.wikipedia.org/wiki/Fuggerei',
  },
  {
    kind: 'place', id: 'town-regensburg', map: 'germany', text: 'Wo liegt Regensburg?', name: 'Regensburg', lat: 49.015, lon: 12.102,
    fact: 'Der Sage nach half der Teufel beim Bau der alten Brücke. Als Lohn bekam er nur einen Hahn und eine Henne.',
    source: 'https://de.wikipedia.org/wiki/Steinerne_Br%C3%BCcke',
  },
  {
    kind: 'place', id: 'town-passau', map: 'germany', text: 'Wo liegt Passau?', name: 'Passau', lat: 48.573, lon: 13.457,
    fact: 'Hier treffen sich drei Flüsse: Donau, Inn und Ilz.',
    source: 'https://de.wikipedia.org/wiki/Passau',
  },
  {
    kind: 'place', id: 'town-wuerzburg', map: 'germany', text: 'Wo liegt Würzburg?', name: 'Würzburg', lat: 49.794, lon: 9.929,
    fact: 'Über der Treppe in der Residenz ist das größte Deckengemälde der Welt aus einem Stück. Der Maler kam aus Venedig.',
    source: 'https://de.wikipedia.org/wiki/W%C3%BCrzburger_Residenz',
  },
  {
    kind: 'place', id: 'town-bamberg', map: 'germany', text: 'Wo liegt Bamberg?', name: 'Bamberg', lat: 49.892, lon: 10.892,
    fact: 'Der Bischof gab den Bürgern keinen Platz fürs Rathaus, so die Sage. Da bauten sie es mitten in den Fluss.',
    source: 'https://de.wikipedia.org/wiki/Altes_Rathaus_(Bamberg)',
  },
  {
    kind: 'place', id: 'town-bayreuth', map: 'germany', text: 'Wo liegt Bayreuth?', name: 'Bayreuth', lat: 49.947, lon: 11.578,
    fact: 'Richard Wagner kam wegen der großen Bühne im alten Opernhaus. Dann gefiel ihm der Saal nicht, und er baute selbst.',
    source: 'https://de.wikipedia.org/wiki/Markgr%C3%A4fliches_Opernhaus',
  },
  {
    kind: 'place', id: 'town-erfurt', map: 'germany', text: 'Wo liegt Erfurt?', name: 'Erfurt', lat: 50.978, lon: 11.029,
    fact: 'Die Krämerbrücke ist die längste Brücke in Europa, die durchgehend mit Häusern bebaut ist.',
    source: 'https://de.wikipedia.org/wiki/Kr%C3%A4merbr%C3%BCcke',
  },
  {
    kind: 'place', id: 'town-weimar', map: 'germany', text: 'Wo liegt Weimar?', name: 'Weimar', lat: 50.979, lon: 11.330,
    fact: '1919 tagte hier im Theater die Nationalversammlung, weil es in Berlin zu unruhig war.',
    source: 'https://de.wikipedia.org/wiki/Weimar',
  },
  {
    kind: 'place', id: 'town-jena', map: 'germany', text: 'Wo liegt Jena?', name: 'Jena', lat: 50.927, lon: 11.586,
    fact: 'Carl Zeiss gründete hier 1846 seine optische Werkstatt. Sie machte seinen Namen weltberühmt.',
    source: 'https://de.wikipedia.org/wiki/Jena',
  },
  {
    kind: 'place', id: 'town-magdeburg', map: 'germany', text: 'Wo liegt Magdeburg?', name: 'Magdeburg', lat: 52.133, lon: 11.617,
    fact: 'Hier konnten 16 Pferde zwei Halbkugeln nicht auseinanderziehen, weil die Luft herausgepumpt war.',
    source: 'https://de.wikipedia.org/wiki/Magdeburger_Halbkugeln',
  },
  {
    kind: 'place', id: 'town-halle-an-der-saale', map: 'germany', text: 'Wo liegt Halle an der Saale?', name: 'Halle an der Saale', lat: 51.483, lon: 11.970,
    fact: 'Die Halloren-Kugeln kommen von hier. Sie sehen aus wie die Silberknöpfe an der Tracht der Salzarbeiter.',
    source: 'https://de.wikipedia.org/wiki/Halloren-Kugeln',
  },
  {
    kind: 'place', id: 'town-chemnitz', map: 'germany', text: 'Wo liegt Chemnitz?', name: 'Chemnitz', lat: 50.832, lon: 12.924,
    fact: 'Hier gibt es einen Wald aus Stein. Ein Vulkan hat die Bäume vor rund 291 Millionen Jahren unter Asche begraben.',
    source: 'https://de.wikipedia.org/wiki/Versteinerter_Wald_(Chemnitz)',
  },
  {
    kind: 'place', id: 'town-goerlitz', map: 'germany', text: 'Wo liegt Görlitz?', name: 'Görlitz', lat: 51.153, lon: 14.987,
    fact: 'Weil hier so viele Filme gedreht werden, nennt man die Stadt auch „Görliwood“.',
    source: 'https://de.wikipedia.org/wiki/G%C3%B6rlitz',
  },
  {
    kind: 'place', id: 'town-cottbus', map: 'germany', text: 'Wo liegt Cottbus?', name: 'Cottbus', lat: 51.761, lon: 14.334,
    fact: 'Im Park von Branitz steht eine Pyramide mitten in einem See. Fürst Pückler ließ sie als sein Grab bauen.',
    source: 'https://de.wikipedia.org/wiki/Branitzer_Park',
  },
  {
    kind: 'place', id: 'town-schwerin', map: 'germany', text: 'Wo liegt Schwerin?', name: 'Schwerin', lat: 53.629, lon: 11.415,
    fact: 'Es ist die kleinste Landeshauptstadt und die einzige, die keine Großstadt ist.',
    source: 'https://de.wikipedia.org/wiki/Schwerin',
  },
  {
    kind: 'place', id: 'town-stralsund', map: 'germany', text: 'Wo liegt Stralsund?', name: 'Stralsund', lat: 54.314, lon: 13.090,
    fact: 'Der Bismarckhering soll von hier sein: Ein Fischhändler schickte dem Kanzler ein Fässchen davon.',
    source: 'https://de.wikipedia.org/wiki/Bismarckhering',
  },
  {
    kind: 'place', id: 'town-goettingen', map: 'germany', text: 'Wo liegt Göttingen?', name: 'Göttingen', lat: 51.534, lon: 9.936,
    fact: 'Das Wahrzeichen der Stadt ist das Gänseliesel, eine Figur auf dem Brunnen am Markt.',
    source: 'https://de.wikipedia.org/wiki/G%C3%B6ttingen',
  },
  {
    kind: 'place', id: 'town-braunschweig', map: 'germany', text: 'Wo liegt Braunschweig?', name: 'Braunschweig', lat: 52.269, lon: 10.521,
    fact: 'Hier stehen die Atomuhren, nach denen sich die Zeit in ganz Deutschland richtet.',
    source: 'https://de.wikipedia.org/wiki/Braunschweig',
  },
  {
    kind: 'place', id: 'town-wolfsburg', map: 'germany', text: 'Wo liegt Wolfsburg?', name: 'Wolfsburg', lat: 52.423, lon: 10.787,
    fact: 'Bis 1945 hieß sie „Stadt des KdF-Wagens“. So nannte man damals den späteren VW Käfer.',
    source: 'https://de.wikipedia.org/wiki/Wolfsburg',
  },
  {
    kind: 'place', id: 'town-osnabrueck', map: 'germany', text: 'Wo liegt Osnabrück?', name: 'Osnabrück', lat: 52.279, lon: 8.043,
    fact: 'Hier und in Münster wurde 1648 der Westfälische Friede geschlossen.',
    source: 'https://de.wikipedia.org/wiki/Osnabr%C3%BCck',
  },
  {
    kind: 'place', id: 'town-bielefeld', map: 'germany', text: 'Wo liegt Bielefeld?', name: 'Bielefeld', lat: 52.022, lon: 8.535,
    fact: 'Dr. Oetker füllte hier sein Backpulver zuerst in der Küche ab. Es staubte so, dass seine Frau ihn hinauswarf.',
    source: 'https://de.wikipedia.org/wiki/August_Oetker',
  },
  {
    kind: 'place', id: 'town-paderborn', map: 'germany', text: 'Wo liegt Paderborn?', name: 'Paderborn', lat: 51.719, lon: 8.757,
    fact: 'Die Pader fließt nur vier Kilometer weit. Sie gilt als der kürzeste Fluss in Deutschland.',
    source: 'https://de.wikipedia.org/wiki/Paderborn',
  },
  {
    kind: 'place', id: 'town-dortmund', map: 'germany', text: 'Wo liegt Dortmund?', name: 'Dortmund', lat: 51.514, lon: 7.464,
    fact: 'Auf dem Dach einer alten Brauerei leuchtet ein neun Meter hohes goldenes U.',
    source: 'https://de.wikipedia.org/wiki/Dortmund',
  },
  {
    kind: 'place', id: 'town-solingen', map: 'germany', text: 'Wo liegt Solingen?', name: 'Solingen', lat: 51.171, lon: 7.083,
    fact: 'Bei der Stadt steht die höchste Eisenbahnbrücke in Deutschland. Sie ist 107 Meter hoch.',
    source: 'https://de.wikipedia.org/wiki/Solingen',
  },
  {
    kind: 'place', id: 'town-koblenz', map: 'germany', text: 'Wo liegt Koblenz?', name: 'Koblenz', lat: 50.357, lon: 7.594,
    fact: 'Der Name kommt vom lateinischen Wort für „zusammenfließen“. Hier trifft die Mosel auf den Rhein.',
    source: 'https://de.wikipedia.org/wiki/Koblenz',
  },
  {
    kind: 'place', id: 'town-ruedesheim-am-rhein', map: 'germany', text: 'Wo liegt Rüdesheim am Rhein?', name: 'Rüdesheim am Rhein', lat: 49.979, lon: 7.923,
    fact: 'Die berühmte Drosselgasse ist nur zwei Meter breit.',
    source: 'https://de.wikipedia.org/wiki/Drosselgasse',
  },
  {
    kind: 'place', id: 'town-buxtehude', map: 'germany', text: 'Wo liegt Buxtehude?', name: 'Buxtehude', lat: 53.477, lon: 9.701,
    fact: 'Hier bellen die Hunde mit dem Schwanz, sagt man. Gemeint sind wohl Glocken, die man mit einem Seil läutet.',
    source: 'https://www.rheinpfalz.de/pfalzleben/freizeit-erlebnis_artikel,-besuch-bei-hase-und-igel-in-buxtehude-_arid,5376840.html',
  },
  {
    kind: 'place', id: 'town-cuxhaven', map: 'germany', text: 'Wo liegt Cuxhaven?', name: 'Cuxhaven', lat: 53.862, lon: 8.694,
    fact: 'Von hier fahren Wattwagen zur Insel Neuwerk und in derselben Ebbe wieder zurück.',
    source: 'https://de.wikipedia.org/wiki/Neuwerk_(Insel)',
  },
  {
    kind: 'place', id: 'town-wanne-eickel', map: 'germany', text: 'Wo liegt Wanne-Eickel?', name: 'Wanne-Eickel', lat: 51.532, lon: 7.162,
    fact: '1962 besang Friedel Hensch den Mond von Wanne-Eickel. Heute gehört der Ort zu Herne.',
    source: 'https://de.wikipedia.org/wiki/Wanne-Eickel',
  },
  {
    kind: 'place', id: 'town-oer-erkenschwick', map: 'germany', text: 'Wo liegt Oer-Erkenschwick?', name: 'Oer-Erkenschwick', lat: 51.642, lon: 7.251,
    fact: 'Den Ort gibt es erst seit 1926. Er entstand aus Teilen mehrerer Gemeinden.',
    source: 'https://de.wikipedia.org/wiki/Oer-Erkenschwick',
  },
  {
    kind: 'place', id: 'town-garmisch-partenkirchen', map: 'germany', text: 'Wo liegt Garmisch-Partenkirchen?', name: 'Garmisch-Partenkirchen', lat: 47.494, lon: 11.105,
    fact: 'Für die Olympischen Winterspiele von 1936 wurden zwei Orte zu einem gemacht.',
    source: 'https://de.wikipedia.org/wiki/Garmisch-Partenkirchen',
  },
  {
    kind: 'place', id: 'town-rothenburg-ob-der-tauber', map: 'germany', text: 'Wo liegt Rothenburg ob der Tauber?', name: 'Rothenburg ob der Tauber', lat: 49.377, lon: 10.179,
    fact: 'Die alte Stadtbefestigung kann man noch heute begehen.',
    source: 'https://de.wikipedia.org/wiki/Rothenburg_ob_der_Tauber',
  },
  {
    kind: 'place', id: 'town-konstanz', map: 'germany', text: 'Wo liegt Konstanz?', name: 'Konstanz', lat: 47.663, lon: 9.176,
    fact: 'Zum Konzil von 1414 bis 1418 kamen weit mehr Gäste, als die Stadt Einwohner hatte.',
    source: 'https://de.wikipedia.org/wiki/Konstanz',
  },
  {
    kind: 'place', id: 'town-oberammergau', map: 'germany', text: 'Wo liegt Oberammergau?', name: 'Oberammergau', lat: 47.599, lon: 11.064,
    fact: 'Viele Häuser sind außen bunt bemalt wie ein Bilderbuch. In Oberbayern nennt man das Lüftlmalerei.',
    source: 'https://de.wikipedia.org/wiki/Oberammergau',
  },
  {
    kind: 'place', id: 'town-eisenach', map: 'germany', text: 'Wo liegt Eisenach?', name: 'Eisenach', lat: 50.983, lon: 10.316,
    fact: 'Hier wurde 1685 Johann Sebastian Bach geboren.',
    source: 'https://de.wikipedia.org/wiki/Eisenach',
  },
  {
    kind: 'place', id: 'town-hameln', map: 'germany', text: 'Wo liegt Hameln?', name: 'Hameln', lat: 52.105, lon: 9.357,
    fact: 'Reiche Kaufleute und Adlige bauten hier um die Wette. Die prächtigen Häuser stehen bis heute.',
    source: 'https://de.wikipedia.org/wiki/Hameln',
  },
];
