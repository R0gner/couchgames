/**
 * How the presenter asks a question, by its id: a sentence with a gap does not work aloud. It never says more about the answer than
 * the sentence does, and its last words make clear what is missing.
 */
export const aloud: Readonly<Record<string, string>> = {
  'bluff-stationmaster': 'Es geht nach Japan, an den kleinen Bahnhof Kishi. Dort war jahrelang jemand ganz Besonderes der Bahnhofsvorsteher. Nur … wer?',
  'bluff-emu': 'Australien, im Jahr 1932. Die Armee rückt mit Maschinengewehren aus. Und zwar gegen … wen?',
  'bluff-headless': 'Der Hahn Mike wurde in Amerika berühmt. Er lebte achtzehn Monate lang ohne … was?',
  'bluff-dancing': 'Straßburg, im Jahr 1518. Viele Menschen fangen mit etwas an, und dann können sie nicht mehr damit aufhören. Nur … womit?',
  'bluff-candyfloss': 'Im Jahr 1897 ließen sich zwei Männer eine Maschine für Zuckerwatte patentieren. Der eine war Konditor. Und der andere … was war der von Beruf?',
  'bluff-schiller': 'Friedrich Schiller hatte in seinem Schreibtisch eine besondere Schublade. Sie war immer voll. Nur … womit?',
  'bluff-eiffel': 'Victor Lustig war ein Betrüger. Eines Tages verkaufte er einem Schrotthändler etwas. Nur … was?',
  'bluff-moon': 'Der Astronaut Alan Shepard war auf dem Mond, und er hat dort etwas gespielt. Nur … was?',
  'bluff-pigeon': 'Im Taunus lebte einmal ein Apotheker, der hatte Brieftauben. Denen schnallte er etwas um. Nur … was?',
  'bluff-microwave': 'Wie wurde die Mikrowelle entdeckt? Einem Techniker ist etwas in der Tasche geschmolzen. Nur … was?',
  'bluff-karaoke': 'Karaoke ist ein japanisches Wort. Übersetzt bedeutet es … was eigentlich?',
  'bluff-space-cat': 'Im Jahr 1963 schickte Frankreich etwas in den Weltraum. Oder jemanden. Nur … wen oder was?',
  'bluff-pickles': 'Kurz vor der Fußball-Weltmeisterschaft 1966 wurde der Pokal gestohlen. Er ist wieder aufgetaucht. Gefunden hat ihn … wer?',
  'bluff-bubble-wrap': 'Ihr kennt die Folie mit den kleinen Luftpolstern. Im Jahr 1957 war sie eigentlich für etwas anderes gedacht. Nur … wofür?',
};
