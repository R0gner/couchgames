export const drawText = {
  question: (what: string) => `Zeichne aus dem Kopf: ${what}`,
  empty: 'Zeichne hier mit dem Finger',
  again: 'Nochmal',
  back: 'Zurückholen',
  send: 'Fertig',
  /** On the TV, while the shape is there and afterwards */
  look: 'Schaut es euch gut an!',
  now: 'Jetzt zeichnet jeder aus dem Kopf',
  sent: 'Dein Bild ist abgeschickt',
};

/** What is to be drawn, for every shape in shapes.ts */
export const shapeNames = {
  circle: 'einen Kreis',
  heart: 'ein Herz',
  star: 'einen Stern',
  house: 'das Haus vom Nikolaus',
  fish: 'diesen Fisch',
  boat: 'das Segelboot',
  tree: 'den Tannenbaum',
  umbrella: 'den Regenschirm',
  mushroom: 'den Pilz',
  cup: 'die Kaffeetasse',
  bulb: 'die Glühbirne',
  cat: 'die Katze',
  snail: 'die Schnecke',
  glasses: 'die Brille',
  germany: 'Deutschland',
  italy: 'Italien',
  // Animals: shapes/animals.ts
  elephant: 'den Elefanten',
  giraffe: 'die Giraffe',
  dachshund: 'den Dackel',
  mouse: 'die Maus',
  rabbit: 'den Hasen',
  pig: 'das Schwein',
  swan: 'den Schwan',
  penguin: 'den Pinguin',
  owl: 'die Eule',
  flamingo: 'den Flamingo',
  snake: 'die Schlange',
  turtle: 'die Schildkröte',
  whale: 'den Wal',
  dolphin: 'den Delfin',
  octopus: 'den Kraken',
  crab: 'die Krabbe',
  butterfly: 'den Schmetterling',
  spider: 'die Spinne am Faden',
  ladybug: 'den Marienkäfer',
  hedgehog: 'den Igel',
  bat: 'die Fledermaus',
  camel: 'das Kamel',
  lion: 'den Löwen',
  sheep: 'das Schaf',
  rooster: 'den Hahn',
  crocodile: 'das Krokodil',
  dinosaur: 'den Dinosaurier',
  stag: 'den Hirsch',
  shark: 'die Haifischflosse',
  // Food: shapes/food.ts
  apple: 'den Apfel',
  banana: 'die Banane',
  cherries: 'die Kirschen',
  strawberry: 'die Erdbeere',
  pineapple: 'die Ananas',
  carrot: 'die Möhre',
  icecream: 'die Eistüte',
  candy: 'das Bonbon',
  cheese: 'den Käse',
  friedegg: 'das Spiegelei',
  pretzel: 'die Brezel',
  burger: 'den Hamburger',
  pizza: 'das Stück Pizza',
  birthdaycake: 'die Geburtstagstorte',
  melon: 'das Stück Wassermelone',
  pumpkin: 'den Kürbis',
  croissant: 'das Croissant',
  eggcup: 'das Ei im Eierbecher',
  // Plants: shapes/nature.ts
  tulip: 'die Tulpe',
  cactus: 'den Kaktus',
  palm: 'die Palme',
  clover: 'das vierblättrige Kleeblatt',
  mapleleaf: 'das Ahornblatt',
  acorn: 'die Eichel',
  moon: 'den Mond',
  sun: 'die Sonne',
  raincloud: 'die Regenwolke',
  lightning: 'den Blitz',
  rainbow: 'den Regenbogen',
  saturn: 'den Saturn',
  snowflake: 'die Schneeflocke',
  snowman: 'den Schneemann',
  volcano: 'den Vulkan',
  flame: 'die Flamme',
  // What is in a home: shapes/home.ts
  chair: 'den Stuhl',
  armchair: 'den Sessel',
  teapot: 'die Teekanne',
  beermug: 'den Bierkrug',
  iron: 'das Bügeleisen',
  toilet: 'die Toilette',
  bathtub: 'die Badewanne',
  washingmachine: 'die Waschmaschine',
  alarmclock: 'den Wecker',
  key: 'den Schlüssel',
  padlock: 'das Vorhängeschloss',
  scissors: 'die Schere',
  comb: 'den Kamm',
  hourglass: 'die Sanduhr',
  wateringcan: 'die Gießkanne',
  plug: 'den Stecker',
  envelope: 'den Briefumschlag',
  book: 'das Buch',
  paperclip: 'die Büroklammer',
  hanger: 'den Kleiderbügel',
  gift: 'das Geschenk',
  toiletroll: 'das Klopapier',
  hairdryer: 'den Föhn',
  magnifier: 'die Lupe',
  corkscrew: 'den Korkenzieher',
  candle: 'die Kerze',
  // Clothes and jewelry: shapes/clothes.ts
  tshirt: 'das T-Shirt',
  dress: 'das Kleid',
  sock: 'die Socke',
  highheel: 'den Stöckelschuh',
  mitten: 'den Fausthandschuh',
  bowtie: 'die Fliege zum Hemd',
  crown: 'die Krone',
  ring: 'den Ring',
  // Vehicles: shapes/vehicles.ts
  car: 'das Auto',
  bus: 'den Bus',
  tractor: 'den Traktor',
  locomotive: 'die Dampflok',
  bicycle: 'das Fahrrad',
  airplane: 'das Flugzeug',
  helicopter: 'den Hubschrauber',
  balloon: 'den Heißluftballon',
  rocket: 'die Rakete',
  submarine: 'das U-Boot',
  steamship: 'den Dampfer',
  pram: 'den Kinderwagen',
  shoppingcart: 'den Einkaufswagen',
  scooter: 'den Motorroller',
  // Buildings: shapes/buildings.ts
  eiffel: 'den Eiffelturm',
  brandenburg: 'das Brandenburger Tor',
  pyramids: 'die Pyramiden',
  windmill: 'die Windmühle',
  lighthouse: 'den Leuchtturm',
  church: 'die Kirche',
  castle: 'die Burg',
  tent: 'das Zelt',
  igloo: 'das Iglu',
  bridge: 'die Hängebrücke',
  pisa: 'den Schiefen Turm von Pisa',
  stonehenge: 'Stonehenge',
  bigben: 'den Big Ben',
  tajmahal: 'das Taj Mahal',
  // Tools and devices: shapes/tech.ts
  hammer: 'den Hammer',
  saw: 'die Säge',
  magnet: 'den Magneten',
  telephone: 'das Telefon',
  camera: 'den Fotoapparat',
  television: 'den Fernseher',
  headphones: 'den Kopfhörer',
  microphone: 'das Mikrofon',
  anchor: 'den Anker',
  microscope: 'das Mikroskop',
  thermometer: 'das Thermometer',
  palette: 'die Farbpalette',
  trafficlight: 'die Ampel',
  sewingmachine: 'die Nähmaschine',
  // Toys: shapes/play.ts
  kite: 'den Drachen',
  spinningtop: 'den Kreisel',
  teddy: 'den Teddybären',
  dice: 'den Würfel',
  puzzle: 'das Puzzleteil',
  knight: 'den Springer aus dem Schach',
  football: 'den Fußball',
  trophy: 'den Pokal',
  slide: 'die Rutsche',
  swing: 'die Schaukel',
  bow: 'den Pfeil und den Bogen',
  guitar: 'die Gitarre',
  piano: 'die Klaviertasten',
  trumpet: 'die Trompete',
  drum: 'die Trommel',
  note: 'die Musiknote',
  // Signs: shapes/signs.ts
  trebleclef: 'den Notenschlüssel',
  ampersand: 'das Und-Zeichen',
  yinyang: 'das Zeichen für Yin und Yang',
  atsign: 'das At-Zeichen',
  smiley: 'den Smiley',
  skull: 'den Totenkopf',
  ghost: 'das Gespenst',
  hand: 'die Hand',
  mouth: 'die Lippen',
  tooth: 'den Zahn',
  bone: 'den Knochen',
  moustache: 'den Schnurrbart',
  thumbsup: 'den Daumen nach oben',
  horseshoe: 'das Hufeisen',
  witchhat: 'den Hexenhut',
  treasurechest: 'die Schatztruhe',
  ear: 'das Ohr',
  // Countries: shapes/lands.ts
  africa: 'Afrika',
  southamerica: 'Südamerika',
  australia: 'Australien',
  india: 'Indien',
  usa: 'die USA',
  france: 'Frankreich',
  spain: 'Spanien',
  britain: 'Großbritannien',
  iceland: 'Island',
  austria: 'Österreich',
  switzerland: 'die Schweiz',
  scandinavia: 'Norwegen, Schweden und Finnland',
  japan: 'Japan',
  sicily: 'Sizilien',
  sylt: 'Sylt',
  mallorca: 'Mallorca',
  bavaria: 'Bayern',
};

