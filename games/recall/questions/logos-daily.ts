/** Shops, food, clubs, travel, post, banks and the rest of daily life. */
import type { Sign } from '../types';

export const LOGOS_DAILY: readonly Sign[] = [
  {
    id: 'logo-db', kind: 'logo', text: 'Das Logo der Deutschen Bahn', paints: ['#f01414'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Deutsche_Bahn_AG-Logo.svg', licence: 'own' },
  },
  {
    id: 'logo-langnese', kind: 'logo', text: 'Das Zeichen von Langnese', paints: ['#ed0020'],
    fact: { text: 'Dasselbe Herz klebt in vielen Ländern auf dem Eis, nur der Name daneben ist ein anderer, in Italien etwa Algida.', source: 'https://en.wikipedia.org/wiki/Heartbrand' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:Heartbrand,_no_text.svg', licence: 'own' },
  },
  {
    id: 'logo-dhl', kind: 'logo', text: 'Das Logo von DHL', paints: ['#ffcc00', '#d40511'],
    fact: { text: 'DHL sind die Anfangsbuchstaben der drei Gründer aus San Francisco: Dalsey, Hillblom und Lynn.', source: 'https://de.wikipedia.org/wiki/DHL' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:DHL_Logo.svg', licence: 'own' },
  },
  {
    id: 'logo-hsv', kind: 'logo', text: 'Das Wappen vom HSV', paints: ['#1f5cb4', '#231f20'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Hamburger_SV_logo.svg', licence: 'own' },
  },
  {
    id: 'logo-tui', kind: 'logo', text: 'Das Logo von TUI', paints: ['#fb2424'],
    fact: { text: 'TUI hieß früher Preussag und kam aus Bergwerken und Hütten, also gar nicht aus dem Urlaub.', source: 'https://de.wikipedia.org/wiki/Preussag' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:TUI-AG-Logo.svg', licence: 'own' },
  },
  {
    id: 'logo-allianz', kind: 'logo', text: 'Das Zeichen der Allianz', paints: ['#003781'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Allianz.svg', licence: 'own' },
  },
  {
    id: 'logo-bosch', kind: 'logo', text: 'Das Zeichen von Bosch', paints: ['#000000'],
    fact: { text: 'Das Zeichen von Bosch ist ein Anker, aber keiner vom Schiff, sondern so einer, wie er sich im Dynamo dreht.', source: 'https://de.wikipedia.org/wiki/Robert_Bosch_GmbH' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:Bosch-logo.svg', licence: 'own' },
  },
  {
    id: 'logo-s-bahn', kind: 'logo', text: 'Das Zeichen der S-Bahn', paints: ['#008d4f'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:S-Bahn-Logo.svg', licence: 'own' },
  },
  {
    id: 'logo-schalke', kind: 'logo', text: 'Das Wappen von Schalke 04', paints: ['#004b9c'],
    fact: { text: 'Das G um die 04 steht für Gelsenkirchen und sieht zugleich aus wie der Hammer eines Bergmanns.', source: 'https://de.wikipedia.org/wiki/FC_Schalke_04' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:FC_Schalke_04_Logo.svg', licence: 'own' },
  },
  {
    id: 'logo-werder', kind: 'logo', text: 'Das Wappen von Werder Bremen', paints: ['#008048'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:SV-Werder-Bremen-Logo.svg', licence: 'own' },
  },
  {
    id: 'logo-dm', kind: 'logo', text: 'Das Logo der Drogerie dm', paints: ['#153d8f', '#ffc50d', '#ed1c24'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Dm-drogerie-Logo.svg', licence: 'own' },
  },
  {
    id: 'logo-hm', kind: 'logo', text: 'Das Logo von H&M', paints: ['#cd071e'],
    fact: { text: 'Hennes heißt auf Schwedisch „ihres“, denn es gab nur Damenmode. Das M kam von einem Laden für Jagdkleidung.', source: 'https://de.wikipedia.org/wiki/H%26M' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:H&M-Logo.svg', licence: 'own' },
  },
  {
    id: 'logo-sparkasse', kind: 'logo', text: 'Das Logo der Sparkasse', paints: ['#ee0000'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Sparkasse.svg', licence: 'public domain' },
  },
  {
    id: 'logo-post', kind: 'logo', text: 'Das Zeichen der Deutschen Post', paints: ['#ffcc00', '#000000'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Posthorn-Deutschland.svg', licence: 'public domain' },
  },
  {
    id: 'logo-bvb', kind: 'logo', text: 'Das Wappen von Borussia Dortmund', paints: ['#ffd900', '#000000'],
    fact: { text: 'Den Namen Borussia sollen die Gründer von der Reklame einer Brauerei an der Wirtshauswand haben.', source: 'https://de.wikipedia.org/wiki/Borussia_Dortmund' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:Borussia_Dortmund_logo.svg', licence: 'own' },
  },
  {
    id: 'logo-edeka', kind: 'logo', text: 'Das Logo von Edeka', paints: ['#ffde00', '#005ca9'],
    fact: { text: 'Edeka hieß einmal E. d. K., kurz für eine Einkaufsgenossenschaft der Kolonialwarenhändler in Berlin.', source: 'https://de.wikipedia.org/wiki/Edeka' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:Edeka_Logo_Aktuell.svg', licence: 'own' },
  },
  {
    id: 'logo-lidl', kind: 'logo', text: 'Das Logo von Lidl', paints: ['#0050aa', '#fff000', '#e60a14'],
    fact: { text: 'Den Namen kaufte der Chef für 1000 Mark einem Berufsschullehrer im Ruhestand ab, der Ludwig Lidl hieß.', source: 'https://de.wikipedia.org/wiki/Lidl' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:Lidl-Logo.svg', licence: 'own' },
  },
  {
    id: 'logo-bayer', kind: 'logo', text: 'Das Logo von Bayer', paints: ['#10384f', '#89d329', '#00bcff'],
    fact: { text: 'Ab 1933 leuchtete es in Leverkusen 72 Meter groß zwischen zwei Schornsteinen, damals Weltrekord für Leuchtreklame.', source: 'https://de.wikipedia.org/wiki/Bayer_AG' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:Logo_Bayer.svg', licence: 'public domain' },
  },
  {
    id: 'logo-ikea', kind: 'logo', text: 'Das Logo von IKEA', paints: ['#0058a3', '#fbd914'],
    fact: { text: 'I und K sind der Gründer Ingvar Kamprad, E und A sein elterlicher Bauernhof Elmtaryd und das Dorf Agunnaryd.', source: 'https://de.wikipedia.org/wiki/Ikea' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:Ikea_logo.svg', licence: 'own' },
  },
  {
    id: 'logo-aral', kind: 'logo', text: 'Das Logo von Aral', paints: ['#1670b8'],
    fact: { text: 'Der Name kommt aus der Chemie: Benzol gehört zu den Aromaten, Benzin zu den Aliphaten.', source: 'https://de.wikipedia.org/wiki/Aral' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:Aral_Logo.svg', licence: 'own' },
  },
  {
    id: 'logo-adac', kind: 'logo', text: 'Das Logo vom ADAC', paints: ['#ffcf00', '#231f20'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:ADAC-Logo.svg', licence: 'own' },
  },
  {
    id: 'logo-apotheke', kind: 'logo', text: 'Das Zeichen der Apotheke', paints: ['#df091d'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Deutsche_Apotheke_Logo.svg', licence: 'public domain' },
  },
  {
    id: 'logo-bio-siegel', kind: 'logo', text: 'Das deutsche Bio-Siegel', paints: ['#71bf44', '#231f20'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Bio-Siegel-EG-Öko-VO-Deutschland.svg', licence: 'public domain' },
  },
  {
    id: 'logo-volksbank', kind: 'logo', text: 'Das Zeichen der Volksbank', paints: ['#0a438a', '#e05f0c'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Volksbank_Logo.svg', licence: 'own' },
  },
];
