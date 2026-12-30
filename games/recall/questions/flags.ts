/** Flags, each on paper of its own shape. Most of them from Europe, then the big and well-known ones of the world. */
import type { Sign } from '../types';

export const FLAGS: readonly Sign[] = [
  {
    id: 'flag-germany', kind: 'flag', text: 'Die Flagge von Deutschland', paper: [5, 3], paints: ['#000000', '#dd0000', '#ffce00'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Flag_of_Germany.svg', licence: 'own' },
  },
  {
    id: 'flag-france', kind: 'flag', text: 'Die Flagge von Frankreich', paper: [3, 2], paints: ['#002654', '#ce1126'],
    fact: { text: 'An seinem Amtssitz hat Präsident Macron das Blau still und leise dunkler machen lassen, und lange fiel das kaum auf.', source: 'https://www.rte.ie/news/newslens/2021/1115/1260125-french-flag' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:Flag_of_France.svg', licence: 'own' },
  },
  {
    id: 'flag-italy', kind: 'flag', text: 'Die Flagge von Italien', paper: [3, 2], paints: ['#009246', '#ce2b37'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Flag_of_Italy.svg', licence: 'own' },
  },
  {
    id: 'flag-austria', kind: 'flag', text: 'Die Flagge von Österreich', paper: [3, 2], paints: ['#c8102e'],
    fact: { text: 'Der Sage nach war der weiße Waffenrock eines Herzogs nach der Schlacht rot von Blut, nur wo der Gürtel saß, blieb er weiß.', source: 'https://austria-forum.org/af/AustriaWiki/Leopold_V._%28%C3%96sterreich%29' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:Flag_of_Austria.svg', licence: 'own' },
  },
  {
    id: 'flag-spain', kind: 'flag', text: 'Die Flagge von Spanien', paper: [3, 2], paints: ['#c60b1e', '#ffc400'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Flag_of_Spain_(civil).svg', licence: 'own' },
  },
  {
    id: 'flag-netherlands', kind: 'flag', text: 'Die Flagge der Niederlande', paper: [3, 2], paints: ['#ae1c28', '#21468b'],
    fact: { text: 'Früher war ihr oberster Streifen orange. Warum daraus Rot wurde, weiß man bis heute nicht.', source: 'https://crwflags.com/fotw/Flags/nl_prvlg.html' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:Flag_of_the_Netherlands.svg', licence: 'own' },
  },
  {
    id: 'flag-belgium', kind: 'flag', text: 'Die Flagge von Belgien', paper: [3, 2], paints: ['#000000', '#fdda25', '#ef3340'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Flag_of_Belgium_(civil).svg', licence: 'own' },
  },
  {
    id: 'flag-ireland', kind: 'flag', text: 'Die Flagge von Irland', paper: [2, 1], paints: ['#169b62', '#ff883e'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Flag_of_Ireland.svg', licence: 'own' },
  },
  {
    id: 'flag-poland', kind: 'flag', text: 'Die Flagge von Polen', paper: [8, 5], paints: ['#dc143c'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Flag_of_Poland.svg', licence: 'own' },
  },
  {
    id: 'flag-ukraine', kind: 'flag', text: 'Die Flagge der Ukraine', paper: [3, 2], paints: ['#0057b7', '#ffd700'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Flag_of_Ukraine.svg', licence: 'own' },
  },
  {
    id: 'flag-switzerland', kind: 'flag', text: 'Die Flagge der Schweiz', paper: [1, 1], paints: ['#da291c'],
    fact: { text: 'Quadratisch ist außer ihr nur noch eine Staatsflagge auf der Welt: die des Vatikans.', source: 'https://www.swissinfo.ch/eng/business/olympic-parade_the-swiss-flag-is-square-except-when-it-isn-t/43873350' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:Flag_of_Switzerland.svg', licence: 'own' },
  },
  {
    id: 'flag-denmark', kind: 'flag', text: 'Die Flagge von Dänemark', paper: [37, 28], paints: ['#c8102e'],
    fact: { text: 'Der Sage nach ist sie mitten in einer Schlacht in Estland vom Himmel gefallen.', source: 'https://denmark.dk/people-and-culture/dannebrog-800-years' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:Flag_of_Denmark.svg', licence: 'own' },
  },
  {
    id: 'flag-sweden', kind: 'flag', text: 'Die Flagge von Schweden', paper: [8, 5], paints: ['#005293', '#fecc02'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Flag_of_Sweden.svg', licence: 'own' },
  },
  {
    id: 'flag-norway', kind: 'flag', text: 'Die Flagge von Norwegen', paper: [22, 16], paints: ['#ba0c2f', '#00205b'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Flag_of_Norway.svg', licence: 'own' },
  },
  {
    id: 'flag-finland', kind: 'flag', text: 'Die Flagge von Finnland', paper: [18, 11], paints: ['#002f6c'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Flag_of_Finland.svg', licence: 'own' },
  },
  {
    id: 'flag-iceland', kind: 'flag', text: 'Die Flagge von Island', paper: [25, 18], paints: ['#02529c', '#dc1e35'],
    fact: { text: 'Ihre Farben sollten für die Insel selbst stehen: Blau für die Berge, Weiß für das Eis und Rot für das Feuer.', source: 'https://government.is/topics/governance-and-national-symbols/icelandic-national-flag/history' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:Flag_of_Iceland.svg', licence: 'own' },
  },
  {
    id: 'flag-england', kind: 'flag', text: 'Die Flagge von England', paper: [5, 3], paints: ['#ce1124'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Flag_of_England.svg', licence: 'own' },
  },
  {
    id: 'flag-scotland', kind: 'flag', text: 'Die Flagge von Schottland', paper: [5, 3], paints: ['#005eb8'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Flag_of_Scotland.svg', licence: 'own' },
  },
  {
    id: 'flag-uk', kind: 'flag', text: 'Die Flagge von Großbritannien', paper: [2, 1], paints: ['#012169', '#c8102e'],
    fact: { text: 'Sie hat ein Oben und ein Unten: Am Mast liegt oben der breite weiße Schrägstreifen über dem roten.', source: 'https://www.flaginstitute.org/wp/uk-flags/british-flag-protocol/' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:Flag_of_the_United_Kingdom_(1-2).svg', licence: 'own' },
  },
  {
    id: 'flag-greece', kind: 'flag', text: 'Die Flagge von Griechenland', paper: [3, 2], paints: ['#0d5eaf'],
    fact: { text: 'Amtlich bedeuten die neun Streifen nichts. Viele zählen darin die Silben von „Freiheit oder Tod“ auf Griechisch.', source: 'https://en.wikipedia.org/wiki/Flag_of_Greece' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:Flag_of_Greece.svg', licence: 'own' },
  },
  {
    id: 'flag-czechia', kind: 'flag', text: 'Die Flagge von Tschechien', paper: [3, 2], paints: ['#d7141a', '#11457e'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Flag_of_the_Czech_Republic.svg', licence: 'own' },
  },
  {
    id: 'flag-japan', kind: 'flag', text: 'Die Flagge von Japan', paper: [3, 2], paints: ['#bc002d'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Flag_of_Japan.svg', licence: 'own' },
  },
  {
    id: 'flag-south-korea', kind: 'flag', text: 'Die Flagge von Südkorea', paper: [3, 2], paints: ['#000000', '#cd2e3a', '#0047a0'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Flag_of_South_Korea.svg', licence: 'public domain' },
  },
  {
    id: 'flag-israel', kind: 'flag', text: 'Die Flagge von Israel', paper: [11, 8], paints: ['#0038b8'],
    fact: { text: 'Die beiden blauen Streifen erinnern an den Tallit, den jüdischen Gebetsschal.', source: 'https://en.wikipedia.org/wiki/Flag_of_Israel' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:Flag_of_Israel.svg', licence: 'public domain' },
  },
  {
    id: 'flag-india', kind: 'flag', text: 'Die Flagge von Indien', paper: [3, 2], paints: ['#046a38', '#ff6820', '#07038d'],
    fact: { text: 'Beim Vorläufer dieser Flagge war in der Mitte noch ein Spinnrad, Gandhis Zeichen.', source: 'https://newindiasamachar.pib.gov.in/archive/nov2/english/files/basic-html/page14.html' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:Flag_of_India.svg', licence: 'public domain' },
  },
  {
    id: 'flag-canada', kind: 'flag', text: 'Die Flagge von Kanada', paper: [2, 1], paints: ['#d52b1e'],
    fact: { text: 'Die elf Zacken des Blatts bedeuten nichts. So sah es bei Tests im Windkanal am wenigsten verschwommen aus.', source: 'https://en.wikipedia.org/wiki/Flag_of_Canada' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:Flag_of_Canada.svg', licence: 'public domain' },
  },
  {
    id: 'flag-australia', kind: 'flag', text: 'Die Flagge von Australien', paper: [2, 1], paints: ['#012169', '#e4002b'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Flag_of_Australia_(converted).svg', licence: 'public domain' },
  },
  {
    id: 'flag-jamaica', kind: 'flag', text: 'Die Flagge von Jamaika', paper: [2, 1], paints: ['#007749', '#000000', '#ffb81c'],
    fact: { text: 'Sie ist die einzige Staatsflagge der Welt ohne Rot, Weiß oder Blau.', source: 'https://en.wikipedia.org/wiki/Flag_of_Jamaica' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:Flag_of_Jamaica.svg', licence: 'public domain' },
  },
  {
    id: 'flag-south-africa', kind: 'flag', text: 'Die Flagge von Südafrika', paper: [3, 2], paints: ['#e03c31', '#001489', '#ffb81c', '#000000', '#007749'],
    fact: { text: 'Sie war eigentlich nur als Übergangslösung gedacht.', source: 'https://www.sanews.gov.za/node/51450' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:Flag_of_South_Africa.svg', licence: 'public domain' },
  },
  {
    id: 'flag-cuba', kind: 'flag', text: 'Die Flagge von Kuba', paper: [2, 1], paints: ['#002a8f', '#cb1515'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Flag_of_Cuba.svg', licence: 'public domain' },
  },
  {
    id: 'flag-europe', kind: 'flag', text: 'Die Flagge der Europäischen Union', paper: [3, 2], paints: ['#003399', '#ffcc00'],
    fact: { text: 'Die Zahl der Sterne hat nichts damit zu tun, wie viele Länder in der EU sind.', source: 'https://european-union.europa.eu/principles-countries-history/symbols/european-flag_en' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:Flag_of_Europe.svg', licence: 'own' },
  },
  {
    id: 'flag-china', kind: 'flag', text: 'Die Flagge von China', paper: [3, 2], paints: ['#ee1c25', '#ffff00'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Flag_of_the_People%27s_Republic_of_China.svg', licence: 'own' },
  },
  {
    id: 'flag-turkey', kind: 'flag', text: 'Die Flagge der Türkei', paper: [3, 2], paints: ['#e30a17'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Flag_of_Turkey.svg', licence: 'public domain' },
  },
];
