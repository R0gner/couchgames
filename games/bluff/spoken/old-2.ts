/**
 * What the presenter says about the questions of questions/second.ts, by the full id: `ask` before anybody writes, `tell` once the
 * truth is on the screen. Only in German. The two questions that are missing here have their words in chosen.ts.
 */
import type { Spoken } from '../types.ts';

export const old2: Readonly<Record<string, Spoken>> = {
  // Animals
  'bluff-sea-otter': {
    ask: 'Ein Seeotter fängt eine Krabbe, aber er will sie erst später essen. Was macht er mit ihr, damit sie nicht wegläuft?',
    tell: 'Der Seeotter fesselt die Krabbe mit Seetang. Sich selbst wickelt er auch darin ein, dann treibt er nicht ab.',
  },
  'bluff-sloth': {
    ask: 'Im Fell eines Faultiers wohnen Motten. Und je mehr es sind, desto stärker verändert sich das Faultier. Wie wird es denn?',
    tell: 'Das Faultier wird immer grüner. Durch die Motten wachsen mehr Algen im Fell. Die tarnen gut, und das Faultier frisst sie sogar.',
  },
  'bluff-guinea-pig': {
    ask: 'Manchmal springt ein Meerschweinchen vor lauter Freude in die Luft. Seine Halter haben dafür ein eigenes Wort. Wie heißt es?',
    tell: 'Die Halter sagen dazu popcornen. Und es steckt an: Ein einziges Tier bringt manchmal die ganze Gruppe zum Hüpfen.',
  },
  'bluff-spy-cat': {
    ask: 'Der Geheimdienst CIA will in den Sechzigerjahren heimlich mithören. Mikrofon und Antenne werden gut versteckt. Nur … worin?',
    tell: 'Die CIA verkabelte eine lebende Katze, mit dem Schwanz als Antenne. Ein Taxi soll den ersten Einsatz beendet haben.',
  },
  'bluff-archerfish': {
    ask: 'Forscher haben Fischen etwas beigebracht. Die Tiere spucken seitdem gezielt, und zwar auf … wen oder was?',
    tell: 'Die Fische spuckten auf ein bestimmtes Gesicht. Sie konnten es sogar von vierundvierzig fremden unterscheiden.',
  },
  'bluff-clownfish': {
    ask: 'Ihr kennt vielleicht Nemo, den kleinen Clownfisch. Seine Mutter stirbt. Was würde sein Vater danach tun, wenn er ein echter Clownfisch wäre?',
    tell: 'Nemos Vater würde zum Weibchen werden. Bei Clownfischen gibt es nur eines, und wenn es fehlt, rückt das Männchen nach.',
  },
  'bluff-polar-bear': {
    // Churchill
    ask: 'Tschörtschill in Kanada hat ein Gefängnis, und darin sitzen Eisbären. Irgendwann dürfen sie wieder hinaus. Worauf müssen sie so lange warten?',
    tell: 'Die Eisbären warten, bis die Bucht zufriert. Dann können sie draußen auf dem Eis wieder Robben jagen.',
  },
  'bluff-cher-ami': {
    // Cher Ami. The accent in the second one is for the voice, it said the name like "army" there.
    ask: 'Schär Ami war ein Held im Ersten Weltkrieg. Er bekam sogar einen französischen Orden. Dabei war er … wer oder was?',
    tell: 'Schär Amí war eine Brieftaube. Schwer verletzt flog er vierzig Kilometer weit, und die Nachricht kam an.',
  },
  'bluff-escobar': {
    ask: 'Der Drogenboss Pablo Escobar stirbt im Jahr 1993. Etwas aus seinem Besitz bleibt zurück, denn man bekommt es so schwer weg. Was ist es?',
    tell: 'Zurück blieben seine Flusspferde. Vier hatte er für seinen Privatzoo geholt, und heute leben sie in Kolumbien wild.',
  },

  // Food
  'bluff-tea-bag': {
    ask: 'Den ersten Teebeutel sollte niemand in heißes Wasser hängen. Er war für etwas anderes gedacht. Wofür?',
    tell: 'Der Teebeutel war nur die Verpackung für Proben. Ein Händler wollte Blechdosen sparen, und die Kunden tauchten ihn einfach ein.',
  },
  'bluff-ketchup': {
    ask: 'Ketchup im achtzehnten Jahrhundert, das war etwas ganz anderes. Man machte ihn aus Pilzen, aus Walnüssen oder aus … was noch?',
    tell: 'Oft kam Fisch in den Ketchup. Das erste Rezept mit Tomaten erschien erst 1812, in Amerika.',
  },
  'bluff-pizza-hawaii': {
    // Panopoulos
    ask: 'Die Pizza Hawaii kommt gar nicht aus Hawaii. Sie wurde 1962 in Kanada erfunden. Und von wem?',
    tell: 'Ein Grieche hat sie erfunden, Sam Panópulos. Hawaii stand angeblich nur auf der Dose mit der Ananas.',
  },
  'bluff-lollipop': {
    ask: 'Salvador Dalí war ein berühmter Maler. Im Jahr 1969 entwarf er aber auch ein Logo. Wofür wohl?',
    // Chupa Chups
    tell: 'Dalí entwarf das Logo für einen Lutscher, für Tschupa Tschups. Der Werbespruch dazu: Er ist rund und hält lange.',
  },
  'bluff-tomato': {
    ask: 'Amerika, im Jahr 1893. Das oberste Gericht muss eine wichtige Frage entscheiden. Welche war das?',
    tell: 'Das Gericht musste klären, ob die Tomate ein Gemüse ist. Sie ist eines, zumindest für den Zoll. Obst wäre frei gewesen.',
  },
  'bluff-spam': {
    ask: 'Warum heißen lästige E-Mails eigentlich Spam? Wegen eines alten Sketches, in dem dieses Wort dauernd gesungen wird. Und von wem?',
    tell: 'Es singen Wikinger, bei Monty Python. Sie sitzen in einem Lokal, in dem es fast nur Spam gibt, und das ist Dosenfleisch.',
  },

  // History and customs
  'bluff-tycho': {
    ask: 'Der Astronom Tycho Brahe verliert in einem Duell ein Stück von seiner Nase. Worum hatten sich die beiden denn gestritten?',
    tell: 'Gestritten hat er mit seinem Cousin, über eine mathematische Formel. Danach trug er wohl eine Nase aus Gold und Silber.',
  },
  'bluff-aeschylus': {
    // Aischylos
    ask: 'Der griechische Dichter Aischülos hatte Pech, so erzählt es die Sage. Ihm fiel etwas auf den Kopf, und er war tot. Was war es?',
    tell: 'Ihn traf eine Schildkröte. Ein Adler wollte sie auf einem Stein knacken, und der Stein war leider die Glatze des Dichters.',
  },
  'bluff-pythagoras': {
    ask: 'Pythagoras war Mathematiker, und offenbar konnte er gut reden. Sogar einen Stier soll er zu etwas überredet haben. Wozu?',
    tell: 'Der Stier sollte keine Bohnen mehr fressen. Auch die Anhänger des Pythagoras durften das nicht. Warum, weiß niemand genau.',
  },
  'bluff-tulips': {
    ask: 'In Holland kommt ein Seemann ins Gefängnis, so geht die Legende. Er hatte etwas gegessen, und das hätte er nicht tun sollen. Was denn?',
    tell: 'Der Seemann aß eine Tulpenzwiebel. Er dachte an eine Küchenzwiebel, und sie war ein Vermögen wert.',
  },
  'bluff-oktoberfest': {
    ask: 'Auf dem Oktoberfest steht eine alte Bude. Mehr als neuntausend Zuschauern ist dort schon etwas zugestoßen. Was macht man da mit ihnen?',
    tell: 'Beim Schichtl wird man geköpft, zum Glück nur zum Schein. Die Bude steht seit 1869 auf dem Oktoberfest.',
  },
  'bluff-umbrella': {
    ask: 'Bei der preußischen Bahn arbeiteten harte Männer. In Uniform durften sie darum etwas nicht benutzen, das sah zu weich aus. Was war verboten?',
    tell: 'Regenschirme waren verboten, bei der Bahn und auch beim Militär. Den Engländern war der Schirm anfangs zu französisch.',
  },
  'bluff-unicorn': {
    ask: 'Marco Polo erzählt nach seiner Reise von echten Einhörnern in Asien. Ein wenig enttäuscht war er schon. Denn wie waren sie?',
    tell: 'Marco Polo fand die Einhörner sehr hässlich. Kein Wunder, er beschrieb wohl ein Nashorn, das gern im Schlamm lag.',
  },
  'bluff-pickle': {
    ask: 'Weihnachten in Amerika. Im Baum ist etwas versteckt, und wer es entdeckt, bekommt ein Geschenk extra. Wonach suchen da alle?',
    tell: 'Gesucht wird eine Gurke. In Amerika hält man das für einen deutschen Brauch, nur kennt ihn hier kaum jemand.',
  },
  'bluff-caganer': {
    ask: 'In Katalonien gibt es einen Spruch vor dem Essen. Iss gut, heißt es da, und fürchte dich nicht vor dem Tod. In der Mitte fehlt noch ein Rat. Welcher?',
    tell: 'Kack kräftig, lautet der Rat. Auch in der Krippe hockt dort oft ein Mann, der sein Geschäft macht. Das soll Glück bringen.',
  },
  'bluff-log': {
    ask: 'Weihnachten in Katalonien. Die Kinder nehmen Stöcke und schlagen auf etwas ein, denn nur dann gibt es Geschenke. Worauf schlagen sie?',
    tell: 'Die Kinder schlagen auf einen Baumstamm. Vorher wird er gefüttert und schön zugedeckt, damit er sich nicht erkältet.',
  },
  'bluff-no-shoes': {
    ask: 'Wer auf Spitzbergen ins Museum geht, zieht vorher die Schuhe aus. An diesem Brauch ist jemand schuld. Nur … wer?',
    tell: 'Schuld sind die Bergleute. Sie kamen staubig von der Arbeit und ließen ihre Schuhe gleich am Eingang stehen.',
  },
  'bluff-sealand': {
    ask: 'In der Nordsee steht eine verlassene Festung. Im Jahr 1967 wird sie von einem früheren Major besetzt. Was hat er daraus gemacht?',
    // Sealand
    tell: 'Der Major gründete einen eigenen Staat und nannte sich Fürst Roy. Siehländ hatte wohl nie mehr als zehn Einwohner.',
  },

  // Sport
  'bluff-art-medals': {
    ask: 'Olympia, im Jahr 1912. Der Mann, der die modernen Spiele gegründet hat, gewinnt selbst Gold, unter falschem Namen. Und womit?',
    tell: 'Gewonnen hat er mit einem Gedicht. Für Literatur, Musik und Malerei gab es damals auch Medaillen, bis 1948.',
  },
  'bluff-tour': {
    ask: 'Die Tour de France im Jahr 1904. Zweihundert Fans wollen die Fahrer aufhalten. Womit schafft die Rennleitung wieder Ordnung?',
    tell: 'Die Rennleitung gab Schüsse in die Luft ab. Auch sonst ging es wild zu: Mancher Fahrer nahm das Auto oder die Eisenbahn.',
  },
  'bluff-chess': {
    ask: 'Schachboxen gibt es wirklich: eine Runde Schach, eine Runde Boxen, immer im Wechsel. Woher stammt diese Idee?',
    tell: 'Die Idee kommt aus einem Comic von 1992. Elf Jahre später machte ein Künstler einen richtigen Sport daraus.',
  },

  // Technology and things
  'bluff-airship': {
    ask: 'Im Ersten Weltkrieg wird ein Luftschiff gebaut. Man braucht dafür siebenhunderttausend Stück von einer Sache. Von welcher?',
    tell: 'Man brauchte die Därme von Rindern. Aus der dünnen Haut nähte man die Zellen für das Gas, und innen trug man Filzpantoffeln.',
  },
  'bluff-big-ben': {
    ask: 'Die Uhr am Big Ben in London soll genau gehen. Darum wird etwas auf ihr Pendel gelegt. Was nimmt man dafür?',
    tell: 'Auf dem Pendel liegen Münzen. Es ist fast vier Meter lang, und trotzdem ändert schon ein einziger Penny den Gang der Uhr.',
  },
  'bluff-lego': {
    ask: 'Der Gründer von Lego hat nicht gleich mit Spielzeug angefangen. Vorher verkaufte er vor allem Leitern und … was noch?',
    tell: 'Es waren Bügelbretter, denn der Mann war Tischler. Als den Kunden das Geld ausging, baute er billiges Spielzeug aus Holz.',
  },
  'bluff-monopoly': {
    ask: 'Aus dem Spiel einer Amerikanerin wurde später Monopoly. Einmal gab sie eine Anzeige in der Zeitung auf. Was stand da zum Verkauf?',
    tell: 'Sie bot sich selbst an, als junge amerikanische Sklavin. So zeigte sie, wie wenig Freiheit Frauen hatten.',
  },
  'bluff-velcro': {
    ask: 'Im Helm von Astronauten klebt ein kleines Stück Klettband. Es hat dort eine wichtige Aufgabe. Welche könnte das sein?',
    tell: 'Mit dem Klettband kratzen sich Astronauten die Nase. Die Hände kommen in so einem Helm ja nicht dorthin.',
  },
  'bluff-skylab': {
    ask: 'Die amerikanische Raumfahrtbehörde bekommt 1979 Post aus Australien. Eine Gemeinde verlangt ein Bußgeld. Was hat die NASA angestellt?',
    // Skylab
    tell: 'Es ging um unerlaubte Müllentsorgung: Dort lagen Teile der Raumstation Skeiläb. Bezahlt hat am Ende ein Radiosender.',
  },
  'bluff-guinness': {
    // Guinness
    ask: 'Ein paar Männer werden sich nicht einig, und so entsteht das Ginness-Buch der Rekorde. Worüber haben sie diskutiert?',
    tell: 'Die Männer suchten den schnellsten Vogel, und zwar auf der Jagd. In keinem Buch stand die Antwort. Also machten sie eines.',
  },
  'bluff-yesterday': {
    ask: 'Yesterday, das berühmte Lied der Beatles. Während der Arbeit daran hatte es noch einen ganz anderen Namen. Wie hieß es da?',
    tell: 'Das Lied hieß zuerst Rühreier. Damit konnte sich Paul McCartney die Melodie besser merken.',
  },
};
