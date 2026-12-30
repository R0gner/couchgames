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
};

/** Shown with the points: something about the thing or about drawing it, at most 140 characters, with its source. English in the same order. */
export const shapeFacts: Record<keyof typeof shapeNames, string> = {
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
  // https://de.wikipedia.org/wiki/Segeln
  boat: 'Ein Segelboot kann schräg gegen den Wind fahren. Manche sind sogar schneller als der Wind, der sie antreibt.',
  // https://de.wikipedia.org/wiki/Nordmann-Tanne
  tree: 'Die Nordmanntanne kommt gar nicht aus dem Norden. Der Biologe Alexander von Nordmann fand sie 1835 im Kaukasus.',
  // https://en.wikipedia.org/wiki/Umbrella
  umbrella: 'Um 1750 traute sich in London der erste Mann mit einem Schirm auf die Straße. Er musste sich dafür viel Spott anhören.',
  // https://de.wikipedia.org/wiki/Hallimasch
  mushroom: 'Das größte Lebewesen der Welt soll ein Pilz sein: Ein Hallimasch in Oregon wächst unter neun Quadratkilometern Wald.',
  // https://en.wikipedia.org/wiki/Saucer
  cup: 'Im 18. Jahrhundert gossen viele ihren heißen Kaffee in die Untertasse und tranken daraus. So wurde er schneller kühl.',
  // https://de.wikipedia.org/wiki/Gl%C3%BChlampe
  bulb: 'In einer Feuerwache in Kalifornien brennt eine Glühbirne schon seit 1901, fast ohne Pause.',
  // https://de.wikipedia.org/wiki/Hauskatze
  cat: 'Wilde Katzen miauen kaum. Unsere machen es wie kleine Kätzchen, weil sie dafür Futter und Streicheln bekommen.',
  // https://de.wikipedia.org/wiki/Schneckenk%C3%B6nig
  snail: 'Weinbergschnecken drehen ihr Haus rechts herum. Höchstens eine von 40.000 dreht links: Sie heißt Schneckenkönig.',
  // https://de.wikipedia.org/wiki/Brille
  glasses: 'Die ersten Brillen gab es vor gut 700 Jahren. Bügel hatten sie noch nicht, man setzte sie sich nur auf die Nase.',
  // https://de.wikipedia.org/wiki/B%C3%BCsingen_am_Hochrhein
  germany: 'Ein Stück hat bestimmt jeder vergessen: Büsingen gehört zu Deutschland, liegt aber ganz von der Schweiz umgeben.',
  // https://de.wikipedia.org/wiki/Gargano
  italy: 'Der Stiefel hat sogar einen Sporn: So nennt man die Halbinsel Gargano, hinten über dem Absatz.',
};
