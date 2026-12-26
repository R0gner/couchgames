import type { WordQuestion } from '../types';

/** The collection of proverbs that proves how they go on */
const PROVERBS = 'https://de.wikiquote.org/wiki/Deutsche_Sprichw%C3%B6rter';
/** Where winged words come from, one page per letter */
const winged = (letter: string) => `https://de.wikipedia.org/wiki/Liste_gefl%C3%BCgelter_Worte/${letter}`;

type Row = [id: string, text: string, answer: string, fact: string, more?: { also?: string[]; source?: string }];

/** Only those with one ending that everybody knows. Jokes need no proof, everything else is on the page named with it. Ids stay as they are for ever. */
const rows: Row[] = [
  // Of the day, the weather and what grows
  ['tag-abend', 'Man soll den Tag nicht ...', 'vor dem Abend loben', 'Das gilt übrigens auch für Spieleabende: Noch kann jeder gewinnen.', { also: ['vorm Abend loben'] }],
  ['schwalbe', 'Eine Schwalbe macht noch ...', 'keinen Sommer', 'Im Fußball macht eine Schwalbe höchstens einen Elfmeter.', { also: ['lange keinen Sommer'] }],
  ['wald', 'Wie man in den Wald hineinruft, so ...', 'schallt es heraus', 'Wer freundlich ruft, hat also zweimal etwas davon.', { also: ['schallt es zurück', 'schallt es auch heraus', 'schallt es wider', 'hallt es zurück', 'hallt es wider', 'kommt es zurück', 'kommt es auch zurück'] }],
  ['baeume', 'Er sieht den Wald vor lauter ...', 'Bäumen nicht', 'Das kennt jeder, der schon einmal seine Brille gesucht hat, die auf der Nase saß.', { also: ['Bäumen nicht mehr', 'Bäumen'] }],
  ['tropfen', 'Steter Tropfen ...', 'höhlt den Stein', 'Kinder kennen den Trick: einfach noch einmal nach dem Eis fragen.'],
  ['wind', 'Wer Wind sät, wird ...', 'Sturm ernten', 'Wer Kresse sät, hat es deutlich gemütlicher.', { also: ['ernten Sturm', 'Sturm'] }],

  // Animals
  ['gaul', 'Einem geschenkten Gaul ...', 'schaut man nicht ins Maul', 'An den Zähnen sieht man, wie alt ein Pferd ist. Bei Geschenken fragt man lieber nicht.', { also: ['guckt man nicht ins Maul', 'sieht man nicht ins Maul', 'blickt man nicht ins Maul', 'schaut man nicht in das Maul'], source: winged('E') }],
  ['huhn', 'Ein blindes Huhn findet auch mal ...', 'ein Korn', 'Tröstlich für alle, die heute nur geraten haben.'],
  ['kraehe', 'Eine Krähe hackt der anderen ...', 'kein Auge aus', 'Beim Mensch-ärgere-dich-nicht ist diese Regel aufgehoben.', { also: ['kein Auge heraus', 'nicht die Augen aus', 'die Augen nicht aus'] }],
  ['maeuse', 'Ist die Katze aus dem Haus, ...', 'tanzen die Mäuse auf dem Tisch', 'Und wenn die Eltern verreist sind, tanzt die ganze Nachbarschaft.', { also: ['tanzen die Mäuse', 'tanzen die Mäuse auf den Tischen', 'haben die Mäuse Kirmes', 'freuen sich die Mäuse'] }],
  ['speck', 'Mit Speck ...', 'fängt man Mäuse', 'Mit Kuchen fängt man die ganze Familie.', { also: ['fängt man die Mäuse'] }],
  ['spatz', 'Lieber den Spatz in der Hand als ...', 'die Taube auf dem Dach', 'Der Spatz ist da übrigens ganz anderer Meinung.'],
  ['kleinvieh', 'Kleinvieh macht ...', 'auch Mist', 'Das gilt auch für Punkte: Viele kleine sind am Ende ein großer Haufen.', { also: ['Mist'] }],
  ['teufel-fliegen', 'In der Not frisst der Teufel ...', 'Fliegen', 'Und am Sonntagabend isst der Mensch, was noch im Kühlschrank steht.', { also: ['auch Fliegen'] }],
  ['eichhoernchen', 'Mühsam ernährt sich ...', 'das Eichhörnchen', 'Und dann weiß es im Winter nicht mehr, wo es die Nüsse vergraben hat.'],
  ['schlafende-hunde', 'Schlafende Hunde soll man ...', 'nicht wecken', 'Dasselbe gilt für Väter auf dem Sofa.', { also: ['lieber nicht wecken', 'besser nicht wecken', 'nicht aufwecken', 'schlafen lassen', 'ruhen lassen', 'in Ruhe lassen'] }],
  ['hase', 'Viele Hunde sind ...', 'des Hasen Tod', 'Der Hase würde sagen: Schon einer ist mir zu viel.', { also: ['dem Hasen sein Tod', 'der Tod des Hasen'] }],

  // Food and drink
  ['suppe', 'Es wird nichts so heiß gegessen, ...', 'wie es gekocht wird', 'Nur bei der ersten Kartoffel vergisst man es jedes Mal.', { also: ['wie es gekocht wurde', 'wie es gekocht ist', 'wie gekocht wird'] }],
  ['bauch', 'Ein voller Bauch ...', 'studiert nicht gern', 'Darum heißt es nach dem Mittagessen auch nicht Studierstündchen, sondern Nickerchen.', { also: ['studiert nicht gerne', 'lernt nicht gern', 'lernt nicht gerne'] }],
  ['bauer', 'Was der Bauer nicht kennt, das ...', 'frisst er nicht', 'Kinder machen das mit allem, was grün ist.', { also: ['isst er nicht'] }],
  ['wein', 'Im Wein liegt ...', 'die Wahrheit', 'Man findet sie aber meistens erst am Boden der Flasche.'],
  ['hunger', 'Hunger ist ...', 'der beste Koch', 'Und er verlangt nicht einmal Trinkgeld.'],
  ['brot-lied', 'Wes Brot ich ess, des ...', 'Lied ich sing', 'Also: Wer heute das Essen gemacht hat, wird kräftig gelobt.'],
  ['kartoffeln', 'Der dümmste Bauer erntet ...', 'die dicksten Kartoffeln', 'Sagt meistens der mit den kleineren Kartoffeln.', { also: ['die größten Kartoffeln', 'hat die dicksten Kartoffeln', 'immer die dicksten Kartoffeln', 'immer die größten Kartoffeln', 'dicke Kartoffeln', 'die dicksten'] }],

  // Work and money
  ['aufschieben', 'Was du heute kannst besorgen, das ...', 'verschiebe nicht auf morgen', 'Das liest man am besten morgen noch einmal in Ruhe.', { also: ['verschieb nicht auf morgen', 'verschiebe nicht bis morgen', 'schieb nicht auf morgen', 'schiebe nicht auf morgen'] }],
  ['faule-leute', 'Morgen, morgen, nur nicht heute, ...', 'sagen alle faulen Leute', 'Die fleißigen sagen es auch, nur etwas leiser.', { also: ['sagen alle faule Leute', 'sagen die faulen Leute', 'sagen faule Leute'] }],
  ['handwerk', 'Handwerk hat ...', 'goldenen Boden', 'Wer auf einen Handwerker wartet, glaubt es sofort.', { also: ['einen goldenen Boden'] }],
  ['spaene', 'Wo gehobelt wird, ...', 'da fallen Späne', 'Wer sie wegfegt, verrät das Sprichwort leider nicht.', { also: ['fallen Späne', 'fallen auch Späne', 'fliegen Späne', 'fallen die Späne', 'da fallen die Späne', 'da fliegen Späne', 'fliegen die Späne', 'da fliegen die Späne', 'da fallen auch Späne'] }],
  ['eisen', 'Man muss das Eisen schmieden, ...', 'solange es heiß ist', 'Beim Kaffee ist es genauso.', { also: ['so lang es noch heiß ist', 'solange es noch heiß ist', 'wenn es heiß ist', 'wenn es noch heiß ist', 'solange es warm ist', 'solange es noch warm ist'] }],
  ['schuster', 'Schuster, bleib bei ...', 'deinem Leisten', 'Der Leisten ist der nachgemachte Fuß, auf dem der Schuster seine Schuhe baut.', { also: ['deinen Leisten'], source: 'https://de.wikipedia.org/wiki/Leisten' }],
  ['besen', 'Neue Besen ...', 'kehren gut', 'Die alten wissen dafür, wo der Dreck liegt.', { also: ['fegen gut'] }],
  ['pfennig', 'Wer den Pfennig nicht ehrt, ...', 'ist des Talers nicht wert', 'Wer noch irgendwo ein Glas mit Pfennigen hat, darf sich jetzt melden.', { also: ['ist den Taler nicht wert', 'ist des Talers nicht würdig', 'ist der Mark nicht wert'] }],
  ['zimmermann', 'Die Axt im Haus erspart ...', 'den Zimmermann', 'Das sagt Wilhelm Tell bei Schiller, nachdem er selbst sein Hoftor geflickt hat.', { source: winged('D') }],

  // People and how they get along
  ['grube', 'Wer andern eine Grube gräbt, ...', 'fällt selbst hinein', 'Oder er hat ein Grubengrabgerät.', { also: ['fällt selber rein', 'fällt selber hinein', 'fällt selbst rein'] }],
  ['glashaus', 'Wer im Glashaus sitzt, soll ...', 'nicht mit Steinen werfen', 'Und sich vielleicht auch nicht bei Licht umziehen.', { also: ['keine Steine werfen', 'nicht mit Steinen schmeißen', 'keine Steine schmeißen', 'lieber nicht mit Steinen werfen'] }],
  ['dritter', 'Wenn zwei sich streiten, ...', 'freut sich der Dritte', 'Vor allem, wenn es um das letzte Stück Kuchen geht.', { also: ['lacht der Dritte', 'freut sich ein Dritter', 'dann freut sich der Dritte'] }],
  ['topf', 'Jeder Topf findet ...', 'seinen Deckel', 'Nur im Küchenschrank fehlt immer genau der eine.', { also: ['einen Deckel', 'den passenden Deckel', 'auch seinen Deckel', 'seinen passenden Deckel', 'irgendwann seinen Deckel'] }],
  ['neckt', 'Was sich liebt, das ...', 'neckt sich', 'Damit ist auch erklärt, warum man in der Familie so gern gegeneinander spielt.'],
  ['kinder', 'Kleine Kinder, kleine Sorgen, große Kinder, ...', 'große Sorgen', 'Die großen Kinder sehen das natürlich anders.'],
  ['haenschen', 'Was Hänschen nicht lernt, ...', 'lernt Hans nimmermehr', 'Stimmt gar nicht: Man kann mit 75 noch lernen, wie man am Handy Sprichwörter tippt.', { also: ['lernt der Hans nimmermehr', 'lernt Hans nie mehr', 'lernt der Hans nie mehr', 'lernt Hans nie', 'lernt der Hans nie', 'lernt Hans nicht mehr'] }],
  ['gern', 'Gleich und gleich ...', 'gesellt sich gern', 'Und Gegensätze ziehen sich an. Irgendwas passt also immer.', { also: ['gesellt sich gerne'] }],
  ['lacht', 'Wer zuletzt lacht, ...', 'lacht am besten', 'Oder er hat den Witz jetzt erst verstanden.', { also: ['lacht am längsten'] }],
  ['tuer', 'Jeder kehre vor ...', 'seiner eigenen Tür', 'In einem Mietshaus gibt es dafür einen Plan, und keiner hält sich daran.', { also: ['seiner Tür', 'der eigenen Tür', 'seiner Haustür', 'seiner eigenen Türe', 'seiner eigenen Haustür', 'der eigenen Haustür'] }],

  // Luck, wisdom and patience
  ['unglueck', 'Ein Unglück ...', 'kommt selten allein', 'Aber der Besuch auch nicht.', { also: ['kommt nie allein'] }],
  ['schmied', 'Jeder ist seines Glückes ...', 'Schmied', 'Manche haben nur den Hammer verlegt.', { also: ['eigener Schmied'] }],
  ['rom-tag', 'Rom wurde auch nicht ...', 'an einem Tag erbaut', 'Der Satz hilft gut, wenn jemand fragt, wann der Keller endlich aufgeräumt ist.', { also: ['an einem Tag gebaut', 'in einem Tag erbaut', 'in einem Tag gebaut'] }],
  ['torheit', 'Alter schützt vor ...', 'Torheit nicht', 'Zum Glück! Sonst wäre es im Alter ja langweilig.', { also: ['Dummheit nicht'] }],
  ['vorsicht', 'Vorsicht ist die Mutter ...', 'der Porzellankiste', 'Der Vater ist vermutlich das Klebeband.', { also: ['der Weisheit'] }],
  ['rastet', 'Wer rastet, ...', 'der rostet', 'Sofa zählt aber nicht als Rasten, wenn man dabei rätselt.', { also: ['rostet'] }],
  ['hochmut', 'Hochmut kommt ...', 'vor dem Fall', 'Der Satz steht schon in der Bibel, im Buch der Sprichwörter.', { also: ['vorm Fall'], source: winged('H') }],
  ['wunden', 'Die Zeit heilt ...', 'alle Wunden', 'Pusten hilft aber auch.', { also: ['jede Wunde', 'viele Wunden'] }],
  ['liebe-spiel', 'Pech im Spiel, ...', 'Glück in der Liebe', 'Ein schöner Trost für alle auf den hinteren Plätzen.', { also: ['dafür Glück in der Liebe'] }],
  ['rose', 'Keine Rose ...', 'ohne Dornen', 'Wer es genau nimmt: Rosen haben Stacheln, keine Dornen.', { also: ['ohne Stacheln'], source: 'https://de.wikipedia.org/wiki/Rosen' }],
  ['wagt', 'Wer nicht wagt, ...', 'der nicht gewinnt', 'Also lieber irgendetwas eintippen als gar nichts.', { also: ['gewinnt nicht', 'nicht gewinnt', 'gewinnt nichts', 'gewinnt auch nichts', 'gewinnt auch nicht'] }],
];

export const words: WordQuestion[] = rows.map(([id, text, answer, fact, more = {}]) => ({
  kind: 'word', id: `word-${id}`, text, answer, fact, source: more.source ?? PROVERBS, ...(more.also ? { also: more.also } : {}),
}));
