export const zoomIn = 'Karte größer';
export const zoomOut = 'Karte kleiner';
export const noGuess = 'Ohne Tipp:';
export const kilometres = (km: number): string => km < 1 ? 'Volltreffer' : `${Math.round(km).toLocaleString('de-DE')} km`;
export const right = 'Richtig';
export const neighbour = 'Nachbarland';
/** "Opa: Peru" */
export const tipped = (person: string, country: string): string => `${person}: ${country}`;
/** Shorter than in the data */
export const SHORT: Readonly<Record<string, string>> = {
  'Volksrepublik China': 'China',
  'Vereinigte Staaten': 'USA',
  'Demokratische Republik Kongo': 'DR Kongo',
  'Vereinigtes Königreich': 'Großbritannien',
  'Republik Zypern': 'Zypern',
  'Vereinigte Arabische Emirate': 'V. A. Emirate',
  'Zentralafrikanische Republik': 'Zentralafrika',
};
