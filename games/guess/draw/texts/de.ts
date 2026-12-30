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
};
