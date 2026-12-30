import { sourceOf } from '../source';
import type { BluffQuestion } from '../types';

type Row = [id: string, text: string, truth: string, also: string[], lies: [string, string, string], fact: string, page: string];

/**
 * The second list, made like the first one: every truth and every fact was read on the page named with it, in December 2026.
 * The last field is a page of the German Wikipedia or a whole URL.
 */
const rows: Row[] = [
  // Animals
  ['sea-otter', 'Damit eine Krabbe für später nicht wegläuft, wird sie vom Seeotter ...', 'mit Seetang gefesselt', ['gefesselt', 'fesseln', 'fesselt', 'festgebunden', 'angebunden', 'zugebunden', 'zusammengebunden', 'eingewickelt', 'umwickelt', 'verschnürt', 'verknotet', 'gewickelt', 'gebunden', '=Tang', '=Seetang', '=Seegras', '=Algen'], ['schwindlig gedreht', 'in den Schlaf gestreichelt', 'im Sand vergraben'],
    'Auch sich selbst wickeln sie in Tang, um nicht abzutreiben. Manche halten dabei Händchen.', 'Seeotter'],
  ['sloth', 'Je mehr Motten im Fell eines Faultiers wohnen, desto ... wird es.', 'grüner', ['grün', 'getarnt', 'besser getarnt', 'Tarnung', '=unsichtbar', '=unsichtbarer'], ['fauler', 'kitzliger', 'dicker'],
    'Durch die Motten wachsen im Fell mehr Algen. Die tarnen das Faultier, und es frisst sie auch noch.', 'Faultiere'],
  ['guinea-pig', 'Wenn Meerschweinchen vor Freude in die Luft springen, nennen ihre Halter das ...', 'Popcornen', ['Popcorn'], ['Flohhüpfen', 'Raketeln', 'Gummiballen'],
    'Ein einziges Tier kann die ganze Gruppe damit anstecken.', 'Hausmeerschweinchen'],
  ['spy-cat', 'Zum Abhören versteckte die CIA in den 1960er Jahren Mikrofon und Antenne in ...', 'einer lebenden Katze', ['Katze', 'Katzen', 'Kater', 'Mieze', 'Kätzchen', '=Tier', '=lebenden Tier', '=Haustier', '=Tieren', '=Haustieren'], ['einem Gartenzwerg', 'einem Laib Brot', 'einem falschen Bart'],
    'Der Schwanz sollte die Antenne sein. Eine Katze soll beim ersten Einsatz unter ein Taxi gekommen sein.', 'Acoustic_Kitty'],
  ['archerfish', 'Für einen Versuch brachten Forscher Fischen bei, ... anzuspucken.', 'ein bestimmtes Gesicht', ['Gesicht', 'Gesichter', 'Menschengesicht', '=Bild', '=Bilder', '=Foto', '=Fotos', 'Porträt', '=bestimmte Menschen', '=bestimmte Personen'], ['brennende Kerzen', 'ihr eigenes Spiegelbild', 'den Professor'],
    'Es waren Schützenfische. Sie konnten das gelernte Gesicht sogar von 44 fremden unterscheiden.', 'https://www.nature.com/articles/srep27523'],
  ['clownfish', 'Bei echten Clownfischen würde Nemos Vater nach dem Tod der Mutter ...', 'zum Weibchen werden', ['=Weibchen', '=Frau', 'weiblich', 'Weibchen verwandeln', 'Weibchen verwandelt', 'zur Frau', 'Frau werden', 'Frau verwandeln', 'zur Mutter', 'Mutter werden', 'zur Mama', 'Mama werden', 'Geschlecht', 'Chefin werden', 'zur Chefin'], ['vor Kummer grau werden', 'ein Jahr lang fasten', 'in ein Schneckenhaus ziehen'],
    'Die Größte in der Gruppe ist immer das einzige Weibchen. Fehlt sie, rückt das Männchen nach.', 'https://en.wikipedia.org/wiki/Clownfish'],
  ['polar-bear', 'Churchill in Kanada hat ein Gefängnis für Eisbären. Entlassen werden sie erst, wenn ...', 'die Bucht zufriert', ['zufriert', 'zugefroren', 'gefriert', 'gefroren', 'friert', 'Eis', '=Winter ist', '=Winter wird', '=Winter kommt', '=kalt ist', '=kalt wird'], ['sie nicht mehr knurren', 'die Touristen abgereist sind', 'ein Richter zustimmt'],
    'Wer sich ständig am Ort herumtreibt, wird betäubt und eingesperrt. Auf dem Eis jagen sie dann wieder Robben.', 'https://en.wikipedia.org/wiki/Churchill,_Manitoba'],
  ['pickles', 'Ein Hund fand 1966 den gestohlenen WM-Pokal. Bei einem Festessen durfte er dafür ...', 'die Teller ablecken', ['ablecken', 'abgeleckt', 'abschlecken', 'lecken', 'schlecken', 'Teller', 'Reste fressen', 'Reste essen', '=Reste'], ['den Pokal behalten', 'auf dem Tisch tanzen', 'die Torte anschneiden'],
    'Pickles fand den Pokal beim Spaziergang im Gebüsch. Er war in Zeitungspapier eingewickelt.', 'Pickles_(Hund)'],
  ['space-cat', 'Frankreich schickte 1963 ... in den Weltraum.', 'eine Straßenkatze', ['Katze', 'Félicette'], ['ein Huhn', 'einen Frosch', 'ein Kaninchen'],
    'Félicette kam von den Straßen von Paris. Sie überlebte den Flug.', 'Félicette'],
  ['cher-ami', 'Der Kriegsheld Cher Ami bekam im Ersten Weltkrieg einen französischen Orden. Dabei war er ...', 'eine Brieftaube', ['Taube', 'Brieftäuberich', 'Täuberich', 'Vogel', '=Tier', '=kein Mensch'], ['erst elf Jahre alt', 'ein dressierter Esel', 'eigentlich der Koch'],
    'Schwer verletzt flog er 40 Kilometer in nur 25 Minuten und lieferte seine Nachricht ab.', 'Cher_Ami'],
  ['escobar', 'Der Drogenboss Escobar starb 1993. Seine ... blieben zurück, weil sie so schwer wegzuschaffen waren.', 'Flusspferde', ['Flusspferd', 'Nilpferde', 'Nilpferd', 'Hippos', '=Tiere', '=Zootiere', '=wilden Tiere'], ['Goldbarren', 'Marmorstatuen', 'Panzer'],
    'Vier hatte er 1981 für seinen Privatzoo geholt. Heute leben sie in Kolumbien wild.', 'Flusspferd'],

  // Food
  ['tea-bag', 'Der Teebeutel war zuerst gar nicht zum Eintauchen gedacht, sondern als ...', 'Verpackung für Proben', ['Verpackung', 'Teeprobe', 'Probe', 'Warenprobe', 'Probepackung'], ['Duftkissen für den Schrank', 'Mittel gegen Motten', 'Spielzeug für Katzen'],
    'Ein Händler wollte schwere Blechdosen sparen. Seine Kunden tauchten die Seidenbeutel einfach ein.', 'Teebeutel'],
  ['ketchup', 'Im 18. Jahrhundert machte man Ketchup meistens aus Pilzen, Walnüssen oder ...', 'Fisch', ['Fische', 'Sardellen', 'Muscheln', 'Austern'], ['Kirschen', 'Rüben', 'Linsen'],
    'Das erste Rezept mit Tomaten erschien 1812 in den USA.', 'Ketchup'],
  ['pizza-hawaii', 'Die Pizza Hawaii stammt nicht aus Hawaii. Erfunden hat sie 1962 in Kanada ...', 'ein Grieche', ['Griechen', 'Panopoulos', 'Sam Panopoulos', '=Wirt', '=Gastwirt', '=Gastronom', '=Restaurantbesitzer', '=Koch', '=Pizzabäcker'], ['ein Holzfäller', 'eine Nonne', 'ein Seemann'],
    'Er hieß Sam Panopoulos. Der Name soll von der Marke der Ananasdose kommen.', 'Pizza_Hawaii'],
  ['lollipop', 'Der berühmte Maler Salvador Dalí entwarf 1969 das Logo für ...', 'einen Lutscher', ['Lutscher', 'Dauerlutscher', 'Lolli', 'Lollis', 'Lollipop', 'Chupa Chups', '=Süßigkeiten', '=Bonbons', '=eine Süßigkeit', 'Eurovision', 'Grand Prix', 'Song Contest'], ['eine Zahnpasta', 'einen Kegelklub', 'eine Hundeschule'],
    'Es ist das von Chupa Chups. Der erste Werbespruch: Er ist rund und hält lange.', 'https://en.wikipedia.org/wiki/Chupa_Chups'],
  ['tomato', 'Das oberste Gericht der USA musste 1893 entscheiden, ob ...', 'die Tomate ein Gemüse ist', ['=Tomate', '=Tomaten', 'Tomate Gemüse', 'Tomate Obst', 'Tomate Frucht', 'Tomaten Früchte', 'Tomate Beere', 'Tomaten Beeren'], ['Hunde eine Seele haben', 'der Mond jemandem gehört', 'Pfeifen ein Lärm ist'],
    'Auf Gemüse gab es Zoll, auf Obst nicht. Das Urteil: Gemüse, denn man isst sie nicht zum Nachtisch.', 'https://en.wikipedia.org/wiki/Nix_v._Hedden'],
  ['spam', 'Dass lästige E-Mails Spam heißen, liegt an einem alten Sketch. Darin singen ... das Wort.', 'Wikinger', ['Wikingern', 'Nordmänner', 'Monty Python'], ['Briefträger', 'Nonnen', 'Müllmänner'],
    'Spam war Dosenfleisch. Im Lokal von Monty Python gibt es fast nichts anderes.', 'Spam'],

  // History and customs
  ['tycho', 'Der Astronom Tycho Brahe verlor im Duell ein Stück Nase. Es ging dabei um ...', 'eine mathematische Formel', ['Mathematik', 'Mathe', '=Formel', '=Rechnung', 'Rechenaufgabe', 'Gleichung'], ['eine Tänzerin', 'ein Pferd', 'eine Flasche Wein'],
    'Sein Gegner war sein Cousin. Danach soll er eine Nase aus Gold und Silber getragen haben.', 'Tycho_Brahe'],
  ['aeschylus', 'Der Sage nach starb der Dichter Aischylos, weil ihm ... auf den Kopf fiel.', 'eine Schildkröte', ['=Tier'], ['ein Weinkrug', 'eine Statue', 'ein Kürbis'],
    'Ein Adler hielt seine Glatze für einen Stein und wollte das Tier darauf knacken.', 'Aischylos'],
  ['pythagoras', 'Der Mathematiker Pythagoras soll einmal einen Stier überredet haben, ...', 'keine Bohnen zu fressen', ['Bohnen', 'Bohne', 'Hülsenfrüchte'], ['bis zehn zu zählen', 'sich zu verbeugen', 'ihn nach Hause zu tragen'],
    'Auch seinen Anhängern verbot er Bohnen. Warum, weiß bis heute niemand genau.', 'https://en.wikipedia.org/wiki/Pythagoras'],
  ['tulips', 'Der Legende nach kam in Holland ein Seemann ins Gefängnis, weil er ... gegessen hatte.', 'eine Tulpenzwiebel', ['Tulpe', 'Tulpen', 'Tulpenzwiebeln', 'Blumenzwiebel', 'Blumenzwiebeln', '=Zwiebel', '=Zwiebeln', '=Blume', '=Blumen'], ['den Papagei des Kapitäns', 'ein Stück Kerze', 'den Hut des Richters'],
    'Er hielt sie für eine Küchenzwiebel. Sie war so viel wert wie ein Jahr Essen für die ganze Mannschaft.', 'https://en.wikipedia.org/wiki/Tulip_mania'],
  ['oktoberfest', 'In einer Bude auf dem Oktoberfest wurden schon mehr als 9.000 Zuschauer ...', 'geköpft', ['enthauptet', 'guillotiniert', 'hingerichtet', 'Guillotine', 'Fallbeil', 'Kopf ab', 'Kopf abgeschlagen', 'Kopf abgeschnitten', 'Kopf abgehackt', 'Kopf kürzer', 'Kopf verloren'], ['hypnotisiert', 'kahl rasiert', 'in Bier gebadet'],
    'Nur zum Schein, mit einer Guillotine. Die Bude heißt Schichtl und steht dort seit 1869.', 'Oktoberfest'],
  ['umbrella', 'Preußische Bahnbeamte in Uniform durften keine ... benutzen. Das passte nicht zu harten Männern.', 'Regenschirme', ['Schirme', 'Schirm'], ['Taschentücher', 'Sitzkissen', 'Wärmflaschen'],
    'Beim Militär war es genauso. In England fand man den Schirm zuerst zu französisch.', 'Regenschirm'],
  ['unicorn', 'Marco Polo berichtete von echten Einhörnern in Asien. Sie seien aber leider ...', 'sehr hässlich', ['hässlich', 'scheußlich', 'abscheulich', 'unansehnlich', '=nicht schön', '=nicht hübsch', '=nicht sehr schön', '=gar nicht schön'], ['farbenblind', 'sehr schreckhaft', 'furchtbar unmusikalisch'],
    'Er beschrieb wohl ein Nashorn: fast so groß wie ein Elefant, schwarzes Horn, gern im Schlamm.', 'https://en.wikipedia.org/wiki/Unicorn'],
  ['pickle', 'Wer in den USA an Weihnachten ... im Baum entdeckt, bekommt ein Geschenk extra.', 'eine Gurke', ['Gewürzgurke', 'Essiggurke', 'Weihnachtsgurke', 'saure Gurke'], ['eine Socke', 'einen Zahn', 'eine Karotte'],
    'Dort hält man das für einen deutschen Brauch. Hier kennt ihn kaum jemand.', 'Weihnachtsgurke'],
  ['caganer', '„Iss gut, ... und fürchte dich nicht vor dem Tod!“, sagt man in Katalonien vor dem Essen.', 'kack kräftig', ['kack', 'kacke', 'scheiß', 'scheiße', 'Klo', 'Toilette', 'Stuhlgang', 'verdau', 'verdaue'], ['kau langsam', 'sing laut', 'küss die Köchin'],
    'Sogar in der Weihnachtskrippe hockt dort oft ein Mann, der sein Geschäft macht. Er soll Glück bringen.', 'Caganer'],
  ['log', 'In Katalonien schlagen Kinder an Weihnachten mit Stöcken auf ..., damit Geschenke kommen.', 'einen Baumstamm', ['Holzstamm', 'Holzklotz', 'Holzscheit', 'Stück Holz', '=Baum', '=Holz'], ['einen Heuballen', 'ein Weinfass', 'einen Kochtopf'],
    'Vorher wird er gefüttert und zugedeckt, damit er sich nicht erkältet.', 'Tió_de_Nadal'],
  ['no-shoes', 'Auf Spitzbergen zieht man sogar im Museum die Schuhe aus. Schuld daran sind ...', 'die Bergleute', ['Bergmänner', 'Bergarbeiter', 'Minenarbeiter', 'Grubenarbeiter', 'Kumpel', 'Kohle', 'Kohlenstaub', 'Bergbau', 'Bergwerk', 'Bergwerke', 'Kohlegruben', 'Minen', 'Kohlenminen'], ['die Walfänger', 'die Rentiere', 'die Missionare'],
    'Sie kamen staubig und dreckig von der Arbeit und ließen die Schuhe am Eingang der Häuser.', 'Longyearbyen'],
  ['sealand', 'Ein früherer Major besetzte 1967 eine alte Festung in der Nordsee und machte daraus ...', 'einen eigenen Staat', ['Staat', 'Land', 'Königreich', 'Fürstentum', 'Sealand', 'Republik', 'Nation', 'Kaiserreich', 'Zwergstaat', 'Ministaat'], ['ein Hotel für Taucher', 'eine Hühnerfarm', 'ein Museum für Anker'],
    'Sealand heißt es, und er war Fürst Roy. Mehr als zehn Einwohner hatte es wohl nie.', 'Sealand'],

  // Sport
  ['art-medals', 'Der Gründer der modernen Olympischen Spiele gewann 1912 unter falschem Namen Gold mit ...', 'einem Gedicht', ['Gedicht', 'Gedichte', 'Ode', 'Text', 'Literatur', 'Dichtung', 'Poesie', 'Lyrik', 'Dichten', 'Vers', 'Verse', '=Kunst', '=Schreiben'], ['einem geliehenen Pferd', 'einer Luftpistole', 'verbundenen Augen'],
    'Bis 1948 gab es Medaillen auch für Literatur, Musik, Malerei, Bildhauerei und Architektur.', 'Kunstwettbewerbe_bei_den_Olympischen_Spielen'],
  ['tour', 'Bei der Tour de France 1904 wollten 200 Fans die Fahrer aufhalten. Die Rennleitung löste das mit ...', 'Schüssen in die Luft', ['Schüsse', 'Schüssen', 'Schuss', 'Warnschüssen', 'Warnschuss', 'Pistole', 'Pistolen', 'Revolver', 'Gewehr', 'Gewehren', 'Waffen', 'Waffengewalt', 'schießen'], ['einer Blaskapelle', 'frischen Kuhfladen', 'sehr viel Rotwein'],
    'Einige Fahrer nahmen Auto oder Eisenbahn. Am Ende wurden die ersten vier ausgeschlossen.', 'https://en.wikipedia.org/wiki/1904_Tour_de_France'],
  ['chess', 'Beim Schachboxen wechseln sich Schach und Boxen ab. Die Idee dazu stammt aus ...', 'einem Comic', ['Comic', 'Comics', 'Comicheft', 'Comicbuch', 'Bildergeschichte', '=Heft', 'Graphic Novel'], ['einem Gefängnis', 'der russischen Armee', 'einem Kloster'],
    'Ein Franzose zeichnete 1992 eine Weltmeisterschaft darin. 2003 machte ein Künstler Ernst daraus.', 'Schachboxen'],

  // Technology and things
  ['airship', 'Für ein Luftschiff brauchte man im Ersten Weltkrieg rund 700.000 ...', 'Rinderdärme', ['Därme', 'Darm', 'Rinderdarm', 'Kuhdärme', 'Kuhdarm', 'Blinddärme', 'Blinddarm', 'Goldschlägerhäute', 'Gedärme', '=Rinder', '=Kühe'], ['Hosenknöpfe', 'Gänsefedern', 'Bettlaken'],
    'Aus der dünnen Haut nähte man die Zellen für das Gas. Darin arbeitete man in Filzpantoffeln.', 'Goldschlägerhaut'],
  ['big-ben', 'Damit die Uhr am Big Ben genau geht, legt man auf ihr Pendel ...', 'Münzen', ['Pennys', 'Penny', '=Geld', 'Geldstücke', 'Pennies', 'Kleingeld'], ['Teelöffel', 'Kieselsteine', 'Bleikugeln'],
    'Das Pendel ist fast vier Meter lang. Eine Penny-Münze ändert schon den Gang der Uhr.', 'Big_Ben'],
  ['lego', 'Bevor der Gründer von Lego Spielzeug baute, lebte er vor allem vom Verkauf von Leitern und ...', 'Bügelbrettern', ['Bügelbrett', 'Bügelbretter', 'Bügeltische', 'Bügeltischen'], ['Särgen', 'Holzschuhen', 'Kuckucksuhren'],
    'Er war Tischler. Als die Kunden kein Geld mehr hatten, baute er billiges Spielzeug aus Holz.', 'https://en.wikipedia.org/wiki/Ole_Kirk_Christiansen'],
  ['monopoly', 'Die Erfinderin des Vorläufers von Monopoly bot per Zeitungsanzeige ... zum Kauf an.', 'sich selbst', ['=sich', 'sich selber', 'Sklavin', '=ihren Körper', 'eigene Person'], ['ihren Ehemann', 'eine Straße in New York', 'ihre Schwiegermutter'],
    '„Junge amerikanische Sklavin“ nannte sie sich. So zeigte sie, wie unfrei Frauen waren.', 'https://en.wikipedia.org/wiki/Lizzie_Magie'],
  ['velcro', 'Astronauten haben ein Stück Klettband im Helm, damit sie ...', 'sich die Nase kratzen können', ['kratzen', 'Kratzer', 'jucken', 'juckt', 'Juckreiz', 'Nase reiben', '=Nase'], ['das Kaugummi ankleben können', 'nicht einschlafen', 'sich rasieren können'],
    'Mit den Händen kommt man dort ja nicht hin. Auch sonst hält Klettband im All vieles fest.', 'https://en.wikipedia.org/wiki/Velcro'],
  ['skylab', 'Eine Gemeinde in Australien schickte der NASA 1979 einen Bußgeldbescheid wegen ...', 'unerlaubter Müllentsorgung', ['Müll', 'Abfall', 'Schrott', 'Weltraumschrott', 'Weltraummüll', 'Raumstation', 'Skylab', 'Trümmer', 'Trümmern', 'Vermüllung', 'Umweltverschmutzung', 'Müllentsorgung', 'Abfallentsorgung', '=Absturz'], ['nächtlicher Ruhestörung', 'eines erschreckten Kängurus', 'falschen Parkens'],
    'Teile der Raumstation Skylab waren dort gelandet. Die 400 Dollar zahlte 2009 ein Radiosender.', 'Skylab'],
  ['guinness', 'Das Guinness-Buch der Rekorde gibt es, weil sich ein paar Männer über ... nicht einig wurden.', 'den schnellsten Vogel', ['Vogel', 'Vögel', 'Federwild'], ['den stärksten Schnaps', 'den höchsten Berg', 'den längsten Bart'],
    'Der Chef der Brauerei war auf der Jagd. In keinem Buch stand die Antwort.', 'Guinness_World_Records'],
  ['yesterday', 'Das Lied „Yesterday“ von den Beatles hieß während der Arbeit daran noch ...', 'Rühreier', ['Rührei', 'Scrambled Eggs', 'Eier'], ['Zahnweh', 'Kartoffelsalat', 'Regenschirm'],
    'So konnte sich Paul McCartney die Melodie besser merken.', 'Yesterday'],
];

export const second: BluffQuestion[] = rows.map(([id, text, truth, also, lies, fact, page]) => ({
  id: `bluff-${id}`, text, truth, also, lies, fact, source: sourceOf(page),
}));
