import type { AgeQuestion, WhoQuestion } from '../types';

/**
 * Well-known people, by name and by age. The page of the photo (origin) proves its date, `source` the date of birth and what is told about them.
 * Pictures are scaled down and cropped. The names of the files say nothing, because phones can see them.
 * era is when everybody talked about them, not when the photo was taken.
 */

// Asked twice, once for the name and once for the age. `about` keeps the two out of the same game.
const arnoldPicture = { file: 'people-a-01.webp', author: 'Governo do Estado de São Paulo', license: 'CC BY 2.0', origin: 'https://commons.wikimedia.org/wiki/File:Arnold_Schwarzenegger_(33730956438)_(cropped).jpg' };
const ottoPicture = { file: 'people-a-08.webp', author: 'Harald Bischoff', license: 'CC BY 3.0', origin: 'https://commons.wikimedia.org/wiki/File:OttoWaalkes_7343.JPG' };
const gretaPicture = { file: 'people-a-09.webp', author: 'Anders Hellberg', license: 'CC BY-SA 4.0', origin: 'https://commons.wikimedia.org/wiki/File:Greta_Thunberg_01_(cropped).jpg' };
const beckenbauerPicture = { file: 'people-a-14.webp', author: 'Bert Verhoeff / Anefo', license: 'CC BY-SA 3.0 nl', origin: 'https://commons.wikimedia.org/wiki/File:Muller,_Beckenbauer_en_trainer_Schon_1974.jpg' };
const bieberPicture = { file: 'people-a-25.webp', author: 'Daniel Ogren', license: 'CC BY 2.0', origin: 'https://commons.wikimedia.org/wiki/File:Justin_Bieber_at_Easter_Egg_roll_-_crop.jpg' };
const fridaPicture = { file: 'people-a-28.webp', author: 'Guillermo Kahlo', license: 'Public domain', origin: 'https://commons.wikimedia.org/wiki/File:Guillermo_Kahlo_-_Frida_Kahlo,_June_15,_1919_-_Google_Art_Project_(restored).jpg' };
const teresaPicture = { file: 'people-a-39.webp', author: 'Willy Pragher / Staatsarchiv Freiburg', license: 'CC BY 4.0', origin: 'https://commons.wikimedia.org/wiki/File:Freiburg-_Mutter_Teresa_-_LABW_-_Staatsarchiv_Freiburg_W_134_Nr._111744a.jpeg' };
const mandelaPicture = { file: 'people-a-40.webp', author: 'South Africa The Good News', license: 'CC BY 2.0', origin: 'https://commons.wikimedia.org/wiki/File:Nelson_Mandela-2008_(edit).jpg' };
const knefPicture = { file: 'people-a-43.webp', author: 'Wim van Rossem / Anefo', license: 'CC0', origin: 'https://commons.wikimedia.org/wiki/File:Hildegard_Knef_treedt_op_Nicht_von_gestern_in_de_Philips_Schouwburg_te_Eindhov,_Bestanddeelnr_911-9780.jpg' };
const fdrPicture = { file: 'people-a-46.webp', author: 'Unbekannt', license: 'Public domain', origin: 'https://commons.wikimedia.org/wiki/File:Franklin-Roosevelt-1884.jpg' };

