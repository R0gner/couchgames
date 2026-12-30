/** Riddles that only English has, for those in more-riddles-a.ts that only Germans could work out. Every page was read in December 2026. Ids stay as they are for ever. */
import type { PlaceQuestion } from '../../types';

type Row = [id: string, text: string, name: string, lat: number, lon: number, fact: string, page: string];

const rows: Row[] = [
  ['kitty-hawk', 'Two brothers with a bicycle shop took off from the sand here, and stayed in the air for 12 seconds. Where was that?', 'Kill Devil Hills, near Kitty Hawk, USA', 36.0256, -75.67,
    'The Wright brothers tossed a coin to see who would go first. Wilbur won, but he stalled. So Orville made history.', 'Wright Flyer'],
  ['boston', 'Crates of tea fly into the harbor one night, and in the end there is a new country. In which city was that?', 'Boston, USA', 42.3536, -71.0524,
    'It took the men about three hours to throw 340 chests overboard. Some of them were dressed up as Mohawk warriors.', 'Boston Tea Party'],
  ['coventry', 'Her husband promised to lower the taxes if she rode through town without any clothes on. In which city did Lady Godiva do it?', 'Coventry, England', 52.4081, -1.5106,
    'Everybody had to stay inside and close the shutters. Only a tailor looked, and that is where “Peeping Tom” comes from.', 'Lady Godiva'],
  ['highclere', 'The family dresses for dinner upstairs, and the servants gossip downstairs. Where is the house from “Downton Abbey”?', 'Highclere Castle, England', 51.3267, -1.3614,
    'A real earl owns it. One of his family paid for the search that found King Tut’s tomb.', 'Highclere Castle'],
  ['savannah', 'A man in a white suit sits at the bus stop and tells strangers his whole life. In which city was the bench of Forrest Gump?', 'Savannah, Georgia, USA', 32.0758, -81.0931,
    'The bench was only put there for the movie. Today it is in a museum in the city.', 'Chippewa Square (Savannah, Georgia)'],
  ['paddington', 'A small bear in a hat is found at a train station, with a note on his coat: please look after him. In which city?', 'Paddington Station, London', 51.5173, -0.1774,
    'The author remembered children who left London in the war, with labels around their necks. That gave him the idea.', 'Paddington Bear'],
  ['mackinac', 'No cars since 1895, only horses, bicycles and a lot of fudge: on which island in the Great Lakes is that?', 'Mackinac Island, Michigan, USA', 45.8611, -84.6306,
    'The first cars had scared the horses, so the carriage drivers complained. In winter, snowmobiles are allowed.', 'Mackinac Island, Michigan'],
];

export const ownRiddlesA: PlaceQuestion[] = rows.map(([id, text, name, lat, lon, fact, page]) => ({
  kind: 'place', id: `riddle-en-${id}`, map: 'world', text, name, lat, lon, fact, source: `https://en.wikipedia.org/wiki/${encodeURI(page.replace(/ /g, '_'))}`,
}));
