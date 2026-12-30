import { sourceOf } from '../source';
import type { BluffQuestion } from '../types';

type Row = [id: string, text: string, truth: string, also: string[], lies: [string, string, string], fact: string, page: string];

/**
 * The third list, stories that nobody believes (#94). Every truth and every fact was read on the page named with it, in December 2026.
 * The last field is a page of the German Wikipedia or a whole URL. The ids do not say what the truth is.
 */
const rows: Row[] = [
  // Animals
  ['derby', '1969 biss ein Hund in Dortmund einen Schalker Spieler. Beim Rückspiel rächte sich Schalke mit ...', 'kleinen Löwen', ['Löwe', 'Löwen', 'Löwenbabys', 'Löwenjungen', 'Raubkatzen', 'Junglöwen', 'Babylöwen', 'Löwenrudel'], ['dressierten Flöhen', 'kostenlosem Hundefutter', 'gepolsterten Hosen'],
    'Sie kamen aus einem Löwenpark, zahm und an der Leine. Hunde brauchten danach im Stadion Maulkörbe.', 'https://www.bundesliga.com/de/bundesliga/news/friedel-rausch-hundebiss-schaferhund-fc-schalke-04-borussia-dortmund-24120'],
  ['second-author', 'Der zweite Autor eines Fachartikels über Physik von 1975 unterschrieb mit ...', 'seiner Pfote', ['Pfote', 'Pfoten', 'Pfotenabdruck', 'Tatze', 'Katzenpfote', 'Kralle', 'Tatzenabdruck', 'Hundepfote'], ['drei Kreuzen', 'einem Kleeblatt', 'dem linken Fuß'],
    'Es war eine Katze. Ihr Herrchen hatte überall „wir“ geschrieben und wollte nicht alles neu tippen.', 'F._D._C._Willard'],
  ['sao-paulo', 'Aus Protest gaben 100.000 Brasilianer bei einer Wahl im Jahr 1959 ... ihre Stimme.', 'einem Nashorn', ['Nashorn', 'Rhinozeros', 'Nashornkuh', 'Rhino', '=Tier', '=Zootier', '=Tier Zoo'], ['einem toten Schauspieler', 'einem Zirkusclown', 'einer Ananas'],
    'Cacareco kam aus dem Zoo. Keine Partei bekam mehr Stimmen, nur gültig waren sie leider nicht.', 'https://en.wikipedia.org/wiki/Cacareco'],
  ['goat', 'Ein Ziegenbock im Dienst der britischen Armee wurde 2006 degradiert, weil er ...', 'nicht im Gleichschritt lief', ['Gleichschritt', 'Takt', 'aus der Reihe tanzte', 'Trommler', 'Befehl', 'Befehle', 'nicht gehorchte', 'ungehorsam', '=nicht hörte', 'im falschen Schritt', 'Reihe getanzt', 'nicht marschieren', 'falsch marschiert', '=nicht hören wollte', 'Befehlsverweigerung'], ['eine Fahne gefressen hatte', 'im Dienst betrunken war', 'die Königin angemeckert hatte'],
    'Das war bei der Parade zum Geburtstag der Königin. Drei Monate später wurde Billy wieder befördert.', 'https://en.wikipedia.org/wiki/William_Windsor_(goat)'],

  // People
  ['johnson', 'US-Präsident Johnson machte sich einen Spaß daraus, mit ahnungslosen Gästen ... zu fahren.', 'im Auto in den See', ['=in den See', '=in einen See', '=in den Teich', '=ins Wasser', 'Auto See', 'Auto Wasser', 'Auto Teich', 'Schwimmauto', 'Amphibienauto', 'Amphicar', 'Auto Fluss', 'Wagen See', 'Wagen Wasser', 'Schwimmwagen', 'Amphibienfahrzeug'], ['im Panzer zum Bäcker', 'rückwärts durch die Stadt', 'nachts ohne Licht'],
    '„Die Bremsen versagen!“, rief er dabei. Das Auto kam aus Deutschland und konnte schwimmen.', 'https://home.nps.gov/lyjo/learn/historyculture/presidentialvehicles.htm'],
  ['alexandra', 'Prinzessin Alexandra von Bayern war fest überzeugt, sie habe ... verschluckt.', 'ein gläsernes Klavier', ['Klavier', 'Glasklavier', 'Piano', 'Flügel aus Glas', 'gläserner Flügel', 'Konzertflügel', 'Pianoforte', 'Glasflügel'], ['einen lebenden Frosch', 'den Ehering ihrer Mutter', 'einen Kirschbaum'],
    'Als ihr einmal übel war, warfen Diener ein kleines Klavier dazu: Nun sei es draußen.', 'Alexandra_Amalie_von_Bayern'],
  ['major', 'Ein britischer Major trug 1944 im Kampf immer einen Regenschirm, denn er ...', 'vergaß ständig die Parole', ['Parole', 'Parolen', 'Passwort', 'Passwörter', 'Kennwort', 'Kennwörter', 'Losung', 'Codewort', 'Codewörter', 'Losungswort', '=wollte erkannt werden', 'Erkennungszeichen'], ['hatte Angst vor Tauben', 'war gegen Sonne allergisch', 'hatte eine Wette verloren'],
    'Am Schirm erkannte ihn jeder. „Und was, wenn es regnet?“, fragte er einen spottenden Kameraden.', 'https://en.wikipedia.org/wiki/Digby_Tatham-Warter'],
  ['mascot', 'In England wurde 2002 ein Fußball-Maskottchen Bürgermeister. Es hatte Schulkindern ... versprochen.', 'kostenlose Bananen', ['Banane', 'Bananen', 'Gratisbananen', '=Obst', '=kostenloses Obst', '=Früchte'], ['jeden Freitag hitzefrei', 'kostenlose Zuckerwatte', 'ein eigenes Pony'],
    'Es war ein Mann im Affenkostüm. Die Bananen gab es wirklich, und er wurde zweimal wiedergewählt.', 'https://en.wikipedia.org/wiki/Stuart_Drummond'],
  ['haydn', 'Der Komponist Joseph Haydn starb 1809. Seit 1954 liegt er mit ... im Grab.', 'zwei Schädeln', ['Schädel', 'zwei Köpfen', 'Totenköpfen', 'Totenschädel', 'zweiter Kopf', '=Köpfen', 'fremden Kopf', 'falschen Kopf', 'anderen Kopf', 'Kopf zu viel', 'Kopf eines anderen'], ['elf leeren Weinflaschen', 'falschen Zähnen aus Gold', 'den Noten eines Rivalen'],
    'Sein Kopf war gestohlen worden, also nahm man einen fremden. Als der echte kam, blieben beide.', 'https://en.wikipedia.org/wiki/Haydn%27s_skull'],
  ['beuys', 'Zwei Frauen ruinierten 1973 ein Kunstwerk von Beuys, weil sie darin ... wollten.', 'Gläser spülen', ['spülen', 'abspülen', 'Geschirr', '=abwaschen', '=Gläser waschen', '=Gläser abwaschen', 'Abwasch', '=Teller waschen', '=Gläser säubern', '=Gläser putzen'], ['Kartoffeln kochen', 'Goldfische halten', 'Karten spielen'],
    'Es war eine Badewanne mit Pflastern darauf. Für ein Fest der SPD schrubbten sie die sauber.', 'https://www.srf.ch/kultur/kunst/100-jahre-joseph-beuys-beuys-kunst-sollte-nicht-rumhaengen-sondern-die-welt-veraendern'],
  ['aged-103', 'Ein 103-Jähriger bekam bei Olympia 2000 eine Medaille im Kästchen. Er fragte: „Sind das ...?“', 'Taschentücher', ['Taschentuch', 'Papiertaschentücher', 'Papiertücher', 'Kleenex', 'Tempos', '=Tempo', 'Tempotaschentücher', 'Kosmetiktücher', '=Tücher'], ['Hustenbonbons', 'Manschettenknöpfe', 'Zigarren'],
    '1920 hatte er die olympische Fahne gestohlen. 77 Jahre lag sie im Koffer, nun gab er sie zurück.', 'https://en.wikipedia.org/wiki/Hal_Haig_Prieste'],
  ['andersen', 'Der Märchendichter Andersen hatte Angst, ... zu werden. Dagegen half ihm ein Zettel.', 'lebendig begraben', ['begraben', 'beerdigt', 'bestattet', 'scheintot', 'für tot', 'im Sarg', 'eingesargt', 'verbuddelt'], ['in einen Frosch verwandelt', 'im Schlaf geküsst', 'mit Goethe verwechselt'],
    'Er schrieb darauf: „Ich bin scheintot.“ Kurz vor seinem Tod musste er noch darüber lächeln.', 'https://museumodense.dk/artikler/kunstens-tempel-seer-jeg-i-det-fjerne/'],
  ['adenauer', 'Der spätere Kanzler Konrad Adenauer meldete im Ersten Weltkrieg ... zum Patent an.', 'eine Wurst aus Soja', ['Wurst', 'Sojawurst', 'Soja', 'Würstchen', 'Brot', 'Schwarzbrot', 'Schrotbrot', 'Maisbrot', 'Fleischersatz', 'Tofuwurst', 'Gemüsewurst', 'Sojafleisch', 'Kunstfleisch'], ['einen Hut mit Geheimfach', 'ein faltbares Fahrrad', 'einen Wecker für Hühner'],
    'Fleisch war knapp. Er erfand auch ein Stopfei mit Licht darin, aber das benutzte nur seine Frau.', 'Konrad_Adenauer'],
  ['mary-smith', 'Mary Smith verdiente in London ihr Geld damit, mit einem Blasrohr Erbsen auf ... zu schießen.', 'fremde Fenster', ['Fenster', 'Fensterscheiben', 'Scheiben', 'Schlafende', 'Schläfer', 'Langschläfer', 'Schlafzimmerfenster', 'Schlafmützen', '=Arbeiter', 'Arbeiter Bett', 'verschlafen'], ['freche Tauben', 'schlechte Schauspieler', 'die Hüte feiner Damen'],
    'So weckte sie um 1930 Leute für die Arbeit. Das kostete ein paar Pence in der Woche.', 'https://en.wikipedia.org/wiki/Knocker-up'],
  ['keepsake', 'Als Andenken an Thomas Edison bekam Henry Ford angeblich ..., luftdicht verschlossen.', 'den letzten Atemzug', ['Atemzug', 'Atem', 'Atemluft', 'Hauch', '=Luft', 'letzte Luft', 'Zimmerluft', 'Luft Zimmer', 'Luft Lunge', 'Luft Edison', 'Luft Glas'], ['das künstliche Gebiss', 'die erste Glühbirne', 'ein Stück Geburtstagstorte'],
    'Edisons Sohn ließ am Sterbebett Reagenzgläser verschließen. Eines steht noch heute im Ford-Museum.', 'https://en.wikipedia.org/wiki/Thomas_Edison'],

  // History and offices
  ['lawsuit', 'Ein US-Politiker verklagte 2007 Gott. Das Gericht lehnte ab, denn der Beklagte hatte ...', 'keine Adresse', ['Adresse', 'Anschrift', 'Postanschrift', 'Wohnsitz', 'Wohnort', 'Hausnummer', 'Briefkasten', 'Postadresse', 'Meldeadresse', 'Zustelladresse', 'Zuhause', '=keine Wohnung', 'Postleitzahl'], ['keinen Ausweis dabei', 'ein gutes Alibi', 'zu viele Zeugen'],
    'Der Kläger widersprach: Gott weiß alles, also weiß er auch von der Klage.', 'https://en.wikipedia.org/wiki/Ernie_Chambers'],
  ['funeral', '1973 wurden in den USA ... feierlich beerdigt. Sogar der Gouverneur hielt eine Rede.', 'Tausende Tiefkühlpizzen', ['Pizza', 'Pizzas', 'Pizzen', 'Tiefkühlpizza', 'Fertigpizza', 'Salamipizza', 'Pilzpizza', 'Pilzpizzen'], ['alle Parkuhren einer Stadt', 'zwei berühmte Goldfische', 'hundert kaputte Fernseher'],
    'In den Pilzen darauf vermutete man Gift, zu Unrecht. Die Trauergäste aßen frische Pizza.', 'https://en.wikipedia.org/wiki/Great_Michigan_Pizza_Funeral'],
  ['swedish-tv', 'Für Farbe im Schwarz-Weiß-Fernseher brauche man nur ..., sagte 1962 ein Experte in Schweden.', 'einen Nylonstrumpf', ['Strumpf', 'Strumpfhose', 'Nylon', 'Nylons', 'Damenstrumpf', 'Feinstrumpfhose', 'Nylonstrumpfhose', 'Damenstrumpfhose', 'Seidenstrumpf', 'Feinstrumpf'], ['etwas Himbeersirup', 'ein rohes Ei', 'drei Kuchengabeln'],
    'Man sollte ihn über den Bildschirm ziehen. Tausende fielen auf den Aprilscherz herein.', 'https://hoaxes.org/af_database/permalink/instant_color_tv'],
  ['two-medals', 'Vor den deutschen Soldaten versteckte ein Chemiker 1940 zwei goldene Nobelpreise in ...', 'starker Säure', ['Säure', 'Königswasser', 'Salzsäure', 'Salpetersäure', 'Schwefelsäure', 'aufgelöst', 'Säurelösung', 'Batteriesäure', 'Flüssigkeit', '=Lösung', '=Labor', '=seinem Labor', '=Reagenzglas'], ['kalter Erbsensuppe', 'ranziger Butter', 'nassem Zement'],
    'Darin lösten sie sich auf. Nach dem Krieg holte er das Gold heraus, und es gab neue Medaillen.', 'George_de_Hevesy'],
  ['mines', 'Gegen den Frost überlegte die britische Armee 1957, ihre Atomminen mit ... warmzuhalten.', 'lebenden Hühnern', ['Huhn', 'Hühner', 'Hennen', 'Hähnen', 'Hahn', 'Hühnchen', 'Geflügel', 'Küken', 'Federvieh', 'Hähnchen', 'Legehennen', '=Tieren', '=lebenden Tieren', '=Vögeln'], ['heißen Kartoffeln', 'gestrickten Wollmützen', 'frischem Pferdemist'],
    'Das Papier kam an einem 1. April ans Licht. Das Archiv musste erklären: kein Scherz.', 'Blue_Peacock'],
  ['chess-1978', 'Bei der Schach-WM 1978 vermutete der Herausforderer in ... eine geheime Botschaft.', 'einem Joghurt', ['Joghurt', 'Jogurt', 'Yoghurt', 'Joghurtbecher', 'Fruchtjoghurt', 'Erdbeerjoghurt', 'Blaubeerjoghurt', 'Heidelbeerjoghurt', 'Kirschjoghurt', '=Essen', '=Snack', '=Nachtisch'], ['einer bunten Krawatte', 'einem lauten Niesen', 'einem Blumenstrauß'],
    'Der Weltmeister bekam ihn mitten in der Partie. Danach musste er sogar die Farbe vorher anmelden.', 'Schachweltmeisterschaft_1978'],
  ['farmer', 'Ein Bauer räumte einen Stein aus dem Weg und machte damit aus Versehen ... größer.', 'Belgien', ['=Land', '=sein Land', 'Heimatland', 'Staatsgebiet', 'Königreich Belgien', '=ganzes Land', '=sein ganzes Land', '=eigenes Land', '=eigene Land', '=Staat'], ['Liechtenstein', 'Schloss Neuschwanstein', 'Omas Gemüsebeet'],
    'Es war ein 200 Jahre alter Grenzstein. Frankreich fehlten gut zwei Meter, bemerkt hat man es 2021.', 'https://www.vrt.be/vrtnws/de/2021/05/04/bauer-aus-der-wallonie-verrueckt-grenzstein-belgien-ein-bissche/'],
  ['building-site', 'Auf der Baustelle des Berliner Flughafens wusste 2013 niemand mehr, wo ... ist.', 'der Lichtschalter', ['Lichtschalter', 'Lichtschalters', '=Schalter', '=richtige Schalter', 'Schalter Licht', 'Hauptschalter', '=Licht', 'Licht ausgeht', 'Licht ausmacht', 'Licht ausschaltet'], ['der Haupteingang', 'die Landebahn', 'das Chefbüro'],
    'Darum konnte man das Licht nicht mehr ausschalten. Es fehlten auch etliche Unterlagen.', 'https://www.abendzeitung-muenchen.de/mehr/geld/auf-gehts-herr-mehdorn-art-189083'],
  ['geneva', 'In Genf verstopften 2017 ... die Toiletten von drei Restaurants.', 'zerschnittene Geldscheine', ['Geld', 'Geldscheine', 'Scheine', 'Banknoten', 'Euro', 'Euroscheine', 'Franken', 'Fünfhunderter', 'Bargeld', 'Papiergeld', 'Schwarzgeld', 'Geldbündel', 'Euronoten', 'Hunderterscheine'], ['angebissene Käsebrote', 'goldene Armbanduhren', 'geheime Akten'],
    'Es waren 500-Euro-Scheine, auch im Klo einer Bank. Geld zu zerstören ist in der Schweiz erlaubt.', 'https://www.irishtimes.com/news/offbeat/flush-with-cash-mystery-over-500-notes-in-geneva-toilets-1.3225528'],
  ['by-post', 'Im Kalten Krieg wollte der Westen allen Gemeinden der DDR ... mit der Post schicken.', 'Käfer aus Pappe', ['Pappkäfer', 'Kartoffelkäfer', 'Papierkäfer', '=Käfer', '=tote Käfer', '=lebende Käfer', 'Käfer Papier', 'Käfer Karton', 'Käfer Plastik', 'Spielzeugkäfer', 'Plastikkäfer'], ['Bananen aus Plastik', 'kaputte Wecker', 'leere Einmachgläser'],
    'Die DDR hatte behauptet, US-Flieger würfen Kartoffelkäfer ab. Auf der Antwort stand „F“ für Freiheit.', 'Kartoffelkäfer'],

  // Places and customs
  ['falciano', 'In Falciano in Italien wurde 2012 ... verboten. Fast 600 Einwohner haben es trotzdem getan.', 'das Sterben', ['sterben', 'Tod', 'Ableben', 'tot sein', 'tot umfallen', 'gestorben', 'Versterben'], ['das Schnarchen', 'das Hupen vor der Kirche', 'das Baden im Brunnen'],
    'Der Ort hatte keinen eigenen Friedhof, und der im Nachbarort war voll.', 'https://www.ilpost.it/2025/08/07/falciano-massico-ordinanza-morire/'],
  ['no-photos', 'Ein Schweizer Dorf verbot 2017 das Fotografieren, weil die Bilder ... machen.', 'andere Leute unglücklich', ['unglücklich', 'traurig', '=neidisch', 'depressiv', 'Heimweh', 'Sehnsucht', 'schwermütig', 'andere neidisch', 'Leute neidisch', 'Menschen neidisch', 'Touristen neidisch', '=alle neidisch', 'Daheimgebliebene neidisch', 'Fernweh'], ['die Kühe nervös', 'die Berge kleiner', 'das Käsebrot teurer'],
    'Gemeint waren alle, die nicht dort sein können. Es war Werbung, und nach zwei Tagen war Schluss.', 'https://www.swissinfo.ch/eng/berguen_no-picture-taking-stunt-in-alpine-village-ends/43222916'],
  ['molossia', 'Im selbst ernannten Mini-Staat Molossia in den USA sind Zwiebeln, Glühbirnen und ... verboten.', 'Walrosse', ['Walross', 'Welse', 'Wels', 'Spinat', 'Plastiktüten', 'Tüten', 'Plastik', 'Tabak', 'Zigaretten', 'Rauchen', 'Waffen', 'Munition', 'Sprengstoff', 'Drogen', 'Vertreter', 'Missionare'], ['Krawatten', 'Dudelsäcke', 'Schwiegermütter'],
    'Es gibt dort gar keine. Und bis heute führt Molossia Krieg gegen die DDR.', 'https://en.wikipedia.org/wiki/Republic_of_Molossia'],
  ['new-name', '1950 benannte sich eine ganze Stadt in den USA nach ... um.', 'einer Quizsendung', ['Quiz', 'Quizshow', 'Radioquiz', 'Sendung', 'Radiosendung', 'Radioshow', 'Show', 'Fernsehsendung', 'Fernsehshow', 'Ratesendung', 'Gameshow', 'Spielshow', 'Rateshow', 'Radioprogramm', 'Fernsehserie', 'Radioserie'], ['einer Zahnpasta', 'einem entlaufenen Pferd', 'einem Kaugummi'],
    'Seitdem heißt sie „Truth or Consequences“, Wahrheit oder Folgen. Dafür kam die Sendung in die Stadt.', 'https://en.wikipedia.org/wiki/Truth_or_Consequences,_New_Mexico'],
  ['aged-25', 'Wer in Dänemark an seinem 25. Geburtstag noch ledig ist, wird von Freunden mit ... überschüttet.', 'Zimt', ['Zimtpulver', 'Zimtzucker', 'Gewürz', 'Gewürze'], ['kaltem Kaffee', 'alten Socken', 'Fischsuppe'],
    'Und zwar von Kopf bis Fuß. Wer mit 30 immer noch ledig ist, bekommt schwarzen Pfeffer.', 'https://www.visitdenmark.com/denmark/things-do/traditions-lifestyle/danish-traditions'],
];

export const third: BluffQuestion[] = rows.map(([id, text, truth, also, lies, fact, page]) => ({
  id: `bluff-${id}`, text, truth, also, lies, fact, source: sourceOf(page),
}));
