import type { CountryQuestion } from '../types';

/** Which country has this flag, or this shape? Everybody taps it on the map of the world. */
export const countries: CountryQuestion[] = [
  {
    kind: 'country', id: 'outline-de', show: 'outline', country: 'DE', name: 'Deutschland', text: 'Welches Land hat diesen Umriss?',
    fact: 'Deutschland hat neun Nachbarländer.',
    source: 'https://de.wikipedia.org/wiki/Deutschland',
  },
  {
    kind: 'country', id: 'flag-fr', show: 'flag', country: 'FR', name: 'Frankreich', text: 'Welches Land hat diese Flagge?',
    fact: 'Blau und Rot sind die Farben von Paris, Weiß war die Farbe des Königs.',
    source: 'https://de.wikipedia.org/wiki/Flagge_Frankreichs',
  },
  {
    kind: 'country', id: 'outline-fr', show: 'outline', country: 'FR', name: 'Frankreich', text: 'Welches Land hat diesen Umriss?',
    fact: 'Die Franzosen nennen ihr Land wegen seiner Form „das Sechseck“.',
    source: 'https://de.wikipedia.org/wiki/Frankreich',
  },
  {
    kind: 'country', id: 'flag-it', show: 'flag', country: 'IT', name: 'Italien', text: 'Welches Land hat diese Flagge?',
    fact: 'Als man sie 1797 zum ersten Mal annahm, lagen die Streifen noch waagerecht.',
    source: 'https://de.wikipedia.org/wiki/Flagge_Italiens',
  },
  {
    kind: 'country', id: 'outline-it', show: 'outline', country: 'IT', name: 'Italien', text: 'Welches Land hat diesen Umriss?',
    fact: 'Zwei ganze Länder liegen mitten darin: der Vatikan und San Marino.',
    source: 'https://de.wikipedia.org/wiki/Italien',
  },
  {
    kind: 'country', id: 'flag-es', show: 'flag', country: 'ES', name: 'Spanien', text: 'Welches Land hat diese Flagge?',
    fact: 'König Karl III. wählte sie, damit man seine Schiffe in Seeschlachten besser erkennt.',
    source: 'https://de.wikipedia.org/wiki/Flagge_Spaniens',
  },
  {
    kind: 'country', id: 'outline-es', show: 'outline', country: 'ES', name: 'Spanien', text: 'Welches Land hat diesen Umriss?',
    fact: 'Der höchste Berg des Landes steht auf einer Insel: der Teide auf Teneriffa, 3715 Meter hoch.',
    source: 'https://de.wikipedia.org/wiki/Spanien',
  },
  {
    kind: 'country', id: 'flag-pt', show: 'flag', country: 'PT', name: 'Portugal', text: 'Welches Land hat diese Flagge?',
    fact: 'Die goldene Kugel ist ein Gerät, mit dem Seefahrer navigierten.',
    source: 'https://de.wikipedia.org/wiki/Flagge_Portugals',
  },
  {
    kind: 'country', id: 'outline-pt', show: 'outline', country: 'PT', name: 'Portugal', text: 'Welches Land hat diesen Umriss?',
    fact: 'Hier liegt der westlichste Punkt des europäischen Festlands.',
    source: 'https://de.wikipedia.org/wiki/Portugal',
  },
  {
    kind: 'country', id: 'flag-gb', show: 'flag', country: 'GB', name: 'Großbritannien', text: 'Welches Land hat diese Flagge?',
    fact: 'In ihr stecken die Kreuze von England, Schottland und Irland.',
    source: 'https://de.wikipedia.org/wiki/Union_Jack',
  },
  {
    kind: 'country', id: 'outline-gb', show: 'outline', country: 'GB', name: 'Großbritannien', text: 'Welches Land hat diesen Umriss?',
    fact: 'Vom Meer kommt man hier nie weit weg: Selbst der hinterste Ort liegt nur 113 Kilometer von der Küste.',
    source: 'https://en.wikipedia.org/wiki/Coton_in_the_Elms',
  },
  {
    kind: 'country', id: 'flag-ie', show: 'flag', country: 'IE', name: 'Irland', text: 'Welches Land hat diese Flagge?',
    fact: 'Grün soll für die Katholiken stehen, Orange für die Protestanten und Weiß für den Frieden dazwischen.',
    source: 'https://de.wikipedia.org/wiki/Flagge_Irlands',
  },
  {
    kind: 'country', id: 'outline-ie', show: 'outline', country: 'IE', name: 'Irland', text: 'Welches Land hat diesen Umriss?',
    fact: 'In freier Natur lebt hier keine einzige Schlange. Nach der Eiszeit war das Meer schneller da als sie.',
    source: 'https://en.wikipedia.org/wiki/Fauna_of_Ireland',
  },
  {
    kind: 'country', id: 'flag-is', show: 'flag', country: 'IS', name: 'Island', text: 'Welches Land hat diese Flagge?',
    fact: 'Rot steht für das Feuer der Vulkane, Weiß für das Eis der Gletscher.',
    source: 'https://de.wikipedia.org/wiki/Flagge_Islands',
  },
  {
    kind: 'country', id: 'outline-is', show: 'outline', country: 'IS', name: 'Island', text: 'Welches Land hat diesen Umriss?',
    fact: 'Hier treffen sich zwei Erdplatten. Sie entfernen sich jedes Jahr etwa zwei Zentimeter voneinander.',
    source: 'https://de.wikipedia.org/wiki/Island',
  },
  {
    kind: 'country', id: 'flag-no', show: 'flag', country: 'NO', name: 'Norwegen', text: 'Welches Land hat diese Flagge?',
    fact: 'Das Blau im Kreuz stammt aus der Flagge von Schweden. Die beiden Länder waren damals verbunden.',
    source: 'https://de.wikipedia.org/wiki/Flagge_Norwegens',
  },
  {
    kind: 'country', id: 'outline-no', show: 'outline', country: 'NO', name: 'Norwegen', text: 'Welches Land hat diesen Umriss?',
    fact: 'Die Küste mit allen Fjorden und Inseln ist über 100.000 Kilometer lang.',
    source: 'https://de.wikipedia.org/wiki/Norwegen',
  },
  {
    kind: 'country', id: 'flag-se', show: 'flag', country: 'SE', name: 'Schweden', text: 'Welches Land hat diese Flagge?',
    fact: 'Gelb und Blau kommen aus dem Wappen des Landes.',
    source: 'https://de.wikipedia.org/wiki/Flagge_Schwedens',
  },
  {
    kind: 'country', id: 'outline-se', show: 'outline', country: 'SE', name: 'Schweden', text: 'Welches Land hat diesen Umriss?',
    fact: 'Zu Schweden gehören 267.570 Inseln.',
    source: 'https://de.wikipedia.org/wiki/Schweden',
  },
  {
    kind: 'country', id: 'flag-fi', show: 'flag', country: 'FI', name: 'Finnland', text: 'Welches Land hat diese Flagge?',
    fact: 'Blau steht für die Seen, Weiß für den Schnee.',
    source: 'https://de.wikipedia.org/wiki/Flagge_Finnlands',
  },
  {
    kind: 'country', id: 'outline-fi', show: 'outline', country: 'FI', name: 'Finnland', text: 'Welches Land hat diesen Umriss?',
    fact: 'Hier gibt es rund 188.000 Seen.',
    source: 'https://de.wikipedia.org/wiki/Finnland',
  },
  {
    kind: 'country', id: 'flag-dk', show: 'flag', country: 'DK', name: 'Dänemark', text: 'Welches Land hat diese Flagge?',
    fact: 'Der Sage nach fiel sie 1219 mitten in einer Schlacht vom Himmel.',
    source: 'https://de.wikipedia.org/wiki/Dannebrog',
  },
  {
    kind: 'country', id: 'flag-nl', show: 'flag', country: 'NL', name: 'Niederlande', text: 'Welches Land hat diese Flagge?',
    fact: 'Im Krieg gegen Spanien war der obere Streifen noch orange.',
    source: 'https://de.wikipedia.org/wiki/Flagge_der_Niederlande',
  },
  {
    kind: 'country', id: 'flag-be', show: 'flag', country: 'BE', name: 'Belgien', text: 'Welches Land hat diese Flagge?',
    fact: 'Sie ist fast quadratisch, 13 zu 15. Warum, weiß heute niemand mehr.',
    source: 'https://de.wikipedia.org/wiki/Flagge_Belgiens',
  },
  {
    kind: 'country', id: 'flag-ch', show: 'flag', country: 'CH', name: 'Schweiz', text: 'Welches Land hat diese Flagge?',
    fact: 'Sie ist quadratisch, anders als die meisten Flaggen. Nur auf Schiffen ist sie es nicht.',
    source: 'https://de.wikipedia.org/wiki/Flagge_und_Wappen_der_Schweiz',
  },
  {
    kind: 'country', id: 'outline-ch', show: 'outline', country: 'CH', name: 'Schweiz', text: 'Welches Land hat diesen Umriss?',
    fact: 'Eine Hauptstadt gibt es offiziell gar nicht. Bern heißt „Bundesstadt“, weil dort die Regierung sitzt.',
    source: 'https://de.wikipedia.org/wiki/Schweiz',
  },
  {
    kind: 'country', id: 'flag-at', show: 'flag', country: 'AT', name: 'Österreich', text: 'Welches Land hat diese Flagge?',
    fact: 'Der Sage nach entstand sie auf einem Kreuzzug, bei der Belagerung von Akkon.',
    source: 'https://de.wikipedia.org/wiki/Flagge_%C3%96sterreichs',
  },
  {
    kind: 'country', id: 'outline-at', show: 'outline', country: 'AT', name: 'Österreich', text: 'Welches Land hat diesen Umriss?',
    fact: '1919 stimmten in Vorarlberg vier von fünf dafür, über einen Beitritt zur Schweiz zu verhandeln.',
    source: 'https://de.wikipedia.org/wiki/Vorarlberg',
  },
  {
    kind: 'country', id: 'flag-pl', show: 'flag', country: 'PL', name: 'Polen', text: 'Welches Land hat diese Flagge?',
    fact: 'Dreht man sie um, sieht sie aus wie die Flagge von Indonesien.',
    source: 'https://de.wikipedia.org/wiki/Flagge_Polens',
  },
  {
    kind: 'country', id: 'outline-pl', show: 'outline', country: 'PL', name: 'Polen', text: 'Welches Land hat diesen Umriss?',
    fact: 'Im Urwald von Białowieża leben noch Wisente.',
    source: 'https://de.wikipedia.org/wiki/Polen',
  },
  {
    kind: 'country', id: 'flag-cz', show: 'flag', country: 'CZ', name: 'Tschechien', text: 'Welches Land hat diese Flagge?',
    fact: 'Das blaue Dreieck kam erst 1920 dazu. Vorher sah sie fast aus wie die von Polen.',
    source: 'https://de.wikipedia.org/wiki/Flagge_Tschechiens',
  },
  {
    kind: 'country', id: 'flag-hu', show: 'flag', country: 'HU', name: 'Ungarn', text: 'Welches Land hat diese Flagge?',
    fact: 'Der Überlieferung nach steht Rot für die Kraft, Weiß für die Treue und Grün für die Hoffnung.',
    source: 'https://de.wikipedia.org/wiki/Flagge_Ungarns',
  },
  {
    kind: 'country', id: 'flag-gr', show: 'flag', country: 'GR', name: 'Griechenland', text: 'Welches Land hat diese Flagge?',
    fact: 'Die neun Streifen sollen die neun Silben von „Freiheit oder Tod“ auf Griechisch sein.',
    source: 'https://de.wikipedia.org/wiki/Flagge_Griechenlands',
  },
  {
    kind: 'country', id: 'outline-gr', show: 'outline', country: 'GR', name: 'Griechenland', text: 'Welches Land hat diesen Umriss?',
    fact: 'Zum Land gehören 3054 Inseln, aber nur 87 davon sind bewohnt.',
    source: 'https://de.wikipedia.org/wiki/Griechenland',
  },
  {
    kind: 'country', id: 'flag-hr', show: 'flag', country: 'HR', name: 'Kroatien', text: 'Welches Land hat diese Flagge?',
    fact: 'Die Krone über dem Schachbrett besteht aus Wappen kroatischer Regionen.',
    source: 'https://de.wikipedia.org/wiki/Flagge_Kroatiens',
  },
  {
    kind: 'country', id: 'outline-hr', show: 'outline', country: 'HR', name: 'Kroatien', text: 'Welches Land hat diesen Umriss?',
    fact: 'Die Krawatte hat ihren Namen von den Kroaten.',
    source: 'https://de.wikipedia.org/wiki/Kroatien',
  },
  {
    kind: 'country', id: 'flag-ua', show: 'flag', country: 'UA', name: 'Ukraine', text: 'Welches Land hat diese Flagge?',
    fact: 'Blau steht für den Himmel, Gelb für reife Kornfelder.',
    source: 'https://de.wikipedia.org/wiki/Flagge_der_Ukraine',
  },
  {
    kind: 'country', id: 'flag-ru', show: 'flag', country: 'RU', name: 'Russland', text: 'Welches Land hat diese Flagge?',
    fact: 'Zar Peter der Große nahm sich die Flagge der Niederlande zum Vorbild.',
    source: 'https://de.wikipedia.org/wiki/Flagge_Russlands',
  },
  {
    kind: 'country', id: 'outline-ru', show: 'outline', country: 'RU', name: 'Russland', text: 'Welches Land hat diesen Umriss?',
    fact: 'Das Land erstreckt sich über elf Zeitzonen.',
    source: 'https://de.wikipedia.org/wiki/Russland',
  },
  {
    kind: 'country', id: 'flag-tr', show: 'flag', country: 'TR', name: 'Türkei', text: 'Welches Land hat diese Flagge?',
    fact: 'In der Türkei nennt man die Flagge oft einfach „Mondstern“.',
    source: 'https://de.wikipedia.org/wiki/Flagge_der_T%C3%BCrkei',
  },
  {
    kind: 'country', id: 'outline-tr', show: 'outline', country: 'TR', name: 'Türkei', text: 'Welches Land hat diesen Umriss?',
    fact: 'Der Nikolaus kommt von hier: In Myra, an der Küste im Süden, steht noch seine Kirche.',
    source: 'https://de.wikipedia.org/wiki/T%C3%BCrkei',
  },
  {
    kind: 'country', id: 'flag-il', show: 'flag', country: 'IL', name: 'Israel', text: 'Welches Land hat diese Flagge?',
    fact: 'Die Streifen erinnern an den jüdischen Gebetsschal.',
    source: 'https://de.wikipedia.org/wiki/Flagge_Israels',
  },
  {
    kind: 'country', id: 'flag-eg', show: 'flag', country: 'EG', name: 'Ägypten', text: 'Welches Land hat diese Flagge?',
    fact: 'Der goldene Vogel in der Mitte ist der Adler Saladins.',
    source: 'https://de.wikipedia.org/wiki/Flagge_%C3%84gyptens',
  },
  {
    kind: 'country', id: 'outline-eg', show: 'outline', country: 'EG', name: 'Ägypten', text: 'Welches Land hat diesen Umriss?',
    fact: 'Fast alle Menschen leben am Nil, auf nur gut fünf Prozent des Landes. Der Rest ist fast nur Wüste.',
    source: 'https://en.wikipedia.org/wiki/Egypt',
  },
  {
    kind: 'country', id: 'flag-ma', show: 'flag', country: 'MA', name: 'Marokko', text: 'Welches Land hat diese Flagge?',
    fact: 'Den grünen Stern nennt man „Siegel Salomons“.',
    source: 'https://de.wikipedia.org/wiki/Flagge_Marokkos',
  },
  {
    kind: 'country', id: 'flag-za', show: 'flag', country: 'ZA', name: 'Südafrika', text: 'Welches Land hat diese Flagge?',
    fact: 'Sie kam 1994 zum Ende der Apartheid, zuerst nur auf Probe für fünf Jahre.',
    source: 'https://de.wikipedia.org/wiki/Flagge_S%C3%BCdafrikas',
  },
  {
    kind: 'country', id: 'outline-za', show: 'outline', country: 'ZA', name: 'Südafrika', text: 'Welches Land hat diesen Umriss?',
    fact: 'Mitten im Land liegt ein anderes: Lesotho.',
    source: 'https://de.wikipedia.org/wiki/S%C3%BCdafrika',
  },
  {
    kind: 'country', id: 'flag-ke', show: 'flag', country: 'KE', name: 'Kenia', text: 'Welches Land hat diese Flagge?',
    fact: 'In der Mitte ist ein Schild der Massai mit gekreuzten Speeren.',
    source: 'https://de.wikipedia.org/wiki/Flagge_Kenias',
  },
  {
    kind: 'country', id: 'outline-mg', show: 'outline', country: 'MG', name: 'Madagaskar', text: 'Welches Land hat diesen Umriss?',
    fact: 'Lemuren gibt es in freier Wildbahn nur hier.',
    source: 'https://de.wikipedia.org/wiki/Madagaskar',
  },
  {
    kind: 'country', id: 'outline-so', show: 'outline', country: 'SO', name: 'Somalia', text: 'Welches Land hat diesen Umriss?',
    fact: 'Das Land liegt am „Horn von Afrika“.',
    source: 'https://de.wikipedia.org/wiki/Somalia',
  },
  {
    kind: 'country', id: 'flag-in', show: 'flag', country: 'IN', name: 'Indien', text: 'Welches Land hat diese Flagge?',
    fact: 'Das Rad in der Mitte hat 24 Speichen, eine für jede Stunde des Tages.',
    source: 'https://de.wikipedia.org/wiki/Flagge_Indiens',
  },
  {
    kind: 'country', id: 'outline-in', show: 'outline', country: 'IN', name: 'Indien', text: 'Welches Land hat diesen Umriss?',
    fact: 'Der höchste Berg des Landes ist der Kangchendzönga mit 8586 Metern.',
    source: 'https://de.wikipedia.org/wiki/Indien',
  },
  {
    kind: 'country', id: 'flag-cn', show: 'flag', country: 'CN', name: 'China', text: 'Welches Land hat diese Flagge?',
    fact: 'Der große Stern steht für die Kommunistische Partei, die vier kleinen für vier Klassen im Volk.',
    source: 'https://de.wikipedia.org/wiki/Flagge_der_Volksrepublik_China',
  },
  {
    kind: 'country', id: 'outline-cn', show: 'outline', country: 'CN', name: 'China', text: 'Welches Land hat diesen Umriss?',
    fact: 'Das Land ist so breit wie fünf Zeitzonen. Trotzdem gilt überall dieselbe Uhrzeit.',
    source: 'https://de.wikipedia.org/wiki/Volksrepublik_China',
  },
  {
    kind: 'country', id: 'flag-jp', show: 'flag', country: 'JP', name: 'Japan', text: 'Welches Land hat diese Flagge?',
    fact: 'Der Kreis ist die Sonne. Auch der Name passt dazu: „Nippon“ heißt „Ursprung der Sonne“.',
    source: 'https://de.wikipedia.org/wiki/Japan',
  },
  {
    kind: 'country', id: 'outline-jp', show: 'outline', country: 'JP', name: 'Japan', text: 'Welches Land hat diesen Umriss?',
    fact: 'Lange zählte man 6852 Inseln. Dann zählte man genauer nach, und es waren 14.125.',
    source: 'https://en.wikipedia.org/wiki/List_of_islands_of_Japan',
  },
  {
    kind: 'country', id: 'flag-kr', show: 'flag', country: 'KR', name: 'Südkorea', text: 'Welches Land hat diese Flagge?',
    fact: 'Das Zeichen in der Mitte zeigt Yin und Yang.',
    source: 'https://de.wikipedia.org/wiki/Flagge_S%C3%BCdkoreas',
  },
  {
    kind: 'country', id: 'flag-vn', show: 'flag', country: 'VN', name: 'Vietnam', text: 'Welches Land hat diese Flagge?',
    fact: 'Die fünf Zacken stehen für Arbeiter, Bauern, Soldaten, Intellektuelle und Geschäftsleute.',
    source: 'https://de.wikipedia.org/wiki/Flagge_Vietnams',
  },
  {
    kind: 'country', id: 'outline-vn', show: 'outline', country: 'VN', name: 'Vietnam', text: 'Welches Land hat diesen Umriss?',
    fact: 'An der schmalsten Stelle ist das Land nur rund 50 Kilometer breit.',
    source: 'https://de.wikipedia.org/wiki/Vietnam',
  },
  {
    kind: 'country', id: 'flag-th', show: 'flag', country: 'TH', name: 'Thailand', text: 'Welches Land hat diese Flagge?',
    fact: 'Die erste offizielle Flagge von 1855 zeigte einen weißen Elefanten.',
    source: 'https://de.wikipedia.org/wiki/Flagge_Thailands',
  },
  {
    kind: 'country', id: 'outline-th', show: 'outline', country: 'TH', name: 'Thailand', text: 'Welches Land hat diesen Umriss?',
    fact: 'Die Form des Landes erinnert ein wenig an den Kopf eines Elefanten.',
    source: 'https://de.wikipedia.org/wiki/Thailand',
  },
  {
    kind: 'country', id: 'outline-id', show: 'outline', country: 'ID', name: 'Indonesien', text: 'Welches Land hat diesen Umriss?',
    fact: 'Mehr als die Hälfte der Leute wohnt auf Java. Keine Insel der Welt hat mehr Einwohner.',
    source: 'https://de.wikipedia.org/wiki/Indonesien',
  },
  {
    kind: 'country', id: 'flag-lk', show: 'flag', country: 'LK', name: 'Sri Lanka', text: 'Welches Land hat diese Flagge?',
    fact: 'Der Löwe trägt ein Schwert. Er steht für das Volk der Singhalesen.',
    source: 'https://de.wikipedia.org/wiki/Flagge_Sri_Lankas',
  },
  {
    kind: 'country', id: 'outline-lk', show: 'outline', country: 'LK', name: 'Sri Lanka', text: 'Welches Land hat diesen Umriss?',
    fact: 'Bis 1972 hieß das Land Ceylon.',
    source: 'https://de.wikipedia.org/wiki/Sri_Lanka',
  },
  {
    kind: 'country', id: 'flag-np', show: 'flag', country: 'NP', name: 'Nepal', text: 'Welches Land hat diese Flagge?',
    fact: 'Es ist die einzige Nationalflagge der Welt mit mehr als vier Ecken.',
    source: 'https://de.wikipedia.org/wiki/Flagge_Nepals',
  },
  {
    kind: 'country', id: 'flag-sa', show: 'flag', country: 'SA', name: 'Saudi-Arabien', text: 'Welches Land hat diese Flagge?',
    fact: 'Weil das Glaubensbekenntnis darauf steht, setzt man sie nie auf halbmast.',
    source: 'https://de.wikipedia.org/wiki/Flagge_Saudi-Arabiens',
  },
  {
    kind: 'country', id: 'flag-au', show: 'flag', country: 'AU', name: 'Australien', text: 'Welches Land hat diese Flagge?',
    fact: 'Der große Stern hat sieben Zacken: sechs für die Bundesstaaten, einen für die Territorien.',
    source: 'https://de.wikipedia.org/wiki/Flagge_Australiens',
  },
  {
    kind: 'country', id: 'outline-au', show: 'outline', country: 'AU', name: 'Australien', text: 'Welches Land hat diesen Umriss?',
    fact: 'Den Namen machte Matthew Flinders bekannt. Er umrundete den Kontinent von 1801 bis 1803.',
    source: 'https://de.wikipedia.org/wiki/Australien',
  },
  {
    kind: 'country', id: 'flag-nz', show: 'flag', country: 'NZ', name: 'Neuseeland', text: 'Welches Land hat diese Flagge?',
    fact: '2016 durften alle über eine neue Flagge abstimmen. Die Mehrheit wollte lieber die alte behalten.',
    source: 'https://en.wikipedia.org/wiki/Flag_of_New_Zealand',
  },
  {
    kind: 'country', id: 'outline-nz', show: 'outline', country: 'NZ', name: 'Neuseeland', text: 'Welches Land hat diesen Umriss?',
    fact: '1893 bekamen die Frauen hier das Wahlrecht, mit einer Mehrheit von nur zwei Stimmen.',
    source: 'https://de.wikipedia.org/wiki/Neuseeland',
  },
  {
    kind: 'country', id: 'flag-us', show: 'flag', country: 'US', name: 'USA', text: 'Welches Land hat diese Flagge?',
    fact: 'Die 50 Sterne sind die Staaten von heute, die 13 Streifen die Staaten der Gründung.',
    source: 'https://de.wikipedia.org/wiki/Flagge_der_Vereinigten_Staaten',
  },
  {
    kind: 'country', id: 'outline-us', show: 'outline', country: 'US', name: 'USA', text: 'Welches Land hat diesen Umriss?',
    fact: '„America“ stand zum ersten Mal 1507 auf einer Karte. Gezeichnet hat sie ein Deutscher, Martin Waldseemüller.',
    source: 'https://de.wikipedia.org/wiki/Vereinigte_Staaten',
  },
  {
    kind: 'country', id: 'flag-ca', show: 'flag', country: 'CA', name: 'Kanada', text: 'Welches Land hat diese Flagge?',
    fact: 'Das Blatt hat elf Zacken, weil es so im Wind am besten zu erkennen war. Man hat das im Windkanal getestet.',
    source: 'https://en.wikipedia.org/wiki/Flag_of_Canada',
  },
  {
    kind: 'country', id: 'flag-mx', show: 'flag', country: 'MX', name: 'Mexiko', text: 'Welches Land hat diese Flagge?',
    fact: 'Ein Gott trug den Azteken auf, einen Adler zu suchen, der auf einem Kaktus eine Schlange frisst.',
    source: 'https://de.wikipedia.org/wiki/Flagge_Mexikos',
  },
  {
    kind: 'country', id: 'outline-mx', show: 'outline', country: 'MX', name: 'Mexiko', text: 'Welches Land hat diesen Umriss?',
    fact: 'Die lange Halbinsel im Westen heißt Niederkalifornien. Sie ist rund 1200 Kilometer lang.',
    source: 'https://de.wikipedia.org/wiki/Mexiko',
  },
  {
    kind: 'country', id: 'flag-cu', show: 'flag', country: 'CU', name: 'Kuba', text: 'Welches Land hat diese Flagge?',
    fact: 'Sie entstand 1850 nach dem Vorbild der amerikanischen Flagge.',
    source: 'https://de.wikipedia.org/wiki/Flagge_Kubas',
  },
  {
    kind: 'country', id: 'outline-cu', show: 'outline', country: 'CU', name: 'Kuba', text: 'Welches Land hat diesen Umriss?',
    fact: 'Weil die Insel an ein Krokodil erinnert, nennt man sie auch „grüner Kaiman“.',
    source: 'https://de.wikipedia.org/wiki/Kuba',
  },
  {
    kind: 'country', id: 'flag-jm', show: 'flag', country: 'JM', name: 'Jamaika', text: 'Welches Land hat diese Flagge?',
    fact: 'Es ist die einzige Nationalflagge ohne Blau, Rot oder Weiß.',
    source: 'https://de.wikipedia.org/wiki/Flagge_Jamaikas',
  },
  {
    kind: 'country', id: 'flag-br', show: 'flag', country: 'BR', name: 'Brasilien', text: 'Welches Land hat diese Flagge?',
    fact: 'Sie zeigt den Himmel über Rio de Janeiro am 15. November 1889 um halb neun Uhr morgens.',
    source: 'https://de.wikipedia.org/wiki/Flagge_Brasiliens',
  },
  {
    kind: 'country', id: 'outline-br', show: 'outline', country: 'BR', name: 'Brasilien', text: 'Welches Land hat diesen Umriss?',
    fact: 'Das Land ist nach einem Baum benannt, dessen Holz rot leuchtet.',
    source: 'https://de.wikipedia.org/wiki/Brasilien',
  },
  {
    kind: 'country', id: 'flag-ar', show: 'flag', country: 'AR', name: 'Argentinien', text: 'Welches Land hat diese Flagge?',
    fact: 'Die Sonne war schon auf den ersten Münzen des Landes.',
    source: 'https://de.wikipedia.org/wiki/Flagge_Argentiniens',
  },
  {
    kind: 'country', id: 'outline-ar', show: 'outline', country: 'AR', name: 'Argentinien', text: 'Welches Land hat diesen Umriss?',
    fact: 'Der Name kommt vom lateinischen Wort für Silber.',
    source: 'https://de.wikipedia.org/wiki/Argentinien',
  },
  {
    kind: 'country', id: 'flag-cl', show: 'flag', country: 'CL', name: 'Chile', text: 'Welches Land hat diese Flagge?',
    fact: 'Blau steht für den Himmel und den Pazifik, Weiß für den Schnee der Anden.',
    source: 'https://de.wikipedia.org/wiki/Flagge_Chiles',
  },
  {
    kind: 'country', id: 'outline-cl', show: 'outline', country: 'CL', name: 'Chile', text: 'Welches Land hat diesen Umriss?',
    fact: 'Das Land ist rund 4275 Kilometer lang, aber im Schnitt nur etwa 180 Kilometer breit.',
    source: 'https://de.wikipedia.org/wiki/Chile',
  },
  {
    kind: 'country', id: 'flag-pe', show: 'flag', country: 'PE', name: 'Peru', text: 'Welches Land hat diese Flagge?',
    fact: 'Der Sage nach sah General San Martín rot-weiße Flamingos vorbeifliegen und nahm ihre Farben.',
    source: 'https://de.wikipedia.org/wiki/Flagge_Perus',
  },
];
