/** Logos of cars, petrol, computers, phones, apps, websites, game consoles, television and films. All of them are trademarks of their owners. */
import type { Sign } from '../types';

export const LOGOS_TECH: readonly Sign[] = [
  {
    id: 'logo-bmw', kind: 'logo', text: 'Das Logo von BMW', paints: ['#111111', '#0066b1'],
    fact: { text: 'Das BMW-Zeichen stellt gar keinen Propeller dar, Blau und Weiß sind die Farben Bayerns.', source: 'https://www.bmwgroup.com/en/news/general/2026/bmw-logo.html' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:BMW.svg', licence: 'own' },
  },
  {
    id: 'logo-toyota', kind: 'logo', text: 'Das Logo von Toyota', paints: ['#000000'],
    fact: { text: 'Aus Toyoda wurde Toyota auch deshalb, weil man das auf Japanisch mit acht Strichen schreibt, und acht bringt Glück.', source: 'https://global.toyota/en/mobility/toyota-brand/emblem/' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:Toyota.svg', licence: 'public domain' },
  },
  {
    id: 'logo-mitsubishi', kind: 'logo', text: 'Das Logo von Mitsubishi', paints: ['#e60012'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Mitsubishi_logo.svg', licence: 'public domain' },
  },
  {
    id: 'logo-honda', kind: 'logo', text: 'Das H von Honda', paints: ['#da251d'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Honda.svg', licence: 'public domain' },
  },
  {
    id: 'logo-hyundai', kind: 'logo', text: 'Das Logo von Hyundai', paints: ['#002c5f'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Hyundai_Motor_Company_logo.svg', licence: 'public domain' },
  },
  {
    id: 'logo-tesla', kind: 'logo', text: 'Das Logo von Tesla', paints: ['#e82127'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Tesla_T_symbol.svg', licence: 'public domain' },
  },
  {
    id: 'logo-suzuki', kind: 'logo', text: 'Das Logo von Suzuki', paints: ['#de0039'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Suzuki_logo_2025_(vertical).svg', licence: 'public domain' },
  },
  {
    id: 'logo-microsoft', kind: 'logo', text: 'Das Logo von Microsoft', paints: ['#f25022', '#7fba00', '#00a4ef', '#ffb900'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Microsoft_logo_(2012).svg', licence: 'own' },
  },
  {
    id: 'logo-playstation', kind: 'logo', text: 'Das Logo der PlayStation', paints: ['#000000'],
    fact: { text: 'Die PlayStation sollte erst zusammen mit Nintendo entstehen, doch Nintendo sprang ab, und Sony machte allein weiter.', source: 'https://en.wikipedia.org/wiki/Super_NES_CD-ROM' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:PlayStation_logo.svg', licence: 'public domain' },
  },
  {
    id: 'logo-youtube', kind: 'logo', text: 'Das Logo von YouTube', paints: ['#ff0000'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:YouTube_full-color_icon_(2017).svg', licence: 'public domain' },
  },
  {
    id: 'logo-whatsapp', kind: 'logo', text: 'Das Zeichen von WhatsApp', paints: ['#25d366'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:WhatsApp_Logo_green.svg', licence: 'public domain' },
  },
  {
    id: 'logo-facebook', kind: 'logo', text: 'Das Logo von Facebook', paints: ['#0866ff'],
    fact: { text: 'Facebook ist blau, weil Mark Zuckerberg Rot und Grün nicht gut unterscheiden kann und Blau am besten sieht.', source: 'https://www.newyorker.com/magazine/2010/09/20/the-face-of-facebook' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:2023_Facebook_icon.svg', licence: 'public domain' },
  },
  {
    id: 'logo-instagram', kind: 'logo', text: 'Das Zeichen von Instagram', paints: ['#000000'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Instagram_simple_icon.svg', licence: 'public domain' },
  },
  {
    id: 'logo-tiktok', kind: 'logo', text: 'Das Zeichen von TikTok', paints: ['#000000', '#ff004f', '#00f2ea'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:TikTok_logo.svg', licence: 'public domain' },
  },
  {
    id: 'logo-vodafone', kind: 'logo', text: 'Das Zeichen von Vodafone', paints: ['#e60000'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Vodafone_logo_2017.svg', licence: 'public domain' },
  },
  {
    id: 'logo-ard', kind: 'logo', text: 'Die Eins aus dem Logo der ARD', paints: ['#003480'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:ARD_2019_logo.svg', licence: 'public domain' },
  },
  {
    id: 'logo-zdf', kind: 'logo', text: 'Das Logo vom ZDF', paints: ['#fa7d19'],
    fact: { text: 'Die Mainzelmännchen heißen Anton, Berti, Conni, Det, Edi und Fritzchen.', source: 'https://www.zdf.de/unternehmen/organisation/finanzen/werbung-mainzelmaennchen-108.html' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:ZDF_logo.svg', licence: 'public domain' },
  },
  {
    id: 'logo-prosieben', kind: 'logo', text: 'Das Logo von ProSieben', paints: ['#ef001e'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:ProSieben_Logo_2015.svg', licence: 'public domain' },
  },
  {
    id: 'logo-superman', kind: 'logo', text: 'Das Zeichen von Superman', paints: ['#c80000', '#ffeb00'],
    fact: { text: 'Die beiden Erfinder von Superman haben die Rechte an ihm für ganze 130 Dollar verkauft.', source: 'https://www.nbcnews.com/news/world/check-bought-superman-rights-130-sells-160-000-flna719598' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:Superman_shield.svg', licence: 'public domain' },
  },
  {
    id: 'logo-batman', kind: 'logo', text: 'Das Zeichen von Batman', paints: ['#000000', '#f7cf0d'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Batman_yellow_oval_logo_with_DC_copyright.svg', licence: 'public domain' },
  },
  {
    id: 'logo-shell', kind: 'logo', text: 'Das Logo von Shell', paints: ['#da291c', '#ffcd00'],
    fact: { text: 'Der Vater der Gründer von Shell hat in London Muscheln verkauft, und daher hat die Firma ihren Namen.', source: 'https://en.wikipedia.org/wiki/Shell_plc' },
    from: { page: 'https://en.wikipedia.org/wiki/File:Shell_logo.svg', licence: 'own' },
  },
  {
    id: 'logo-opel', kind: 'logo', text: 'Das Logo von Opel', paints: ['#000000'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Opel_logo_2023.svg', licence: 'public domain' },
  },
  {
    id: 'logo-renault', kind: 'logo', text: 'Das Logo von Renault', paints: ['#000000'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Renault_2021.svg', licence: 'public domain' },
  },
  {
    id: 'logo-citroen', kind: 'logo', text: 'Das Logo von Citroën', paints: ['#000000'],
    fact: { text: 'Die beiden Winkel stammen von Zahnrädern mit Pfeilverzahnung, die André Citroëns erste Firma gebaut hat.', source: 'https://carmagazine.co.uk/car-news/industry-news/citroen/new-badge-logo-2023' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:Citroen_2022.svg', licence: 'own' },
  },
  {
    id: 'logo-netflix', kind: 'logo', text: 'Das N von Netflix', paints: ['#e50914'],
    fact: { text: 'Netflix hat 25 Jahre lang auch DVDs in roten Umschlägen mit der Post verschickt.', source: 'https://www.npr.org/2023/04/18/1170740799/netflix-ends-dvd-by-mail-service' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:Netflix_2016_N_logo.svg', licence: 'public domain' },
  },
  {
    id: 'logo-spotify', kind: 'logo', text: 'Das Logo von Spotify', paints: ['#1ed760', '#000000'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Spotify_icon.svg', licence: 'public domain' },
  },
  {
    id: 'logo-google', kind: 'logo', text: 'Das G von Google', paints: ['#4285f4', '#34a853', '#fbbc05', '#ea4335'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Google_%22G%22_logo.svg', licence: 'public domain' },
  },
  {
    id: 'logo-chrome', kind: 'logo', text: 'Das Logo von Google Chrome', paints: ['#ea4335', '#fbbc05', '#34a853', '#4285f4'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Google_Chrome_icon_(February_2022).svg', licence: 'own' },
  },
  {
    id: 'logo-gmail', kind: 'logo', text: 'Das Logo von Gmail', paints: ['#4285f4', '#34a853', '#fbbc04', '#ea4335'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Gmail_icon_(2020).svg', licence: 'public domain' },
  },
  {
    id: 'logo-amazon', kind: 'logo', text: 'Das Zeichen von Amazon, ohne das Wort', paints: ['#ff6201'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Amazon_2024.svg', licence: 'public domain' },
  },
  {
    id: 'logo-snapchat', kind: 'logo', text: 'Das Logo von Snapchat', paints: ['#fffc00', '#000000'],
    from: { page: 'https://en.wikipedia.org/wiki/File:Snapchat_logo.svg', licence: 'own' },
  },
  {
    id: 'logo-twitter', kind: 'logo', text: 'Das frühere Logo von Twitter', paints: ['#1d9bf0'],
    fact: { text: 'Der blaue Vogel von Twitter hatte einen Namen: Larry, nach dem Basketballstar Larry Bird.', source: 'https://www.wrtv.com/sports/pacers/did-you-know-the-twitter-logo-was-named-after-larry-bird' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:Logo_of_Twitter.svg', licence: 'own' },
  },
  {
    id: 'logo-android', kind: 'logo', text: 'Das Zeichen von Android', paints: ['#a4c639'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Android_robot.svg', licence: 'own' },
  },
  {
    id: 'logo-hp', kind: 'logo', text: 'Das Logo von HP', paints: ['#0096d6'],
    fact: { text: 'Ob die Firma Hewlett-Packard oder Packard-Hewlett heißt, haben die beiden Gründer mit einer Münze ausgelost.', source: 'https://www.hp.com/hpinfo/abouthp/histnfacts/timeline/hist_30s.html' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:HP_logo_2012.svg', licence: 'public domain' },
  },
];