export const morePeople: WhoQuestion[] = [
  {
    kind: 'who', id: 'who-schwarzenegger', about: 'person-schwarzenegger', era: 1991, text: 'Welcher Muskelmann lächelt hier?', answer: 'Arnold Schwarzenegger',
    also: ['Schwarzenegger', 'Arnold', 'Arnie'],
    fact: 'April 2019 in São Paulo. Mit 20 Jahren wurde er der jüngste Mister Universum, den es je gab.',
    source: 'https://en.wikipedia.org/wiki/Arnold_Schwarzenegger',
    picture: arnoldPicture,
  },
  {
    kind: 'who', id: 'who-swift', about: 'person-swift', era: 2023, text: 'Welche Sängerin glitzert hier so blau?', answer: 'Taylor Swift',
    options: ['Miley Cyrus', 'Taylor Swift', 'Sabrina Carpenter', 'Ellie Goulding'],
    fact: 'März 2019, vor einer Preisverleihung. Ihre Großmutter war Opernsängerin, und ein Vorfahre kam aus Menslage bei Osnabrück.',
    source: 'https://de.wikipedia.org/wiki/Taylor_Swift',
    picture: { file: 'people-a-02.webp', author: 'Glenn Francis (Toglenn)', license: 'CC BY-SA 4.0', origin: 'https://commons.wikimedia.org/wiki/File:Taylor_Swift_2_-_2019_by_Glenn_Francis_(cropped)_horizontal.jpg' },
  },
  {
    // The napkin: https://www.bonhams.com/press_release/38298/
    kind: 'who', id: 'who-messi', about: 'person-messi', era: 2022, text: 'Welcher Fußballer ballt hier die Faust?', answer: 'Lionel Messi',
    also: ['Messi', 'Leo Messi', 'Lionel'],
    fact: 'WM 2018, gegen Nigeria. Sein erster Vertrag in Barcelona stand auf einer Serviette. Die wurde 2024 für fast eine Million Dollar verkauft.',
    source: 'https://de.wikipedia.org/wiki/Lionel_Messi',
    picture: { file: 'people-a-03.webp', author: 'Кирилл Венедиктов', license: 'CC BY-SA 3.0', origin: 'https://commons.wikimedia.org/wiki/File:Messi_vs_Nigeria_2018.jpg' },
  },
  {
    kind: 'who', id: 'who-nowitzki', about: 'person-nowitzki', era: 2011, text: 'Welcher deutsche Riese ist das?', answer: 'Dirk Nowitzki',
    also: ['Nowitzki', 'Dirk', 'Nowitzky', 'Novitzki'],
    fact: 'Dezember 2008. In Dallas ist heute eine Straße nach ihm benannt. Seine Mutter und seine Schwester spielten auch für Deutschland.',
    source: 'https://de.wikipedia.org/wiki/Dirk_Nowitzki',
    picture: { file: 'people-a-04.webp', author: 'Keith Allison', license: 'CC BY-SA 2.0', origin: 'https://commons.wikimedia.org/wiki/File:Dirk_Nowitzki_2_(cropped).jpg' },
  },
  {
    kind: 'who', id: 'who-klum', about: 'person-klum', era: 2006, text: 'Wer strahlt hier ganz in Gold?', answer: 'Heidi Klum',
    also: ['Klum', 'Heidi', 'Klumm'],
    fact: 'Cannes, Mai 2026. Mit 18 gewann sie in einer Show von Thomas Gottschalk gegen 25.000 andere einen Modelvertrag.',
    source: 'https://de.wikipedia.org/wiki/Heidi_Klum',
    picture: { file: 'people-a-05.webp', author: 'Gabriel Hutchinson', license: 'CC BY-SA 4.0', origin: 'https://commons.wikimedia.org/wiki/File:Heidi_Klum_at_the_2026_Cannes_Film_Festival.jpg' },
  },
  {
    kind: 'who', id: 'who-helene-fischer', about: 'person-helene-fischer', era: 2014, text: 'Welcher Schlagerstar singt hier?', answer: 'Helene Fischer',
    also: ['Fischer', 'Helene'],
    fact: 'September 2010. Sie ist in Krasnojarsk in Sibirien geboren und hat Musicaldarstellerin gelernt.',
    source: 'https://de.wikipedia.org/wiki/Helene_Fischer',
    picture: { file: 'people-a-06.webp', author: 'Fleyx24', license: 'CC BY-SA 3.0', origin: 'https://commons.wikimedia.org/wiki/File:Helene_Fischer_2010.jpg' },
  },
  {
    // The archive gives two dates for this photo, so the text says none
    kind: 'who', id: 'who-ali', about: 'person-ali', era: 1974, text: 'Welcher Boxer hört hier so genau zu?', answer: 'Muhammad Ali',
    also: ['Ali', 'Mohammed Ali', 'Cassius Clay', 'Clay'],
    fact: 'Mit 12 wurde ihm das Fahrrad gestohlen. Er wollte den Dieb verhauen und lernte boxen, bei einem Polizisten.',
    source: 'https://de.wikipedia.org/wiki/Muhammad_Ali',
    picture: { file: 'people-a-07.webp', author: 'Anefo', license: 'CC0', origin: 'https://commons.wikimedia.org/wiki/File:Bokser_Cassius_Clay_(USA_(1966)_(Mohammed_Ali),_Bestanddeelnr_924-3060.jpg' },
  },
  {
    kind: 'who', id: 'who-otto', about: 'person-otto', era: 1985, text: 'Wer steht hier mit der Gitarre?', answer: 'Otto Waalkes',
    also: ['Otto', 'Waalkes', 'Walkes'],
    fact: 'Juli 2010 bei München. Mit elf trat er zum ersten Mal auf, im Kaufhaus in Emden. Dafür gab es einen Gutschein über 30 Mark.',
    source: 'https://de.wikipedia.org/wiki/Otto_Waalkes',
    picture: ottoPicture,
  },
  {
    kind: 'who', id: 'who-thunberg', about: 'person-thunberg', era: 2019, text: 'Wer schaut hier so ernst?', answer: 'Greta Thunberg',
    also: ['Greta', 'Thunberg', 'Tunberg'],
    fact: 'Stockholm, August 2018. Da kannte sie noch kaum jemand. Ein Jahr später segelte sie über den Atlantik nach New York.',
    source: 'https://de.wikipedia.org/wiki/Greta_Thunberg',
    picture: gretaPicture,
  },
  {
    kind: 'who', id: 'who-madonna', about: 'person-madonna', era: 1990, text: 'Welcher Weltstar spielt hier Gitarre?', answer: 'Madonna',
    options: ['Sheryl Crow', 'Kylie Minogue', 'Madonna', 'Gwen Stefani'],
    fact: 'September 2015 in Philadelphia. Sie schreibt auch Kinderbücher, das erste heißt „Die englischen Rosen“.',
    source: 'https://de.wikipedia.org/wiki/Madonna_(Künstlerin)',
    picture: { file: 'people-a-10.webp', author: 'JD Urban', license: 'CC BY-SA 2.0', origin: 'https://commons.wikimedia.org/wiki/File:Madonna_-_Rebel_Heart_Tour_(21847382128)_(cropped)_(cropped).jpg' },
  },
  {
    kind: 'who', id: 'who-michelle-obama', about: 'person-michelle-obama', era: 2010, text: 'Wer steht hier im Weißen Haus?', answer: 'Michelle Obama',
    also: ['Michelle', 'Obama'],
    fact: 'Ihr offizielles Foto von 2009. Ihren Mann lernte sie in einer Kanzlei kennen. Er war der Praktikant, sie seine Mentorin.',
    source: 'https://de.wikipedia.org/wiki/Michelle_Obama',
    picture: { file: 'people-a-11.webp', author: 'Joyce N. Boghosian / Weißes Haus', license: 'Public domain', origin: 'https://commons.wikimedia.org/wiki/File:Michelle_Obama_official_portrait_(cropped).jpg' },
  },
  {
    // The date: the photographer’s own post, linked on the page of the photo, and its category. Bricklayer: https://en.wikipedia.org/wiki/Whoopi_Goldberg
    kind: 'who', id: 'who-goldberg', about: 'person-goldberg', era: 1992, text: 'Wer schaut hier über die Brille?', answer: 'Whoopi Goldberg',
    also: ['Goldberg', 'Whoopi', 'Whoopy', 'Wupi', 'Wupi Goldberg'],
    fact: 'New York, November 2008. Ihren Vornamen hat sie vom Furzkissen, das heißt auf Englisch „whoopee cushion“.',
    source: 'https://de.wikipedia.org/wiki/Whoopi_Goldberg',
    picture: { file: 'people-a-12.webp', author: 'David Shankbone', license: 'CC BY 2.0', origin: 'https://commons.wikimedia.org/wiki/File:Whoopi_Goldberg_by_David_Shankbone_(3026904000).jpg' },
  },
  {
    kind: 'who', id: 'who-graf', about: 'person-graf', era: 1988, text: 'Wer spielt hier auf dem Rasen?', answer: 'Steffi Graf',
    also: ['Graf', 'Steffi', 'Stefanie Graf'],
    fact: 'Wimbledon, Mai 2009. Da wurde das neue Dach ausprobiert. Tennis spielte sie zum ersten Mal mit drei Jahren.',
    source: 'https://de.wikipedia.org/wiki/Steffi_Graf',
    picture: { file: 'people-a-13.webp', author: 'Chris Eason', license: 'CC BY 2.0', origin: 'https://commons.wikimedia.org/wiki/File:Steffi_Graf_(Wimbledon_2009)_11.jpg' },
  },
  {
    kind: 'who', id: 'who-beckenbauer', about: 'person-beckenbauer', era: 1974, text: 'Wer lacht hier in der Mitte?', answer: 'Franz Beckenbauer',
    also: ['Beckenbauer', 'Kaiser Franz', 'Der Kaiser', 'Kaiser', 'Franz', 'Kaiser Franz Beckenbauer'],
    fact: 'Juli 1974, gerade sind sie Weltmeister geworden. Einen Beruf hatte er auch gelernt: Versicherungskaufmann.',
    source: 'https://de.wikipedia.org/wiki/Franz_Beckenbauer',
    picture: beckenbauerPicture,
  },
  {
    kind: 'who', id: 'who-atkinson', about: 'person-atkinson', era: 1995, text: 'Welcher Komiker guckt hier so streng?', answer: 'Rowan Atkinson',
    also: ['Atkinson', 'Mr. Bean', 'Mister Bean', 'Bean', 'Mr. Been'],
    fact: 'Sydney, September 2011. Er hat in Oxford Elektrotechnik studiert, und ein Asteroid ist nach ihm benannt.',
    source: 'https://de.wikipedia.org/wiki/Rowan_Atkinson',
    picture: { file: 'people-a-15.webp', author: 'Eva Rinaldi', license: 'CC BY-SA 2.0', origin: 'https://commons.wikimedia.org/wiki/File:Rowan_Atkinson_2011.jpg' },
  },
  {
    kind: 'who', id: 'who-gorbatschow', about: 'person-gorbatschow', era: 1989, text: 'Wer empfängt hier Besuch in Moskau?', answer: 'Michail Gorbatschow',
    also: ['Gorbatschow', 'Gorbi', 'Gorbatschov', 'Gorbachev'],
    fact: 'Dezember 1987. Später bekam er einen Grammy, für die Kinderplatte „Peter und der Wolf“, zusammen mit Sophia Loren.',
    source: 'https://de.wikipedia.org/wiki/Michail_Sergejewitsch_Gorbatschow',
    picture: { file: 'people-a-16.webp', author: 'Department of Foreign Affairs and Trade', license: 'CC BY 4.0', origin: 'https://commons.wikimedia.org/wiki/File:(14)_1987_Bob_Hawke,_Moscow,_meeting_with_Gorbachev_(cropped).jpg' },
  },
  {
    kind: 'who', id: 'who-mutter-teresa', about: 'person-mutter-teresa', era: 1985, text: 'Wer ist die Frau mit dem weißen Tuch?', answer: 'Mutter Teresa',
    also: ['Teresa', 'Mutter Theresa', 'Theresa', 'Teresa von Kalkutta'],
    fact: 'Freiburg, September 1978. Ein Jahr später bekam sie den Friedensnobelpreis. Vorher war sie lange Lehrerin in Kalkutta.',
    source: 'https://de.wikipedia.org/wiki/Mutter_Teresa',
    picture: teresaPicture,
  },
  {
    kind: 'who', id: 'who-mandela', about: 'person-mandela', era: 1994, text: 'Wer lächelt hier im goldenen Hemd?', answer: 'Nelson Mandela',
    also: ['Mandela', 'Madiba', 'Nelson'],
    fact: 'Johannesburg, Mai 2008. Als junger Mann boxte er im Schwergewicht. Sein Vorname Rolihlahla bedeutet „Unruhestifter“.',
    source: 'https://de.wikipedia.org/wiki/Nelson_Mandela',
    picture: mandelaPicture,
  },
  {
    kind: 'who', id: 'who-curie', about: 'person-curie', era: 1911, text: 'Wer schaut hier so entschlossen?', answer: 'Marie Curie',
    options: ['Rosa Luxemburg', 'Marie Curie', 'Maria Montessori', 'Käthe Kollwitz'],
    fact: 'Das war um 1895. Ihr Abitur hatte sie schon mit 15. Später bekam sie als erster Mensch zwei Nobelpreise.',
    source: 'https://de.wikipedia.org/wiki/Marie_Curie',
    picture: { file: 'people-a-41.webp', author: 'Unbekannt', license: 'Public domain', origin: 'https://commons.wikimedia.org/wiki/File:Marie_Sklodowska,_étudiante,_en_1895.jpg' },
  },
  {
    kind: 'who', id: 'who-christie', about: 'person-christie', era: 1935, text: 'Wer kommt hier mit Hut und Rose an?', answer: 'Agatha Christie',
    options: ['Margaret Rutherford', 'Agatha Christie', 'Enid Blyton', 'Queen Mum'],
    fact: 'Amsterdam, September 1964. Im Ersten Weltkrieg arbeitete sie in einer Apotheke. Da lernte sie viel über Gift, das half ihr bei den Krimis.',
    source: 'https://de.wikipedia.org/wiki/Agatha_Christie',
    picture: { file: 'people-a-42.webp', author: 'Joop van Bilsen / Anefo', license: 'CC0', origin: 'https://commons.wikimedia.org/wiki/File:Agatha_Christie_in_Nederland_(detectiveschrijfster),_bij_aankomst_op_Schiphol_me,_Bestanddeelnr_916-8895.jpg' },
  },
  {
    kind: 'who', id: 'who-knef', about: 'person-knef', era: 1965, text: 'Wer trägt hier den Hut aus Federn?', answer: 'Hildegard Knef',
    options: ['Nadja Tiller', 'Hildegard Knef', 'Maria Schell', 'Ruth Leuwerik'],
    fact: 'Januar 1961, im Theater in Eindhoven. Ella Fitzgerald nannte sie die „beste Sängerin ohne Stimme“.',
    source: 'https://de.wikipedia.org/wiki/Hildegard_Knef',
    picture: knefPicture,
  },
  {
    // A press photo of February 1950 from an archive in Turin, author unknown: PD-Italy, and in Germany 70 years after it came out
    kind: 'who', id: 'who-bud-spencer', about: 'person-bud-spencer', era: 1975, text: 'Welcher Filmstar schwimmt hier?', answer: 'Bud Spencer',
    options: ['Kirk Douglas', 'Marcello Mastroianni', 'Burt Lancaster', 'Bud Spencer'],
    fact: 'Das war 1950. Als erster Italiener schwamm er 100 Meter in weniger als einer Minute. Er war auch zweimal bei Olympia.',
    source: 'https://de.wikipedia.org/wiki/Bud_Spencer',
    picture: { file: 'people-a-44.webp', author: 'Unbekannt', license: 'Public domain', origin: 'https://commons.wikimedia.org/wiki/File:Carlo_Pedersoli_1950.jpg' },
  },
  {
    kind: 'who', id: 'who-gandhi', about: 'person-gandhi', era: 1945, text: 'Wer war dieser Anwalt mit der Mütze?', answer: 'Mahatma Gandhi',
    options: ['Kemal Atatürk', 'Jawaharlal Nehru', 'Mahatma Gandhi', 'Rabindranath Tagore'],
    fact: 'Johannesburg 1905, vor seiner Kanzlei. In Indien hatte er wenig Erfolg gehabt. In Südafrika begann sein Kampf ohne Gewalt.',
    source: 'https://de.wikipedia.org/wiki/Mohandas_Karamchand_Gandhi',
    picture: { file: 'people-a-45.webp', author: 'Unbekannt', license: 'Public domain', origin: 'https://commons.wikimedia.org/wiki/File:Gandhi_Johannesburg_1905.jpg' },
  },
  {
    // Dresses: https://en.wikipedia.org/wiki/Breeching_(boys)
    kind: 'who', id: 'who-roosevelt', about: 'person-roosevelt', era: 1940, text: 'Welcher Politiker war dieses Kind?', answer: 'Franklin D. Roosevelt',
    options: ['Winston Churchill', 'Franklin D. Roosevelt', 'Konrad Adenauer', 'Charles de Gaulle'],
    fact: 'Das war 1884. Kleine Jungen trugen damals Kleider. Er wurde Präsident der USA und dreimal wiedergewählt.',
    source: 'https://de.wikipedia.org/wiki/Franklin_D._Roosevelt',
    picture: fdrPicture,
  },
  {
    kind: 'who', id: 'who-silvia', about: 'person-silvia', era: 1976, text: 'Wer trägt hier das Diadem?', answer: 'Silvia von Schweden',
    options: ['Farah Diba', 'Caroline von Monaco', 'Silvia von Schweden', 'Sofia von Spanien'],
    fact: 'März 1977. Sie ist in Heidelberg geboren und war 1972 Hostess bei Olympia in München. Da lernte sie den König kennen.',
    source: 'https://de.wikipedia.org/wiki/Silvia_von_Schweden',
    picture: { file: 'people-a-17.webp', author: 'Koen Suyk / Anefo', license: 'CC0', origin: 'https://commons.wikimedia.org/wiki/File:Sylvia_Sammerlath_(Zweedse_Koningin),_koppen,_Bestanddeelnr_254-9863.jpg' },
  },
  {
    kind: 'who', id: 'who-valente', about: 'person-valente', era: 1956, text: 'Wer bekommt hier so viele Blumen?', answer: 'Caterina Valente',
    options: ['Romy Schneider', 'Caterina Valente', 'Lys Assia', 'Connie Francis'],
    fact: 'Amsterdam, November 1959. Mit fünf stand sie schon in der Zirkusmanege, später sang sie in neun Sprachen.',
    source: 'https://de.wikipedia.org/wiki/Caterina_Valente',
    picture: { file: 'people-a-18.webp', author: 'Harry Pot / Anefo', license: 'CC0', origin: 'https://commons.wikimedia.org/wiki/File:Aankomst_van_zangeres_Caterina_Valente_te_Amsterdam,_Bestanddeelnr_910-8376.jpg' },
  },
  {
    // The archive says Canada, but the family went home in August 1945, so the place is left out. Trixie Orange: https://en.wikipedia.org/wiki/Beatrix_of_the_Netherlands
    kind: 'who', id: 'who-beatrix', about: 'person-beatrix', era: 1980, text: 'Welche Prinzessin hilft hier im Haus?', answer: 'Beatrix der Niederlande',
    options: ['Margrethe von Dänemark', 'Sofia von Spanien', 'Beatrix der Niederlande', 'Paola von Belgien'],
    fact: 'Das war 1945. Im Krieg ging sie in Kanada zur Schule, dort hieß sie „Trixie Orange“. Später war sie 33 Jahre lang Königin.',
    source: 'https://de.wikipedia.org/wiki/Beatrix_(Niederlande)',
    picture: { file: 'people-a-19.webp', author: 'Anefo', license: 'CC0', origin: 'https://commons.wikimedia.org/wiki/File:Prinses_Beatrix_met_mattenklopper_en_deurmat,_Bestanddeelnr_935-3490.jpg' },
  },
  {
    kind: 'who', id: 'who-nina-hagen', about: 'person-nina-hagen', era: 1979, text: 'Wer steckt unter dieser Mähne?', answer: 'Nina Hagen',
    options: ['Nina Hagen', 'Cyndi Lauper', 'Kim Wilde', 'Debbie Harry'],
    fact: 'August 1981. Ihr Lied „Du hast den Farbfilm vergessen“ spielte die Bundeswehr zum Abschied von Angela Merkel.',
    source: 'https://de.wikipedia.org/wiki/Nina_Hagen',
    picture: { file: 'people-a-20.webp', author: 'Dirk Herbert', license: 'CC BY-SA 4.0', origin: 'https://commons.wikimedia.org/wiki/File:NINA_HAGEN_1981.jpg' },
  },
  {
    kind: 'who', id: 'who-reagan', about: 'person-reagan', era: 1981, text: 'Wer reitet hier neben der Queen?', answer: 'Ronald Reagan',
    options: ['Prinz Philip', 'Jimmy Carter', 'Ronald Reagan', 'George Bush'],
    fact: 'Windsor, Juni 1982. Sein erster Job war Rettungsschwimmer. Dann wurde er Schauspieler und mit 69 Präsident der USA.',
    source: 'https://en.wikipedia.org/wiki/Ronald_Reagan',
    picture: { file: 'people-a-22.webp', author: 'White House Photographic Office', license: 'Public domain', origin: 'https://commons.wikimedia.org/wiki/File:Photograph_of_President_Reagan_and_Queen_Elizabeth_II_Horseback_Riding_at_Windsor_Castle,_England_-_NARA_-_198530.jpg' },
  },
  {
    kind: 'who', id: 'who-kraus', about: 'person-kraus', era: 1958, text: 'Wer übt hier auf dem Bett Gitarre?', answer: 'Peter Kraus',
    options: ['Rex Gildo', 'Peter Kraus', 'Ted Herold', 'Freddy Quinn'],
    fact: 'Januar 1960. Man nannte ihn den „deutschen Elvis“. In vier Jahren verkaufte er über 12 Millionen Platten.',
    source: 'https://de.wikipedia.org/wiki/Peter_Kraus',
    picture: { file: 'people-a-23.webp', author: 'Jack Metzger / ETH-Bibliothek', license: 'CC BY-SA 4.0', origin: 'https://commons.wikimedia.org/wiki/File:Peter_Kraus_1960_(Com_L09-0018-0018).jpg' },
  },
  {
    kind: 'who', id: 'who-carrell', about: 'person-carrell', era: 1975, text: 'Welcher Showmaster singt hier?', answer: 'Rudi Carrell',
    options: ['Peter Alexander', 'Joachim Fuchsberger', 'Rudi Carrell', 'Harald Juhnke'],
    fact: 'Februar 1960. Er durfte zum Grand Prix nach London und wurde Vorletzter. Darüber machte er Witze, und so kam er ins Fernsehen.',
    source: 'https://de.wikipedia.org/wiki/Rudi_Carrell',
    picture: { file: 'people-a-24.webp', author: 'Harry Pot / Anefo', license: 'CC0', origin: 'https://commons.wikimedia.org/wiki/File:Finale_van_het_Nationaal_Songfestival_1960_in_Hilversum,_Rudy_Carrell,_Bestanddeelnr_911-0165.jpg' },
  },
  {
    kind: 'who', id: 'who-bieber', about: 'person-bieber', era: 2011, text: 'Wer ist dieser junge Sänger?', answer: 'Justin Bieber',
    options: ['Harry Styles', 'Zac Efron', 'Justin Bieber', 'Shawn Mendes'],
    fact: 'Ostern 2010 am Weißen Haus. Schlagzeug, Klavier, Gitarre und Trompete hat er sich selbst beigebracht.',
    source: 'https://de.wikipedia.org/wiki/Justin_Bieber',
    picture: bieberPicture,
  },
  {
    kind: 'who', id: 'who-wonder', about: 'person-wonder', era: 1976, text: 'Welcher Star sitzt hier am Klavier?', answer: 'Stevie Wonder',
    options: ['Ray Charles', 'Sammy Davis Jr.', 'Little Richard', 'Stevie Wonder'],
    fact: 'Oktober 1967, eine Probe fürs Fernsehen. Er half mit, dass Martin Luther Kings Geburtstag in den USA ein Feiertag wurde.',
    source: 'https://de.wikipedia.org/wiki/Stevie_Wonder',
    picture: { file: 'people-a-26.webp', author: 'Jack de Nijs / Anefo', license: 'CC0', origin: 'https://commons.wikimedia.org/wiki/File:Stevie_Wonder_1967_(1).jpg' },
  },
  {
    kind: 'who', id: 'who-kahlo', about: 'person-kahlo', era: 2002, text: 'Wer war dieses Mädchen mit der Schleife?', answer: 'Frida Kahlo',
    options: ['Édith Piaf', 'Frida Kahlo', 'Simone de Beauvoir', 'Hannah Arendt'],
    fact: 'Mexiko, 1919. Der Fotograf war ihr Vater. Er kam aus Pforzheim, und sie wurde später eine weltberühmte Malerin.',
    source: 'https://de.wikipedia.org/wiki/Frida_Kahlo',
    picture: fridaPicture,
  },
];

