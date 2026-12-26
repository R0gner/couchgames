import type { AgeQuestion } from '../types';

/**
 * How old is this person? The page of the photo (origin) proves its date, `source` the date of birth. Pictures are scaled down, some are cropped.
 * era is when everybody talked about them, not when the photo was taken.
 */
export const ages: AgeQuestion[] = [
  {
    // Born 1954-07-17, photo 2023-05-16
    kind: 'age', id: 'age-merkel', era: 2010, text: 'Wie alt ist Angela Merkel auf diesem Foto?', name: 'Angela Merkel', answer: 68,
    fact: 'Sie ist in Hamburg geboren, in der DDR aufgewachsen und hat einen Doktor in Physik.',
    source: 'https://de.wikipedia.org/wiki/Angela_Merkel',
    picture: { file: 'age-merkel.webp', author: 'Raimond Spekking', license: 'CC BY-SA 4.0', origin: 'https://commons.wikimedia.org/wiki/File:Angela_Merkel_2023.jpg' },
  },
  {
    // Born 1929-05-04, photo 1966-09-16
    kind: 'age', id: 'age-hepburn', era: 1961, text: 'Wie alt ist Audrey Hepburn auf diesem Foto?', name: 'Audrey Hepburn', answer: 37,
    fact: 'Sie ist eine der wenigen, die Oscar, Emmy, Tony und Grammy gewonnen haben.',
    source: 'https://de.wikipedia.org/wiki/Audrey_Hepburn',
    picture: { file: 'age-hepburn.webp', author: 'Anefo', license: 'CC BY-SA 3.0 nl', origin: 'https://commons.wikimedia.org/wiki/File:Audrey_Hepburn_in_1966.jpg' },
  },
  {
    // Born 1961-08-04, photo 2012-12-06
    kind: 'age', id: 'age-obama', era: 2010, text: 'Wie alt ist Barack Obama auf diesem Foto?', name: 'Barack Obama', answer: 51,
    fact: 'Als Kind hieß er Barry und schrieb einen Schulaufsatz: „Ich möchte Präsident werden“.',
    source: 'https://de.wikipedia.org/wiki/Barack_Obama',
    picture: { file: 'age-obama.webp', author: 'Pete Souza / Weißes Haus', license: 'Public domain', origin: 'https://commons.wikimedia.org/wiki/File:President_Barack_Obama.jpg' },
  },
  {
    // Born 1967-11-22, photo 2026-09-09
    kind: 'age', id: 'age-becker', era: 1987, text: 'Wie alt ist Boris Becker auf diesem Foto?', name: 'Boris Becker', answer: 58,
    fact: 'Er gewann 49 Turniere im Einzel und 15 im Doppel.',
    source: 'https://de.wikipedia.org/wiki/Boris_Becker',
    picture: { file: 'age-becker.webp', author: 'Superbass', license: 'CC BY-SA 4.0', origin: 'https://commons.wikimedia.org/wiki/File:2026-09-09-Boris_Becker-Deutscher_Fernsehpreis_2026_-R_063425.jpg' },
  },
  {
    // Born 1935-01-08, photo 1970-12-21
    kind: 'age', id: 'age-elvis', era: 1960, text: 'Wie alt ist Elvis Presley auf diesem Foto?', name: 'Elvis Presley', answer: 35,
    fact: 'Als Soldat wohnte er in Bad Nauheim, zusammen mit seinem Vater und seiner Großmutter.',
    source: 'https://de.wikipedia.org/wiki/Elvis_Presley',
    picture: { file: 'age-elvis.webp', author: 'Ollie Atkins / Weißes Haus', license: 'Public domain', origin: 'https://commons.wikimedia.org/wiki/File:Elvis_Presley_1970.jpg' },
  },
  {
    // Born 1956-07-13, photo 2023-10-13
    kind: 'age', id: 'age-jauch', era: 2002, text: 'Wie alt ist Günther Jauch auf diesem Foto?', name: 'Günther Jauch', answer: 67,
    fact: '1998 fiel in Madrid ein Tor um. Er redete 76 Minuten, bis es losging, und bekam dafür einen Preis.',
    source: 'https://de.wikipedia.org/wiki/Günther_Jauch',
    picture: { file: 'age-jauch.webp', author: 'Stefan Brending (2eight)', license: 'CC BY-SA 3.0 de', origin: 'https://commons.wikimedia.org/wiki/File:2023_NDR-Talk-Show_-_Guenther_Jauch_-_by_2eight_-_9SC4547.jpg' },
  },
  {
    // Born 1930-04-03, photo 1996-05-15
    kind: 'age', id: 'age-kohl', era: 1988, text: 'Wie alt ist Helmut Kohl auf diesem Foto?', name: 'Helmut Kohl', answer: 66,
    fact: 'Er war 16 Jahre lang Bundeskanzler. Seine Strickjacke aus dem Kaukasus liegt heute im Museum.',
    source: 'https://de.wikipedia.org/wiki/Helmut_Kohl',
    picture: { file: 'age-kohl.webp', author: 'Christian Lambiotte', license: 'CC BY 4.0', origin: 'https://commons.wikimedia.org/wiki/File:Helmut_Kohl_(1996).jpg' },
  },
  {
    // Born 1918-12-23, photo 1977-04-28
    kind: 'age', id: 'age-schmidt', era: 1977, text: 'Wie alt ist Helmut Schmidt auf diesem Foto?', name: 'Helmut Schmidt', answer: 58,
    fact: 'Er spielte so gut Klavier, dass er mit berühmten Pianisten Mozart und Bach aufgenommen hat.',
    source: 'https://de.wikipedia.org/wiki/Helmut_Schmidt',
    picture: { file: 'age-schmidt.webp', author: 'Hans Schafgans', license: 'CC BY-SA 2.0', origin: 'https://commons.wikimedia.org/wiki/File:Bundeskanzler_Helmut_Schmidt.jpg' },
  },
  {
    // Born 1903-12-05, photo 1964-01-22
    kind: 'age', id: 'age-heesters', era: 1950, text: 'Wie alt ist Johannes Heesters auf diesem Foto?', name: 'Johannes Heesters', answer: 60,
    fact: 'Er stand 90 Jahre lang auf der Bühne und wurde 108 Jahre alt.',
    source: 'https://de.wikipedia.org/wiki/Johannes_Heesters',
    picture: { file: 'age-heesters.webp', author: 'Harry Pot / Anefo', license: 'CC BY-SA 3.0 nl', origin: 'https://commons.wikimedia.org/wiki/File:Johannes_Heesters_-_1964.jpg' },
  },
  {
    // Born 1967-06-16, photo 2019-08-14
    kind: 'age', id: 'age-klopp', era: 2015, text: 'Wie alt ist Jürgen Klopp auf diesem Foto?', name: 'Jürgen Klopp', answer: 52,
    fact: 'Seit August 2026 ist er Bundestrainer.',
    source: 'https://de.wikipedia.org/wiki/Jürgen_Klopp',
    picture: { file: 'age-klopp.webp', author: 'Mehdi Bolourian', license: 'CC BY 4.0', origin: 'https://commons.wikimedia.org/wiki/File:J%C3%BCrgen_Klopp,_Liverpool_vs._Chelsea,_UEFA_Super_Cup_2019-08-14_04.jpg' },
  },
  {
    // Born 1876-01-05, photo 1952 (the day is not known, this is his age on all but its first four days)
    kind: 'age', id: 'age-adenauer', era: 1955, text: 'Wie alt ist Konrad Adenauer auf diesem Foto?', name: 'Konrad Adenauer', answer: 76,
    fact: 'Er war auch Erfinder, zum Beispiel von einer Stopfkugel, die von innen leuchtet.',
    source: 'https://de.wikipedia.org/wiki/Konrad_Adenauer',
    picture: { file: 'age-adenauer.webp', author: 'Bundesarchiv, B 145 Bild-F005630-0005', license: 'CC BY-SA 3.0 de', origin: 'https://commons.wikimedia.org/wiki/File:Bundesarchiv_B_145_Bild-F005630-0005,_Konrad_Adenauer.jpg' },
  },
  {
    // Born 1948-11-14, photo 2026-04-28
    kind: 'age', id: 'age-charles', era: 1985, text: 'Wie alt ist König Charles III. auf diesem Foto?', name: 'König Charles III.', answer: 77,
    fact: 'Thronfolger wurde er mit drei Jahren, König erst mit 73.',
    source: 'https://de.wikipedia.org/wiki/Charles_III.',
    picture: { file: 'age-charles.webp', author: 'Daniel Torok / Weißes Haus', license: 'Public domain', origin: 'https://commons.wikimedia.org/wiki/File:P20260428DT-3982_(Charles_III).jpg' },
  },
  {
    // Born 1943-07-26, photo 2022-07-03
    kind: 'age', id: 'age-jagger', era: 1970, text: 'Wie alt ist Mick Jagger auf diesem Foto?', name: 'Mick Jagger', answer: 78,
    fact: 'Er hat acht Kinder und war einmal Student an der London School of Economics.',
    source: 'https://de.wikipedia.org/wiki/Mick_Jagger',
    picture: { file: 'age-jagger.webp', author: 'Raph_PH', license: 'CC BY 2.0', origin: 'https://commons.wikimedia.org/wiki/File:RStonesHydePark030722_(49_of_125)_(52193656268)_(cropped).jpg' },
  },
  {
    // Born 1930-08-05, photo 1969-07-01
    kind: 'age', id: 'age-armstrong', era: 1969, text: 'Wie alt ist Neil Armstrong auf diesem Foto?', name: 'Neil Armstrong', answer: 38,
    fact: 'Keine drei Wochen nach diesem Foto stand er als erster Mensch auf dem Mond.',
    source: 'https://de.wikipedia.org/wiki/Neil_Armstrong',
    picture: { file: 'age-armstrong.webp', author: 'NASA', license: 'Public domain', origin: 'https://commons.wikimedia.org/wiki/File:Neil_Armstrong_pose.jpg' },
  },
  {
    // Born 1927-04-16, photo 2010-06-10
    kind: 'age', id: 'age-benedikt', era: 2008, text: 'Wie alt ist Papst Benedikt XVI. auf diesem Foto?', name: 'Papst Benedikt XVI.', answer: 83,
    fact: 'Er spielte Klavier, am liebsten Mozart, und mochte seit seiner Kindheit Katzen.',
    source: 'https://de.wikipedia.org/wiki/Benedikt_XVI.',
    picture: { file: 'age-benedikt.webp', author: 'Mark Bray', license: 'CC BY 2.0', origin: 'https://commons.wikimedia.org/wiki/File:Giao_hoang_Bien_Duc_XVI,_Benedictus_XVI,_Benedict_XVI.jpg' },
  },
  {
    // Born 1936-12-17, photo 2014-08-17
    kind: 'age', id: 'age-franziskus', era: 2015, text: 'Wie alt ist Papst Franziskus auf diesem Foto?', name: 'Papst Franziskus', answer: 77,
    fact: 'Als junger Mann arbeitete er eine Zeit lang als Türsteher.',
    source: 'https://de.wikipedia.org/wiki/Franziskus_(Papst)',
    picture: { file: 'age-franziskus.webp', author: 'Korea.net / Jeon Han', license: 'CC BY-SA 2.0', origin: 'https://commons.wikimedia.org/wiki/File:Pope_Francis_Korea_Haemi_Castle_19.jpg' },
  },
  {
    // Born 1942-06-18, photo 2024-12-19
    kind: 'age', id: 'age-mccartney', era: 1966, text: 'Wie alt ist Paul McCartney auf diesem Foto?', name: 'Paul McCartney', answer: 82,
    fact: 'Er ist Linkshänder. Seine erste Gitarre musste er sich deshalb umbauen.',
    source: 'https://de.wikipedia.org/wiki/Paul_McCartney',
    picture: { file: 'age-mccartney.webp', author: 'Raph_PH', license: 'CC BY 2.0', origin: 'https://commons.wikimedia.org/wiki/File:McCartneyO2101224_p2_(23_of_191)_(cropped).jpg' },
  },
  {
    // Born 1944-09-17, photo 2024-02-26
    kind: 'age', id: 'age-messner', era: 1980, text: 'Wie alt ist Reinhold Messner auf diesem Foto?', name: 'Reinhold Messner', answer: 79,
    fact: 'Er stand als Erster auf allen 14 Achttausendern, immer ohne Sauerstoff aus der Flasche.',
    source: 'https://de.wikipedia.org/wiki/Reinhold_Messner',
    picture: { file: 'age-messner.webp', author: 'Superbass', license: 'CC BY-SA 4.0', origin: 'https://commons.wikimedia.org/wiki/File:2024-02-26-Reinhold_Messner-Hart_aber_fair-2532.jpg' },
  },
  {
    // Born 1950-05-18, photo 2024-10-19
    kind: 'age', id: 'age-gottschalk', era: 1992, text: 'Wie alt ist Thomas Gottschalk auf diesem Foto?', name: 'Thomas Gottschalk', answer: 74,
    fact: '„Wetten, dass..?“ hat er über 150-mal moderiert.',
    source: 'https://de.wikipedia.org/wiki/Thomas_Gottschalk',
    picture: { file: 'age-gottschalk.webp', author: 'Elena Ternovaja', license: 'CC BY-SA 3.0', origin: 'https://commons.wikimedia.org/wiki/File:Thomas_Gottschalk,_2024_cropped.jpg' },
  },
  {
    // Born 1939-11-26, photo 2009-04-08
    kind: 'age', id: 'age-turner', era: 1985, text: 'Wie alt ist Tina Turner auf diesem Foto?', name: 'Tina Turner', answer: 69,
    fact: 'Eigentlich hieß sie Anna Mae Bullock. 2013 wurde sie Schweizerin.',
    source: 'https://de.wikipedia.org/wiki/Tina_Turner',
    picture: { file: 'age-turner.webp', author: 'Philip Spittle', license: 'CC BY 2.0', origin: 'https://commons.wikimedia.org/wiki/File:Tina_Turner_50th_Anniversary_Tour.jpg' },
  },
  {
    // Born 1934-09-30, photo 2012-04-21
    kind: 'age', id: 'age-juergens', era: 1975, text: 'Wie alt ist Udo Jürgens auf diesem Foto?', name: 'Udo Jürgens', answer: 77,
    fact: 'Sein weißer Bademantel wurde später versteigert: für 26.400 Euro.',
    source: 'https://de.wikipedia.org/wiki/Udo_Jürgens',
    picture: { file: 'age-juergens.webp', author: 'Manfred Werner (Tsui)', license: 'CC BY-SA 3.0', origin: 'https://commons.wikimedia.org/wiki/File:ROMY_2012_41_Udo_J%C3%BCrgens.jpg' },
  },
  {
    // Born 1946-05-17, photo 2014-04-28
    kind: 'age', id: 'age-lindenberg', era: 1983, text: 'Wie alt ist Udo Lindenberg auf diesem Foto?', name: 'Udo Lindenberg', answer: 67,
    fact: 'Erich Honecker schenkte er 1987 eine Lederjacke. Zurück bekam er eine Schalmei.',
    source: 'https://de.wikipedia.org/wiki/Udo_Lindenberg',
    picture: { file: 'age-lindenberg.webp', author: 'Raimond Spekking', license: 'CC BY-SA 4.0', origin: 'https://commons.wikimedia.org/wiki/File:Pressekonferenz_Aktion_Birlikte_-_Zusammenstehen-8395.jpg' },
  },
  {
    // Born 1936-11-05, photo 1966-03-22
    kind: 'age', id: 'age-seeler', era: 1965, text: 'Wie alt ist Uwe Seeler auf diesem Foto?', name: 'Uwe Seeler', answer: 29,
    fact: 'Inter Mailand bot 1961 für ihn 1,2 Millionen Mark. Er blieb lieber in Hamburg.',
    source: 'https://de.wikipedia.org/wiki/Uwe_Seeler',
    picture: { file: 'age-seeler.webp', author: 'Joop van Bilsen / Anefo', license: 'CC0', origin: 'https://commons.wikimedia.org/wiki/File:Uwe_Seeler_1966_(cropped).jpg' },
  },
];
