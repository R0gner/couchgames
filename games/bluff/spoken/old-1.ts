/**
 * What the presenter says about the questions of questions/first.ts, by their id: how he asks, and what he tells once the truth is on
 * the screen. Only what is not in questions/aloud.ts. Some names are spelled as a German voice has to say them.
 */
export const old1: Record<string, { ask: string; tell: string }> = {
  // Animals
  'bluff-wombat': {
    ask: 'Der Wombat lebt in Australien und markiert sein Revier mit Kot. Der hat eine sehr eigene Form. Und zwar … welche?',
    tell: 'Der Kot des Wombats ist würfelförmig. Das hat vermutlich einen praktischen Grund: So rollt er nicht weg.',
  },
  'bluff-penguin': {
    ask: 'Sir Nils Olav ist Generalmajor der norwegischen Königsgarde. Zu Hause ist er in der Stadt Edinburgh. Und wo wohnt er da?',
    tell: 'Der Generalmajor wohnt im Zoo. Er ist nämlich ein Königspinguin. Den Titel hat er von seinem Vorgänger geerbt.',
  },
  // Wojtek, as it sounds
  'bluff-bear': {
    ask: 'Der polnische Soldat Woitek schleppte im Krieg schwere Munition. Zwischendurch aß er gern eine Kleinigkeit. Was mag das gewesen sein?',
    tell: 'Woitek aß Zigaretten. Er war allerdings auch ein Braunbär. Nach dem Krieg zog er in den Zoo von Edinburgh.',
  },
  'bluff-hippo': {
    ask: 'Aus der Haut der Flusspferde kommt eine rötliche Flüssigkeit. Die ist zu etwas gut, das sie sich damit ganz allein herstellen. Was könnte das sein?',
    tell: 'Flusspferde machen sich ihren Sonnenschutz selbst. Früher dachte man, sie schwitzen Blut.',
  },
  'bluff-balloon': {
    ask: 'Frankreich, im Jahr 1783. Zum ersten Mal sollen Passagiere in einen Heißluftballon steigen. Der König hat auch schon einen Vorschlag. Wen?',
    tell: 'Der König wollte zwei Verbrecher hinaufschicken. Geflogen sind dann ein Schaf, ein Hahn und eine Ente, und alle drei haben es überlebt.',
  },
  'bluff-dolly': {
    ask: 'Das Schaf Dolly wurde berühmt, weil es geklont war. Seinen Namen bekam es jemandem zu Ehren. Wem denn?',
    tell: 'Dolly heißt nach der Countrysängerin Dolly Parton. Die geklonte Zelle stammte aus einem Euter, und da dachten die Forscher an sie.',
  },

  // Food
  // Casu Marzu, as it sounds
  'bluff-maggots': {
    ask: 'Auf Sardinien gibt es einen Käse namens Kasu Marzu. Wer ihn isst, hält dabei oft die Hand über das Brot. Warum macht man das?',
    tell: 'In dem Käse hüpfen lebende Maden, bis zu fünfzehn Zentimeter weit. Die Hand hält sie auf. Gegessen werden sie trotzdem.',
  },
  'bluff-mite': {
    ask: 'Im Jahr 2003 fliegt eine Kapsel zur Raumstation. Mit an Bord: zehntausend Stück von etwas aus Sachsen-Anhalt. Wovon?',
    tell: 'Zehntausend Käsemilben flogen ins All. Man wollte wissen, ob ihr Käse etwas für Raumfahrer ist.',
  },
  'bluff-fanta': {
    ask: 'Im Jahr 1940 wurde die Fanta erfunden, als Ersatz für Cola. Hinein kamen Apfelreste und … was noch?',
    tell: 'Die erste Fanta bestand vor allem aus Molke und Apfelresten. Wie die von heute hat sie wohl nicht geschmeckt.',
  },
  // Vegemite, as it sounds
  'bluff-vegemite': {
    ask: 'In Australien streicht man sich Wedschimait aufs Brot. In einigen Gefängnissen ist das verboten. Was ist denn so schlimm daran?',
    tell: 'Der Brotaufstrich lenkt die Drogenspürhunde ab. Und Alkohol könnte man daraus auch noch machen.',
  },
  'bluff-carrying': {
    ask: 'In Finnland gibt es eine Weltmeisterschaft im Frauentragen. Wer gewinnt, bekommt natürlich einen Preis. Welchen wohl?',
    tell: 'Der Sieger bekommt das Gewicht der Frau in Bier. Verheiratet müssen die beiden übrigens nicht sein.',
  },

  // History and law
  'bluff-beard': {
    ask: 'Russland, zur Zeit von Zar Peter dem Großen. Manche Leute nehmen etwas ganz Bestimmtes mit in den Sarg. Was ist es?',
    tell: 'Mit in den Sarg kam der abrasierte Bart. Der Zar hatte Bärte besteuert, und im Jenseits wollte man zeigen, dass man einen hatte.',
  },
  'bluff-sparrows': {
    ask: 'Württemberg, im Jahr 1789. Jeder muss im Jahr etwas abliefern, sonst zahlt er eine Sondersteuer. Was wollte der Herzog haben?',
    tell: 'Jeder musste zwölf lebende Spatzen abliefern. Die Vögel fraßen nämlich das Saatgut. Wer keine fing, zahlte Spatzensteuer.',
  },
  'bluff-windows': {
    ask: 'England, kurz nach 1696. Es gibt eine neue Steuer, und viele Leute sitzen ihretwegen ganz anders zu Hause als vorher. Nämlich wie?',
    tell: 'Viele Engländer saßen im Dunkeln. Besteuert wurde jedes Fenster, und da haben sie die Fenster eben zugemauert.',
  },
  'bluff-coffee-noses': {
    ask: 'Friedrich der Große hat vierhundert ehemalige Soldaten losgeschickt. In ganz Preußen sollten sie schnüffeln, mit der Nase. Wonach?',
    tell: 'Die Männer schnüffelten nach Kaffee. Wer ihn zu Hause röstete, machte sich strafbar. Im Volk hießen sie die Kaffeeriecher.',
  },
  'bluff-pig': {
    ask: 'Im Jahr 1859 stehen sich Tausende Soldaten gegenüber, Amerikaner und Briten. Zum Kampf kommt es dann nicht. Was war der Auslöser?',
    tell: 'Auslöser war ein totes Schwein. Ein Bauer hatte es in seinem Garten erschossen. Weitere Opfer gab es zum Glück nicht.',
  },
  'bluff-bucket': {
    ask: 'Italien, im Jahr 1325. Modena besiegt die Stadt Bologna und nimmt eine Beute mit. Die ist heute noch im Rathaus. Was hat man da erobert?',
    tell: 'Modena erbeutete einen hölzernen Eimer. Er sollte die Verlierer ärgern. Später wurde daraus sogar eine Oper.',
  },
  'bluff-consul': {
    ask: 'Der römische Kaiser Caligula soll oft zum Festmahl eingeladen haben, aber nicht im eigenen Namen. In wessen Namen lud er ein?',
    tell: 'Eingeladen hat angeblich sein Pferd. Wein soll es dort aus goldenen Pokalen getrunken haben, und Konsul sollte es auch noch werden.',
  },
  'bluff-beethoven': {
    ask: 'Ludwig van Beethoven war in einer Sache sehr genau. Jeden Morgen zählte er sechzig Stück ab. Sechzig Stück … wovon?',
    tell: 'Beethoven zählte sechzig Kaffeebohnen ab, für einen einzigen Kaffee. Seine Kaffeemaschine war damals eine ganz neue Erfindung.',
  },
  'bluff-nickname': {
    ask: 'Im Bundestag hängt ein großer Adler. Der Architekt Norman Foster wollte ihn neu gestalten, durfte es aber nur mit einer Einschränkung. Mit welcher?',
    tell: 'Neu gestalten durfte er den Adler nur von hinten. Die Rechte an der Vorderseite hatte ein anderer Künstler.',
  },
  'bluff-bielefeld': {
    ask: 'Vor dem Pokalfinale 2025 hängt die Stadt Bielefeld in Berlin Plakate auf. Darauf steht, dass es etwas gar nicht gibt. Was denn?',
    tell: 'Auf den Plakaten stand: Stuttgart gibt’s gar nicht. Das war der Gegner. Sonst sagt man das ja immer über Bielefeld.',
  },
  'bluff-stone-louse': {
    ask: 'Loriot hat die Steinlaus erfunden, und sie kam ins medizinische Wörterbuch. Dort heißt es, sie sei zeitweise verschwunden. Was hat ihr gefehlt?',
    tell: 'Der Steinlaus fehlte die Berliner Mauer, denn sie frisst Steine. In Wahrheit hatte man den Eintrag gestrichen, und die Leser protestierten.',
  },

  // Sport and space
  'bluff-tyre': {
    ask: 'Russische Kosmonauten haben vor jedem Flug ins All eine alte Tradition: Sie pinkeln vorher noch einmal, und zwar immer an dasselbe. Woran?',
    tell: 'Gepinkelt wird an den Reifen vom Bus. Juri Gagarin musste 1961 dringend, und seitdem machen es alle so.',
  },
  'bluff-tug': {
    ask: 'Olympia, im Jahr 1908. Beim Tauziehen geben die Amerikaner empört auf. Irgendetwas hat sie furchtbar geärgert. Was könnte das gewesen sein?',
    tell: 'Die Amerikaner ärgerten sich über die Stiefel der Gegner. Das waren Polizisten aus Liverpool, und die kamen in Dienststiefeln.',
  },
  'bluff-marathon': {
    ask: 'Olympia, im Jahr 1904. Der spätere Sieger im Marathon bekommt unterwegs eine Stärkung: Eiweiß, Brandy, und dann noch etwas. Was war das Dritte?',
    tell: 'Zur Stärkung gab es ein wenig Rattengift, nämlich Strychnin. Nur Wasser zu trinken, das erlaubten ihm seine Begleiter nicht.',
  },
  'bluff-basketball': {
    ask: 'Im Jahr 1891 wird zum ersten Mal Basketball gespielt. Die Körbe hatte man gerade da, sie waren für etwas anderes gedacht. Wofür?',
    tell: 'Es waren Körbe für Pfirsiche. Sie hatten noch einen Boden, also musste man den Ball nach jedem Treffer wieder herausholen.',
  },
  'bluff-ironing': {
    ask: 'Es gibt eine Extremsportart, da klettern Leute auf Berge oder tauchen im Meer. Das allein ist aber noch nicht der Sport. Was tun sie dabei?',
    tell: 'Extrembügeln heißt dieser Sport. Man bügelt auf dem Berg oder unter Wasser, und eine Weltmeisterschaft gab es auch schon.',
  },

  // Inventions
  'bluff-bluetooth': {
    ask: 'Der Funk im Handy heißt Bluetooth. Auf Deutsch ist das der Blauzahn, und den gab es vor langer Zeit wirklich. Wer wurde so genannt?',
    tell: 'Blauzahn war der Beiname eines dänischen Königs. Er hieß Harald, und das Zeichen auf dem Handy sind seine Runen.',
  },
  'bluff-frisbee': {
    ask: 'Das Frisbee heißt nach einer Firma in Amerika. Die hatte mit Sport gar nichts zu tun, sie verkaufte etwas völlig anderes. Und was?',
    tell: 'Die Firma verkaufte Torten. Mit den leeren Kuchenformen haben die Kinder dann gespielt, und daraus wurde das Frisbee.',
  },
  'bluff-post-it': {
    ask: 'Warum gibt es Klebezettel? Weil einem Mann ständig die Lesezeichen herausfielen, immer bei derselben Gelegenheit. Wo ist ihm das passiert?',
    tell: 'Dem Mann passierte das im Kirchenchor. Da nahm er den Kleber eines Kollegen, der eigentlich ein Superkleber werden sollte.',
  },
  'bluff-nintendo': {
    ask: 'Nintendo macht heute Videospiele. Früher hat die Firma manches ausprobiert: Spielkarten, ein Taxiunternehmen, und was noch?',
    tell: 'Nintendo versuchte es auch mit Instantreis. Danach blieb man lieber bei den Spielkarten, mit denen 1889 alles angefangen hatte.',
  },
  'bluff-holy-water': {
    ask: 'Vor fast zweitausend Jahren beschreibt ein Grieche schon einen Automaten. Oben wirft man eine Münze hinein. Und was bekommt man dafür?',
    tell: 'Für die Münze gab es Weihwasser. Ihr Gewicht drückte das Wasser durch ein Rohr nach oben. Einen älteren Automaten kennt man nicht.',
  },
  'bluff-webcam': {
    ask: 'Die allererste Webcam der Welt zeigte immer nur ein und dasselbe. Worauf hatte man sie gerichtet?',
    tell: 'Zu sehen war eine Kaffeemaschine, in der Universität von Cambridge. So lief niemand mehr umsonst zu einer leeren Kanne.',
  },
  'bluff-barcode': {
    ask: 'Den Strichcode kennt ihr von jeder Packung. Dem Erfinder kam die Idee am Strand. Was hat er da gerade gemacht?',
    tell: 'Er malte mit den Fingern im Sand, Punkte und Striche wie beim Morsen. Die zog er in die Länge, und da war der Strichcode.',
  },
  'bluff-ebay': {
    ask: 'Bei Ebay kann man bekanntlich alles verkaufen. Schon das allererste Stück war kaputt, und es fand trotzdem einen Käufer. Was war es?',
    tell: 'Ein kaputter Laserpointer ging da für knapp fünfzehn Dollar weg. Der Käufer war Sammler, und er sammelte genau so etwas.',
  },
  'bluff-moth': {
    ask: 'Amerika, im Jahr 1947. Ein Computer macht Fehler. Man findet die Ursache und klebt sie einfach ins Logbuch. Was klebte da?',
    tell: 'Im Logbuch klebt eine Motte. Sie hatte in einem Relais gesteckt, und jemand schrieb dazu: das erste echte Ungeziefer im Computer.',
  },
};
