import type { CountryQuestion } from '../types';

/** Which country has this flag, or this shape? Everybody taps it on the map of the world. */
export const countries: CountryQuestion[] = [
  {
    kind: 'country', id: 'outline-de', show: 'outline', country: 'DE', name: 'Deutschland', text: 'Welches Land hat diesen Umriss?',
    fact: 'Deutschland hat neun Nachbarländer. In Europa hat nur Russland mehr.',
    source: 'https://de.wikipedia.org/wiki/Deutschland',
  },
  {
    kind: 'country', id: 'flag-fr', show: 'flag', country: 'FR', name: 'Frankreich', text: 'Welches Land hat diese Flagge?',
    fact: 'Blau und Rot sind die Farben von Paris, Weiß war die Farbe des Königs.',
    source: 'https://de.wikipedia.org/wiki/Frankreich',
  },
  {
    kind: 'country', id: 'outline-fr', show: 'outline', country: 'FR', name: 'Frankreich', text: 'Welches Land hat diesen Umriss?',
    fact: 'Die Franzosen nennen ihr Land wegen seiner Form „das Sechseck“.',
    source: 'https://de.wikipedia.org/wiki/Frankreich',
  },
  {
    kind: 'country', id: 'flag-it', show: 'flag', country: 'IT', name: 'Italien', text: 'Welches Land hat diese Flagge?',
    fact: 'Die Farben gehen auf die Zeit Napoleons zurück.',
    source: 'https://de.wikipedia.org/wiki/Italien',
  },
  {
    kind: 'country', id: 'outline-it', show: 'outline', country: 'IT', name: 'Italien', text: 'Welches Land hat diesen Umriss?',
    fact: 'Der Stiefel hat sogar einen Absatz und einen Sporn.',
    source: 'https://de.wikipedia.org/wiki/Italien',
  },
  {
    kind: 'country', id: 'flag-es', show: 'flag', country: 'ES', name: 'Spanien', text: 'Welches Land hat diese Flagge?',
    fact: 'Die zwei Säulen im Wappen stehen für die Säulen des Herakles an der Meerenge von Gibraltar.',
    source: 'https://de.wikipedia.org/wiki/Spanien',
  },
  {
    kind: 'country', id: 'outline-es', show: 'outline', country: 'ES', name: 'Spanien', text: 'Welches Land hat diesen Umriss?',
    fact: 'Spanien hat eine Landgrenze mit Marokko, und zwar in Ceuta und Melilla.',
    source: 'https://de.wikipedia.org/wiki/Spanien',
  },
  {
    kind: 'country', id: 'flag-pt', show: 'flag', country: 'PT', name: 'Portugal', text: 'Welches Land hat diese Flagge?',
    fact: 'Die goldene Kugel im Wappen ist ein Gerät, mit dem Seefahrer die Sterne vermaßen.',
    source: 'https://de.wikipedia.org/wiki/Portugal',
  },
  {
    kind: 'country', id: 'outline-pt', show: 'outline', country: 'PT', name: 'Portugal', text: 'Welches Land hat diesen Umriss?',
    fact: 'Vom westlichsten Punkt des europäischen Festlands, Cabo da Roca, sieht man nur noch Meer.',
    source: 'https://de.wikipedia.org/wiki/Portugal',
  },
  {
    kind: 'country', id: 'flag-gb', show: 'flag', country: 'GB', name: 'Großbritannien', text: 'Welches Land hat diese Flagge?',
    fact: 'Im Union Jack stecken die Kreuze von England, Schottland und Irland.',
    source: 'https://de.wikipedia.org/wiki/Vereinigtes_K%C3%B6nigreich',
  },
  {
    kind: 'country', id: 'outline-gb', show: 'outline', country: 'GB', name: 'Großbritannien', text: 'Welches Land hat diesen Umriss?',
    fact: 'Kein Ort ist weiter als etwa 120 Kilometer vom Meer entfernt.',
    source: 'https://de.wikipedia.org/wiki/Vereinigtes_K%C3%B6nigreich',
  },
  {
    kind: 'country', id: 'flag-ie', show: 'flag', country: 'IE', name: 'Irland', text: 'Welches Land hat diese Flagge?',
    fact: 'Grün steht für die Katholiken, Orange für die Protestanten, Weiß für den Frieden dazwischen.',
    source: 'https://de.wikipedia.org/wiki/Irland',
  },
  {
    kind: 'country', id: 'outline-ie', show: 'outline', country: 'IE', name: 'Irland', text: 'Welches Land hat diesen Umriss?',
    fact: 'Auf der Insel gibt es von Natur aus keine Schlangen.',
    source: 'https://de.wikipedia.org/wiki/Irland',
  },
  {
    kind: 'country', id: 'flag-is', show: 'flag', country: 'IS', name: 'Island', text: 'Welches Land hat diese Flagge?',
    fact: 'Das rote Kreuz steht für das Feuer der Vulkane, das Weiß für Eis und Schnee.',
    source: 'https://de.wikipedia.org/wiki/Island',
  },
  {
    kind: 'country', id: 'outline-is', show: 'outline', country: 'IS', name: 'Island', text: 'Welches Land hat diesen Umriss?',
    fact: 'Hier treffen sich die Erdplatten von Europa und Nordamerika.',
    source: 'https://de.wikipedia.org/wiki/Island',
  },
  {
    kind: 'country', id: 'flag-no', show: 'flag', country: 'NO', name: 'Norwegen', text: 'Welches Land hat diese Flagge?',
    fact: 'In dieser Flagge stecken, wenn man genau hinschaut, auch die Flaggen von Polen und Frankreich.',
    source: 'https://de.wikipedia.org/wiki/Norwegen',
  },
  {
    kind: 'country', id: 'outline-no', show: 'outline', country: 'NO', name: 'Norwegen', text: 'Welches Land hat diesen Umriss?',
    fact: 'Die Küste mit allen Fjorden und Inseln ist über 100.000 Kilometer lang.',
    source: 'https://de.wikipedia.org/wiki/Norwegen',
  },
  {
    kind: 'country', id: 'flag-se', show: 'flag', country: 'SE', name: 'Schweden', text: 'Welches Land hat diese Flagge?',
    fact: 'Die Farben stammen vom Wappen: drei goldene Kronen auf blauem Grund.',
    source: 'https://de.wikipedia.org/wiki/Schweden',
  },
  {
    kind: 'country', id: 'outline-se', show: 'outline', country: 'SE', name: 'Schweden', text: 'Welches Land hat diesen Umriss?',
    fact: '1967 stellte das ganze Land in einer Nacht von Links- auf Rechtsverkehr um.',
    source: 'https://de.wikipedia.org/wiki/Schweden',
  },
  {
    kind: 'country', id: 'flag-fi', show: 'flag', country: 'FI', name: 'Finnland', text: 'Welches Land hat diese Flagge?',
    fact: 'Blau steht für die Seen, Weiß für den Schnee im Winter.',
    source: 'https://de.wikipedia.org/wiki/Finnland',
  },
  {
    kind: 'country', id: 'outline-fi', show: 'outline', country: 'FI', name: 'Finnland', text: 'Welches Land hat diesen Umriss?',
    fact: 'Hier gibt es rund 188.000 Seen.',
    source: 'https://de.wikipedia.org/wiki/Finnland',
  },
  {
    kind: 'country', id: 'flag-dk', show: 'flag', country: 'DK', name: 'Dänemark', text: 'Welches Land hat diese Flagge?',
    fact: 'Der Dannebrog gilt als eine der ältesten Nationalflaggen, die noch in Gebrauch sind.',
    source: 'https://de.wikipedia.org/wiki/D%C3%A4nemark',
  },
  {
    kind: 'country', id: 'flag-nl', show: 'flag', country: 'NL', name: 'Niederlande', text: 'Welches Land hat diese Flagge?',
    fact: 'Früher war der oberste Streifen orange und nicht rot.',
    source: 'https://de.wikipedia.org/wiki/Niederlande',
  },
  {
    kind: 'country', id: 'flag-be', show: 'flag', country: 'BE', name: 'Belgien', text: 'Welches Land hat diese Flagge?',
    fact: 'Schwarz, Gelb und Rot sind die Farben des Wappens von Brabant.',
    source: 'https://de.wikipedia.org/wiki/Belgien',
  },
  {
    kind: 'country', id: 'flag-ch', show: 'flag', country: 'CH', name: 'Schweiz', text: 'Welches Land hat diese Flagge?',
    fact: 'Sie ist eine von nur zwei quadratischen Staatsflaggen. Die andere hat der Vatikan.',
    source: 'https://de.wikipedia.org/wiki/Schweiz',
  },
  {
    kind: 'country', id: 'outline-ch', show: 'outline', country: 'CH', name: 'Schweiz', text: 'Welches Land hat diesen Umriss?',
    fact: 'Der Berg mit der höchsten Spitze ist die Dufourspitze mit 4634 Metern.',
    source: 'https://de.wikipedia.org/wiki/Schweiz',
  },
  {
    kind: 'country', id: 'flag-at', show: 'flag', country: 'AT', name: 'Österreich', text: 'Welches Land hat diese Flagge?',
    fact: 'Der Sage nach blieb am blutigen Gewand von Herzog Leopold nur der Streifen unter dem Gürtel weiß.',
    source: 'https://de.wikipedia.org/wiki/%C3%96sterreich',
  },
  {
    kind: 'country', id: 'outline-at', show: 'outline', country: 'AT', name: 'Österreich', text: 'Welches Land hat diesen Umriss?',
    fact: 'Österreich hat acht Nachbarländer.',
    source: 'https://de.wikipedia.org/wiki/%C3%96sterreich',
  },
  {
    kind: 'country', id: 'flag-pl', show: 'flag', country: 'PL', name: 'Polen', text: 'Welches Land hat diese Flagge?',
    fact: 'Umgedreht sieht sie aus wie die Flaggen von Monaco und Indonesien.',
    source: 'https://de.wikipedia.org/wiki/Polen',
  },
  {
    kind: 'country', id: 'outline-pl', show: 'outline', country: 'PL', name: 'Polen', text: 'Welches Land hat diesen Umriss?',
    fact: 'Marie Curie benannte das Element Polonium nach ihrer Heimat.',
    source: 'https://de.wikipedia.org/wiki/Polen',
  },
  {
    kind: 'country', id: 'flag-cz', show: 'flag', country: 'CZ', name: 'Tschechien', text: 'Welches Land hat diese Flagge?',
    fact: 'Das blaue Dreieck kam 1920 dazu, vorher sah die Flagge aus wie die von Polen.',
    source: 'https://de.wikipedia.org/wiki/Tschechien',
  },
  {
    kind: 'country', id: 'flag-hu', show: 'flag', country: 'HU', name: 'Ungarn', text: 'Welches Land hat diese Flagge?',
    fact: 'Beim Aufstand von 1956 schnitt man das kommunistische Wappen aus der Mitte heraus.',
    source: 'https://de.wikipedia.org/wiki/Ungarn',
  },
  {
    kind: 'country', id: 'flag-gr', show: 'flag', country: 'GR', name: 'Griechenland', text: 'Welches Land hat diese Flagge?',
    fact: 'Die neun Streifen sollen für die neun Silben von „Freiheit oder Tod“ auf Griechisch stehen.',
    source: 'https://de.wikipedia.org/wiki/Griechenland',
  },
  {
    kind: 'country', id: 'outline-gr', show: 'outline', country: 'GR', name: 'Griechenland', text: 'Welches Land hat diesen Umriss?',
    fact: 'Zum Land gehören mehrere Tausend Inseln, bewohnt sind nur gut hundert.',
    source: 'https://de.wikipedia.org/wiki/Griechenland',
  },
  {
    kind: 'country', id: 'flag-hr', show: 'flag', country: 'HR', name: 'Kroatien', text: 'Welches Land hat diese Flagge?',
    fact: 'Das Schachbrett im Wappen gibt es seit über 500 Jahren.',
    source: 'https://de.wikipedia.org/wiki/Kroatien',
  },
  {
    kind: 'country', id: 'outline-hr', show: 'outline', country: 'HR', name: 'Kroatien', text: 'Welches Land hat diesen Umriss?',
    fact: 'Auf der Karte sieht das Land aus wie ein Bumerang.',
    source: 'https://de.wikipedia.org/wiki/Kroatien',
  },
  {
    kind: 'country', id: 'flag-ua', show: 'flag', country: 'UA', name: 'Ukraine', text: 'Welches Land hat diese Flagge?',
    fact: 'Blau steht für den Himmel, Gelb für die Kornfelder.',
    source: 'https://de.wikipedia.org/wiki/Ukraine',
  },
  {
    kind: 'country', id: 'flag-ru', show: 'flag', country: 'RU', name: 'Russland', text: 'Welches Land hat diese Flagge?',
    fact: 'Zar Peter der Große ließ sich von der Flagge der Niederlande anregen.',
    source: 'https://de.wikipedia.org/wiki/Russland',
  },
  {
    kind: 'country', id: 'outline-ru', show: 'outline', country: 'RU', name: 'Russland', text: 'Welches Land hat diesen Umriss?',
    fact: 'Das Land erstreckt sich über elf Zeitzonen.',
    source: 'https://de.wikipedia.org/wiki/Russland',
  },
  {
    kind: 'country', id: 'flag-tr', show: 'flag', country: 'TR', name: 'Türkei', text: 'Welches Land hat diese Flagge?',
    fact: 'Halbmond und Stern waren schon auf der Flagge des Osmanischen Reiches.',
    source: 'https://de.wikipedia.org/wiki/T%C3%BCrkei',
  },
  {
    kind: 'country', id: 'outline-tr', show: 'outline', country: 'TR', name: 'Türkei', text: 'Welches Land hat diesen Umriss?',
    fact: 'Die größte Stadt, Istanbul, liegt auf zwei Kontinenten.',
    source: 'https://de.wikipedia.org/wiki/T%C3%BCrkei',
  },
  {
    kind: 'country', id: 'flag-il', show: 'flag', country: 'IL', name: 'Israel', text: 'Welches Land hat diese Flagge?',
    fact: 'Die blauen Streifen erinnern an den jüdischen Gebetsschal.',
    source: 'https://de.wikipedia.org/wiki/Israel',
  },
  {
    kind: 'country', id: 'flag-eg', show: 'flag', country: 'EG', name: 'Ägypten', text: 'Welches Land hat diese Flagge?',
    fact: 'Der goldene Vogel in der Mitte ist der Adler des Saladin.',
    source: 'https://de.wikipedia.org/wiki/%C3%84gypten',
  },
  {
    kind: 'country', id: 'outline-eg', show: 'outline', country: 'EG', name: 'Ägypten', text: 'Welches Land hat diesen Umriss?',
    fact: 'Fast alle Menschen leben am Nil, der Rest des Landes ist beinahe leer.',
    source: 'https://de.wikipedia.org/wiki/%C3%84gypten',
  },
  {
    kind: 'country', id: 'flag-ma', show: 'flag', country: 'MA', name: 'Marokko', text: 'Welches Land hat diese Flagge?',
    fact: 'Der grüne Stern hat fünf Zacken und besteht aus einer einzigen Linie.',
    source: 'https://de.wikipedia.org/wiki/Marokko',
  },
  {
    kind: 'country', id: 'flag-za', show: 'flag', country: 'ZA', name: 'Südafrika', text: 'Welches Land hat diese Flagge?',
    fact: 'Die Flagge wurde 1994 zum Ende der Apartheid eingeführt und sollte nur vorläufig sein.',
    source: 'https://de.wikipedia.org/wiki/S%C3%BCdafrika',
  },
  {
    kind: 'country', id: 'outline-za', show: 'outline', country: 'ZA', name: 'Südafrika', text: 'Welches Land hat diesen Umriss?',
    fact: 'Mitten im Land liegt ein anderes: Lesotho.',
    source: 'https://de.wikipedia.org/wiki/S%C3%BCdafrika',
  },
  {
    kind: 'country', id: 'flag-ke', show: 'flag', country: 'KE', name: 'Kenia', text: 'Welches Land hat diese Flagge?',
    fact: 'In der Mitte ist ein Schild der Massai mit zwei Speeren.',
    source: 'https://de.wikipedia.org/wiki/Kenia',
  },
  {
    kind: 'country', id: 'outline-mg', show: 'outline', country: 'MG', name: 'Madagaskar', text: 'Welches Land hat diesen Umriss?',
    fact: 'Lemuren gibt es in freier Wildbahn nur hier.',
    source: 'https://de.wikipedia.org/wiki/Madagaskar',
  },
  {
    kind: 'country', id: 'outline-so', show: 'outline', country: 'SO', name: 'Somalia', text: 'Welches Land hat diesen Umriss?',
    fact: 'Die Spitze heißt „Horn von Afrika“, weil sie wie ein Horn ins Meer ragt.',
    source: 'https://de.wikipedia.org/wiki/Somalia',
  },
  {
    kind: 'country', id: 'flag-in', show: 'flag', country: 'IN', name: 'Indien', text: 'Welches Land hat diese Flagge?',
    fact: 'Das Rad in der Mitte hat 24 Speichen.',
    source: 'https://de.wikipedia.org/wiki/Indien',
  },
  {
    kind: 'country', id: 'outline-in', show: 'outline', country: 'IN', name: 'Indien', text: 'Welches Land hat diesen Umriss?',
    fact: 'Der höchste Berg des Landes ist der Kangchendzönga mit 8586 Metern.',
    source: 'https://de.wikipedia.org/wiki/Indien',
  },
  {
    kind: 'country', id: 'flag-cn', show: 'flag', country: 'CN', name: 'China', text: 'Welches Land hat diese Flagge?',
    fact: 'Der große Stern steht für die Kommunistische Partei, die kleinen für das Volk.',
    source: 'https://de.wikipedia.org/wiki/Volksrepublik_China',
  },
  {
    kind: 'country', id: 'outline-cn', show: 'outline', country: 'CN', name: 'China', text: 'Welches Land hat diesen Umriss?',
    fact: 'Im ganzen Land gilt nur eine einzige Zeitzone.',
    source: 'https://de.wikipedia.org/wiki/Volksrepublik_China',
  },
  {
    kind: 'country', id: 'flag-jp', show: 'flag', country: 'JP', name: 'Japan', text: 'Welches Land hat diese Flagge?',
    fact: 'Der rote Kreis ist die Sonne. Japan heißt „Land der aufgehenden Sonne“.',
    source: 'https://de.wikipedia.org/wiki/Japan',
  },
  {
    kind: 'country', id: 'outline-jp', show: 'outline', country: 'JP', name: 'Japan', text: 'Welches Land hat diesen Umriss?',
    fact: 'Bei der letzten Zählung kam man auf über 14.000 Inseln.',
    source: 'https://de.wikipedia.org/wiki/Japan',
  },
  {
    kind: 'country', id: 'flag-kr', show: 'flag', country: 'KR', name: 'Südkorea', text: 'Welches Land hat diese Flagge?',
    fact: 'Das Zeichen in der Mitte steht für die Gegensätze, die zusammengehören: Yin und Yang.',
    source: 'https://de.wikipedia.org/wiki/S%C3%BCdkorea',
  },
  {
    kind: 'country', id: 'flag-vn', show: 'flag', country: 'VN', name: 'Vietnam', text: 'Welches Land hat diese Flagge?',
    fact: 'Die fünf Zacken stehen für Arbeiter, Bauern, Soldaten, Gelehrte und Kaufleute.',
    source: 'https://de.wikipedia.org/wiki/Vietnam',
  },
  {
    kind: 'country', id: 'outline-vn', show: 'outline', country: 'VN', name: 'Vietnam', text: 'Welches Land hat diesen Umriss?',
    fact: 'An der schmalsten Stelle ist das Land nur rund 50 Kilometer breit.',
    source: 'https://de.wikipedia.org/wiki/Vietnam',
  },
  {
    kind: 'country', id: 'flag-th', show: 'flag', country: 'TH', name: 'Thailand', text: 'Welches Land hat diese Flagge?',
    fact: 'Bis 1917 war auf der Flagge ein weißer Elefant.',
    source: 'https://de.wikipedia.org/wiki/Thailand',
  },
  {
    kind: 'country', id: 'outline-th', show: 'outline', country: 'TH', name: 'Thailand', text: 'Welches Land hat diesen Umriss?',
    fact: 'Das Land war als einziges in Südostasien nie eine Kolonie.',
    source: 'https://de.wikipedia.org/wiki/Thailand',
  },
  {
    kind: 'country', id: 'outline-id', show: 'outline', country: 'ID', name: 'Indonesien', text: 'Welches Land hat diesen Umriss?',
    fact: 'Das Land besteht aus mehr als 17.000 Inseln.',
    source: 'https://de.wikipedia.org/wiki/Indonesien',
  },
  {
    kind: 'country', id: 'flag-lk', show: 'flag', country: 'LK', name: 'Sri Lanka', text: 'Welches Land hat diese Flagge?',
    fact: 'Der Löwe trägt ein Schwert. Er war schon das Zeichen der alten Könige.',
    source: 'https://de.wikipedia.org/wiki/Sri_Lanka',
  },
  {
    kind: 'country', id: 'outline-lk', show: 'outline', country: 'LK', name: 'Sri Lanka', text: 'Welches Land hat diesen Umriss?',
    fact: 'Bis 1972 hieß das Land Ceylon.',
    source: 'https://de.wikipedia.org/wiki/Sri_Lanka',
  },
  {
    kind: 'country', id: 'flag-np', show: 'flag', country: 'NP', name: 'Nepal', text: 'Welches Land hat diese Flagge?',
    fact: 'Es ist die einzige Staatsflagge der Welt, die nicht rechteckig ist.',
    source: 'https://de.wikipedia.org/wiki/Nepal',
  },
  {
    kind: 'country', id: 'flag-sa', show: 'flag', country: 'SA', name: 'Saudi-Arabien', text: 'Welches Land hat diese Flagge?',
    fact: 'Wegen des Glaubensbekenntnisses darauf wird sie nie auf halbmast gesetzt.',
    source: 'https://de.wikipedia.org/wiki/Saudi-Arabien',
  },
  {
    kind: 'country', id: 'flag-au', show: 'flag', country: 'AU', name: 'Australien', text: 'Welches Land hat diese Flagge?',
    fact: 'Der große Stern unter dem Union Jack hat sieben Zacken: sechs für die Staaten, eine für die Territorien.',
    source: 'https://de.wikipedia.org/wiki/Australien',
  },
  {
    kind: 'country', id: 'outline-au', show: 'outline', country: 'AU', name: 'Australien', text: 'Welches Land hat diesen Umriss?',
    fact: 'Hier leben mehr Kängurus als Menschen.',
    source: 'https://de.wikipedia.org/wiki/Australien',
  },
  {
    kind: 'country', id: 'flag-nz', show: 'flag', country: 'NZ', name: 'Neuseeland', text: 'Welches Land hat diese Flagge?',
    fact: 'Die vier roten Sterne zeigen das Kreuz des Südens.',
    source: 'https://de.wikipedia.org/wiki/Neuseeland',
  },
  {
    kind: 'country', id: 'outline-nz', show: 'outline', country: 'NZ', name: 'Neuseeland', text: 'Welches Land hat diesen Umriss?',
    fact: 'Hier durften Frauen 1893 wählen, früher als in jedem anderen Staat.',
    source: 'https://de.wikipedia.org/wiki/Neuseeland',
  },
  {
    kind: 'country', id: 'flag-us', show: 'flag', country: 'US', name: 'USA', text: 'Welches Land hat diese Flagge?',
    fact: '50 Sterne für die Staaten von heute, 13 Streifen für die ersten.',
    source: 'https://de.wikipedia.org/wiki/Vereinigte_Staaten',
  },
  {
    kind: 'country', id: 'outline-us', show: 'outline', country: 'US', name: 'USA', text: 'Welches Land hat diesen Umriss?',
    fact: 'Alaska und Hawaii fehlen auf diesem Umriss.',
    source: 'https://de.wikipedia.org/wiki/Vereinigte_Staaten',
  },
  {
    kind: 'country', id: 'flag-ca', show: 'flag', country: 'CA', name: 'Kanada', text: 'Welches Land hat diese Flagge?',
    fact: 'Das Ahornblatt gibt es auf der Flagge erst seit 1965.',
    source: 'https://de.wikipedia.org/wiki/Kanada',
  },
  {
    kind: 'country', id: 'flag-mx', show: 'flag', country: 'MX', name: 'Mexiko', text: 'Welches Land hat diese Flagge?',
    fact: 'Der Adler mit der Schlange zeigte den Azteken der Sage nach, wo sie ihre Stadt bauen sollten.',
    source: 'https://de.wikipedia.org/wiki/Mexiko',
  },
  {
    kind: 'country', id: 'outline-mx', show: 'outline', country: 'MX', name: 'Mexiko', text: 'Welches Land hat diesen Umriss?',
    fact: 'Mexiko-Stadt steht auf einem ehemaligen See und sinkt jedes Jahr ein Stück.',
    source: 'https://de.wikipedia.org/wiki/Mexiko',
  },
  {
    kind: 'country', id: 'flag-cu', show: 'flag', country: 'CU', name: 'Kuba', text: 'Welches Land hat diese Flagge?',
    fact: 'Der Stern heißt „La Estrella Solitaria“, der einsame Stern.',
    source: 'https://de.wikipedia.org/wiki/Kuba',
  },
  {
    kind: 'country', id: 'outline-cu', show: 'outline', country: 'CU', name: 'Kuba', text: 'Welches Land hat diesen Umriss?',
    fact: 'Die Insel ist über 1200 Kilometer lang.',
    source: 'https://de.wikipedia.org/wiki/Kuba',
  },
  {
    kind: 'country', id: 'flag-jm', show: 'flag', country: 'JM', name: 'Jamaika', text: 'Welches Land hat diese Flagge?',
    fact: 'Es ist die einzige Staatsflagge ohne Rot, Weiß oder Blau.',
    source: 'https://de.wikipedia.org/wiki/Jamaika',
  },
  {
    kind: 'country', id: 'flag-br', show: 'flag', country: 'BR', name: 'Brasilien', text: 'Welches Land hat diese Flagge?',
    fact: 'Der Sternenhimmel zeigt Rio de Janeiro am Morgen des 15. November 1889.',
    source: 'https://de.wikipedia.org/wiki/Brasilien',
  },
  {
    kind: 'country', id: 'outline-br', show: 'outline', country: 'BR', name: 'Brasilien', text: 'Welches Land hat diesen Umriss?',
    fact: 'Es ist das einzige Land in Südamerika, in dem Portugiesisch die Amtssprache ist.',
    source: 'https://de.wikipedia.org/wiki/Brasilien',
  },
  {
    kind: 'country', id: 'flag-ar', show: 'flag', country: 'AR', name: 'Argentinien', text: 'Welches Land hat diese Flagge?',
    fact: 'Die Sonne in der Mitte hat ein Gesicht.',
    source: 'https://de.wikipedia.org/wiki/Argentinien',
  },
  {
    kind: 'country', id: 'outline-ar', show: 'outline', country: 'AR', name: 'Argentinien', text: 'Welches Land hat diesen Umriss?',
    fact: 'Der Name kommt vom lateinischen Wort für Silber.',
    source: 'https://de.wikipedia.org/wiki/Argentinien',
  },
  {
    kind: 'country', id: 'flag-cl', show: 'flag', country: 'CL', name: 'Chile', text: 'Welches Land hat diese Flagge?',
    fact: 'Sie wird oft mit der von Texas verwechselt.',
    source: 'https://de.wikipedia.org/wiki/Chile',
  },
  {
    kind: 'country', id: 'outline-cl', show: 'outline', country: 'CL', name: 'Chile', text: 'Welches Land hat diesen Umriss?',
    fact: 'Von Norden nach Süden sind es rund 4300 Kilometer, quer meist weniger als 200.',
    source: 'https://de.wikipedia.org/wiki/Chile',
  },
  {
    kind: 'country', id: 'flag-pe', show: 'flag', country: 'PE', name: 'Peru', text: 'Welches Land hat diese Flagge?',
    fact: 'Die Farben sollen auf rot-weiße Flamingos zurückgehen, die ein General im Traum sah.',
    source: 'https://de.wikipedia.org/wiki/Peru',
  },
];