export const moreAges: AgeQuestion[] = [
  {
    // Born 1882-01-30, photo 1884 (the day is not known, this is his age on all but its first 29 days)
    kind: 'age', id: 'age-roosevelt', about: 'person-roosevelt', era: 1940, text: 'Wie alt ist der spätere US-Präsident Franklin D. Roosevelt auf diesem Foto?', name: 'Franklin D. Roosevelt', answer: 2,
    fact: 'Das war 1884. Mit neun ging er kurz in Bad Nauheim zur Schule. Sonst hatte er bis 14 nur Privatlehrer.',
    source: 'https://de.wikipedia.org/wiki/Franklin_D._Roosevelt',
    picture: fdrPicture,
  },
  {
    // Born 1950-04-05, photo 1976-11-19
    kind: 'age', id: 'age-faeltskog', about: 'person-faeltskog', era: 1976, text: 'Wie alt ist Agnetha Fältskog von ABBA auf diesem Foto?', name: 'Agnetha Fältskog', answer: 26,
    fact: 'November 1976. Ihr erstes Lied schrieb sie mit sechs. Vor ABBA war sie Telefonistin in einer Autofirma.',
    source: 'https://de.wikipedia.org/wiki/Agnetha_Fältskog',
    picture: { file: 'people-a-47.webp', author: 'Bert Verhoeff / Anefo', license: 'CC0', origin: 'https://commons.wikimedia.org/wiki/File:Agnetha_Fältskog_1976.jpg' },
  },
  {
    // Born 1937-03-06, photo 1963-06-22
    kind: 'age', id: 'age-tereschkowa', about: 'person-tereschkowa', era: 1963, text: 'Wie alt ist Walentina Tereschkowa, die erste Frau im All, hier links?', name: 'Walentina Tereschkowa', answer: 26,
    fact: 'Juni 1963, gerade zurück aus dem All. Allein war bis heute keine andere Frau dort. Vorher hatte sie in einer Spinnerei gebügelt.',
    source: 'https://de.wikipedia.org/wiki/Walentina_Wladimirowna_Tereschkowa',
    picture: { file: 'people-a-48.webp', author: 'Yuryi Abramochkin / RIA Novosti', license: 'CC BY-SA 3.0', origin: 'https://commons.wikimedia.org/wiki/File:RIAN_archive_726670_Valentina_Tereshkova.jpg' },
  },
  {
    // Born 1925-12-28, photo 1961-01-13
    kind: 'age', id: 'age-knef', about: 'person-knef', era: 1965, text: 'Wie alt ist Hildegard Knef auf diesem Foto?', name: 'Hildegard Knef', answer: 35,
    fact: 'Januar 1961. Am Broadway hatte sie da schon gesungen. Angefangen hatte sie mit 15 beim Trickfilm, als Zeichnerin.',
    source: 'https://de.wikipedia.org/wiki/Hildegard_Knef',
    picture: knefPicture,
  },
  {
    // Born 1964-09-02, photo 2019-04-03
    kind: 'age', id: 'age-reeves', about: 'person-reeves', era: 1999, text: 'Wie alt ist Keanu Reeves auf diesem Foto?', name: 'Keanu Reeves', answer: 54,
    fact: 'April 2019. In der Schule war er Torwart beim Eishockey. Sein Spitzname war „The Wall“, die Mauer.',
    source: 'https://de.wikipedia.org/wiki/Keanu_Reeves',
    picture: { file: 'people-a-49.webp', author: 'Governo do Estado de São Paulo', license: 'CC BY 2.0', origin: 'https://commons.wikimedia.org/wiki/File:Keanu_Reeves_2019_(cropped).jpg' },
  },
  {
    // Born 1910-08-26, photo 1978-09
    kind: 'age', id: 'age-mutter-teresa', about: 'person-mutter-teresa', era: 1985, text: 'Wie alt ist Mutter Teresa auf diesem Foto?', name: 'Mutter Teresa', answer: 68,
    fact: 'September 1978. Sie ist in Skopje geboren und sprach fünf Sprachen. Ihr Geburtsname war Agnes Bojaxhiu.',
    source: 'https://en.wikipedia.org/wiki/Mother_Teresa',
    picture: teresaPicture,
  },
  {
    // Born 1937-12-21, photo 2019-12-06
    kind: 'age', id: 'age-fonda', about: 'person-fonda', era: 1982, text: 'Wie alt ist Jane Fonda auf diesem Foto?', name: 'Jane Fonda', answer: 81,
    fact: 'Washington, Dezember 2019: Sie protestierte für das Klima. Von ihren Aerobic-Videos wurden 17 Millionen verkauft.',
    source: 'https://en.wikipedia.org/wiki/Jane_Fonda',
    picture: { file: 'people-a-50.webp', author: 'Ted Eytan', license: 'CC BY-SA 2.0', origin: 'https://commons.wikimedia.org/wiki/File:2019.12.06_Fire_Drill_Fridays,_Washington,_DC_USA_340_60024_(49180015037)_(cropped).jpg' },
  },
  {
    // Born 1918-07-18, photo 2008-05-13
    kind: 'age', id: 'age-mandela', about: 'person-mandela', era: 1994, text: 'Wie alt ist Nelson Mandela auf diesem Foto?', name: 'Nelson Mandela', answer: 89,
    fact: 'Mai 2008. Er saß 27 Jahre im Gefängnis und wurde danach Präsident. Den Namen Nelson bekam er in der Schule.',
    source: 'https://de.wikipedia.org/wiki/Nelson_Mandela',
    picture: mandelaPicture,
  },
  {
    // Born 1938-01-31, photo 1943 (the day is not known, this is her age on all but its first 30 days). Trixie Orange: https://en.wikipedia.org/wiki/Beatrix_of_the_Netherlands
    kind: 'age', id: 'age-beatrix', about: 'person-beatrix', era: 1980, text: 'Wie alt ist Prinzessin Beatrix der Niederlande, hier in der Mitte?', name: 'Prinzessin Beatrix', answer: 5,
    fact: '1943 in Kanada. Die Holzschuhe hatte sie in Michigan geschenkt bekommen. Links schaut ihre Schwester Irene zu.',
    source: 'https://de.wikipedia.org/wiki/Beatrix_(Niederlande)',
    picture: { file: 'people-a-27.webp', author: 'Anefo', license: 'CC0', origin: 'https://commons.wikimedia.org/wiki/File:Prinses_Beatrix_(midden)_trekt_de_klompen_aan,_die_zij_bij_een_bezoek_aan_Michig,_Bestanddeelnr_934-8368.jpg' },
  },
  {
    // Born 1907-07-06, photo 1919-06-15
    kind: 'age', id: 'age-kahlo', about: 'person-kahlo', era: 2002, text: 'Wie alt ist die Malerin Frida Kahlo auf diesem Foto?', name: 'Frida Kahlo', answer: 11,
    fact: 'Im Juni 1919. Als Erwachsene machte sie sich drei Jahre jünger: 1910 war das Jahr der Mexikanischen Revolution.',
    source: 'https://de.wikipedia.org/wiki/Frida_Kahlo',
    picture: fridaPicture,
  },
  {
    // Born 1990-11-30, photo 2004-01-21
    kind: 'age', id: 'age-carlsen', about: 'person-carlsen', era: 2013, text: 'Wie alt ist der Schachweltmeister Magnus Carlsen auf diesem Foto?', name: 'Magnus Carlsen', answer: 13,
    fact: 'Januar 2004, bei einem Turnier in Holland. Mit fünf kannte er alle Länder der Welt mit Hauptstadt und Flagge.',
    source: 'https://en.wikipedia.org/wiki/Magnus_Carlsen',
    picture: { file: 'people-a-29.webp', author: 'Fotopersbureau De Boer', license: 'CC0', origin: 'https://commons.wikimedia.org/wiki/File:CarlsenWijkaanZee2004.jpg' },
  },
  {
    // Born 2003-01-03, photo 2018-08-31
    kind: 'age', id: 'age-thunberg', about: 'person-thunberg', era: 2019, text: 'Wie alt ist Greta Thunberg auf diesem Foto?', name: 'Greta Thunberg', answer: 15,
    fact: 'Am 31. August 2018 vor dem Parlament in Stockholm. Vom Klimawandel hatte sie mit acht in der Schule gehört.',
    source: 'https://de.wikipedia.org/wiki/Greta_Thunberg',
    picture: gretaPicture,
  },
  {
    // Born 1994-03-01, photo 2010-04-05
    kind: 'age', id: 'age-bieber', about: 'person-bieber', era: 2011, text: 'Wie alt ist Justin Bieber auf diesem Foto?', name: 'Justin Bieber', answer: 16,
    fact: 'Im April 2010. Seine Mutter hatte Videos von ihm ins Internet gestellt, eigentlich nur für die Verwandten.',
    source: 'https://de.wikipedia.org/wiki/Justin_Bieber',
    picture: bieberPicture,
  },
  {
    // Born 1997-07-12, photo 2014-07-22
    kind: 'age', id: 'age-malala', about: 'person-malala', era: 2014, text: 'Wie alt ist Malala Yousafzai auf diesem Foto?', name: 'Malala Yousafzai', answer: 17,
    fact: 'Juli 2014. Drei Monate später bekam sie den Friedensnobelpreis. So jung war noch niemand gewesen.',
    source: 'https://de.wikipedia.org/wiki/Malala_Yousafzai',
    picture: { file: 'people-a-30.webp', author: 'Russell Watkins / DFID', license: 'CC BY 2.0', origin: 'https://commons.wikimedia.org/wiki/File:Malala_Yousafzai_at_Girl_Summit_2014-cropped.jpg' },
  },
  {
    // Born 1945-09-11, photo 1974-07-07
    kind: 'age', id: 'age-beckenbauer', about: 'person-beckenbauer', era: 1974, text: 'Wie alt ist Franz Beckenbauer, hier in der Mitte?', name: 'Franz Beckenbauer', answer: 28,
    fact: 'Nach dem WM-Finale 1974. Als Kind bekam er von einem der „Sechziger“ eine Ohrfeige. Darum ging er zu Bayern.',
    source: 'https://de.wikipedia.org/wiki/Franz_Beckenbauer',
    picture: beckenbauerPicture,
  },
  {
    // Born 1981-09-26, photo 2013-02-11
    kind: 'age', id: 'age-serena-williams', about: 'person-serena-williams', era: 2012, text: 'Wie alt ist Serena Williams auf diesem Foto?', name: 'Serena Williams', answer: 31,
    fact: 'Februar 2013 in Doha. In dieser Woche wurde sie wieder Nummer eins im Tennis. Sie ist auch gelernte Nageldesignerin.',
    source: 'https://en.wikipedia.org/wiki/Serena_Williams',
    picture: { file: 'people-a-31.webp', author: 'Vinod Divakaran / Doha Stadium Plus Qatar', license: 'CC BY 2.0', origin: 'https://commons.wikimedia.org/wiki/File:Serena_Williams_Doha_2013_(cropped).jpg' },
  },
  {
    // Born 1930-08-25, photo 1971-07-31
    kind: 'age', id: 'age-connery', about: 'person-connery', era: 1965, text: 'Wie alt ist Sean Connery auf diesem Foto?', name: 'Sean Connery', answer: 40,
    fact: 'Juli 1971 in Amsterdam. Bevor er James Bond war, arbeitete er als Milchmann, Bademeister und Möbelpolierer.',
    source: 'https://de.wikipedia.org/wiki/Sean_Connery',
    picture: { file: 'people-a-32.webp', author: 'Rob Mieremet / Anefo', license: 'CC BY-SA 3.0 nl', origin: 'https://commons.wikimedia.org/wiki/File:Sean_Connery_as_James_Bond_(1971,_cropped2).jpg' },
  },
  {
    // Born 1934-12-19, photo 1980-09-25
    kind: 'age', id: 'age-carrell', about: 'person-carrell', era: 1975, text: 'Wie alt ist Rudi Carrell auf diesem Foto?', name: 'Rudi Carrell', answer: 45,
    fact: 'September 1980 in Amsterdam. Zur Bühne kam er, weil er einmal für seinen Vater einspringen musste.',
    source: 'https://de.wikipedia.org/wiki/Rudi_Carrell',
    picture: { file: 'people-a-33.webp', author: 'Fernando Pereira / Anefo', license: 'CC BY-SA 3.0 nl', origin: 'https://commons.wikimedia.org/wiki/File:Rudi_Carrell_(1980).jpg' },
  },
  {
    // Born 1969-07-24, photo 2019-09-07
    kind: 'age', id: 'age-lopez', about: 'person-lopez', era: 2001, text: 'Wie alt ist Jennifer Lopez auf diesem Foto?', name: 'Jennifer Lopez', answer: 50,
    fact: 'September 2019 in Toronto. Weil alle Welt ein grünes Kleid von ihr sehen wollte, erfand Google die Bildersuche.',
    source: 'https://en.wikipedia.org/wiki/Green_Versace_dress_of_Jennifer_Lopez',
    picture: { file: 'people-a-34.webp', author: 'John Bauld', license: 'CC BY 2.0', origin: 'https://commons.wikimedia.org/wiki/File:2019_TIFF_premiere_of_Hustlers,_Jennifer_Lopez_(48696670846)_(cropped).jpg' },
  },
  {
    // Born 1960-03-24, photo 2018-12-14
    kind: 'age', id: 'age-nena', about: 'person-nena', era: 1983, text: 'Wie alt ist Nena auf diesem Foto?', name: 'Nena', answer: 58,
    fact: 'Dezember 2018 bei einer Gala. „Nena“ heißt sie seit einem Urlaub in Spanien, da war sie zwei. Es bedeutet „Mädchen“.',
    source: 'https://de.wikipedia.org/wiki/Nena',
    picture: { file: 'people-a-35.webp', author: 'Stefan Brending (2eight)', license: 'CC BY-SA 3.0 de', origin: 'https://commons.wikimedia.org/wiki/File:2018_Sternstunden-Gala_-_Nena_-_by_2eight_-_DSC5713.jpg' },
  },
  {
    // Born 1948-07-22, photo 2010-07-25
    kind: 'age', id: 'age-otto', about: 'person-otto', era: 1985, text: 'Wie alt ist Otto Waalkes auf diesem Foto?', name: 'Otto Waalkes', answer: 62,
    fact: 'Juli 2010, drei Tage nach seinem Geburtstag. In Hamburg wohnte er früher in einer WG, unter anderem mit Udo Lindenberg.',
    source: 'https://de.wikipedia.org/wiki/Otto_Waalkes',
    picture: ottoPicture,
  },
  {
    // Born 1947-07-30, photo 2019-04-14
    kind: 'age', id: 'age-schwarzenegger', about: 'person-schwarzenegger', era: 1991, text: 'Wie alt ist Arnold Schwarzenegger auf diesem Foto?', name: 'Arnold Schwarzenegger', answer: 71,
    fact: 'Das war 2019. Bevor er ein Filmstar wurde, hatte er in Amerika mit einem Freund eine Firma für Maurerarbeiten.',
    source: 'https://en.wikipedia.org/wiki/Arnold_Schwarzenegger',
    picture: arnoldPicture,
  },
  {
    // Born 1950-08-12, photo 2026-02-12
    kind: 'age', id: 'age-berben', about: 'person-berben', era: 1985, text: 'Wie alt ist Iris Berben auf diesem Foto?', name: 'Iris Berben', answer: 75,
    fact: 'Berlinale, Februar 2026. Im Fernsehen war sie zum ersten Mal 1967: als Blumenkind, das in Hamburg Blumen verteilt.',
    source: 'https://de.wikipedia.org/wiki/Iris_Berben',
    picture: { file: 'people-a-36.webp', author: 'Harald Krichel', license: 'CC BY-SA 4.0', origin: 'https://commons.wikimedia.org/wiki/File:Iris_Berben_bei_den_Internationalen_Filmfestspielen_Berlin_2026-1627_(cropped).jpg' },
  },
  {
    // Born 1937-06-07, photo 2023-04-22
    kind: 'age', id: 'age-blanco', about: 'person-blanco', era: 1972, text: 'Wie alt ist Roberto Blanco auf diesem Foto?', name: 'Roberto Blanco', answer: 85,
    fact: 'April 2023. Zur Schule ging er in Beirut, bei Nonnen. Er war der einzige Junge in einem Mädcheninternat.',
    source: 'https://de.wikipedia.org/wiki/Roberto_Blanco',
    picture: { file: 'people-a-37.webp', author: 'Superbass', license: 'CC BY-SA 4.0', origin: 'https://commons.wikimedia.org/wiki/File:2023-04-22-Roberto_Blanco_Goldene_Sonne_2023_-5406.jpg' },
  },
  {
    // Born 1931-03-22, photo 2023-06-04
    kind: 'age', id: 'age-shatner', about: 'person-shatner', era: 1968, text: 'Wie alt ist William Shatner auf diesem Foto?', name: 'William Shatner', answer: 92,
    fact: 'Juni 2023. Zwei Jahre vorher flog der Captain Kirk aus „Raumschiff Enterprise“ wirklich ins All.',
    source: 'https://de.wikipedia.org/wiki/William_Shatner',
    picture: { file: 'people-a-38.webp', author: 'Gage Skidmore', license: 'CC BY-SA 3.0', origin: 'https://commons.wikimedia.org/wiki/File:William_Shatner_by_Gage_Skidmore_4.jpg' },
  },
];
