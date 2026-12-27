import { ENGLISH } from './countries.en';

export const zoomIn: string = 'Zoom in';
export const zoomOut: string = 'Zoom out';
export const noGuess: string = 'No guess:';
export const kilometres = (km: number): string => km < 1 ? 'Bull’s eye' : `${Math.round(km).toLocaleString('en-US')} km`;
export const right: string = 'Right';
export const neighbour: string = 'Neighbor';
/** "Grandpa: Peru" */
export const tipped = (person: string, country: string): string => `${person}: ${country}`;
/** By the names in the data, which are German. Whatever is not here has the same name. */
export const SHORT: Readonly<Record<string, string>> = {
  ...ENGLISH,
  Niedersachsen: 'Lower Saxony', Bayern: 'Bavaria', 'Mecklenburg-Vorpommern': 'Mecklenburg-West Pomerania', 'Nordrhein-Westfalen': 'North Rhine-Westphalia',
  Sachsen: 'Saxony', Thüringen: 'Thuringia', 'Sachsen-Anhalt': 'Saxony-Anhalt', Hessen: 'Hesse', 'Rheinland-Pfalz': 'Rhineland-Palatinate',
};
