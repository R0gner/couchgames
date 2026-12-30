import type { Language } from '../../frame/content';

/**
 * Something everybody has seen a hundred times, to be drawn from memory. How the original looks is in signs/<id>.svg, and as a
 * grid in originals.json, which `node tools/signs.mjs` makes from it. What makes a good one: docs/recall.md.
 */
export interface Sign {
  id: string;
  /** logo: of a company, a club, an event. road: a traffic sign. flag. symbol: everything else, from the playing card to the recycling triangle. */
  kind: 'logo' | 'road' | 'flag' | 'symbol';
  /** What there is to draw, with a capital letter and no full stop: "Das Logo von Audi", "Das Schild „Einfahrt verboten“" */
  text: string;
  /** The colours of the original besides white, as #rrggbb, exactly those of the SVG. Nobody has to know them: they lie ready on the phone. At most five. */
  paints: readonly string[];
  /** The paper has the shape of the original, width to height, and all of it counts. For flags. Without it the paper is square, and the drawing may be anywhere. */
  paper?: readonly [number, number];
  /** One sentence for afterwards, only if there is something worth telling at breakfast. With its source. */
  fact?: { text: string; source: string };
  /** Where the SVG comes from: a page that says who made it and under which licence. "own": drawn for this game, then the page shows the original. */
  from: { page: string; licence: 'public domain' | 'CC0' | 'own'; author?: string };
  /** Set while it is put together, German if it is left out */
  language?: Language;
}
/** The words in another language */
export interface SignWords { text: string; fact?: string }
