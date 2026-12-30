import type { CountryQuestion } from '../types';

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replaceAll(' ', '_'))}`;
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
    colors: ['blue', 'red', 'white'], source: anthems('au'), sound: navy('anthem-au.mp3', 14.9, 'U.S. Navy Band, Advance Australia Fair (instrumental).ogg'),
  },

  {
    kind: 'country', id: 'speech-fi', show: 'speech', country: 'FI', name: 'Finnland', text: SPEECH,
    fact: 'Für „er“ und „sie“ gibt es nur ein einziges Wort: „hän“.',
    source: wiki('Finnish_grammar'),
    sound: { file: 'speech-fi.mp3', seconds: 14.2, author: 'Wikitongues', license: 'CC BY 3.0', origin: commons('WIKITONGUES- Jenni speaking Finnish.webm') },
  },
  {
    kind: 'country', id: 'speech-hu', show: 'speech', country: 'HU', name: 'Ungarn', text: SPEECH,
    fact: 'Unser Wort „Kutsche“ kommt wohl aus dieser Sprache, vom Ort Kocs.',
    source: wiki('Coach_(carriage)'),
    sound: { file: 'speech-hu.mp3', seconds: 13.9, author: 'Wikitongues', license: 'CC BY 3.0', origin: commons('WIKITONGUES- Orsolya speaking Hungarian.webm') },
  },
  {
    kind: 'country', id: 'speech-pl', show: 'speech', country: 'PL', name: 'Polen', text: SPEECH,
    fact: 'Unser Wort „Grenze“ stammt aus dieser Sprache. Dort heißt es „granica“.',
    source: 'https://de.wikipedia.org/wiki/Grenze',
    sound: { file: 'speech-pl.mp3', seconds: 11.4, author: 'Wikitongues, Marta Sawicka', license: 'CC BY-SA 4.0', origin: commons('WIKITONGUES- Marta speaking Polish.webm') },
  },
  {
    kind: 'country', id: 'speech-gr', show: 'speech', country: 'GR', also: ['CY'], name: 'Griechenland', text: SPEECH,
    fact: 'Diese Sprache wird seit mindestens 3.400 Jahren aufgeschrieben.',
    source: wiki('Greek_language'),
    sound: { file: 'speech-gr.mp3', seconds: 11.7, author: 'Wikitongues', license: 'CC BY 3.0', origin: commons('WIKITONGUES- Kostas speaking Greek.webm') },
  },
  {
    kind: 'country', id: 'speech-tr', show: 'speech', country: 'TR', also: ['CY'], name: 'Türkei', text: SPEECH,
    fact: 'Bis 1928 schrieb man diese Sprache mit arabischen Buchstaben.',
    source: wiki('Turkish_language'),
    sound: { file: 'speech-tr.mp3', seconds: 8.7, author: 'Haluk Uygur', license: 'CC BY-SA 4.0', origin: commons('H Uygur ses.ogg') },
  },
  {
    kind: 'country', id: 'speech-tz', show: 'speech', country: 'TZ', also: ['KE', 'UG', 'RW', 'CD'], name: 'Tansania', text: SPEECH,
    fact: '„Safari“ ist ein Wort aus dieser Sprache. Es heißt einfach „Reise“.',
    source: wiki('Safari'),
    sound: { file: 'speech-tz.mp3', seconds: 8.7, author: 'Bogreudell', license: 'CC BY-SA 4.0', origin: commons('WIKITONGUES- Iddy speaking Swahili.webm') },
  },
];
