/** Everything that always looks the same and is neither a company's logo nor a traffic sign nor a flag (docs/recall.md). */
import type { Sign } from '../types';

const commons = (file: string): string => `https://commons.wikimedia.org/wiki/File:${file}`;
const BLACK = ['#000000'] as const;

export const SYMBOLS: readonly Sign[] = [
  {
    id: 'symbol-recycling', kind: 'symbol', text: 'Das Zeichen für Recycling', paints: BLACK,
    fact: { text: 'Die drei Pfeile hat ein 23-jähriger Student entworfen, für einen Wettbewerb.', source: 'https://en.wikipedia.org/wiki/Recycling_symbol' },
    from: { page: commons('Recycling_symbol.svg'), licence: 'public domain' },
  },
  {
    id: 'symbol-green-dot', kind: 'symbol', text: 'Der Grüne Punkt', paints: ['#00a43b'],
    from: { page: commons('Der_Gr%C3%BCne_Punkt.svg'), licence: 'public domain' },
  },
  {
    id: 'symbol-bluetooth', kind: 'symbol', text: 'Das Zeichen für Bluetooth', paints: ['#0a3d91'],
    fact: { text: 'Das Zeichen verbindet zwei Runen: die Anfangsbuchstaben des Wikingerkönigs Harald Blauzahn.', source: 'https://en.wikipedia.org/wiki/Bluetooth' },
    from: { page: commons('Bluetooth.svg'), licence: 'public domain' },
  },
  {
    id: 'symbol-usb', kind: 'symbol', text: 'Das Zeichen für USB', paints: BLACK,
    from: { page: commons('USB_icon.svg'), licence: 'public domain' },
  },
  {
    id: 'symbol-radioactive', kind: 'symbol', text: 'Das Zeichen für Radioaktivität', paints: BLACK,
    fact: { text: 'Als es 1946 in Berkeley erfunden wurde, war das Zeichen violettrot auf blauem Grund.', source: 'https://en.wikipedia.org/wiki/Hazard_symbol' },
    from: { page: commons('ISO_7010_W003.svg'), licence: 'own' },
  },
  {
    id: 'symbol-high-voltage', kind: 'symbol', text: 'Das Warnzeichen für Hochspannung', paints: ['#000000', '#f9a800'],
    from: { page: commons('ISO_7010_W012.svg'), licence: 'public domain' },
  },
  {
    id: 'symbol-no-smoking', kind: 'symbol', text: 'Das Schild „Rauchen verboten“', paints: ['#b71f2e', '#000000'],
    from: { page: commons('ISO_7010_P002.svg'), licence: 'public domain' },
  },
  {
    id: 'symbol-wheelchair', kind: 'symbol', text: 'Das Zeichen für Rollstuhlfahrer', paints: ['#0055a4'],
    fact: { text: 'Im ersten Entwurf hatte die Figur im Rollstuhl noch keinen Kopf.', source: 'https://en.wikipedia.org/wiki/International_Symbol_of_Access' },
    from: { page: commons('International_Symbol_of_Access.svg'), licence: 'public domain' },
  },
  {
    id: 'symbol-peace', kind: 'symbol', text: 'Das Peace-Zeichen', paints: BLACK,
    fact: { text: 'Es legt die Winkersignale für N und D übereinander, kurz für nukleare Abrüstung.', source: 'https://en.wikipedia.org/wiki/Peace_symbols' },
    from: { page: commons('Peace_sign.svg'), licence: 'own' },
  },
  {
    id: 'symbol-yin-yang', kind: 'symbol', text: 'Das Zeichen für Yin und Yang', paints: BLACK,
    from: { page: commons('Yin_yang.svg'), licence: 'public domain' },
  },
  {
    id: 'symbol-euro', kind: 'symbol', text: 'Das Zeichen für den Euro', paints: BLACK,
    fact: { text: 'Das Zeichen geht auf das griechische Epsilon zurück, die zwei Striche stehen für Stabilität.', source: 'https://en.wikipedia.org/wiki/Euro_sign' },
    from: { page: commons('Euro_symbol_black.svg'), licence: 'public domain' },
  },
  {
    id: 'symbol-ce', kind: 'symbol', text: 'Das CE-Zeichen', paints: BLACK,
    fact: { text: 'Das CE-Zeichen ist kein Gütesiegel: Der Hersteller bringt es selbst an.', source: 'https://de.wikipedia.org/wiki/CE-Kennzeichnung' },
    from: { page: commons('Conformit%C3%A9_Europ%C3%A9enne_(logo).svg'), licence: 'public domain' },
  },
  {
    id: 'symbol-infinity', kind: 'symbol', text: 'Das Zeichen für unendlich', paints: BLACK,
    from: { page: commons('Infinite.svg'), licence: 'own' },
  },
  {
    id: 'symbol-male', kind: 'symbol', text: 'Das Zeichen für männlich', paints: BLACK,
    from: { page: commons('Male_symbol.svg'), licence: 'own' },
  },
  {
    id: 'symbol-female', kind: 'symbol', text: 'Das Zeichen für weiblich', paints: BLACK,
    from: { page: commons('Female_symbol.svg'), licence: 'own' },
  },
  {
    id: 'symbol-treble-clef', kind: 'symbol', text: 'Der Violinschlüssel', paints: BLACK,
    fact: { text: 'Der Violinschlüssel hat sich aus einem handgeschriebenen G entwickelt.', source: 'https://de.wikipedia.org/wiki/Notenschl%C3%BCssel' },
    from: { page: commons('GClef.svg'), licence: 'public domain' },
  },
  {
    id: 'symbol-clubs', kind: 'symbol', text: 'Das Kreuz von den Spielkarten', paints: BLACK,
    from: { page: commons('SuitClubs.svg'), licence: 'public domain' },
  },
  {
    id: 'symbol-heart', kind: 'symbol', text: 'Das Herz von den Spielkarten', paints: ['#dd1a1e'],
    from: { page: commons('SuitHearts.svg'), licence: 'own' },
  },
  {
    id: 'symbol-nikolaus-house', kind: 'symbol', text: 'Das Haus vom Nikolaus', paints: BLACK,
    fact: { text: 'Wer unten links anfängt, hat 44 Wege, das Haus in einem Zug zu zeichnen.', source: 'https://de.wikipedia.org/wiki/Haus_vom_Nikolaus' },
    from: { page: 'https://de.wikipedia.org/wiki/Haus_vom_Nikolaus', licence: 'own' },
  },
  {
    id: 'symbol-mill-board', kind: 'symbol', text: 'Das Spielbrett für Mühle', paints: BLACK,
    fact: { text: 'In den Königsthron Karls des Großen in Aachen ist ein Mühlebrett eingeritzt.', source: 'https://de.wikipedia.org/wiki/M%C3%BChle_(Spiel)' },
    from: { page: commons('Nine_Men%27s_Morris_board.svg'), licence: 'own' },
  },
  {
    id: 'symbol-piano', kind: 'symbol', text: 'Die Tasten eines Klaviers, von C bis H', paints: BLACK,
    from: { page: commons('Klaviatur-3-en.svg'), licence: 'own' },
  },
  {
    id: 'symbol-traffic-light', kind: 'symbol', text: 'Eine Ampel für Autos', paints: ['#000000', '#e2001a', '#ffb400', '#00a14b'],
    from: { page: commons('Traffic_lights_icon.svg'), licence: 'own' },
  },
  {
    id: 'symbol-football-pitch', kind: 'symbol', text: 'Das Fußballfeld von oben, quer', paints: ['#1e7d32'],
    fact: { text: 'Fußballfelder sind nicht alle gleich groß: 90 bis 120 Meter Länge sind erlaubt.', source: 'https://de.wikipedia.org/wiki/Fu%C3%9Fballregeln' },
    from: { page: commons('Football_pitch_metric.svg'), licence: 'own' },
  },
  {
    id: 'symbol-tennis-court', kind: 'symbol', text: 'Ein Tennisplatz von oben, quer', paints: BLACK,
    from: { page: commons('Tennis_court_metric.svg'), licence: 'own' },
  },
  {
    id: 'symbol-big-dipper', kind: 'symbol', text: 'Der Große Wagen am Himmel', paints: BLACK,
    fact: { text: 'Wer über dem mittleren Deichselstern noch das „Reiterlein“ sieht, hat gute Augen.', source: 'https://de.wikipedia.org/wiki/Alkor_(Stern)' },
    from: { page: 'https://de.wikipedia.org/wiki/Gro%C3%9Fer_B%C3%A4r', licence: 'own' },
  },
  {
    id: 'symbol-hazard-lights', kind: 'symbol', text: 'Der Knopf für die Warnblinker', paints: ['#d40000'],
    from: { page: 'https://de.wikipedia.org/wiki/Fahrtrichtungsanzeiger', licence: 'own' },
  },
  {
    id: 'symbol-washing', kind: 'symbol', text: 'Das Pflegezeichen fürs Waschen', paints: BLACK,
    from: { page: commons('Waschen.svg'), licence: 'public domain' },
  },
  {
    id: 'symbol-ironing', kind: 'symbol', text: 'Das Pflegezeichen fürs Bügeln', paints: BLACK,
    from: { page: 'https://de.wikipedia.org/wiki/Textilpflegesymbol', licence: 'own' },
  },
  {
    id: 'symbol-no-tumble-dry', kind: 'symbol', text: 'Das Zeichen „nicht in den Trockner“', paints: BLACK,
    from: { page: 'https://de.wikipedia.org/wiki/Textilpflegesymbol', licence: 'own' },
  },
  {
    id: 'symbol-high-beam', kind: 'symbol', text: 'Die Kontrollleuchte fürs Fernlicht', paints: ['#0a4fc4'],
    from: { page: commons('ISO_7000_-_Ref-No_0082.svg'), licence: 'public domain' },
  },
  {
    id: 'symbol-car-battery', kind: 'symbol', text: 'Die Batterie-Warnleuchte im Auto', paints: ['#d40000'],
    from: { page: commons('ISO_7000_-_Ref-No_0247.svg'), licence: 'public domain' },
  },
  {
    id: 'symbol-oil-light', kind: 'symbol', text: 'Die Öl-Warnleuchte im Auto', paints: ['#d40000'],
    from: { page: commons('ISO_7000_-_Ref-No_0248.svg'), licence: 'public domain' },
  },
];
