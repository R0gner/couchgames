import type { WordQuestion } from '../types';

/** The collection of proverbs that proves how they go on */
const PROVERBS = 'https://de.wikiquote.org/wiki/Deutsche_Sprichw%C3%B6rter';
/** Where winged words come from, one page per letter */
const winged = (letter: string) => `https://de.wikipedia.org/wiki/Liste_gefl%C3%BCgelter_Worte/${letter}`;
const page = (title: string) => `https://de.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`;
const english = (title: string) => `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`;
/** An entry of the dictionary of proverbs by K. F. W. Wander, 1867 to 1880: how they were said earlier, and what other peoples say */
const wander = (entry: string) => `https://woerterbuchnetz.de/?sigle=Wander&lemid=${entry}`;
const wiktionary = (title: string) => `https://de.wiktionary.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`;

type Row = [id: string, text: string, answer: string, fact: string, more?: { also?: string[]; source?: string }];

/** Only those with one ending that everybody knows. Jokes need no proof, the story behind it is on the page named with it. Ids stay as they are for ever. */
const rows: Row[] = [
  // Of the day, the weather and what grows
  ['tag-abend', 'Man soll den Tag nicht ...', 'vor dem Abend loben', 'In der alten Edda geht der Rat noch weiter: Lobe das Eis erst, wenn du drüber bist, und das Bier erst, wenn es getrunken ist.', { also: ['vorm Abend loben'], source: 'https://sacred-texts.com/neu/poe/poe04.htm' }],
  ['schwalbe', 'Eine Schwalbe macht noch ...', 'keinen Sommer', 'In der Fabel von Äsop verkauft ein junger Mann seinen Mantel, weil er eine Schwalbe sieht. Dann wird es wieder kalt.', { also: ['lange keinen Sommer'], source: winged('E') }],
  ['wald', 'Wie man in den Wald hineinruft, so ...', 'schallt es heraus', 'Schon vor 800 Jahren dichtete Freidank das fast genauso. Gemeint ist das Echo: Es antwortet in dem Ton, in dem man ruft.', { also: ['schallt es zurück', 'schallt es auch heraus', 'schallt es wider', 'hallt es zurück', 'hallt es wider', 'kommt es zurück', 'kommt es auch zurück'], source: wander('W00102') }],
  ['baeume', 'Er sieht den Wald vor lauter ...', 'Bäumen nicht', 'Das schrieb der Dichter Wieland 1768 über Philosophen, die eine Liebesgeschichte direkt vor ihrer Nase nicht bemerken.', { also: ['Bäumen nicht mehr', 'Bäumen'], source: page('Musarion') }],
  ['tropfen', 'Steter Tropfen ...', 'höhlt den Stein', 'Ein Rat für Verliebte: So stand es schon vor 2000 Jahren bei Ovid, in seinem Buch über die Kunst des Verführens.', { source: winged('S') }],
  ['wind', 'Wer Wind sät, wird ...', 'Sturm ernten', 'So warnt in der Bibel der Prophet Hosea sein Volk. In Luthers Übersetzung erntete man noch ein „Ungewitter“.', { also: ['ernten Sturm', 'Sturm'], source: 'https://bibeltext.com/hosea/8-7.htm' }],

  // Animals
  ['gaul', 'Einem geschenkten Gaul ...', 'schaut man nicht ins Maul', 'An den Zähnen sieht man, wie alt ein Pferd ist. Bei Geschenken fragt man lieber nicht.', { also: ['guckt man nicht ins Maul', 'sieht man nicht ins Maul', 'blickt man nicht ins Maul', 'schaut man nicht in das Maul'], source: winged('E') }],
  ['huhn', 'Ein blindes Huhn findet auch mal ...', 'ein Korn', 'Auf Latein war es eine blinde Taube, und sie fand kein Korn, sondern eine Erbse.', { source: wander('H01741') }],
  ['kraehe', 'Eine Krähe hackt der anderen ...', 'kein Auge aus', 'Martin Luther hat diesen Spruch gesammelt. Auf Latein gibt es ihn auch mit Wölfen: Kein Wolf beißt einen Wolf.', { also: ['kein Auge heraus', 'nicht die Augen aus', 'die Augen nicht aus'], source: wander('K01419') }],
  ['maeuse', 'Ist die Katze aus dem Haus, ...', 'tanzen die Mäuse auf dem Tisch', 'In Surinam erzählt man es wilder: Ist die Katze tot, macht sich die Ratte aus ihrem Fell eine Trommel.', { also: ['tanzen die Mäuse', 'tanzen die Mäuse auf den Tischen', 'haben die Mäuse Kirmes', 'freuen sich die Mäuse'], source: wander('K00410') }],
  ['speck', 'Mit Speck ...', 'fängt man Mäuse', 'Heute nimmt man für die Falle lieber Nüsse, Rosinen, Schokolade oder sogar Gummibärchen.', { also: ['fängt man die Mäuse'], source: page('Mausefalle') }],
  ['spatz', 'Lieber den Spatz in der Hand als ...', 'die Taube auf dem Dach', 'In Arabien klang das noch stärker: Tausend Kraniche in der Luft sind nicht so viel wert wie ein Spatz in der Hand.', { source: wander('S02495') }],
  ['kleinvieh', 'Kleinvieh macht ...', 'auch Mist', 'Mist war früher wertvoller Dünger. Ein großer, ordentlicher Misthaufen galt als der Stolz jedes Bauern.', { also: ['Mist'], source: page('Mist') }],
  ['teufel-fliegen', 'In der Not frisst der Teufel ...', 'Fliegen', 'Fliegen passen gut zu ihm: Sein alter Name Beelzebub bedeutet wörtlich „Herr der Fliegen“.', { also: ['auch Fliegen'], source: page('Beelzebub') }],
  ['eichhoernchen', 'Mühsam ernährt sich ...', 'das Eichhörnchen', 'Seine Nüsse findet es vor allem mit der Nase wieder. Aus den vergessenen wachsen im Frühjahr neue Bäume.', { source: page('Eurasisches Eichhörnchen') }],
  ['schlafende-hunde', 'Schlafende Hunde soll man ...', 'nicht wecken', 'In Frankreich hieß es weiter: Weckst du den Hund und er beißt dich, dann hat er recht.', { also: ['lieber nicht wecken', 'besser nicht wecken', 'nicht aufwecken', 'schlafen lassen', 'ruhen lassen', 'in Ruhe lassen'], source: wander('H01794') }],
  ['hase', 'Viele Hunde sind ...', 'des Hasen Tod', 'Der Hase würde sagen: Schon einer ist mir zu viel.', { also: ['dem Hasen sein Tod', 'der Tod des Hasen'] }],

  // Food and drink
  ['suppe', 'Es wird nichts so heiß gegessen, ...', 'wie es gekocht wird', 'Nur bei der ersten Kartoffel vergisst man es jedes Mal.', { also: ['wie es gekocht wurde', 'wie es gekocht ist', 'wie gekocht wird'] }],
  ['bauch', 'Ein voller Bauch ...', 'studiert nicht gern', 'Auf Latein reimt sich der Satz sogar: Plenus venter non studet libenter.', { also: ['studiert nicht gerne', 'lernt nicht gern', 'lernt nicht gerne'], source: wander('B00230') }],
  ['bauer', 'Was der Bauer nicht kennt, das ...', 'frisst er nicht', 'So ging es der Kartoffel. Friedrich der Große musste ihren Anbau befehlen, und Pfarrer warben als „Knollenprediger“ für sie.', { also: ['isst er nicht'], source: page('Kartoffelbefehl') }],
  ['wein', 'Im Wein liegt ...', 'die Wahrheit', 'Tacitus erzählt, die Germanen hätten bei Beratungen immer getrunken: Wer betrunken ist, könne nicht gut lügen.', { source: page('In vino veritas') }],
  ['hunger', 'Hunger ist ...', 'der beste Koch', 'So steht es schon im Mittelalter beim Dichter Freidank: Er sei der beste Koch, den es je gab oder noch geben wird.', { source: winged('H') }],
  ['brot-lied', 'Wes Brot ich ess, des ...', 'Lied ich sing', 'Den Spruch gibt es seit 1000 Jahren, zuerst auf Latein. Heute fällt er oft, wenn es um freie Forschung und Presse geht.', { source: wiktionary('wes Brot ich ess, des Lied ich sing') }],
  ['kartoffeln', 'Der dümmste Bauer erntet ...', 'die dicksten Kartoffeln', 'Sagt meistens der mit den kleineren Kartoffeln.', { also: ['die größten Kartoffeln', 'hat die dicksten Kartoffeln', 'immer die dicksten Kartoffeln', 'immer die größten Kartoffeln', 'dicke Kartoffeln', 'die dicksten'] }],

  // Work and money
  ['aufschieben', 'Was du heute kannst besorgen, das ...', 'verschiebe nicht auf morgen', 'Das liest man am besten morgen noch einmal in Ruhe.', { also: ['verschieb nicht auf morgen', 'verschiebe nicht bis morgen', 'schieb nicht auf morgen', 'schiebe nicht auf morgen'] }],
  ['faule-leute', 'Morgen, morgen, nur nicht heute, ...', 'sagen alle faulen Leute', 'So beginnt ein Kinderlied von 1766. Am Ende nimmt sich der Sänger aber fest vor, ab jetzt jeden Tag etwas Gutes zu tun.', { also: ['sagen alle faule Leute', 'sagen die faulen Leute', 'sagen faule Leute'], source: winged('M') }],
  ['handwerk', 'Handwerk hat ...', 'goldenen Boden', 'Den Spruch gab es früher auch bitter: sprach der Weber, da schien ihm die Sonne in den leeren Brotbeutel.', { also: ['einen goldenen Boden'], source: 'https://www.deutsche-handwerks-zeitung.de/?p=162133' }],
  ['spaene', 'Wo gehobelt wird, ...', 'da fallen Späne', 'In den Niederlanden fallen dabei Locken: So heißen dort die Hobelspäne, weil sie sich so schön ringeln.', { also: ['fallen Späne', 'fallen auch Späne', 'fliegen Späne', 'fallen die Späne', 'da fallen die Späne', 'da fliegen Späne', 'fliegen die Späne', 'da fliegen die Späne', 'da fallen auch Späne'], source: wander('H01360') }],
  ['eisen', 'Man muss das Eisen schmieden, ...', 'solange es heiß ist', 'Beim Kaffee ist es genauso.', { also: ['so lang es noch heiß ist', 'solange es noch heiß ist', 'wenn es heiß ist', 'wenn es noch heiß ist', 'solange es warm ist', 'solange es noch warm ist'] }],
  ['schuster', 'Schuster, bleib bei ...', 'deinem Leisten', 'Der Leisten ist der nachgemachte Fuß, auf dem der Schuster seine Schuhe baut.', { also: ['deinen Leisten'], source: 'https://de.wikipedia.org/wiki/Leisten' }],
  ['besen', 'Neue Besen ...', 'kehren gut', 'Im 19. Jahrhundert hatte der Spruch einen Haken: Neue Besen wischen gut, nur gehen sie nicht in die Winkel.', { also: ['fegen gut'], source: wander('B00722') }],
  ['pfennig', 'Wer den Pfennig nicht ehrt, ...', 'ist des Talers nicht wert', 'In Preußen steckten im 19. Jahrhundert 360 Pfennige in einem Taler. So viele musste man also ehren.', { also: ['ist den Taler nicht wert', 'ist des Talers nicht würdig', 'ist der Mark nicht wert'], source: page('Silbergroschen') }],
  ['zimmermann', 'Die Axt im Haus erspart ...', 'den Zimmermann', 'Das sagt Wilhelm Tell bei Schiller, nachdem er selbst sein Hoftor geflickt hat.', { source: winged('D') }],

  // People and how they get along
  ['grube', 'Wer andern eine Grube gräbt, ...', 'fällt selbst hinein', 'Der Satz steht in der Bibel. Auch die Perser kannten ihn: Die Grube liegt immer auf dem Weg dessen, der sie gräbt.', { also: ['fällt selber rein', 'fällt selber hinein', 'fällt selbst rein'], source: wander('G01455') }],
  ['glashaus', 'Wer im Glashaus sitzt, soll ...', 'nicht mit Steinen werfen', 'In der alten Fassung zielte man genauer: Wer ein gläsernes Haus hat, soll keine Steine auf das Dach des Nachbarn werfen.', { also: ['keine Steine werfen', 'nicht mit Steinen schmeißen', 'keine Steine schmeißen', 'lieber nicht mit Steinen werfen'], source: wander('H00482') }],
  ['dritter', 'Wenn zwei sich streiten, ...', 'freut sich der Dritte', 'In einer Fabel von Äsop kämpfen Löwe und Bär um ein Zicklein, bis beide umfallen. Dann kommt der Fuchs und trägt es fort.', { also: ['lacht der Dritte', 'freut sich ein Dritter', 'dann freut sich der Dritte'], source: 'https://www.gutenberg.org/files/11339/11339-h/11339-h.htm' }],
  ['topf', 'Jeder Topf findet ...', 'seinen Deckel', 'Um 1600 klang das weniger romantisch: Auf einen schiefen Topf gehört ein schiefer Deckel.', { also: ['einen Deckel', 'den passenden Deckel', 'auch seinen Deckel', 'seinen passenden Deckel', 'irgendwann seinen Deckel'], source: wander('T00521') }],
  ['neckt', 'Was sich liebt, das ...', 'neckt sich', 'Vor 150 Jahren gab es dazu einen bösen Witz: „Was sich liebt, das neckt sich“, sagte die Katze zur Maus und fraß sie.', { source: wander('L00644') }],
  ['kinder', 'Kleine Kinder, kleine Sorgen, große Kinder, ...', 'große Sorgen', 'In der Schweiz sagte man es so: Sind sie klein, treten sie einem auf die Füße. Sind sie groß, treten sie einem aufs Herz.', { source: wander('K00647') }],
  ['haenschen', 'Was Hänschen nicht lernt, ...', 'lernt Hans nimmermehr', 'Stimmt gar nicht: Man kann mit 75 noch lernen, wie man am Handy Sprichwörter tippt.', { also: ['lernt der Hans nimmermehr', 'lernt Hans nie mehr', 'lernt der Hans nie mehr', 'lernt Hans nie', 'lernt der Hans nie', 'lernt Hans nicht mehr'] }],
  ['gern', 'Gleich und gleich ...', 'gesellt sich gern', 'Schon bei Homer steht das, als Beleidigung: Ein Ziegenhirt ruft es, als ein Schweinehirt mit einem Bettler daherkommt.', { also: ['gesellt sich gerne'], source: 'https://projekt-gutenberg.org/authors/homer/books/homer-odyssee-17-bis-24-gesang/chapter/2' }],
  ['lacht', 'Wer zuletzt lacht, ...', 'lacht am besten', 'Oder er hat den Witz jetzt erst verstanden.', { also: ['lacht am längsten'] }],
  ['tuer', 'Jeder kehre vor ...', 'seiner eigenen Tür', 'Früher kam noch ein zweiter Teil: So werden alle Gassen rein. Es ging also wirklich um den Dreck auf der Straße.', { also: ['seiner Tür', 'der eigenen Tür', 'seiner Haustür', 'seiner eigenen Türe', 'seiner eigenen Haustür', 'der eigenen Haustür'], source: wander('K00526') }],

  // Luck, wisdom and patience
  ['unglueck', 'Ein Unglück ...', 'kommt selten allein', 'Eine alte Fassung reimt sich sogar: Eh ein Unglück käm allein, schlüg sich eh ein Haufen drein.', { also: ['kommt nie allein'], source: wander('U00361') }],
  ['schmied', 'Jeder ist seines Glückes ...', 'Schmied', 'Das sagte wohl der Römer Appius Claudius. Er ließ auch die Via Appia bauen, eine der berühmtesten Straßen der Welt.', { also: ['eigener Schmied'], source: page('Appius Claudius Caecus') }],
  ['rom-tag', 'Rom wurde auch nicht ...', 'an einem Tag erbaut', 'Die Sage behauptet doch einen Tag: Romulus gründete Rom am 21. April 753 vor Christus.', { also: ['an einem Tag gebaut', 'in einem Tag erbaut', 'in einem Tag gebaut'], source: page('Romulus und Remus') }],
  ['torheit', 'Alter schützt vor ...', 'Torheit nicht', 'Der Spruch hatte früher eine zweite Hälfte: und Jugend schadet der Weisheit nicht.', { also: ['Dummheit nicht'], source: wander('A00617') }],
  ['vorsicht', 'Vorsicht ist die Mutter ...', 'der Porzellankiste', 'Zuerst war sie die Mutter der Weisheit. In den Niederlanden ist sie auch die Mutter der feinen Biergläser.', { also: ['der Weisheit'], source: wander('V00817') }],
  ['rastet', 'Wer rastet, ...', 'der rostet', '„Rast ich, so rost ich“, sagte im alten Sprichwort der Schlüssel. Auf den Pflug passte es genauso gut.', { also: ['rostet'], source: wander('R00122') }],
  ['hochmut', 'Hochmut kommt ...', 'vor dem Fall', 'Der Satz steht schon in der Bibel, im Buch der Sprichwörter.', { also: ['vorm Fall'], source: winged('H') }],
  ['wunden', 'Die Zeit heilt ...', 'alle Wunden', 'In Augsburg stand es an einem Haus noch kürzer: Die Zeit eilt, heilt, teilt.', { also: ['jede Wunde', 'viele Wunden'], source: wander('Z00130') }],
  ['liebe-spiel', 'Pech im Spiel, ...', 'Glück in der Liebe', 'Ein schöner Trost für alle auf den hinteren Plätzen.', { also: ['dafür Glück in der Liebe'] }],
  ['rose', 'Keine Rose ...', 'ohne Dornen', 'Wer es genau nimmt: Rosen haben Stacheln, keine Dornen.', { also: ['ohne Stacheln'], source: 'https://de.wikipedia.org/wiki/Rosen' }],
  ['wagt', 'Wer nicht wagt, ...', 'der nicht gewinnt', 'Fast so lautet auch das Motto der britischen Spezialeinheit SAS: Who dares wins, wer wagt, gewinnt.', { also: ['gewinnt nicht', 'nicht gewinnt', 'gewinnt nichts', 'gewinnt auch nichts', 'gewinnt auch nicht'], source: english('Who Dares Wins') }],
];

export const words: WordQuestion[] = rows.map(([id, text, answer, fact, more = {}]) => ({
  kind: 'word', id: `word-${id}`, text, answer, fact, source: more.source ?? PROVERBS, ...(more.also ? { also: more.also } : {}),
}));
