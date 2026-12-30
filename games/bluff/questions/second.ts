import type { BluffQuestion } from '../types';

const wiki = (page: string) => `https://de.wikipedia.org/wiki/${encodeURI(page)}`;

type Row = [id: string, text: string, truth: string, also: string[], lies: [string, string, string], fact: string, page: string];

/** The second list, made like the first one: every truth and every fact was read on the page named with it, in December 2026. */
const rows: Row[] = [
  // Animals
  ['sea-otter', 'Seeotter legen sich beim Schwimmen ... auf die Brust, um Muscheln daran zu knacken.', 'einen Stein', ['Steine', 'Amboss', 'Glasflasche', 'Flasche'], ['einen Ast', 'eine Kokosnuss', 'einen Krebs'],
    'Manche nehmen auch Glasflaschen. Werkzeuge benutzen sonst nur wenige Tiere.', 'Seeotter'],
  ['sloth', 'Das Fell der Faultiere schimmert grün, denn darin wachsen ...', 'Algen', ['Grünalgen'], ['Moose', 'Farne', 'Gräser'],
    'Das tarnt sie zwischen den Blättern. Bei der Fellpflege fressen sie die Algen auch noch.', 'Faultiere'],
  ['guinea-pig', 'Wenn Meerschweinchen vor Freude in die Luft springen, nennen ihre Halter das ...', 'Popcornen', ['Popcorn'], ['Flohhüpfen', 'Raketeln', 'Gummiballen'],
    'Ein einziges Tier kann die ganze Gruppe damit anstecken.', 'Hausmeerschweinchen'],
  ['spy-cat', 'Der Geheimdienst CIA wollte in den 1960er Jahren ... als Abhörgeräte einsetzen.', 'Katzen', ['Hauskatzen'], ['Eichhörnchen', 'Goldfische', 'Papageien'],
    'Das kostete wohl 15 bis 20 Millionen Dollar. Eine Katze soll gleich unter ein Taxi gekommen sein.', 'Acoustic_Kitty'],
  ['archerfish', 'Schützenfische holen Insekten von den Pflanzen, indem sie ...', 'mit Wasser schießen', ['spucken', 'Wasser spucken', 'Wasserstrahl', 'sie anspucken', 'Wasser spritzen'], ['laut pfeifen', 'am Stängel rütteln', 'sich tot stellen'],
    'Fällt das Insekt ins Wasser, wird es gefressen.', 'Schützenfische'],
  ['clownfish', 'Stirbt bei den Clownfischen die Chefin, wird aus dem stärksten Männchen ...', 'ein Weibchen', ['Frau', 'weiblich', 'Chefin', 'die neue Chefin'], ['ein Einzelgänger', 'ein Kannibale', 'ein Putzfisch'],
    'Die Chefin ist immer der größte Fisch und das einzige Weibchen in der Anemone.', 'Anemonenfische'],
  ['polar-bear', 'Unter dem Fell ist die Haut erwachsener Eisbären ...', 'schwarz', ['dunkel'], ['blau', 'gelb', 'gestreift'],
    'Auch das Fell ist nicht wirklich weiß: Die äußeren Haare sind hohl und durchsichtig.', 'Eisbär'],
  ['pickles', 'Vor der Fußball-WM 1966 wurde der Pokal gestohlen. Gefunden hat ihn ...', 'ein Hund', ['Pickles'], ['ein Schornsteinfeger', 'ein Pfarrer', 'ein Schulkind'],
    'Pickles fand ihn beim Spaziergang im Gebüsch. Er war in Zeitungspapier eingewickelt.', 'Pickles_(Hund)'],
  ['space-cat', 'Frankreich schickte 1963 ... in den Weltraum.', 'eine Straßenkatze', ['Katze', 'Félicette'], ['ein Huhn', 'einen Frosch', 'ein Kaninchen'],
    'Félicette kam von den Straßen von Paris. Sie überlebte den Flug.', 'Félicette'],
  ['cher-ami', 'Im Ersten Weltkrieg bekam ... den französischen Orden Croix de Guerre.', 'eine Brieftaube', ['Taube', 'Vogel'], ['ein Esel', 'ein Maulwurf', 'ein Schiffskoch'],
    'Cher Ami flog schwer verletzt mit einer Nachricht 40 Kilometer weit, in nur 25 Minuten.', 'Cher_Ami'],
  ['escobar', 'In Kolumbien leben wilde Flusspferde. Sie stammen aus dem Privatzoo eines ...', 'Drogenhändlers', ['Drogenboss', 'Drogenbarons', 'Pablo Escobar', 'Dealers', 'Mafiabosses', 'Gangsters'], ['Fußballers', 'Zirkusdirektors', 'Filmstars'],
    'Pablo Escobar holte 1981 vier Stück. Nach seinem Tod waren sie zu schwer zu transportieren.', 'Flusspferd'],

  // Food
  ['tea-bag', 'Der Teebeutel war zuerst gar nicht zum Eintauchen gedacht, sondern als ...', 'Verpackung für Proben', ['Verpackung', 'Teeprobe', 'Probe', 'Warenprobe', 'Probepackung'], ['Duftkissen für den Schrank', 'Mittel gegen Motten', 'Spielzeug für Katzen'],
    'Ein Händler wollte schwere Blechdosen sparen. Seine Kunden tauchten die Seidenbeutel einfach ein.', 'Teebeutel'],
  ['ketchup', 'Im 18. Jahrhundert machte man Ketchup meistens aus Pilzen, Walnüssen oder ...', 'Fisch', ['Fische', 'Sardellen', 'Muscheln', 'Austern'], ['Kirschen', 'Rüben', 'Linsen'],
    'Das erste Rezept mit Tomaten erschien 1812 in den USA.', 'Ketchup'],
  ['pizza-hawaii', 'Die Pizza Hawaii wurde 1962 erfunden, und zwar in ...', 'Kanada', ['Ontario'], ['Australien', 'Holland', 'Mexiko'],
    'Der Erfinder kam aus Griechenland und hieß Sam Panopoulos.', 'Pizza_Hawaii'],
  ['lollipop', 'Das Logo der Lutscher von Chupa Chups hat ... entworfen.', 'Salvador Dalí', ['Dalí', 'Dali', 'Salvador Dali'], ['Pablo Picasso', 'Andy Warhol', 'Walt Disney'],
    'Der erste Werbespruch versprach: Der Lutscher ist rund und hält lange.', 'Chupa_Chups'],
  ['tomato', 'Als die Tomate nach Europa kam, hielten viele sie für ...', 'giftig', ['ungenießbar', 'Gift', 'nicht essbar'], ['heilig', 'verhext', 'unreif'],
    'Man stellte sie sich nur zur Zierde hin. Früher hieß sie auch Liebesapfel.', 'Tomate'],
  ['spam', 'Bevor Spam lästige E-Mails meinte, war es der Name für ...', 'Dosenfleisch', ['Frühstücksfleisch', 'Büchsenfleisch', 'Fleisch', 'Schinken'], ['Schuhcreme', 'Waschpulver', 'Knetmasse'],
    'In einem Sketch von Monty Python singen Wikinger das Wort immer wieder.', 'Spam'],

  // History and customs
  ['tycho', 'Der Astronom Tycho Brahe verlor im Duell ein Stück Nase. Es ging dabei um ...', 'eine mathematische Formel', ['Mathematik', 'Mathe', '=Formel', '=Rechnung', 'Rechenaufgabe', 'Gleichung'], ['eine Tänzerin', 'ein Pferd', 'eine Flasche Wein'],
    'Sein Gegner war sein Cousin. Danach soll er eine Nase aus Gold und Silber getragen haben.', 'Tycho_Brahe'],
  ['aeschylus', 'Der Sage nach starb der Dichter Aischylos, weil ihm ... auf den Kopf fiel.', 'eine Schildkröte', [], ['ein Weinkrug', 'eine Statue', 'ein Kürbis'],
    'Ein Adler hielt seine Glatze für einen Stein und wollte das Tier darauf knacken.', 'Aischylos'],
  ['pythagoras', 'Der Mathematiker Pythagoras verbot seinen Anhängern das Essen von ...', 'Bohnen', ['Hülsenfrüchten'], ['Zwiebeln', 'Honig', 'Käse'],
    'Warum er das tat, weiß bis heute niemand genau.', 'Pythagoras'],
  ['tulips', '1637 wurden in Holland 30.000 Gulden geboten, und zwar für drei ...', 'Tulpenzwiebeln', ['Tulpen', 'Zwiebeln', 'Blumenzwiebeln', 'Blumen'], ['Rennpferde', 'Windmühlen', 'Pfauen'],
    'So viel kosteten damals drei der teuersten Häuser an einer Amsterdamer Gracht.', 'Tulpenmanie'],
  ['oktoberfest', 'Das Münchner Oktoberfest geht zurück auf ... im Jahr 1810.', 'ein Pferderennen', ['Rennen', 'Hochzeit', 'Hochzeitsfeier'], ['einen Viehmarkt', 'eine Bierwette', 'einen Kirchenbau'],
    'Es gehörte zur Hochzeitsfeier von Kronprinz Ludwig und Prinzessin Therese.', 'Oktoberfest'],
  ['umbrella', 'Bei der preußischen Eisenbahn durften Beamte in Uniform keine ... benutzen.', 'Regenschirme', ['Schirme'], ['Taschentücher', 'Spazierstöcke', 'Fahrräder'],
    'Das passte nicht zu harten Männern. In England fand man den Schirm zuerst zu französisch.', 'Regenschirm'],
  ['unicorn', 'Im britischen Staatswappen steht das Einhorn für ...', 'Schottland', ['Schotten'], ['Wales', 'die Seefahrt', 'die Königin'],
    'Es hält den Schild zusammen mit einem Löwen.', 'Einhorn'],
  ['pickle', 'Wer in den USA an Weihnachten ... im Baum entdeckt, bekommt ein Geschenk extra.', 'eine Gurke', ['Gewürzgurke', 'Essiggurke', 'Weihnachtsgurke', 'saure Gurke'], ['eine Socke', 'einen Zahn', 'eine Karotte'],
    'Dort hält man das für einen deutschen Brauch. Hier kennt ihn kaum jemand.', 'Weihnachtsgurke'],
  ['caganer', 'In Krippen aus Katalonien hockt oft versteckt ein Mann, der gerade ...', 'sein Geschäft macht', ['kackt', 'scheißt', 'aufs Klo geht', 'auf dem Klo sitzt', 'seine Notdurft verrichtet', 'pinkelt'], ['beim Kartenspiel schummelt', 'die Geschenke klaut', 'heimlich Wein trinkt'],
    'Die Figur heißt Caganer und sitzt gern in einer Ecke oder hinter einem Busch.', 'Caganer'],
  ['log', 'In Katalonien schlagen Kinder an Weihnachten mit Stöcken auf ..., damit Geschenke kommen.', 'einen Baumstamm', ['Holzstamm', 'Holzklotz', 'Holzscheit', 'Stück Holz', '=Baum', '=Holz'], ['einen Heuballen', 'ein Weinfass', 'einen Kochtopf'],
    'Vorher wird er gefüttert und zugedeckt, damit er sich nicht erkältet.', 'Tió_de_Nadal'],
  ['no-shoes', 'In Longyearbyen auf Spitzbergen zieht man sogar im Museum ... aus.', 'die Schuhe', ['Stiefel'], ['die Mütze', 'die Handschuhe', 'die Hose'],
    'Der Brauch kommt von den Bergleuten. Sie waren nach der Arbeit staubig und dreckig.', 'Longyearbyen'],
  ['sealand', 'Das selbst ernannte Fürstentum Sealand liegt in der Nordsee auf ...', 'einer alten Seefestung', ['Festung', 'Plattform', 'Militärplattform', 'Flakturm'], ['einer Bohrinsel', 'einem Schiffswrack', 'einem Leuchtturm'],
    'Ein früherer Major besetzte sie 1967 und nannte sich Fürst Roy.', 'Sealand'],

  // Sport
  ['art-medals', 'Von 1912 bis 1948 gab es bei Olympia auch Medaillen für ...', 'Architektur', ['Kunst', 'Literatur', 'Musik', 'Malerei', 'Bildhauerei', 'Malen', 'Dichten', 'Gedichte', 'Bilder', 'Gemälde'], ['Kochen', 'Zauberei', 'Schach'],
    'Auch Literatur, Musik, Malerei und Bildhauerei zählten. Es musste aber um Sport gehen.', 'Kunstwettbewerbe_bei_den_Olympischen_Spielen'],
  ['tour', 'Bei der Tour de France 1904 wurden Fahrer ausgeschlossen, denn sie nahmen ...', 'die Eisenbahn', ['Zug', 'Bahn', 'Auto', 'Autos'], ['den Heißluftballon', 'ein Ruderboot', 'einen Esel'],
    'Andere saßen im Auto. Und auf der Straße lagen immer wieder Nägel.', 'Tour_de_France_1904'],
  ['chess', 'Es gibt einen Sport, bei dem sich Schach abwechselt mit ...', 'Boxen', ['Boxkampf', 'Boxkämpfen'], ['Gewichtheben', 'Tischtennis', 'Seilspringen'],
    'Ein Kampf hat elf Runden, sechs im Schach und fünf im Boxen.', 'Schachboxen'],

  // Technology and things
  ['airship', 'Vor gut 100 Jahren nähte man die Gaszellen der Luftschiffe aus ...', 'Rinderdärmen', ['Därmen', 'Darm', 'Rinderdarm', 'Kuhdarm', 'Kuhdärmen', 'Blinddärmen', 'Goldschlägerhaut'], ['Fischhaut', 'Regenmänteln', 'Schlangenleder'],
    'Für eine einzige Zelle brauchte man rund 50.000 Rinder.', 'Goldschlägerhaut'],
  ['big-ben', 'Damit die Uhr am Big Ben genau geht, legt man auf ihr Pendel ...', 'Münzen', ['Pennys', 'Penny', '=Geld', 'Geldstücke', 'Pennies', 'Kleingeld'], ['Teelöffel', 'Kieselsteine', 'Bleikugeln'],
    'Das Pendel ist fast vier Meter lang. Eine Penny-Münze ändert schon den Gang der Uhr.', 'Big_Ben'],
  ['lego', '2016 stellte keine Firma der Welt so viele ... her wie Lego.', 'Reifen', ['Autoreifen', 'Gummireifen', 'Räder'], ['Türen', 'Helme', 'Fenster'],
    'Über 730 Millionen Stück, etwa viermal so viele wie der größte normale Hersteller.', 'Lego'],
  ['monopoly', 'Der Vorläufer von Monopoly sollte 1904 warnen vor ...', 'gierigen Grundbesitzern', ['Grundbesitzern', 'Großgrundbesitzern', 'Vermietern', 'Monopolen', 'Monopol', 'Immobilienhaien', 'Landbesitz'], ['dem Glücksspiel', 'dem Alkohol', 'falschen Freunden'],
    'Elizabeth Magie hat es erfunden. Einem Verlag war es zu kompliziert und zu politisch.', 'Monopoly'],
  ['velcro', 'Auf die Idee zum Klettverschluss kam ein Schweizer Ingenieur durch ...', 'seine Hunde', ['Hund', 'Hundefell', 'Kletten', 'Klette', 'Spaziergang', 'Spaziergänge', '=Pflanze'], ['seinen Bart', 'eine Spinne', 'seinen Teppich'],
    'Im Fell hingen oft Kletten. Er legte sie unter sein Mikroskop und sah winzige Häkchen.', 'Klettverschluss'],
  ['skylab', 'Trümmer der Raumstation Skylab fielen auf Australien. Eine Gemeinde schickte der NASA ...', 'einen Bußgeldbescheid', ['Bußgeld', 'Strafzettel', 'Rechnung', 'Knöllchen', 'Strafe', 'Geldstrafe'], ['einen Blumenstrauß', 'einen Besen', 'eine Einladung'],
    'Es ging um 400 Dollar wegen Müll. Bezahlt hat sie 2009 ein Radiosender.', 'Skylab'],
  ['guinness', 'Die Idee zum Guinness-Buch der Rekorde kam bei einer Diskussion über ...', 'den schnellsten Vogel', ['Vogel', 'Vögel', 'schnellstes Federwild', 'Federwild'], ['den stärksten Schnaps', 'den höchsten Berg', 'den längsten Bart'],
    'Der Chef der Brauerei war bei einer Vogeljagd. In keinem Buch stand die Antwort.', 'Guinness_World_Records'],
  ['yesterday', 'Das Lied „Yesterday“ von den Beatles hieß während der Arbeit daran noch ...', 'Rühreier', ['Rührei', 'Scrambled Eggs', 'Eier'], ['Zahnweh', 'Kartoffelsalat', 'Regenschirm'],
    'So konnte sich Paul McCartney die Melodie besser merken.', 'Yesterday'],
];

export const second: BluffQuestion[] = rows.map(([id, text, truth, also, lies, fact, page]) => ({
  id: `bluff-${id}`, text, truth, also, lies, fact, source: wiki(page),
}));
