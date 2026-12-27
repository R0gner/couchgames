/** A figure as a picture with an address of its own, for games that only know <img> */
import { render } from 'preact';
import { Figure, type FigureId } from './figures';

const made = new Map<string, string>();
/** Of figures.css, which does not reach into a picture */
const STYLE = '.face path{fill:none;stroke:currentColor;stroke-width:5;stroke-linecap:round;stroke-linejoin:round}';

export function pictureOf(look: FigureId, color: number): string {
  const key = `${look} ${color}`;
  let picture = made.get(key);
  if (!picture) {
    const box = document.createElement('div');
    render(<Figure look={look} color={color} mood="happy" />, box);
    const svg = box.firstElementChild!, style = document.createElementNS('http://www.w3.org/2000/svg', 'style');
    style.textContent = STYLE;
    svg.prepend(style);
    svg.setAttribute('width', '200');
    svg.setAttribute('height', '228');
    picture = `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`;
    render(null, box);
    made.set(key, picture);
  }
  return picture;
}
