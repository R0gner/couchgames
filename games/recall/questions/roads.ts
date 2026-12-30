/**
 * Traffic signs of the German StVO. The SVGs are the official drawings from Wikimedia Commons (public domain, § 5 UrhG), made
 * simpler by hand: without the thin edge around the plate and without lettering beside the sign.
 */
import type { Sign } from '../types';

export const ROADS: readonly Sign[] = [
  {
    id: 'road-stop', kind: 'road', text: 'Das Stoppschild', paints: ['#c1121c'],
    fact: { text: 'Das Achteck erkennt man auch dann, wenn das Schild verschmutzt oder voller Schnee ist.', source: 'https://de.wikipedia.org/wiki/Stoppschild' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:Zeichen_206_-_Halt!_Vorfahrt_gew%C3%A4hren!_StVO_2017.svg', licence: 'public domain' },
  },
  {
    id: 'road-yield', kind: 'road', text: 'Das Schild „Vorfahrt achten“', paints: ['#c1121c'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Zeichen_205_-_Vorfahrt_gew%C3%A4hren!_StVO_1970.svg', licence: 'public domain' },
  },
  {
    id: 'road-priority-once', kind: 'road', text: 'Das Schild „Vorfahrt an der nächsten Kreuzung“', paints: ['#c1121c', '#111111'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Zeichen_301_-_Vorfahrt,_StVO_1970.svg', licence: 'public domain' },
  },
  {
    id: 'road-priority-end', kind: 'road', text: 'Das Schild „Ende der Vorfahrtstraße“', paints: ['#111111', '#f5c400'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Zeichen_307_-_Ende_der_Vorfahrtstra%C3%9Fe,_StVO_1981.svg', licence: 'public domain' },
  },
  {
    id: 'road-oncoming-priority', kind: 'road', text: 'Das Schild „Vorrang vor dem Gegenverkehr“', paints: ['#154889', '#c1121c'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Zeichen_308_-_Vorrang_vor_dem_Gegenverkehr,_StVO_1992.svg', licence: 'public domain' },
  },
  {
    id: 'road-no-entry', kind: 'road', text: 'Das Schild „Einfahrt verboten“', paints: ['#c1121c'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Zeichen_267_-_Verbot_der_Einfahrt,_StVO_1970.svg', licence: 'public domain' },
  },
  {
    id: 'road-parking', kind: 'road', text: 'Das Schild „Parkplatz“', paints: ['#154889'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Zeichen_314_-_Parken,_StVO_2017.svg', licence: 'public domain' },
  },
  {
    id: 'road-one-way', kind: 'road', text: 'Das Schild „Einbahnstraße nach rechts“', paints: ['#154889'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Zeichen_220-20_-_Einbahnstra%C3%9Fe,_rechtsweisend,_StVO_2017.svg', licence: 'public domain' },
  },
  {
    id: 'road-roundabout', kind: 'road', text: 'Das Schild „Kreisverkehr“', paints: ['#154889'],
    fact: { text: 'Wer in einen Kreisverkehr mit diesem Schild hineinfährt, darf nicht blinken.', source: 'https://www.gesetze-im-internet.de/stvo_2013/__8.html' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:Zeichen_215_-_Kreisverkehr,_StVO_2000.svg', licence: 'public domain' },
  },
  {
    id: 'road-straight', kind: 'road', text: 'Das Schild „Hier nur geradeaus“', paints: ['#154889'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Zeichen_209-30_-_Vorgeschriebene_Fahrtrichtung,_Geradeaus,_StVO_2017.svg', licence: 'public domain' },
  },
  {
    id: 'road-keep-right', kind: 'road', text: 'Das Schild „Rechts vorbei“', paints: ['#154889'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Zeichen_222-20_-_vorgeschriebene_Vorbeifahrt_%E2%80%94_rechts_vorbei,_StVO_1992.svg', licence: 'public domain' },
  },
  {
    id: 'road-no-u-turn', kind: 'road', text: 'Das Schild „Wenden verboten“', paints: ['#c1121c', '#111111'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Zeichen_272,_Verbot_des_Wendens,_StVO_1992.svg', licence: 'public domain' },
  },
  {
    id: 'road-end-of-restrictions', kind: 'road', text: 'Das Schild „Ende aller Verbote“', paints: ['#111111'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Zeichen_282_-_Ende_s%C3%A4mtlicher_Streckenverbote,_StVO_1970.svg', licence: 'public domain' },
  },
  {
    id: 'road-motorway', kind: 'road', text: 'Das Schild „Autobahn“', paints: ['#154889'],
    fact: { text: 'Auf die Autobahn darf nur, was von seiner Bauart her schneller als 60 km/h fahren kann.', source: 'https://www.gesetze-im-internet.de/stvo_2013/__18.html' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:Zeichen_330.1_-_Autobahn,_StVO_2013.svg', licence: 'public domain' },
  },
  {
    id: 'road-expressway', kind: 'road', text: 'Das Schild „Kraftfahrstraße“', paints: ['#154889'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Zeichen_331.1_-_Kraftfahrstra%C3%9Fe,_StVO_2013.svg', licence: 'public domain' },
  },
  {
    id: 'road-dead-end', kind: 'road', text: 'Das Schild „Sackgasse“', paints: ['#154889', '#c1121c'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Zeichen_357_-_Sackgasse,_StVO_1992.svg', licence: 'public domain' },
  },
  {
    id: 'road-crossing', kind: 'road', text: 'Das Schild „Zebrastreifen“', paints: ['#154889', '#111111'],
    fact: { text: 'Am Zebrastreifen darf man nicht überholen, auch wenn kein Überholverbot dasteht.', source: 'https://www.gesetze-im-internet.de/stvo_2013/__26.html' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:Zeichen_350-10_-_Fu%C3%9Fg%C3%A4nger%C3%BCberweg_(rechts),_StVO_1992.svg', licence: 'public domain' },
  },
  {
    id: 'road-cycle-path', kind: 'road', text: 'Das Schild „Radweg“', paints: ['#154889'],
    fact: { text: 'Radfahrer müssen den Radweg nur dann benutzen, wenn so ein blaues Schild dasteht.', source: 'https://www.gesetze-im-internet.de/stvo_2013/__2.html' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:Zeichen_237_-_Sonderweg_Radfahrer,_StVO_1992.svg', licence: 'public domain' },
  },
  {
    id: 'road-level-crossing', kind: 'road', text: 'Das Andreaskreuz am Bahnübergang', paints: ['#111111', '#c1121c'],
    fact: { text: 'Der Name kommt vom Apostel Andreas, der an einem solchen Kreuz gestorben sein soll.', source: 'https://de.wikipedia.org/wiki/Andreaskreuz' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:Zeichen_201-50_%E2%80%93_Andreaskreuz_-_Dem_Schienenverkehr_Vorrang_gew%C3%A4hren!_StVO_1992.svg', licence: 'public domain' },
  },
  {
    id: 'road-danger', kind: 'road', text: 'Das Schild „Achtung, Gefahr“', paints: ['#c1121c', '#111111'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Zeichen_101_-_Gefahrstelle,_StVO_1970.svg', licence: 'public domain' },
  },
  {
    id: 'road-crossroads', kind: 'road', text: 'Das Schild „Rechts vor links“', paints: ['#c1121c', '#111111'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Zeichen_102_-_Kreuzung_oder_Einm%C3%BCndung_mit_Vorfahrt_von_rechts,_StVO_1970.svg', licence: 'public domain' },
  },
  {
    id: 'road-bend', kind: 'road', text: 'Das Schild „Achtung, Rechtskurve“', paints: ['#c1121c', '#111111'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Zeichen_103-20_-_Kurve_(rechts),_StVO_1992.svg', licence: 'public domain' },
  },
  {
    id: 'road-double-bend', kind: 'road', text: 'Das Schild „Doppelkurve, erst rechts“', paints: ['#c1121c', '#111111'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Zeichen_105-20_-_Doppelkurve_(zun%C3%A4chst_rechts),_StVO_1992.svg', licence: 'public domain' },
  },
  {
    id: 'road-bumps', kind: 'road', text: 'Das Schild „Unebene Fahrbahn“', paints: ['#c1121c', '#111111'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Zeichen_112_%E2%80%93_Unebene_Fahrbahn,_StVO_1970.svg', licence: 'public domain' },
  },
  {
    id: 'road-narrows', kind: 'road', text: 'Das Schild „Die Straße wird enger“', paints: ['#c1121c', '#111111'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Zeichen_120_-_Verengte_Fahrbahn,_StVO_1970.svg', licence: 'public domain' },
  },
  {
    id: 'road-two-way', kind: 'road', text: 'Das Schild „Achtung, Gegenverkehr“', paints: ['#c1121c', '#111111'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Zeichen_125_-_Gegenverkehr,_StVO_1992.svg', licence: 'public domain' },
  },
  {
    id: 'road-traffic-lights', kind: 'road', text: 'Das Schild „Achtung, Ampel“', paints: ['#c1121c', '#008754', '#f0ca00'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Zeichen_131_-_Lichtzeichenanlage,_StVO_1970.svg', licence: 'public domain' },
  },
  {
    id: 'road-speed-30', kind: 'road', text: 'Das Schild „Tempo 30“', paints: ['#c1121c', '#111111'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Zeichen_274-30_-_Zul%C3%A4ssige_H%C3%B6chstgeschwindigkeit,_StVO_2017.svg', licence: 'public domain' },
  },
  {
    id: 'road-zone-30', kind: 'road', text: 'Das Schild „Tempo-30-Zone“', paints: ['#111111', '#c1121c'],
    fact: { text: 'In einer Tempo-30-Zone gilt an den Kreuzungen normalerweise rechts vor links.', source: 'https://www.gesetze-im-internet.de/stvo_2013/__45.html' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:Zeichen_274.1_-_Beginn_einer_Tempo_30-Zone,_StVO_2013.svg', licence: 'public domain' },
  },
  {
    id: 'road-minimum-speed', kind: 'road', text: 'Das Schild „Mindestgeschwindigkeit 30“', paints: ['#154889'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Zeichen_275-30_-_Vorgeschriebene_Mindestgeschwindigkeit,_StVO_2017.svg', licence: 'public domain' },
  },
  {
    id: 'road-end-speed-30', kind: 'road', text: 'Das Schild „Ende von Tempo 30“', paints: ['#666666', '#111111'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Zeichen_278-30_-_Ende_der_zul%C3%A4ssigen_H%C3%B6chstgeschwindigkeit,_StVO_2017.svg', licence: 'public domain' },
  },
  {
    id: 'road-motorway-marker', kind: 'road', text: 'Die Bake 300 Meter vor der Autobahnausfahrt', paints: ['#154889'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Zeichen_450-52_-_Ank%C3%BCndigungsbake_dreistreifig_(300_m),_StVO_2013.svg', licence: 'public domain' },
  },
  {
    id: 'road-no-stopping', kind: 'road', text: 'Das Schild „Absolutes Halteverbot“', paints: ['#c1121c', '#154889'],
    from: { page: 'https://commons.wikimedia.org/wiki/File:Zeichen_283_-_Absolutes_Haltverbot,_StVO_2017.svg', licence: 'public domain' },
  },
  {
    id: 'road-no-parking', kind: 'road', text: 'Das Schild „Parkverbot“', paints: ['#154889', '#c1121c'],
    fact: { text: 'Wer länger als drei Minuten hält oder sein Auto verlässt, der parkt schon.', source: 'https://www.gesetze-im-internet.de/stvo_2013/__12.html' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:Zeichen_286_-_Eingeschr%C3%A4nktes_Halteverbot,_StVO_1970.svg', licence: 'public domain' },
  },
  {
    id: 'road-bus-stop', kind: 'road', text: 'Das Schild an der Bushaltestelle', paints: ['#008754', '#f0c900'],
    fact: { text: 'Bis zu 15 Meter vor und hinter diesem Schild darf man nicht parken.', source: 'https://www.gesetze-im-internet.de/stvo_2013/anlage_2.html' },
    from: { page: 'https://commons.wikimedia.org/wiki/File:Zeichen_224_-_Haltestelle,_StVO_2017.svg', licence: 'public domain' },
  },
];