/** Shown with the points: something about the shape or about drawing it, at most 140 characters, with its source. Only where there is something to say. */
export const shapeFacts: Partial<Record<keyof typeof shapeNames, string>> = {
  // https://de.wikipedia.org/wiki/Giotto_di_Bondone
  circle: 'Der Maler Giotto soll dem Papst als Probe nur einen Kreis geschickt haben: mit freier Hand und so rund wie mit dem Zirkel.',
  // https://de.wikipedia.org/wiki/Herz_(Symbol)
  heart: 'Vorbild war kein echtes Herz, sondern ein Blatt: Vor Jahrtausenden malte man so die Blätter der Feige, später den Efeu.',
  // https://en.wikipedia.org/wiki/Pentagram
  star: 'Auch die Venus zeichnet so einen Stern: Von der Erde aus gesehen kommen in acht Jahren fünf Zacken zusammen.',
  // https://de.wikipedia.org/wiki/Haus_vom_Nikolaus
  house: 'Wer unten in einer Ecke anfängt, hat 44 Wege zum fertigen Haus. Nur bei 10 anderen bleibt man stecken.',
  // https://en.wikipedia.org/wiki/Ichthys
  fish: 'Zwei Bögen, fertig ist der Fisch: Daran sollen sich die ersten Christen heimlich erkannt haben.',
  // https://de.wikipedia.org/wiki/B%C3%BCsingen_am_Hochrhein
  germany: 'Ein Stück hat bestimmt jeder vergessen: Büsingen gehört zu Deutschland, liegt aber ganz von der Schweiz umgeben.',
  // https://de.wikipedia.org/wiki/Gargano
  italy: 'Der Stiefel hat sogar einen Sporn: So nennt man die Halbinsel Gargano, hinten über dem Absatz.',
  // https://en.wikipedia.org/wiki/Elephant
  elephant: 'Im ganzen Rüssel steckt kein einziger Knochen, dafür bis zu 150.000 Muskelbündel.',
  // https://en.wikipedia.org/wiki/Giraffe
  giraffe: 'So lang der Hals auch ist: Er hat nur sieben Wirbel, genau wie unserer.',
  // https://en.wikipedia.org/wiki/Waldi
  dachshund: 'Ein bunter Dackel namens Waldi war das erste offizielle Maskottchen von Olympischen Spielen, 1972 in München.',
  // https://en.wikipedia.org/wiki/Pig
  pig: 'Schwitzen wie ein Schwein? Schweine schwitzen kaum, darum kühlen sie sich im Schlamm.',
  // https://en.wikipedia.org/wiki/Owl
  owl: 'Eulen können ihren Kopf so weit drehen, dass sie bequem hinter sich schauen: um 270 Grad, eine Dreivierteldrehung.',
  // https://en.wikipedia.org/wiki/Flamingo
  flamingo: 'Flamingos schlüpfen grau. Rosa werden sie erst durch das, was sie fressen.',
  // https://en.wikipedia.org/wiki/Turtle
  turtle: 'Aus ihrem Panzer kann sie nicht heraus: Er ist aus ihren eigenen Rippen gewachsen.',
  // https://en.wikipedia.org/wiki/Common_bottlenose_dolphin
  dolphin: 'Delfine rufen sich beim Namen: Jeder hat seinen eigenen Pfiff, und die anderen machen ihn nach.',
  // https://en.wikipedia.org/wiki/Octopus
  octopus: 'Ein Krake hat nicht nur acht Arme, sondern auch drei Herzen.',
  // https://en.wikipedia.org/wiki/Butterfly
  butterfly: 'Schmetterlinge schmecken mit den Füßen: Kaum gelandet, wissen sie, was für ein Blatt das ist.',
  // https://en.wikipedia.org/wiki/European_hedgehog
  hedgehog: 'Ein Igel hat bis zu 6000 Stacheln. Die ersten bringt er schon bei der Geburt mit.',
  // https://en.wikipedia.org/wiki/Bat
  bat: 'Die Fledermaus ist das einzige Säugetier, das richtig fliegen kann. Alle anderen segeln nur.',
  // https://en.wikipedia.org/wiki/Camel
  camel: 'In den Höckern ist kein Wasser, sondern Fett. Und die Vorfahren der Kamele kamen aus Nordamerika.',
  // https://en.wikipedia.org/wiki/Lion
  lion: 'Der König der Tiere hat es gemütlich: Löwen ruhen rund 20 Stunden am Tag.',
  // https://en.wikipedia.org/wiki/Sheep
  sheep: 'Ein Schaf kann sich 50 andere Schafe am Gesicht merken, und das mehr als zwei Jahre lang.',
  // https://en.wikipedia.org/wiki/Crocodile
  crocodile: 'Ein Krokodil kann niemandem die Zunge herausstrecken: Sie ist im Maul festgewachsen.',
  // https://en.wikipedia.org/wiki/Dinosaur
  dinosaur: 'Ausgestorben sind sie gar nicht alle: Die Vögel draußen im Garten stammen von Dinosauriern ab.',
  // https://en.wikipedia.org/wiki/Banana
  banana: 'Für Botaniker ist die Banane eine Beere, die Erdbeere dagegen nicht.',
  // https://en.wikipedia.org/wiki/Strawberry
  strawberry: 'Die Körnchen außen sind die eigentlichen Früchte: Jedes ist eine winzige Nuss mit einem Samen darin.',
  // https://en.wikipedia.org/wiki/Carrot
  carrot: 'Vor tausend Jahren waren Möhren lila. Orange wurden sie erst durch Züchter in Holland.',
  // https://en.wikipedia.org/wiki/Emmental_cheese
  cheese: 'Die Löcher kommen von winzigem Heustaub, der beim Melken in die Milch fällt. Um ihn herum bildet sich Gas.',
  // https://en.wikipedia.org/wiki/Croissant
  croissant: 'So französisch ist es gar nicht: Vorbild war das Kipferl aus Österreich.',
  // https://en.wikipedia.org/wiki/Tulip_mania
  tulip: 'Als in Holland alle verrückt nach Tulpen waren, kostete eine besondere Zwiebel so viel wie fünf Häuser.',
  // https://en.wikipedia.org/wiki/Four-leaf_clover
  clover: 'Forscher haben Millionen Kleeblätter gezählt: Nur etwa eines von 5000 hat vier Blätter.',
  // https://en.wikipedia.org/wiki/Eurasian_jay
  acorn: 'Viele Eichen hat der Eichelhäher gepflanzt: Er vergräbt im Jahr mehr als tausend Eicheln als Vorrat.',
  // https://en.wikipedia.org/wiki/Moon
  moon: 'Jedes Jahr rückt der Mond fast vier Zentimeter weiter von uns weg.',
  // https://en.wikipedia.org/wiki/Sun
  sun: 'Wir sehen die Sonne immer so, wie sie vor acht Minuten war. So lange ist ihr Licht unterwegs.',
  // https://en.wikipedia.org/wiki/Lightning
  lightning: 'Ein Blitz macht die Luft um sich herum rund 30.000 Grad heiß. Die Sonne hat außen nicht einmal 6000.',
  // https://en.wikipedia.org/wiki/Rainbow
  rainbow: 'Eigentlich ist er ein ganzer Kreis. Aus dem Flugzeug kann man ihn manchmal so sehen.',
  // https://en.wikipedia.org/wiki/Saturn
  saturn: 'Hätte jemand eine Badewanne, die groß genug ist: Der Saturn würde darin schwimmen, so leicht ist er.',
  // https://en.wikipedia.org/wiki/Snowflake
  snowflake: 'Ganz gleichmäßig ist kaum eine: nicht einmal eine von tausend Schneeflocken.',
  // https://en.wikipedia.org/wiki/Snowman
  snowman: 'Die größte Schneefrau der Welt stand in Bethel in den USA. Sie war 37 Meter hoch.',
  // https://en.wikipedia.org/wiki/Volcano
  volcano: 'Alle Vulkane heißen nach einer kleinen Insel in Italien, und die nach dem römischen Gott des Feuers.',
  // https://en.wikipedia.org/wiki/Paper_clip
  paperclip: 'Im besetzten Norwegen steckte man sich im Krieg Büroklammern ans Revers: als stilles Zeichen des Widerstands.',
  // https://en.wikipedia.org/wiki/Toilet_paper_orientation
  toiletroll: 'Vorne oder hinten herunter? In Umfragen sind rund 70 Prozent für vorne.',
  // https://en.wikipedia.org/wiki/High-heeled_shoe
  highheel: 'Die ersten hohen Absätze trugen Reiter in Persien. Damit rutschten sie nicht aus dem Steigbügel.',
  // https://en.wikipedia.org/wiki/Bicycle
  bicycle: 'Wer Rad fährt, braucht für denselben Weg nur ein Fünftel der Kraft, die er zu Fuß braucht.',
  // https://en.wikipedia.org/wiki/Montgolfier_brothers
  balloon: 'Die ersten Passagiere waren ein Schaf, eine Ente und ein Hahn. Menschen trauten sich erst danach.',
  // https://en.wikipedia.org/wiki/Titanic
  steamship: 'Einer der vier Schornsteine der Titanic war vor allem Zierde. Für die Kessel hätten drei gereicht.',
  // https://en.wikipedia.org/wiki/Shopping_cart
  shoppingcart: 'Zuerst wollte ihn niemand. Da bezahlte der Erfinder Leute, die ihn fröhlich durch den Laden schoben.',
  // https://en.wikipedia.org/wiki/Eiffel_Tower
  eiffel: 'Er weicht der Sonne aus: Die warme Seite dehnt sich, und die Spitze neigt sich bis zu 18 Zentimeter weg.',
  // https://en.wikipedia.org/wiki/Brandenburg_Gate
  brandenburg: 'Napoleon nahm die Pferde oben auf dem Tor mit nach Paris. Nach seiner Niederlage kamen sie zurück.',
  // https://en.wikipedia.org/wiki/Great_Pyramid_of_Giza
  pyramids: 'Mehr als 3700 Jahre lang hat kein Mensch etwas Höheres gebaut als die größte Pyramide.',
  // https://en.wikipedia.org/wiki/Windmill
  windmill: 'In Holland sprechen Mühlen: An der Stellung der Flügel sah man, ob der Müller ein Kind bekam oder trauerte.',
  // https://en.wikipedia.org/wiki/Igloo
  igloo: 'Draußen 45 Grad unter null, drinnen bis zu 16 Grad darüber: Dafür reicht schon die Wärme der Menschen.',
  // https://en.wikipedia.org/wiki/Stonehenge
  stonehenge: 'Ein Teil der Steine kommt aus Wales. Das ist 240 Kilometer weit weg.',
  // https://en.wikipedia.org/wiki/Big_Ben
  bigben: 'Geht die Uhr falsch, legt man eine alte Penny-Münze auf das Pendel oder nimmt eine weg.',
  // https://en.wikipedia.org/wiki/Taj_Mahal
  tajmahal: 'Die vier Türme neigen sich leicht nach außen. Falls einer umfällt, trifft er nicht das Grab.',
  // https://en.wikipedia.org/wiki/Celsius
  thermometer: 'Bei Herrn Celsius war es umgekehrt: Wasser kochte bei 0 Grad und gefror bei 100.',
  // https://en.wikipedia.org/wiki/Traffic_light
  trafficlight: 'Die erste Ampel stand in London und lief mit Gas. Nach ein paar Wochen flog sie in die Luft.',
  // https://en.wikipedia.org/wiki/Teddy_bear
  teddy: 'Er heißt nach dem Präsidenten Theodore Roosevelt. Der konnte den Spitznamen Teddy nicht leiden.',
  // https://en.wikipedia.org/wiki/Dice
  dice: 'Was sich gegenüberliegt, ergibt zusammen sieben. So war es schon bei einem Würfel, der rund 4000 Jahre alt ist.',
  // https://en.wikipedia.org/wiki/Jigsaw_puzzle
  puzzle: 'Die ersten Puzzles waren zersägte Landkarten. Kinder sollten damit Erdkunde lernen.',
  // https://en.wikipedia.org/wiki/Ball_(association_football)
  football: 'Der klassische Ball hat 12 Fünfecke und 20 Sechsecke.',
  // https://en.wikipedia.org/wiki/Clef
  trebleclef: 'Eigentlich ist er ein verschnörkelter Buchstabe: ein G. Er zeigt, auf welcher Linie das G liegt.',
  // https://en.wikipedia.org/wiki/Ampersand
  ampersand: 'Darin verstecken sich ein E und ein T: „et“ ist das lateinische Wort für „und“.',
  // https://en.wikipedia.org/wiki/At_sign
  atsign: 'In Dänemark heißt es Elefantenrüssel-A, in Tschechien Rollmops und in Israel Strudel.',
  // https://en.wikipedia.org/wiki/Smiley
  smiley: 'Der Grafiker Harvey Ball soll den gelben Smiley in zehn Minuten gezeichnet haben. Er bekam dafür 45 Dollar.',
  // https://en.wikipedia.org/wiki/Hand https://en.wikipedia.org/wiki/Human_skeleton
  hand: 'In jeder Hand stecken 27 Knochen. In beiden zusammen ist das gut ein Viertel von allen, die wir haben.',
  // https://en.wikipedia.org/wiki/Tooth_enamel
  tooth: 'Zahnschmelz ist das Härteste, was wir im Körper haben, härter als jeder Knochen.',
  // https://en.wikipedia.org/wiki/Stapes
  ear: 'Tief im Ohr sitzt der kleinste Knochen des Menschen. Er sieht aus wie ein Steigbügel und heißt auch so.',
  // https://en.wikipedia.org/wiki/Brazil%E2%80%93France_border
  france: 'Die längste Grenze hat Frankreich mit Brasilien: Französisch-Guayana in Südamerika gehört dazu.',
  // https://en.wikipedia.org/wiki/Iceland
  iceland: 'Die meisten Isländer haben keinen Familiennamen. Sie heißen nach dem Vornamen ihres Vaters.',
  // https://en.wikipedia.org/wiki/Switzerland
  switzerland: 'Laut Gesetz hat die Schweiz gar keine Hauptstadt. Bern nennt sich nur Bundesstadt.',
  // https://en.wikipedia.org/wiki/Japan
  japan: 'Zu Japan gehören 14.125 Inseln. Da darf man beim Zeichnen ein paar vergessen.',
  // https://en.wikipedia.org/wiki/Sylt
  sylt: 'Eine Straße nach Sylt gibt es nicht. Über den Damm fährt nur die Bahn, und die nimmt die Autos mit.',
};
