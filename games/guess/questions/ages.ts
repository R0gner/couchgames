import type { AgeQuestion } from '../types';

/**
 * How old is this person? The page of the photo (origin) proves its date, `source` the date of birth. Pictures are scaled down, some are cropped.
 * era is when everybody talked about them, not when the photo was taken.
 */
export const ages: AgeQuestion[] = [
  {
    // Born 1954-07-17, photo 2023-05-16
    kind: 'age', id: 'age-merkel', about: 'person-merkel', era: 2010, text: 'Wie alt ist Angela Merkel auf diesem Foto?', name: 'Angela Merkel', answer: 68,
    fact: 'Sie ist in Hamburg geboren, in der DDR aufgewachsen und hat einen Doktor in Physik.',
    source: 'https://de.wikipedia.org/wiki/Angela_Merkel',
    picture: { file: 'age-merkel.webp', author: 'Raimond Spekking', license: 'CC BY-SA 4.0', origin: 'https://commons.wikimedia.org/wiki/File:Angela_Merkel_2023.jpg' },
  },
  {
    // Born 1929-05-04, photo 1966-09-16
    kind: 'age', id: 'age-hepburn', about: 'person-hepburn', era: 1961, text: 'Wie alt ist Audrey Hepburn auf diesem Foto?', name: 'Audrey Hepburn', answer: 37,
    fact: 'Sie ist eine der wenigen, die Oscar, Emmy, Tony und Grammy gewonnen haben.',
    source: 'https://de.wikipedia.org/wiki/Audrey_Hepburn',
    picture: { file: 'age-hepburn.webp', author: 'Anefo', license: 'CC BY-SA 3.0 nl', origin: 'https://commons.wikimedia.org/wiki/File:Audrey_Hepburn_in_1966.jpg' },
  },
  {
    // Born 1961-08-04, photo 2012-12-06
    kind: 'age', id: 'age-obama', about: 'person-obama', era: 2010, text: 'Wie alt ist Barack Obama auf diesem Foto?', name: 'Barack Obama', answer: 51,
    fact: 'Als Kind hieß er Barry und schrieb einen Schulaufsatz: „Ich möchte Präsident werden“.',
    source: 'https://de.wikipedia.org/wiki/Barack_Obama',
    picture: { file: 'age-obama.webp', author: 'Pete Souza / Weißes Haus', license: 'Public domain', origin: 'https://commons.wikimedia.org/wiki/File:President_Barack_Obama.jpg' },
  },
  {
    // Born 1967-11-22, photo 2026-09-09
    kind: 'age', id: 'age-becker', about: 'person-becker', era: 1987, text: 'Wie alt ist Boris Becker auf diesem Foto?', name: 'Boris Becker', answer: 58,
    fact: 'Er gewann 49 Turniere im Einzel und 15 im Doppel.',
    source: 'https://de.wikipedia.org/wiki/Boris_Becker',
    picture: { file: 'age-becker.webp', author: 'Superbass', license: 'CC BY-SA 4.0', origin: 'https://commons.wikimedia.org/wiki/File:2026-09-09-Boris_Becker-Deutscher_Fernsehpreis_2026_-R_063425.jpg' },
  },
  {
    // Born 1935-01-08, photo 1970-12-21
    kind: 'age', id: 'age-elvis', about: 'person-elvis', era: 1960, text: 'Wie alt ist Elvis Presley auf diesem Foto?', name: 'Elvis Presley', answer: 35,
    fact: 'Als Soldat wohnte er in Bad Nauheim, zusammen mit seinem Vater und seiner Großmutter.',
    source: 'https://de.wikipedia.org/wiki/Elvis_Presley',
    picture: { file: 'age-elvis.webp', author: 'Ollie Atkins / Weißes Haus', license: 'Public domain', origin: 'https://commons.wikimedia.org/wiki/File:Elvis_Presley_1970.jpg' },
  },
  {
    // Born 1956-07-13, photo 2023-10-13
    kind: 'age', id: 'age-jauch', about: 'person-jauch', era: 2002, text: 'Wie alt ist Günther Jauch auf diesem Foto?', name: 'Günther Jauch', answer: 67,
    fact: '1998 fiel in Madrid ein Tor um. Er redete 76 Minuten, bis es losging, und bekam dafür einen Preis.',
    source: 'https://de.wikipedia.org/wiki/Günther_Jauch',
    picture: { file: 'age-jauch.webp', author: 'Stefan Brending (2eight)', license: 'CC BY-SA 3.0 de', origin: 'https://commons.wikimedia.org/wiki/File:2023_NDR-Talk-Show_-_Guenther_Jauch_-_by_2eight_-_9SC4547.jpg' },
  },
  {
    // Born 1930-04-03, photo 1996-05-15
    kind: 'age', id: 'age-kohl', about: 'person-kohl', era: 1988, text: 'Wie alt ist Helmut Kohl auf diesem Foto?', name: 'Helmut Kohl', answer: 66,
    fact: 'Er war 16 Jahre lang Bundeskanzler. Seine Strickjacke aus dem Kaukasus liegt heute im Museum.',
    source: 'https://de.wikipedia.org/wiki/Helmut_Kohl',
    picture: { file: 'age-kohl.webp', author: 'Christian Lambiotte', license: 'CC BY 4.0', origin: 'https://commons.wikimedia.org/wiki/File:Helmut_Kohl_(1996).jpg' },
  },
  {
    // Born 1918-12-23, photo 1977-04-28
    kind: 'age', id: 'age-schmidt', about: 'person-schmidt', era: 1977, text: 'Wie alt ist Helmut Schmidt auf diesem Foto?', name: 'Helmut Schmidt', answer: 58,
    fact: 'Er spielte so gut Klavier, dass er mit berühmten Pianisten Mozart und Bach aufgenommen hat.',
    source: 'https://de.wikipedia.org/wiki/Helmut_Schmidt',
    picture: { file: 'age-schmidt.webp', author: 'Hans Schafgans', license: 'CC BY-SA 2.0', origin: 'https://commons.wikimedia.org/wiki/File:Bundeskanzler_Helmut_Schmidt.jpg' },
  },
  {
    // Born 1903-12-05, photo 1964-01-22
    kind: 'age', id: 'age-heesters', about: 'person-heesters', era: 1950, text: 'Wie alt ist Johannes Heesters auf diesem Foto?', name: 'Johannes Heesters', answer: 60,
    fact: 'Er stand 90 Jahre lang auf der Bühne und wurde 108 Jahre alt.',
    source: 'https://de.wikipedia.org/wiki/Johannes_Heesters',
    picture: { file: 'age-heesters.webp', author: 'Harry Pot / Anefo', license: 'CC BY-SA 3.0 nl', origin: 'https://commons.wikimedia.org/wiki/File:Johannes_Heesters_-_1964.jpg' },
  },
  {
    // Born 1967-06-16, photo 2019-08-14
    kind: 'age', id: 'age-klopp', about: 'person-klopp', era: 2015, text: 'Wie alt ist Jürgen Klopp auf diesem Foto?', name: 'Jürgen Klopp', answer: 52,
    fact: 'Seit August 2026 ist er Bundestrainer.',
    source: 'https://de.wikipedia.org/wiki/Jürgen_Klopp',
    picture: { file: 'age-klopp.webp', author: 'Mehdi Bolourian', license: 'CC BY 4.0', origin: 'https://commons.wikimedia.org/wiki/File:J%C3%BCrgen_Klopp,_Liverpool_vs._Chelsea,_UEFA_Super_Cup_2019-08-14_04.jpg' },
  },
  {
    // Born 1876-01-05, photo 1952 (the day is not known, this is his age on all but its first four days)
    kind: 'age', id: 'age-adenauer', about: 'person-adenauer', era: 1955, text: 'Wie alt ist Konrad Adenauer auf diesem Foto?', name: 'Konrad Adenauer', answer: 76,
    fact: 'Er war auch Erfinder, zum Beispiel von einer Stopfkugel, die von innen leuchtet.',
    source: 'https://de.wikipedia.org/wiki/Konrad_Adenauer',
    picture: { file: 'age-adenauer.webp', author: 'Bundesarchiv, B 145 Bild-F005630-0005', license: 'CC BY-SA 3.0 de', origin: 'https://commons.wikimedia.org/wiki/File:Bundesarchiv_B_145_Bild-F005630-0005,_Konrad_Adenauer.jpg' },
  },
  {
    // Born 1948-11-14, photo 2026-04-28
    kind: 'age', id: 'age-charles', about: 'person-charles', era: 1985, text: 'Wie alt ist König Charles III. auf diesem Foto?', name: 'König Charles III.', answer: 77,
    fact: 'Thronfolger wurde er mit drei Jahren, König erst mit 73.',
    source: 'https://de.wikipedia.org/wiki/Charles_III.',
    picture: { file: 'age-charles.webp', author: 'Daniel Torok / Weißes Haus', license: 'Public domain', origin: 'https://commons.wikimedia.org/wiki/File:P20260428DT-3982_(Charles_III).jpg' },
  },
  {
    // Born 1943-07-26, photo 2022-07-03
    kind: 'age', id: 'age-jagger', about: 'person-jagger', era: 1970, text: 'Wie alt ist Mick Jagger auf diesem Foto?', name: 'Mick Jagger', answer: 78,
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
    kind: 'age', id: 'age-benedikt', about: 'person-benedikt', era: 2008, text: 'Wie alt ist Papst Benedikt XVI. auf diesem Foto?', name: 'Papst Benedikt XVI.', answer: 83,
    fact: 'Er spielte Klavier, am liebsten Mozart, und mochte seit seiner Kindheit Katzen.',
    source: 'https://de.wikipedia.org/wiki/Benedikt_XVI.',
    picture: { file: 'age-benedikt.webp', author: 'Mark Bray', license: 'CC BY 2.0', origin: 'https://commons.wikimedia.org/wiki/File:Giao_hoang_Bien_Duc_XVI,_Benedictus_XVI,_Benedict_XVI.jpg' },
  },
  {
    // Born 1936-12-17, photo 2014-08-17
    kind: 'age', id: 'age-franziskus', about: 'person-franziskus', era: 2015, text: 'Wie alt ist Papst Franziskus auf diesem Foto?', name: 'Papst Franziskus', answer: 77,
    fact: 'Als junger Mann arbeitete er eine Zeit lang als Türsteher.',
    source: 'https://de.wikipedia.org/wiki/Franziskus_(Papst)',
    picture: { file: 'age-franziskus.webp', author: 'Korea.net / Jeon Han', license: 'CC BY-SA 2.0', origin: 'https://commons.wikimedia.org/wiki/File:Pope_Francis_Korea_Haemi_Castle_19.jpg' },
  },
  {
    // Born 1942-06-18, photo 2024-12-19
    kind: 'age', id: 'age-mccartney', about: 'person-mccartney', era: 1966, text: 'Wie alt ist Paul McCartney auf diesem Foto?', name: 'Paul McCartney', answer: 82,
    fact: 'Er ist Linkshänder. Seine erste Gitarre musste er sich deshalb umbauen.',
    source: 'https://de.wikipedia.org/wiki/Paul_McCartney',
    picture: { file: 'age-mccartney.webp', author: 'Raph_PH', license: 'CC BY 2.0', origin: 'https://commons.wikimedia.org/wiki/File:McCartneyO2101224_p2_(23_of_191)_(cropped).jpg' },
  },
  {
    // Born 1944-09-17, photo 2024-02-26
    kind: 'age', id: 'age-messner', about: 'person-messner', era: 1980, text: 'Wie alt ist Reinhold Messner auf diesem Foto?', name: 'Reinhold Messner', answer: 79,
    fact: 'Er stand als Erster auf allen 14 Achttausendern, immer ohne Sauerstoff aus der Flasche.',
    source: 'https://de.wikipedia.org/wiki/Reinhold_Messner',
    picture: { file: 'age-messner.webp', author: 'Superbass', license: 'CC BY-SA 4.0', origin: 'https://commons.wikimedia.org/wiki/File:2024-02-26-Reinhold_Messner-Hart_aber_fair-2532.jpg' },
  },
  {
    // Born 1950-05-18, photo 2024-10-19
    kind: 'age', id: 'age-gottschalk', about: 'person-gottschalk', era: 1992, text: 'Wie alt ist Thomas Gottschalk auf diesem Foto?', name: 'Thomas Gottschalk', answer: 74,
    fact: '„Wetten, dass..?“ hat er über 150-mal moderiert.',
    source: 'https://de.wikipedia.org/wiki/Thomas_Gottschalk',
    picture: { file: 'age-gottschalk.webp', author: 'Elena Ternovaja', license: 'CC BY-SA 3.0', origin: 'https://commons.wikimedia.org/wiki/File:Thomas_Gottschalk,_2024_cropped.jpg' },
  },
  {
    // Born 1939-11-26, photo 2009-04-08
    kind: 'age', id: 'age-turner', about: 'person-turner', era: 1985, text: 'Wie alt ist Tina Turner auf diesem Foto?', name: 'Tina Turner', answer: 69,
    fact: 'Eigentlich hieß sie Anna Mae Bullock. 2013 wurde sie Schweizerin.',
    source: 'https://de.wikipedia.org/wiki/Tina_Turner',
    picture: { file: 'age-turner.webp', author: 'Philip Spittle', license: 'CC BY 2.0', origin: 'https://commons.wikimedia.org/wiki/File:Tina_Turner_50th_Anniversary_Tour.jpg' },
  },
  {
    // Born 1934-09-30, photo 2012-04-21
    kind: 'age', id: 'age-juergens', about: 'person-juergens', era: 1975, text: 'Wie alt ist Udo Jürgens auf diesem Foto?', name: 'Udo Jürgens', answer: 77,
    fact: 'Sein weißer Bademantel wurde später versteigert: für 26.400 Euro.',
    source: 'https://de.wikipedia.org/wiki/Udo_Jürgens',
    picture: { file: 'age-juergens.webp', author: 'Manfred Werner (Tsui)', license: 'CC BY-SA 3.0', origin: 'https://commons.wikimedia.org/wiki/File:ROMY_2012_41_Udo_J%C3%BCrgens.jpg' },
  },
  {
    // Born 1946-05-17, photo 2014-04-28
    kind: 'age', id: 'age-lindenberg', about: 'person-lindenberg', era: 1983, text: 'Wie alt ist Udo Lindenberg auf diesem Foto?', name: 'Udo Lindenberg', answer: 67,
    fact: 'Erich Honecker schenkte er 1987 eine Lederjacke. Zurück bekam er eine Schalmei.',
    source: 'https://de.wikipedia.org/wiki/Udo_Lindenberg',
    picture: { file: 'age-lindenberg.webp', author: 'Raimond Spekking', license: 'CC BY-SA 4.0', origin: 'https://commons.wikimedia.org/wiki/File:Pressekonferenz_Aktion_Birlikte_-_Zusammenstehen-8395.jpg' },
  },
  {
    // Born 1936-11-05, photo 1966-03-22
    kind: 'age', id: 'age-seeler', about: 'person-seeler', era: 1965, text: 'Wie alt ist Uwe Seeler auf diesem Foto?', name: 'Uwe Seeler', answer: 29,
    fact: 'Inter Mailand bot 1961 für ihn 1,2 Millionen Mark. Er blieb lieber in Hamburg.',
    source: 'https://de.wikipedia.org/wiki/Uwe_Seeler',
    picture: { file: 'age-seeler.webp', author: 'Joop van Bilsen / Anefo', license: 'CC0', origin: 'https://commons.wikimedia.org/wiki/File:Uwe_Seeler_1966_(cropped).jpg' },
  },
  // Young ones, and ages that surprise
  {
    // Born 1879-03-14, photo 1882, published as “at the age of three” (the day is not known, this is his age from 14 March on)
    kind: 'age', id: 'age-einstein', about: 'person-einstein', era: 1930, text: 'Wie alt ist Albert Einstein auf diesem Foto?', name: 'Albert Einstein', answer: 3,
    fact: 'Erst ungefähr in diesem Alter fing er an zu sprechen, und auch dann nur zögerlich.',
    source: 'https://de.wikipedia.org/wiki/Albert_Einstein',
    picture: { file: 'age-einstein.webp', author: 'Unbekannt', license: 'Public domain', origin: 'https://commons.wikimedia.org/wiki/File:Albert_Einstein_age_3.jpg' },
  },
  {
    // Born 1967-04-27, photo 1973-12-23
    kind: 'age', id: 'age-willem', about: 'person-willem', era: 2002, text: 'Wie alt ist König Willem-Alexander der Niederlande auf diesem Foto?', name: 'König Willem-Alexander', answer: 6,
    fact: 'In der Tasse ist heißer Kakao. Es war Weihnachtsfeier in einem Dorf in den Niederlanden.',
    source: 'https://de.wikipedia.org/wiki/Willem-Alexander',
    picture: { file: 'age-willem.webp', author: 'Anefo / Nationaal Archief', license: 'CC0', origin: 'https://commons.wikimedia.org/wiki/File:Prins_Willem-Alexander_drinkt_een_kopje_chocolade_tijdens_het_jaarlijkse_kerstfe,_Bestanddeelnr_004-0191.jpg' },
  },
  {
    // Born 1980-08-26, photo at the Emmy Awards of 1991-08-25
    kind: 'age', id: 'age-culkin', about: 'person-culkin', era: 1991, text: 'Wie alt ist Macaulay Culkin auf diesem Foto?', name: 'Macaulay Culkin', answer: 10,
    fact: 'Gleich am nächsten Tag wurde er elf. Da kannte ihn schon die ganze Welt als „Kevin – Allein zu Haus“.',
    source: 'https://de.wikipedia.org/wiki/Macaulay_Culkin',
    picture: { file: 'age-culkin.webp', author: 'Alan Light', license: 'CC BY 2.0', origin: 'https://commons.wikimedia.org/wiki/File:Macaulay_Culkin_(2076597658).jpg' },
  },
  {
    // Born 1978-04-05, photo 1989-07-30, its caption says her age as well
    kind: 'age', id: 'age-almsick', about: 'person-almsick', era: 1993, text: 'Wie alt ist Franziska van Almsick auf diesem Foto?', name: 'Franziska van Almsick', answer: 11,
    fact: 'Drei Jahre später gewann sie bei den Olympischen Spielen in Barcelona zweimal Silber und zweimal Bronze.',
    source: 'https://de.wikipedia.org/wiki/Franziska_van_Almsick',
    picture: { file: 'age-almsick.webp', author: 'Bundesarchiv, Bild 183-1989-0730-002 / Klaus Oberst', license: 'CC BY-SA 3.0 de', origin: 'https://commons.wikimedia.org/wiki/File:Bundesarchiv_Bild_183-1989-0730-002,_J%C3%B6rg_Hoffmann_und_Franziska_van_Almsick_mit_Medaillen.jpg' },
  },
  {
    // Born 1955-08-12, photo 1970-02-27
    kind: 'age', id: 'age-heintje', about: 'person-heintje', era: 1969, text: 'Wie alt ist Heintje auf diesem Foto?', name: 'Heintje', answer: 14,
    fact: 'Sein Lied „Mama“ war 1968 die meistverkaufte Single in ganz Deutschland.',
    source: 'https://de.wikipedia.org/wiki/Heintje',
    picture: { file: 'age-heintje.webp', author: 'Anefo / Nationaal Archief', license: 'CC BY-SA 3.0 nl', origin: 'https://commons.wikimedia.org/wiki/File:Grand_Gala_du_Disque_Populaire_1970_-_Heintje_4.jpg' },
  },
  {
    // Born 1965-12-03, photo 1981-11-20, its caption says her age as well
    kind: 'age', id: 'age-witt', about: 'person-witt', era: 1988, text: 'Wie alt ist Katarina Witt auf diesem Foto?', name: 'Katarina Witt', answer: 15,
    fact: 'Bei diesem Wettbewerb lag sie in Führung. Später wurde sie zweimal Olympiasiegerin.',
    source: 'https://de.wikipedia.org/wiki/Katarina_Witt',
    picture: { file: 'age-witt.webp', author: 'Bundesarchiv, Bild 183-Z1121-014 / Wolfgang Thieme', license: 'CC BY-SA 3.0 de', origin: 'https://commons.wikimedia.org/wiki/File:Bundesarchiv_Bild_183-Z1121-014,_Katarina_Witt.jpg' },
  },
  {
    // Born 2007-07-13, photo 2025-09-04
    kind: 'age', id: 'age-yamal', about: 'person-yamal', era: 2024, text: 'Wie alt ist Lamine Yamal auf diesem Foto?', name: 'Lamine Yamal', answer: 18,
    fact: 'In der spanischen Nationalmannschaft spielte er zum ersten Mal mit 16. Er schoss gleich ein Tor.',
    source: 'https://de.wikipedia.org/wiki/Lamine_Yamal',
    picture: { file: 'age-yamal.webp', author: 'Biso', license: 'CC BY 4.0', origin: 'https://commons.wikimedia.org/wiki/File:Lamine_Yamal_in_2025_(cropped).jpg' },
  },
  {
    // Born 1991-05-23, photo 2010-05-30
    kind: 'age', id: 'age-lena', about: 'person-lena', era: 2010, text: 'Wie alt ist Lena Meyer-Landrut auf diesem Foto?', name: 'Lena Meyer-Landrut', answer: 19,
    fact: 'Gerade hatte sie den Eurovision Song Contest gewonnen. Erst danach machte sie in Hannover Abitur.',
    source: 'https://de.wikipedia.org/wiki/Lena_Meyer-Landrut',
    picture: { file: 'age-lena.webp', author: 'Daniel Kruczynski', license: 'CC BY-SA 2.0', origin: 'https://commons.wikimedia.org/wiki/File:Lena_Meyer-Landrut_at_PC_after_2010_Eurovision.jpg' },
  },
  {
    // Born 1874-11-30, photo 1895 (the day is not known, this is his age on all but its last month)
    kind: 'age', id: 'age-churchill', about: 'person-churchill', era: 1942, text: 'Wie alt ist Winston Churchill auf diesem Foto?', name: 'Winston Churchill', answer: 20,
    fact: 'Auf der Militärschule hatte er am Reiten die größte Freude.',
    source: 'https://de.wikipedia.org/wiki/Winston_Churchill',
    picture: { file: 'age-churchill.webp', author: 'Unbekannt / Imperial War Museums', license: 'Public domain', origin: 'https://commons.wikimedia.org/wiki/File:Winston_Churchill_1874_-_1965_ZZZ5426F.jpg' },
  },
  {
    // Born 1942-06-18, photo 1964-06-05
    kind: 'age', id: 'age-mccartney-jung', about: 'person-mccartney', era: 1966, text: 'Wie alt ist Paul McCartney auf diesem Foto?', name: 'Paul McCartney', answer: 21,
    fact: 'Als Junge wollte er im Chor der Kathedrale von Liverpool singen. Er wurde abgelehnt.',
    source: 'https://de.wikipedia.org/wiki/Paul_McCartney',
    picture: { file: 'age-mccartney-jung.webp', author: 'Eric Koch / Anefo', license: 'CC0', origin: 'https://commons.wikimedia.org/wiki/File:Paul_McCartney_(cropped_and_edited).jpg' },
  },
  {
    // Born 1940-10-09, photo 1964-02-08
    kind: 'age', id: 'age-lennon', about: 'person-lennon', era: 1966, text: 'Wie alt ist John Lennon auf diesem Foto?', name: 'John Lennon', answer: 23,
    fact: 'Mit zweitem Namen hieß er Winston, nach Winston Churchill.',
    source: 'https://de.wikipedia.org/wiki/John_Lennon',
    picture: { file: 'age-lennon.webp', author: 'Bernard Gotfryd', license: 'Public domain', origin: 'https://commons.wikimedia.org/wiki/File:John_Lennon_at_the_Ed_Sullivan_Show_in_1964_(cropped).jpg' },
  },
  {
    // Born 1961-07-01, photo 1985-11-09
    kind: 'age', id: 'age-diana', about: 'person-diana', era: 1987, text: 'Wie alt ist Prinzessin Diana auf diesem Foto?', name: 'Prinzessin Diana', answer: 24,
    fact: 'Vor ihrer Hochzeit arbeitete sie als Erzieherin in einem Kindergarten in London.',
    source: 'https://de.wikipedia.org/wiki/Diana,_Princess_of_Wales',
    picture: { file: 'age-diana.webp', author: 'White House Photographic Office', license: 'Public domain', origin: 'https://commons.wikimedia.org/wiki/File:President_Ronald_Reagan_and_Nancy_Reagan_Have_Tea_with_Prince_Charles_and_Princess_Diana_in_The_White_House_Residence_-_DPLA_-_96b26fb28461f9e51d44cff20d2b6990.jpg' },
  },
  {
    // Born 1958-08-29, photo 1984-07-08
    kind: 'age', id: 'age-jackson', about: 'person-jackson', era: 1984, text: 'Wie alt ist Michael Jackson auf diesem Foto?', name: 'Michael Jackson', answer: 25,
    fact: 'Ein paar Monate vorher hatte er acht Grammys auf einmal gewonnen.',
    source: 'https://de.wikipedia.org/wiki/Michael_Jackson',
    picture: { file: 'age-jackson.webp', author: 'Larry Davis / Los Angeles Times', license: 'CC BY 4.0', origin: 'https://commons.wikimedia.org/wiki/File:Michael_Jackson,_Victory_Tour,_Arrowhead_Stadium,_1984.jpg' },
  },
  {
    // Born 1969-01-03, photo 2010-06-13
    kind: 'age', id: 'age-schumacher', about: 'person-schumacher', era: 2002, text: 'Wie alt ist Michael Schumacher auf diesem Foto?', name: 'Michael Schumacher', answer: 41,
    fact: 'Er ist gelernter Kfz-Mechaniker. 1989 bestand er die Gesellenprüfung.',
    source: 'https://de.wikipedia.org/wiki/Michael_Schumacher',
    picture: { file: 'age-schumacher.webp', author: 'Mark McArdle', license: 'CC BY-SA 2.0', origin: 'https://commons.wikimedia.org/wiki/File:Michael_Schumacher_Kanada_2010.jpg' },
  },
  {
    // Born 1917-05-29, photo 1963-07-11
    kind: 'age', id: 'age-kennedy', about: 'person-kennedy', era: 1962, text: 'Wie alt ist John F. Kennedy auf diesem Foto?', name: 'John F. Kennedy', answer: 46,
    fact: 'Mit 43 war er der jüngste Präsident, der je in den USA gewählt wurde.',
    source: 'https://de.wikipedia.org/wiki/John_F._Kennedy',
    picture: { file: 'age-kennedy.webp', author: 'Cecil Stoughton / Weißes Haus', license: 'Public domain', origin: 'https://commons.wikimedia.org/wiki/File:John_F._Kennedy,_White_House_color_photo_portrait.jpg' },
  },
  {
    // Born 1913-12-18, photo 1961-03-13
    kind: 'age', id: 'age-brandt', about: 'person-brandt', era: 1970, text: 'Wie alt ist Willy Brandt auf diesem Foto?', name: 'Willy Brandt', answer: 47,
    fact: 'Eigentlich hieß er Herbert Frahm. „Willy Brandt“ nannte er sich als junger Mann im Widerstand.',
    source: 'https://de.wikipedia.org/wiki/Willy_Brandt',
    picture: { file: 'age-brandt.webp', author: 'Marion S. Trikosko', license: 'Public domain', origin: 'https://commons.wikimedia.org/wiki/File:John_F._Kennedy_meeting_with_Willy_Brandt,_March_13,_1961.jpg' },
  },
  {
    // Born 1930-09-08, photo September or October 2012
    kind: 'age', id: 'age-adorf', about: 'person-adorf', era: 1993, text: 'Wie alt ist Mario Adorf auf diesem Foto?', name: 'Mario Adorf', answer: 82,
    fact: 'Als Student in Mainz war er in der Boxstaffel und stand nebenbei auf der Studentenbühne.',
    source: 'https://de.wikipedia.org/wiki/Mario_Adorf',
    picture: { file: 'age-adorf.webp', author: 'Frank Schulenburg', license: 'CC BY-SA 3.0', origin: 'https://commons.wikimedia.org/wiki/File:Mario_Adorf_at_Berlin_and_Beyond_Film_Festival,_San_Francisco_(2012).jpg' },
  },
  {
    // Born 1926-05-08, photo 2019-11-28
    kind: 'age', id: 'age-attenborough', about: 'person-attenborough', era: 1990, text: 'Wie alt ist der Tierfilmer David Attenborough auf diesem Foto?', name: 'David Attenborough', answer: 93,
    fact: '1950 bewarb er sich bei der BBC beim Radio. Er wurde abgelehnt, und so kam er zum Fernsehen.',
    source: 'https://de.wikipedia.org/wiki/David_Attenborough',
    picture: { file: 'age-attenborough.webp', author: 'Nick.Thirteen', license: 'CC BY-SA 4.0', origin: 'https://commons.wikimedia.org/wiki/File:LI_Awards_2019_270_N762.jpg' },
  },
  {
    // Born 1926-04-21, photo 2022-06-05
    kind: 'age', id: 'age-elisabeth', about: 'person-elisabeth', era: 1990, text: 'Wie alt ist Königin Elisabeth II. auf diesem Foto?', name: 'Königin Elisabeth II.', answer: 96,
    fact: 'Ihren ersten Corgi bekam sie 1933. Allein als Königin hatte sie mehr als 30 davon.',
    source: 'https://de.wikipedia.org/wiki/Elisabeth_II.',
    picture: { file: 'age-elisabeth.webp', author: 'Andrew Parsons / Number 10', license: 'CC BY 2.0', origin: 'https://commons.wikimedia.org/wiki/File:Queen_Elizabeth_II_Platinum_Jubilee_2022_-_Platinum_Pageant_(52123563502)_(cropped).jpg' },
  },
];
