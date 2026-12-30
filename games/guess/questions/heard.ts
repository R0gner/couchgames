import type { CountryQuestion } from '../types';

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replaceAll(' ', '_'))}`;
const youtube = (id: string) => `https://www.youtube.com/watch?v=${id}`;
const anthems = (page: string) => `https://nationalanthems.info/${page}.htm`;
const wiki = (page: string) => `https://en.wikipedia.org/wiki/${page}`;
/** All played by the same band, as work of the US government in the public domain. The composers have been dead for more than 70 years. */
const navy = (file: string, seconds: number, origin: string) =>
  ({ file, seconds, author: 'United States Navy Band', license: 'Public domain', origin: commons(origin) });

const ANTHEM = 'Zu welchem Land gehört diese Hymne?';
const SPEECH = 'Wo spricht man so?';

/** Anthems and languages. No country, no language and no big city is named in what one hears. */
export const heard: CountryQuestion[] = [
  {
    kind: 'country', id: 'anthem-mx', show: 'anthem', country: 'MX', name: 'Mexiko', text: ANTHEM,
    fact: 'Die Verlobte sperrte den Dichter ein. Nach vier Stunden schob er zehn Strophen unter der Tür durch.',
    colors: ['green', 'red', 'white'], source: anthems('mx'), sound: navy('anthem-mx.mp3', 14.0, 'Himno Nacional Mexicano instrumental.ogg'),
  },
  {
    kind: 'country', id: 'anthem-br', show: 'anthem', country: 'BR', name: 'Brasilien', text: ANTHEM,
    fact: 'Gespielt wurde sie zuerst 1831. Einen offiziellen Text hat sie erst seit 1922.',
    colors: ['blue', 'green', 'white', 'yellow'], source: anthems('br'), sound: navy('anthem-br.mp3', 14.8, 'Hino Nacional Brasileiro instrumental.ogg'),
  },
  {
    kind: 'country', id: 'anthem-jp', show: 'anthem', country: 'JP', name: 'Japan', text: ANTHEM,
    fact: 'Ein britischer Kapellmeister schrieb die erste Hymne. Später nahm man diese Melodie, im Stil der alten Hofmusik.',
    colors: ['red', 'white'], source: anthems('jp'), sound: navy('anthem-jp.mp3', 14.9, 'Kimi ga Yo instrumental.ogg'),
  },
  {
    kind: 'country', id: 'anthem-in', show: 'anthem', country: 'IN', name: 'Indien', text: ANTHEM,
    fact: 'Der Dichter Rabindranath Tagore hat auch die Hymne von Bangladesch geschrieben.',
    colors: ['blue', 'green', 'orange', 'white'], source: anthems('in'), sound: navy('anthem-in.mp3', 14.0, 'Jana Gana Mana instrumental.ogg'),
  },
  {
    kind: 'country', id: 'anthem-tz', show: 'anthem', country: 'TZ', also: ['ZA', 'ZM'], name: 'Tansania', text: ANTHEM,
    fact: 'Dieselbe Melodie steckt in den Hymnen von Südafrika und Sambia. Darum sind alle drei richtig.',
    colors: ['black', 'blue', 'green', 'yellow'], source: anthems('tz'), sound: navy('anthem-tz.mp3', 10.9, 'Tanzanian national anthem, performed by the United States Navy Band.oga'),
  },
  {
    kind: 'country', id: 'anthem-it', show: 'anthem', country: 'IT', name: 'Italien', text: ANTHEM,
    fact: '1946 wurde sie nur vorläufig zur Hymne. Das Gesetz dazu kam erst 2017.',
    colors: ['green', 'red', 'white'], source: anthems('it'), sound: navy('anthem-it.mp3', 14.7, 'National anthem of Italy - U.S. Navy Band (long version).ogg'),
  },
  {
    kind: 'country', id: 'anthem-au', show: 'anthem', country: 'AU', name: 'Australien', text: ANTHEM,
    fact: '1977 stimmte das Volk über ein Lied ab. „Waltzing Matilda“ verlor gegen dieses hier.',
    colors: ['blue', 'red', 'white'], source: anthems('au'), sound: navy('anthem-au.mp3', 10.1, 'U.S. Navy Band, Advance Australia Fair (instrumental).ogg'),
  },
  // Olmstead Luca, died 1869
  {
    kind: 'country', id: 'anthem-lr', show: 'anthem', country: 'LR', name: 'Liberia', text: ANTHEM,
    fact: 'Die Musik schrieb ein Pianist aus den USA. Er war dort mit seiner Familie bekannt und zog um 1860 hierher.',
    colors: ['blue', 'red', 'white'], source: wiki('Olmstead_Luca'), sound: navy('anthem-lr.mp3', 14.2, 'Liberia National Anthem.ogg'),
  },
  // Ferdinand Samuel Laur, died 1854
  {
    kind: 'country', id: 'anthem-ls', show: 'anthem', country: 'LS', name: 'Lesotho', text: ANTHEM,
    fact: 'Die Melodie stammt aus der Schweiz. Dort stand sie 1820 in einem Liederbuch und hieß „Freiheit“.',
    colors: ['black', 'blue', 'green', 'white'], source: wiki('Lesotho_Fatse_La_Bontata_Rona'), sound: navy('anthem-ls.mp3', 9.9, 'National anthem of Lesotho, performed by the U.S. Navy Band.ogg'),
  },
  // Julián Felipe, died 1944
  {
    kind: 'country', id: 'anthem-ph', show: 'anthem', country: 'PH', name: 'Philippinen', text: ANTHEM,
    fact: '1898 war es ein Marsch ohne Worte. Der Text kam erst ein Jahr später dazu, aus einem Gedicht auf Spanisch.',
    colors: ['blue', 'red', 'white', 'yellow'], source: wiki('Lupang_Hinirang'), sound: navy('anthem-ph.mp3', 10.9, 'Lupang Hinirang instrumental.ogg'),
  },
  // An old popular tune, the anthem of Perak since 1901, often said to be by Pierre-Jean de Béranger, died 1857
  {
    kind: 'country', id: 'anthem-my', show: 'anthem', country: 'MY', name: 'Malaysia', text: ANTHEM,
    fact: 'Dieselbe Melodie war auch ein Schlager über den Mond. In den 1930er-Jahren spielte ihn ein britisches Tanzorchester.',
    colors: ['blue', 'red', 'white', 'yellow'], source: wiki('Negaraku'), sound: navy('anthem-my.mp3', 15.1, 'Negaraku instrumental.ogg'),
  },
  // Blas Parera, died 1840, arranged by Juan Pedro Esnaola, died 1878
  {
    kind: 'country', id: 'anthem-ar', show: 'anthem', country: 'AR', name: 'Argentinien', text: ANTHEM,
    fact: 'Der Komponist kam aus Spanien. Eigentlich wollte er nicht: Der Text war gegen sein eigenes Land.',
    colors: ['lightblue', 'white', 'yellow'], source: anthems('ar'), sound: navy('anthem-ar.mp3', 13.0, 'Himno Nacional Argentino instrumental.ogg'),
  },
  // Ramón Carnicer, died 1855
  {
    kind: 'country', id: 'anthem-cl', show: 'anthem', country: 'CL', name: 'Chile', text: ANTHEM,
    fact: 'Der Komponist war Spanier. Er dirigierte in Barcelona italienische Opern, und so klingt auch diese Hymne.',
    colors: ['blue', 'red', 'white'], source: wiki('Ramón_Carnicer'), sound: navy('anthem-cl.mp3', 12.7, 'United States Navy Band - National Anthem of Chile.ogg'),
  },
  // Francisco José Debali, died 1859
  {
    kind: 'country', id: 'anthem-uy', show: 'anthem', country: 'UY', name: 'Uruguay', text: ANTHEM,
    fact: 'Keine Hymne der Welt ist länger: Ganz gespielt dauert sie fast fünf Minuten. Sie klingt wie eine italienische Oper.',
    colors: ['blue', 'white', 'yellow'], source: anthems('uy'), sound: navy('anthem-uy.mp3', 13.6, 'United States Navy Band - National Anthem of Uruguay (complete).ogg'),
  },
  // José Bernardo Alzedo, died 1878, arranged by Claudio Rebagliati, died 1909
  {
    kind: 'country', id: 'anthem-pe', show: 'anthem', country: 'PE', name: 'Peru', text: ANTHEM,
    fact: 'Bei einem Wettbewerb wurden 1821 sieben Stücke gespielt. Nach dem letzten stand der General auf: Das ist sie!',
    colors: ['red', 'white'], source: wiki('National_Anthem_of_Peru'), sound: navy('anthem-pe.mp3', 9.5, 'United States Navy Band - Marcha Nacional del Perú.ogg'),
  },
  // Calixa Lavallée, died 1891
  {
    kind: 'country', id: 'anthem-ca', show: 'anthem', country: 'CA', name: 'Kanada', text: ANTHEM,
    fact: '1880 gab es sie nur auf Französisch. Der englische Text von heute ist keine Übersetzung, er sagt etwas anderes.',
    colors: ['red', 'white'], source: wiki('O_Canada'), sound: navy('anthem-ca.mp3', 15.2, 'United States Navy Band - O Canada.ogg'),
  },
  // Carlos Hartling, died 1920
  {
    kind: 'country', id: 'anthem-hn', show: 'anthem', country: 'HN', name: 'Honduras', text: ANTHEM,
    fact: 'Ein Thüringer hat sie komponiert: Carlos Hartling aus Schlotheim. Er kam 1896 als Musiklehrer ins Land.',
    colors: ['blue', 'white'], source: wiki('Carlos_Hartling'), sound: navy('anthem-hn.mp3', 14.8, 'Honduras National Anthem.ogg'),
  },
  // John Joseph Woods, died 1934
  {
    kind: 'country', id: 'anthem-nz', show: 'anthem', country: 'NZ', name: 'Neuseeland', text: ANTHEM,
    fact: 'Ein Lehrer las von einem Wettbewerb und schrieb die Melodie an einem einzigen Abend.',
    colors: ['blue', 'red', 'white'], source: wiki('John_Joseph_Woods'), sound: navy('anthem-nz.mp3', 13.7, 'God Defend New Zealand instrumental.ogg'),
  },
  // Alberich Zwyssig, died 1854
  {
    kind: 'country', id: 'anthem-ch', show: 'anthem', country: 'CH', name: 'Schweiz', text: ANTHEM,
    fact: 'Zuerst war es ein Lied für die Kirche. Die Hymne davor hatte dieselbe Melodie wie die britische.',
    colors: ['red', 'white'], source: anthems('ch'), sound: navy('anthem-ch.mp3', 11.8, 'Swiss Psalm.ogg'),
  },
  // Anton Pann, died 1854
  {
    kind: 'country', id: 'anthem-ro', show: 'anthem', country: 'RO', name: 'Rumänien', text: ANTHEM,
    fact: 'Ein Dichter suchte 1848 eine Melodie und ließ sich mehrere vorsingen. Er nahm die von einem gefühlvollen Lied.',
    colors: ['blue', 'red', 'yellow'], source: wiki('Deșteaptă-te,_române!'), sound: navy('anthem-ro.mp3', 13.3, 'Desteapta-te, romane!.ogg'),
  },
  // Rikard Nordraak, died 1866
  {
    kind: 'country', id: 'anthem-no', show: 'anthem', country: 'NO', name: 'Norwegen', text: ANTHEM,
    fact: 'Der Dichter und der Komponist waren Vettern. Gesungen wird sie seit 1864, offiziell ist sie erst seit 2019.',
    colors: ['blue', 'red', 'white'], source: wiki('Ja,_vi_elsker_dette_landet'), sound: navy('anthem-no.mp3', 11.5, 'Norway (National Anthem).ogg'),
  },
  // Sveinbjörn Sveinbjörnsson, died 1927
  {
    kind: 'country', id: 'anthem-is', show: 'anthem', country: 'IS', name: 'Island', text: ANTHEM,
    fact: 'Sie ist schwer zu singen, weil sie so tief und so hoch geht. Komponiert wurde sie 1874 in Edinburgh.',
    colors: ['blue', 'red', 'white'], source: wiki('Lofsöngur'), sound: navy('anthem-is.mp3', 14.1, 'Lofsöngur.ogg'),
  },
  // François van Campenhout, died 1848
  {
    kind: 'country', id: 'anthem-be', show: 'anthem', country: 'BE', name: 'Belgien', text: ANTHEM,
    fact: 'Der Komponist war lange Tenor an der Oper, auch in Paris und Amsterdam. Die Hymne schrieb er 1830.',
    colors: ['black', 'red', 'yellow'], source: wiki('François_van_Campenhout'), sound: navy('anthem-be.mp3', 13.4, 'La Brabançonne.oga'),
  },
  // Ciprian Porumbescu, died 1883
  {
    kind: 'country', id: 'anthem-al', show: 'anthem', country: 'AL', name: 'Albanien', text: ANTHEM,
    fact: 'Die Melodie kommt aus Rumänien. Auch dort war sie einmal die Hymne, von 1975 bis 1977.',
    colors: ['black', 'red'], source: wiki('Ciprian_Porumbescu'), sound: navy('anthem-al.mp3', 10.9, 'Hymni i Flamurit instrumental.ogg'),
  },
  // Johann Holzer, died 1818, or Paul Wranitzky, died 1808. Long said to be by Mozart
  {
    kind: 'country', id: 'anthem-at', show: 'anthem', country: 'AT', name: 'Österreich', text: ANTHEM,
    fact: 'Lange dachte man, sie sei von Mozart. Heute nennt man meist Johann Holzer oder Paul Wranitzky.',
    colors: ['red', 'white'], source: wiki('Land_der_Berge,_Land_am_Strome'), sound: navy('anthem-at.mp3', 11.5, 'Land der Berge Land am Strome instrumental.ogg'),
  },
  // Hans Ernst Krøyer, died 1879
  {
    kind: 'country', id: 'anthem-dk', show: 'anthem', country: 'DK', name: 'Dänemark', text: ANTHEM,
    fact: 'Es gibt noch eine zweite Hymne, die des Königs. Zwei offizielle hat sonst nur Neuseeland.',
    colors: ['red', 'white'], source: wiki('Der_er_et_yndigt_land'), sound: navy('anthem-dk.mp3', 12.2, 'United States Navy Band - Der er et yndigt land.ogg'),
  },
  // John Stafford Smith, died 1836, in the version of Walter Damrosch, died 1950, and John Philip Sousa, died 1932
  {
    kind: 'country', id: 'anthem-us', show: 'anthem', country: 'US', name: 'USA', text: ANTHEM,
    fact: 'Die Melodie kommt aus London. Dort war sie das Lied eines Klubs von Herren, die in ihrer Freizeit Musik machten.',
    colors: ['blue', 'red', 'white'], source: wiki('The_Star-Spangled_Banner'), sound: navy('anthem-us.mp3', 8.3, 'Star Spangled Banner instrumental.ogg'),
  },
  // Claude Joseph Rouget de Lisle, died 1836
  {
    kind: 'country', id: 'anthem-fr', show: 'anthem', country: 'FR', name: 'Frankreich', text: ANTHEM,
    fact: 'In einer Nacht geschrieben, in Straßburg. Den Namen hat sie von Soldaten aus Marseille, die sie in Paris sangen.',
    colors: ['blue', 'red', 'white'], source: anthems('fr'), sound: navy('anthem-fr.mp3', 12.5, 'La Marseillaise.ogg'),
  },
  // Composer unknown, printed in 1745
  {
    kind: 'country', id: 'anthem-gb', show: 'anthem', country: 'GB', name: 'Großbritannien', text: ANTHEM,
    fact: 'Liechtenstein hat dieselbe Melodie. Wer sie sich ausgedacht hat, weiß bis heute niemand.',
    colors: ['blue', 'red', 'white'], source: wiki('God_Save_the_King'), sound: navy('anthem-gb.mp3', 12.6, 'U.S. Navy Band - God Save the King.oga'),
  },
  // Fredrik Pacius, died 1891
  {
    kind: 'country', id: 'anthem-fi', show: 'anthem', country: 'FI', name: 'Finnland', text: ANTHEM,
    fact: 'Estland hat dieselbe Melodie. Komponiert hat sie Fredrik Pacius, ein Deutscher, der hierher ausgewandert war.',
    colors: ['blue', 'white'], source: wiki('Maamme'), sound: navy('anthem-fi.mp3', 8.9, 'United States Navy Band - Maamme.ogg'),
  },
  // Alexander Alexandrov, died 1946. The state itself published this recording of its version for orchestra under this licence
  {
    kind: 'country', id: 'anthem-ru', show: 'anthem', country: 'RU', name: 'Russland', text: ANTHEM,
    fact: 'Dieselbe Melodie war schon die der Sowjetunion. Derselbe Dichter schrieb dreimal einen Text dazu, zuletzt im Jahr 2000.',
    colors: ['blue', 'red', 'white'], source: wiki('National_anthem_of_Russia'),
    sound: { file: 'anthem-ru.mp3', seconds: 13.4, author: 'Presidential Orchestra of Russia', license: 'CC BY 4.0', origin: commons('Russian Anthem Instrumental.ogg') },
  },
  // Ahn Eak-tai died only in 1965, but his family gave the rights to the state in 2005. The page of the Korea Copyright Commission
  // says that everybody may use this recording freely and without worrying about copyright, as CC BY with its source
  {
    kind: 'country', id: 'anthem-kr', show: 'anthem', country: 'KR', name: 'Südkorea', text: ANTHEM,
    fact: 'Früher sang man den Text zu einer Melodie aus Schottland: „Auld Lang Syne“, das Lied zum Abschied.',
    colors: ['black', 'blue', 'red', 'white'], source: wiki('Aegukga'),
    sound: { file: 'anthem-kr.mp3', seconds: 11.4, author: 'Seoul Philharmonic Orchestra, music by Ahn Eak-tai, arranged by Park In-young', license: 'CC BY 4.0', origin: 'https://gongu.copyright.or.kr/gongu/singl/wrtContent/koreaAnthem.do?menuNo=200320' },
  },
  // Nikolaos Mantzaros, died 1872. A record of 1919: the version that bands play today is by Margaritis Kastellis, died 1979
  {
    kind: 'country', id: 'anthem-gr', show: 'anthem', country: 'GR', name: 'Griechenland', text: ANTHEM,
    fact: 'Zypern hat dieselbe Hymne. Man hört sie auch am Ende aller Olympischen Spiele. Diese Aufnahme ist von 1919.',
    colors: ['blue', 'white'], source: wiki('Hymn_to_Liberty'),
    sound: { file: 'anthem-gr.mp3', seconds: 9.1, author: 'Unknown', license: 'Public domain', origin: commons('Ὕμνος εἰς τὴν Ἐλευθερίαν (Hymn to Liberty) - National Anthem of the Kingdom of Greece (1919 Record).ogg') },
  },
  // A tune from the 16th century. A record of 1899, older than the official version of today
  {
    kind: 'country', id: 'anthem-nl', show: 'anthem', country: 'NL', name: 'Niederlande', text: ANTHEM,
    fact: 'Keine Hymne von heute ist älter: Es gibt sie seit über 450 Jahren. Diese Aufnahme ist von 1899.',
    colors: ['blue', 'red', 'white'], source: wiki('Wilhelmus'),
    sound: { file: 'anthem-nl.mp3', seconds: 13.5, author: 'Unknown', license: 'Public domain', origin: commons('Het Wilhelmus (first recording 1899).ogg') },
  },
  // František Škroup, died 1862, words by Josef Kajetán Tyl, died 1856. A record of 1908: the version of today is by Otakar Jeremiáš, died 1962
  {
    kind: 'country', id: 'anthem-cz', show: 'anthem', country: 'CZ', name: 'Tschechien', text: ANTHEM,
    fact: 'Das Lied ist aus einem lustigen Theaterstück von 1834. Es fragt: Wo ist meine Heimat? Diese Aufnahme ist von 1908.',
    colors: ['blue', 'red', 'white'], source: wiki('Kde_domov_můj'),
    sound: { file: 'anthem-cz.mp3', seconds: 10.0, author: 'František Pácal', license: 'Public domain', origin: commons('Frantisek Pacal 1908.ogg') },
  },
  // A folk tune, words by Richard Dybeck, died 1877. The arranger is alive and published his version under this licence himself
  {
    kind: 'country', id: 'anthem-se', show: 'anthem', country: 'SE', name: 'Schweden', text: ANTHEM,
    fact: 'Im Jahr 2000 sollte sie offiziell die Hymne werden. Das Parlament sagte Nein: Das sei sie doch schon lange.',
    colors: ['blue', 'yellow'], source: wiki('Du_gamla,_du_fria'),
    sound: { file: 'anthem-se.mp3', seconds: 9.3, author: 'Harmonica choir, Sofie Sigrinn, arranged by Anders Ewaldz', license: 'CC BY-SA 4.0', origin: commons('Du gamla du fria.mp3') },
  },
  // Patrick Heeney, died 1911, and Peadar Kearney, died 1942
  {
    kind: 'country', id: 'anthem-ie', show: 'anthem', country: 'IE', name: 'Irland', text: ANTHEM,
    fact: 'Der Komponist spielte sie zuerst auf einer Ziehharmonika. Der Text war englisch, heute singt man ihn meist auf Irisch.',
    colors: ['green', 'orange', 'white'], source: wiki('Amhrán_na_bhFiann'), sound: navy('anthem-ie.mp3', 9.5, 'United States Navy Band - Amhrán na bhFiann.ogg'),
  },
  // An Italian tune from around 1600, in the version of Samuel Cohen, died 1940
  {
    kind: 'country', id: 'anthem-il', show: 'anthem', country: 'IL', name: 'Israel', text: ANTHEM,
    fact: 'Die Melodie ist aus Italien und über 400 Jahre alt. Auch in „Die Moldau“ von Smetana steckt sie.',
    colors: ['blue', 'white'], source: wiki('Hatikvah'), sound: navy('anthem-il.mp3', 14.0, 'Hatikvah instrumental.ogg'),
  },
  // An old march, printed in 1761. The version for band is probably the one by Bartolomé Pérez Casas, who died on 15 January 1956:
  // free in Germany from 1 January 2027, in the USA because it is from 1908. A record of 1915
  {
    kind: 'country', id: 'anthem-es', show: 'anthem', country: 'ES', name: 'Spanien', text: ANTHEM,
    fact: 'Mitsingen kann man nicht: Sie hat keinen offiziellen Text. Diese Aufnahme ist von 1915.',
    colors: ['red', 'yellow'], source: wiki('Marcha_Real'),
    sound: { file: 'anthem-es.mp3', seconds: 10.7, author: 'Banda Odeon, Barcelona', license: 'Public domain', origin: commons('Marcha Real (1915).ogg') },
  },

  // The page of the file has the words and an English translation
  {
    kind: 'country', id: 'speech-fi', show: 'speech', country: 'FI', name: 'Finnland', text: SPEECH,
    fact: 'Hier geht es darum, andere Kulturen zu verstehen. Für „er“ und „sie“ hat die Sprache nur ein Wort: „hän“.',
    source: wiki('Finnish_grammar'),
    sound: { file: 'speech-fi.mp3', seconds: 21.8, author: 'Wikitongues', license: 'CC BY 3.0', origin: commons('WIKITONGUES- Jenni speaking Finnish.webm') },
  },
  // Speech recognition heard the whole recording and the clip, both agree. The country is named earlier in the recording
  {
    kind: 'country', id: 'speech-hu', show: 'speech', country: 'HU', name: 'Ungarn', text: SPEECH,
    fact: 'Hier schwärmt jemand vom Kosovo: ein guter Ort mit netten Menschen. Unser Wort „Kutsche“ kommt wohl vom ungarischen Ort Kocs.',
    source: wiki('Coach_(carriage)'),
    sound: { file: 'speech-hu.mp3', seconds: 23.7, author: 'Wikitongues', license: 'CC BY 3.0', origin: commons('WIKITONGUES- Orsolya speaking Hungarian.webm') },
  },
  // Speech recognition heard the whole recording and the clip, both agree. Two passages, joined at a pause
  {
    kind: 'country', id: 'speech-pl', show: 'speech', country: 'PL', name: 'Polen', text: SPEECH,
    fact: 'Hier klagt jemand über die vielen Ausnahmen im Polnischen. Unser Wort „Grenze“ stammt von dort: „granica“.',
    source: 'https://de.wikipedia.org/wiki/Grenze',
    sound: { file: 'speech-pl.mp3', seconds: 25.2, author: 'Wikitongues, Marta Sawicka', license: 'CC BY-SA 4.0', origin: commons('WIKITONGUES- Marta speaking Polish.webm') },
  },
  // Speech recognition heard the whole recording and the clip, both agree. The city is named just before. Two passages, joined at a pause
  {
    kind: 'country', id: 'speech-gr', show: 'speech', country: 'GR', also: ['CY'], name: 'Griechenland', text: SPEECH,
    fact: 'Hier hat jemand Heimweh nach Athen und den Freunden dort. Aufgeschrieben wird diese Sprache seit mindestens 3.400 Jahren.',
    source: wiki('Greek_language'),
    sound: { file: 'speech-gr.mp3', seconds: 20.4, author: 'Wikitongues', license: 'CC BY 3.0', origin: commons('WIKITONGUES- Kostas speaking Greek.webm') },
  },
  // Speech recognition heard the whole recording and the clip, both agree, and they fit the video about honey products
  {
    kind: 'country', id: 'speech-tr', show: 'speech', country: 'TR', also: ['CY'], name: 'Türkei', text: SPEECH,
    fact: 'Hier hört man, was man aus Honig alles macht: Essig, Seife, sogar Duftwasser. Bis 1928 schrieb man Türkisch mit arabischen Buchstaben.',
    source: wiki('Turkish_language'),
    sound: { file: 'speech-tr.mp3', seconds: 22.0, author: 'beykozunsesi', license: 'CC BY 4.0', origin: youtube('4l817WN01qw') },
  },
  // Speech recognition heard the whole recording and the clip, both agree. Two passages, joined at a pause
  {
    kind: 'country', id: 'speech-tz', show: 'speech', country: 'TZ', also: ['KE', 'UG', 'RW', 'CD'], name: 'Tansania', text: SPEECH,
    fact: 'Kultur, Reisen, Sport: alles schön, aber die meiste Zeit gehört der Arbeit. „Safari“ heißt hier einfach „Reise“.',
    source: wiki('Safari'),
    sound: { file: 'speech-tz.mp3', seconds: 22.4, author: 'Bogreudell', license: 'CC BY-SA 4.0', origin: commons('WIKITONGUES- Iddy speaking Swahili.webm') },
  },
  // Speech recognition heard the whole recording and the clip, both agree, and they fit the video about growing basil
  {
    kind: 'country', id: 'speech-it', show: 'speech', country: 'IT', also: ['CH', 'SM', 'VA'], name: 'Italien', text: SPEECH,
    fact: 'Lässt man beim Basilikum die Blüten stehen, vertrocknet die Pflanze. „Ciao“ hieß einmal „Ich bin dein Sklave“.',
    source: wiki('Ciao'),
    sound: { file: 'speech-it.mp3', seconds: 17.1, author: 'Un Orso in Campagna!', license: 'CC BY 4.0', origin: youtube('ksrZh4UV0xE') },
  },
  // Speech recognition heard the whole recording and the clip, both agree, and they fit the video about strawberries
  {
    kind: 'country', id: 'speech-fr', show: 'speech', country: 'FR', also: ['BE', 'CH', 'LU', 'MC', 'CA', 'HT', 'SN', 'CI', 'CD', 'CG', 'CM', 'GA', 'BJ', 'TG', 'GN', 'TD', 'CF', 'DJ', 'BI', 'RW', 'MG', 'KM', 'GQ', 'VU', 'SC'], name: 'Frankreich', text: SPEECH,
    fact: 'Erdbeeren pflanzt man im Herbst, „aber ich vergesse es immer“. Und 80 heißt auf Französisch „vier Zwanziger“.',
    source: wiki('French_language'),
    sound: { file: 'speech-fr.mp3', seconds: 21.4, author: 'Hortus Focus, le Vivant d’abord', license: 'CC BY 4.0', origin: youtube('5665ldoowNQ') },
  },
  // Speech recognition heard the whole recording and the clip, both agree, and they fit the lecture on history
  {
    kind: 'country', id: 'speech-es', show: 'speech', country: 'ES', also: ['MX', 'GT', 'HN', 'SV', 'NI', 'CR', 'PA', 'CU', 'DO', 'PR', 'CO', 'VE', 'EC', 'PE', 'BO', 'PY', 'UY', 'AR', 'CL', 'GQ', 'US'], name: 'Spanien', text: SPEECH,
    fact: 'Viele haben Angst vor Geschichte oder finden sie langweilig, sagt die Uni. Das Fragezeichen auf dem Kopf gibt es seit 1754.',
    source: wiki('Inverted_question_and_exclamation_marks'),
    sound: { file: 'speech-es.mp3', seconds: 22.0, author: 'Universidad Rey Juan Carlos', license: 'CC BY 4.0', origin: youtube('waXLoGOhUtk') },
  },
  // Speech recognition heard the whole recording and the clip, both agree. What the pavilion is for is said just before
  {
    kind: 'country', id: 'speech-pt', show: 'speech', country: 'PT', also: ['BR', 'AO', 'MZ', 'GW', 'CV', 'ST', 'TL'], name: 'Portugal', text: SPEECH,
    fact: 'Hier wird man in einen Pavillon der Sprachen eingeladen. „Marmelade“ kommt vom portugiesischen „marmelo“, der Quitte.',
    source: wiki('Marmalade'),
    sound: { file: 'speech-pt.mp3', seconds: 17.0, author: 'Wikitongues, Guillem Belmar', license: 'CC BY-SA 4.0', origin: commons('WIKITONGUES- Sara speaking Portuguese.webm') },
  },
  // The page of the file has an English translation. Two passages, joined at a pause
  {
    kind: 'country', id: 'speech-nl', show: 'speech', country: 'NL', also: ['BE', 'SR'], name: 'Niederlande', text: SPEECH,
    fact: 'Erst in Amerika merkte diese Person, was ihr von zu Hause fehlt. Brooklyn in New York heißt nach dem niederländischen Ort Breukelen.',
    source: wiki('Brooklyn'),
    sound: { file: 'speech-nl.mp3', seconds: 19.5, author: 'Wikitongues', license: 'CC BY 3.0', origin: commons('WIKITONGUES- Eva speaking Dutch.webm') },
  },
  // The recording is about this one word, both meanings are explained in it
  {
    kind: 'country', id: 'speech-se', show: 'speech', country: 'SE', also: ['FI'], name: 'Schweden', text: SPEECH,
    fact: '„Anden“ bedeutet hier zweierlei: der Geist oder die Ente. Nur die Melodie des Wortes verrät, was gemeint ist.',
    source: wiki('Swedish_phonology'),
    sound: { file: 'speech-se.mp3', seconds: 29.8, author: 'Wikitongues', license: 'CC BY-SA 4.0', origin: commons('Johanna SjöbergOlson Swe.webm') },
  },
  // Speech recognition heard the whole recording and the clip, both agree, and they fit the video of the National Library about old maps
  {
    kind: 'country', id: 'speech-no', show: 'speech', country: 'NO', name: 'Norwegen', text: SPEECH,
    fact: 'Alte Landkarten wurden von Hand ausgemalt, darum gleicht keine der anderen. Norwegisch schreibt man auf zwei Arten.',
    source: wiki('Norwegian_language'),
    sound: { file: 'speech-no.mp3', seconds: 20.8, author: 'Nasjonalbiblioteket', license: 'CC BY 4.0', origin: youtube('-dj0TF8LfNY') },
  },
  // Speech recognition heard the whole recording and the clip, both agree, and they fit the lecture on history
  {
    kind: 'country', id: 'speech-dk', show: 'speech', country: 'DK', name: 'Dänemark', text: SPEECH,
    fact: 'Es geht um das Ende des Römischen Reichs. Die Laute sind so schwierig, dass dänische Kinder sie wohl langsamer lernen.',
    source: wiki('Danish_language'),
    sound: { file: 'speech-dk.mp3', seconds: 21.8, author: 'Aarhus Universitet', license: 'CC BY 4.0', origin: youtube('xGsTzGNuRt4') },
  },
  // Speech recognition heard the whole recording and the clip, both agree, and they fit the video about the psychology department
  {
    kind: 'country', id: 'speech-is', show: 'speech', country: 'IS', name: 'Island', text: SPEECH,
    fact: 'Eine Uni wirbt für Psychologie. Das Telefon heißt auf Isländisch „sími“, nach einem alten Wort für „langer Faden“.',
    source: wiki('Linguistic_purism_in_Icelandic'),
    sound: { file: 'speech-is.mp3', seconds: 16.5, author: 'Háskólinn í Reykjavík', license: 'CC BY 4.0', origin: youtube('OPkv7io3QPo') },
  },
  // Speech recognition heard the whole recording and the clip, both agree, and they fit the talk about bees
  {
    kind: 'country', id: 'speech-cz', show: 'speech', country: 'CZ', name: 'Tschechien', text: SPEECH,
    fact: 'Eine Arbeitsbiene lebt im Sommer etwa einen Monat, im Winter drei. „Roboter“ ist ein Wort aus dieser Sprache.',
    source: wiki('Robot'),
    sound: { file: 'speech-cz.mp3', seconds: 18.7, author: 'jOpenSpace, Tomáš Hubálek', license: 'CC BY 4.0', origin: youtube('NOEB3b_OsiA') },
  },
  // Recites the poem “La steaua”, compared with the text on Wikisource
  {
    kind: 'country', id: 'speech-ro', show: 'speech', country: 'RO', also: ['MD'], name: 'Rumänien', text: SPEECH,
    fact: 'Ein Gedicht von Mihai Eminescu: Das Licht des Sterns kommt erst jetzt an, er selbst ist vielleicht längst erloschen.',
    source: 'https://ro.wikisource.org/wiki/La_steaua',
    sound: { file: 'speech-ro.mp3', seconds: 15.9, author: 'Wikitongues, Nick Panzarella', license: 'CC BY-SA 4.0', origin: commons('WIKITONGUES- Raluca speaking Romanian.webm') },
  },
  // Speech recognition heard the whole recording and the clip, both agree
  {
    kind: 'country', id: 'speech-ua', show: 'speech', country: 'UA', name: 'Ukraine', text: SPEECH,
    fact: 'Hier übersetzt jemand für Wikipedia und freut sich über jeden Leser. Die Wörter ähneln eher den polnischen als den russischen.',
    source: wiki('Ukrainian_language'),
    sound: { file: 'speech-ua.mp3', seconds: 25.7, author: 'Wikitongues, Kristen Tcherneshoff', license: 'CC BY-SA 4.0', origin: commons('WIKITONGUES- Vira speaking Ukrainian.webm') },
  },
  // Speech recognition heard the whole recording and the clip, both agree, and they fit the title of the story
  {
    kind: 'country', id: 'speech-il', show: 'speech', country: 'IL', name: 'Israel', text: SPEECH,
    fact: 'Ein Märchen: Löwe und Schildkröte sind beste Freunde. Itamar Ben-Avi, geboren 1882, wuchs als Erster wieder mit Hebräisch auf.',
    source: wiki('Itamar_Ben-Avi'),
    sound: { file: 'speech-il.mp3', seconds: 26.0, author: "דר' בני סיפורים לילדים", license: 'CC BY 4.0', origin: youtube('XD6f4Dj3pm8') },
  },
  // Speech recognition heard the whole recording and the clip, both agree, and they fit the title of the video
  {
    kind: 'country', id: 'speech-in', show: 'speech', country: 'IN', name: 'Indien', text: SPEECH,
    fact: 'So zieht man Tomaten aus Stecklingen. „Shampoo“ kommt aus dieser Sprache und hieß zuerst „drücken, kneten“.',
    source: wiki('Shampoo'),
    sound: { file: 'speech-in.mp3', seconds: 16.5, author: 'help gardening', license: 'CC BY 4.0', origin: youtube('R15QB4_k8xM') },
  },
  // Speech recognition heard the whole recording and the clip, both agree, and they fit the video about peat
  {
    kind: 'country', id: 'speech-cn', show: 'speech', country: 'CN', also: ['TW', 'SG'], name: 'China', text: SPEECH,
    fact: 'Es geht um gute Erde für Blumen. Auf Chinesisch gibt es ein Gedicht, in dem jedes Wort „shi“ klingt, nur der Ton wechselt.',
    source: wiki('Lion-Eating_Poet_in_the_Stone_Den'),
    sound: { file: 'speech-cn.mp3', seconds: 20.3, author: '老花医Fun with Plants in China', license: 'CC BY 4.0', origin: youtube('4wSJaKn-Aok') },
  },
  // Speech recognition heard the whole recording and the clip, both agree, and they fit the video about okra
  {
    kind: 'country', id: 'speech-jp', show: 'speech', country: 'JP', name: 'Japan', text: SPEECH,
    fact: 'Okra wächst auch im eigenen Garten gut. Hasen zählt man in Japan mit demselben Wort wie Vögel.',
    source: wiki('Japanese_counter_word'),
    sound: { file: 'speech-jp.mp3', seconds: 23.6, author: 'いなよし農園農業日誌', license: 'CC BY 4.0', origin: youtube('VcRxGxmySsQ') },
  },
  // Speech recognition heard the whole recording and the clip, both agree, and they fit the video of the museum about tigers
  {
    kind: 'country', id: 'speech-kr', show: 'speech', country: 'KR', also: ['KP'], name: 'Südkorea', text: SPEECH,
    fact: 'Ein altes Buch nennt neun Arten, einen Tiger zu fangen. Das Alphabet dieser Sprache verdankt man einem König: Sejong.',
    source: wiki('Hangul'),
    sound: { file: 'speech-kr.mp3', seconds: 24.1, author: '국립민속박물관', license: 'CC BY 4.0', origin: youtube('uH76hJKIhPQ') },
  },
  // Speech recognition heard the whole recording and the clip, both agree, and they fit the video about growing vegetables
  {
    kind: 'country', id: 'speech-vn', show: 'speech', country: 'VN', name: 'Vietnam', text: SPEECH,
    fact: 'Vor zwei Wochen gesät, jetzt wächst das Gemüse. „Ma“ heißt je nach Tonhöhe Geist, aber, Wange oder Grab.',
    source: wiki('Vietnamese_language'),
    sound: { file: 'speech-vn.mp3', seconds: 21.2, author: 'Vườn To', license: 'CC BY 4.0', origin: youtube('zPjbAig65w8') },
  },
  // The video has English subtitles by the archive
  {
    kind: 'country', id: 'speech-nz', show: 'speech', country: 'NZ', name: 'Neuseeland', text: SPEECH,
    fact: 'Im Nationalarchiv hütet man Schätze. 1984 wurde jemand am Telefonamt herabgestuft, nur wegen des Grußes „Kia ora“.',
    source: wiki('Māori_language'),
    sound: { file: 'speech-nz.mp3', seconds: 19.5, author: 'Archives New Zealand', license: 'CC BY 4.0', origin: youtube('GnIp0YXfEL4') },
  },
];
