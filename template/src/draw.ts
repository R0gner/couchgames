import type { Person } from 'couchgames-sdk';
import { COIN, HEIGHT, SIZE, WIDTH, type Match } from './rules';

const canvas = document.querySelector('canvas')!, ctx = canvas.getContext('2d')!, pictures = new Map<string, HTMLImageElement>();

function pictureOf({ id, picture }: Person): HTMLImageElement {
  let image = pictures.get(id);
  if (image?.src !== picture) { image = new Image(); image.src = picture; pictures.set(id, image); }
  return image;
}

export function draw(match: Match | null, people: readonly Person[], colorOf: (id: string) => string = () => ''): void {
  const w = innerWidth * devicePixelRatio, h = innerHeight * devicePixelRatio, scale = Math.min(w / WIDTH, h / HEIGHT);
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.setTransform(scale, 0, 0, scale, (w - WIDTH * scale) / 2, (h - HEIGHT * scale) / 2);
  ctx.fillStyle = '#4d2257';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  if (!match) return;
  ctx.fillStyle = '#ffc63f';
  ctx.beginPath();
  ctx.arc(match.coin.x, match.coin.y, COIN, 0, Math.PI * 2);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.font = 'bold 4px system-ui, sans-serif';
  for (const p of match.players) {
    const person = people.find((q) => q.id === p.id);
    if (!person) continue;
    ctx.globalAlpha = person.here ? 1 : 0.4;
    ctx.fillStyle = colorOf(p.id);
    ctx.beginPath();
    ctx.arc(p.x, p.y, SIZE * 1.3, 0, Math.PI * 2);
    ctx.fill();
    const picture = pictureOf(person);
    if (picture.complete && picture.naturalWidth) ctx.drawImage(picture, p.x - SIZE, p.y - SIZE * 1.14, SIZE * 2, SIZE * 2.28);
    ctx.fillStyle = '#fff6df';
    ctx.fillText(`${person.name} ${p.coins}`, p.x, p.y - SIZE * 1.3 - 1.5);
    ctx.globalAlpha = 1;
  }
}
