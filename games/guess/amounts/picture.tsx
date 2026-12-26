/** Draws the pictures to count. Each fills its parent, and is 16 to 9 inside of it. */
import type { ComponentChildren, JSX } from 'preact';
import { useMemo } from 'preact/hooks';
import type { AmountQuestion } from '../types';
import './picture.css';
import { type Drawn, arrange, HEIGHT, isScene, JAR, LAYERS, TIERS, TREE_X, WIDTH, type SceneName, type Thing } from './scenes';

const BRIGHT = ['#e8453c', '#ffc63f', '#2f9e5b', '#3b82e0', '#f27fb2', '#ff8a2b', '#8a4fd1'];
const choose = <T,>(list: readonly T[], at: number): T => list[Math.floor(at * list.length)]!;

/** All things are drawn 100 high around 0, 0. They look to the right. */
type Draw = (t: Thing) => JSX.Element;

const WINGS = ['M-22 -2Q-40 -34 -30 -50Q-2 -40 16 -4Z', 'M-24 -2Q-58 -20 -66 -44Q-14 -40 16 -4Z', 'M-24 2Q-44 26 -40 49Q0 40 16 2Z'];
const goose: Draw = (t) => (
  <g>
    <path d="M-74 -8L-46 -13Q-20 -20 10 -13Q30 -9 46 -14Q52 -23 61 -20Q68 -16 64 -9Q46 -1 28 5Q12 18 -14 17Q-38 15 -52 3Z" fill="#33203f" />
    <path d="M-44 6Q-14 6 18 9Q4 17 -14 16Q-34 14 -44 6Z" fill="#fbe9e4" />
    <path d="M63 -19L76 -11L63 -9Z" fill="#e4572e" />
    <path d={choose(WINGS, t.pose)} fill="#6d4674" stroke="#33203f" stroke-width="3" stroke-linejoin="round" />
  </g>
);

const sweet: Draw = (t) => {
  const color = choose(BRIGHT, t.look);
  return (
    <g transform={`rotate(${Math.round(t.pose * 360)})`}>
      <circle r="47" fill={color} stroke="#37123f" stroke-opacity=".45" stroke-width="4" />
      <path d="M0 -45Q26 -22 0 0Q-26 22 0 45M-45 0Q-22 -26 0 0Q22 26 45 0" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="9" />
    </g>
  );
};

const sheep: Draw = (t) => {
  const black = t.look < 0.06, wool = black ? '#4a3c4d' : '#fffdf6', edge = black ? '#2b2130' : '#b9b09d', face = black ? '#2b2130' : '#3f3140';
  return (
    <g transform={t.pose < 0.5 ? 'scale(-1 1)' : undefined}>
      <path d="M-26 20V46M-10 22V46M14 22V46M28 20V46" stroke={face} stroke-width="8" stroke-linecap="round" />
      <path d="M-48 12Q-64 -2 -50 -16Q-50 -36 -30 -34Q-18 -50 -2 -40Q16 -50 26 -36Q46 -34 42 -14Q54 4 38 14Q32 32 14 26Q0 36 -14 27Q-36 34 -48 12Z" fill={wool} stroke={edge} stroke-width="4" stroke-linejoin="round" />
      <ellipse cx="47" cy="-12" rx="14" ry="18" fill={face} transform="rotate(-18 47 -12)" />
      <path d="M36 -24L24 -20" stroke={face} stroke-width="8" stroke-linecap="round" />
      <circle cx="51" cy="-16" r="3.5" fill="#fff" />
    </g>
  );
};

const LAMPS = ['#ffd84d', '#ff5a4f', '#5fb4ff', '#ff9adf', '#ffffff'];
const lamp: Draw = (t) => {
  const color = choose(LAMPS, t.look);
  return <g><circle r="50" fill={color} opacity=".3" /><circle r="33" fill={color} /><circle cx="-9" cy="-10" r="9" fill="#fff" opacity=".9" /></g>;
};

const FISH = [['#ff8a2b', '#fff3df'], ['#ffd23f', '#e8733c'], ['#f2628f', '#ffd6e3'], ['#b7f0e2', '#2bb3a3']] as const;
const fish: Draw = (t) => {
  const [body, stripe] = choose(FISH, t.look);
  return (
    <g transform={t.pose < 0.4 ? 'scale(-1 1)' : undefined}>
      <path d="M-42 0L-76 -30Q-66 0 -76 30Z" fill={stripe} />
      <path d="M-10 -34Q6 -52 24 -32ZM-4 34Q8 48 20 32Z" fill={stripe} />
      <ellipse cx="14" rx="60" ry="37" fill={body} />
      <path d="M4 -36Q-10 0 4 36L20 37Q6 0 20 -37Z" fill={stripe} />
      <circle cx="50" cy="-9" r="9" fill="#fff" /><circle cx="52" cy="-9" r="5" fill="#1d2440" />
    </g>
  );
};

const balloon: Draw = (t) => (
  <g>
    <path d="M0 28Q-7 38 2 49" fill="none" stroke="#37123f" stroke-opacity=".6" stroke-width="3" />
    <path d="M-7 33L0 25L7 33Z" fill={choose(BRIGHT, t.look)} />
    <ellipse cy="-10" rx="33" ry="39" fill={choose(BRIGHT, t.look)} stroke="#37123f" stroke-opacity=".25" stroke-width="2.5" />
    <path d="M-19 -17Q-17 -32 -5 -37" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="7" stroke-linecap="round" />
  </g>
);

const Fill = ({ id, from, to }: { id: string; from: string; to: string }) => (
  <g>
    <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color={from} /><stop offset="1" stop-color={to} /></linearGradient></defs>
    <rect width={WIDTH} height={HEIGHT} fill={`url(#${id})`} />
  </g>
);

const evening = (
  <g>
    <Fill id="amount-evening" from="#ff9d6b" to="#ffe3a3" />
    <circle cx="1180" cy="735" r="120" fill="#fff4cf" />
    <path d="M0 790Q260 700 560 780T1120 770T1600 760V900H0Z" fill="#a5577a" />
    <path d="M0 850Q340 770 760 840T1600 820V900H0Z" fill="#5f3160" />
  </g>
);
const table = (
  <g>
    <Fill id="amount-wall" from="#cfe9f2" to="#eaf6f3" />
    <rect y="800" width={WIDTH} height="100" fill="#b9784a" /><rect y="800" width={WIDTH} height="12" fill="#d79a68" />
    <path d={`M${JAR.left - 22} 230Q${JAR.left - 22} 180 ${JAR.left + 40} 160H${JAR.right - 40}Q${JAR.right + 22} 180 ${JAR.right + 22} 230V820Q${JAR.right + 22} 866 ${JAR.right - 24} 866H${JAR.left + 24}Q${JAR.left - 22} 866 ${JAR.left - 22} 820Z`} fill="#fff" fill-opacity=".72" stroke="#7fa9b8" stroke-width="10" />
    <rect x={JAR.left + 10} y="70" width={JAR.right - JAR.left - 20} height="92" rx="22" fill="#d8372f" /><rect x={JAR.left + 10} y="122" width={JAR.right - JAR.left - 20} height="14" fill="#a8231f" />
  </g>
);
const FLOWERS = Array.from({ length: 40 }, (_, i) => [(i * 397) % 1600, 270 + ((i * 211) % 610)] as const);
const meadow = (
  <g>
    <Fill id="amount-sky" from="#8fd0f5" to="#dff3fb" />
    <circle cx="1390" cy="85" r="52" fill="#ffd84d" />
    <path d="M0 210Q300 110 700 190T1600 150V330H0Z" fill="#6fb35a" />
    <path d="M0 235Q500 180 900 220T1600 205V900H0Z" fill="#7fc862" />
    {/* Flat and pale, nobody takes them for something to count */}
    {FLOWERS.map(([x, y]) => <path key={x} d={`M${x} ${y}l-6 -13M${x} ${y}l2 -16M${x} ${y}l9 -12`} stroke="#5fa94a" stroke-width="4" stroke-linecap="round" />)}
  </g>
);
const night = (
  <g>
    <Fill id="amount-night" from="#1c2350" to="#3c3f7a" />
    <path d="M0 800Q400 750 800 790T1600 780V900H0Z" fill="#e8eefb" />
    <rect x={TREE_X - 45} y="780" width="90" height="80" fill="#6b4128" />
    {TIERS.slice().reverse().map(([top, bottom, a, b], i) => (
      <path key={top} d={`M${TREE_X - a} ${top}L${TREE_X - b} ${bottom}Q${TREE_X} ${bottom + 46} ${TREE_X + b} ${bottom}L${TREE_X + a} ${top}Z`} fill={['#14532f', '#186238', '#1d7142'][i]} stroke-linejoin="round" />
    ))}
    <path d="M800 32L813 68L851 69L821 92L832 129L800 107L768 129L779 92L749 69L787 68Z" fill="#ffc63f" stroke="#b97a10" stroke-width="4" stroke-linejoin="round" />
  </g>
);
const water = (
  <g>
    <Fill id="amount-water" from="#4cb8dd" to="#15608f" />
    <path d="M0 840Q300 790 700 835T1600 815V900H0Z" fill="#e6cd94" />
    <path d="M120 860Q90 790 130 730M160 860Q190 800 160 750M1450 850Q1410 780 1455 715M1490 850Q1525 790 1490 740" fill="none" stroke="#2c8f62" stroke-width="16" stroke-linecap="round" />
  </g>
);
const fair = (
  <g>
    <Fill id="amount-fair" from="#a9ddf7" to="#f3fbff" />
    <path d="M0 830Q400 780 800 825T1600 810V900H0Z" fill="#7fc862" />
  </g>
);

const LOOKS: Record<SceneName, { behind: JSX.Element; draw: Draw; moves: 'sway' | 'glow' | 'still' }> = {
  geese: { behind: evening, draw: goose, moves: 'sway' },
  sweets: { behind: table, draw: sweet, moves: 'still' },
  sheep: { behind: meadow, draw: sheep, moves: 'sway' },
  lights: { behind: night, draw: lamp, moves: 'glow' },
  fish: { behind: water, draw: fish, moves: 'sway' },
  balloons: { behind: fair, draw: balloon, moves: 'sway' },
};

const Layer = ({ moves, n = 0, children }: { moves?: string; n?: number; children: ComponentChildren }) => (
  <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} class={moves && `amount-${moves}`} style={moves ? { animationDelay: `${-1.3 * n}s` } : undefined} aria-hidden="true">{children}</svg>
);

export function AmountPicture({ question }: { question: Pick<AmountQuestion, 'what' | 'answer' | 'seed'> }) {
  const { what, answer, seed } = question;
  return useMemo(() => (isScene(what) ? <Picture what={what} things={arrange(what, answer, seed).things} /> : null), [what, answer, seed]);
}

/** The same on a phone, which only gets what is to be drawn */
export function DrawnPicture({ drawn }: { drawn: Drawn }) {
  const { what, size, at } = drawn;
  return useMemo(() => <Picture what={what} things={at.map(([x, y, look, pose, layer]) => ({ x: x!, y: y!, size, look: look!, pose: pose!, layer: layer! }))} />, [at.length, what]);
}

function Picture({ what, things }: { what: SceneName; things: Thing[] }) {
  const picture = useMemo(() => {
    const { behind, draw, moves } = LOOKS[what];
    const show = (list: Thing[]) => list.map((t) => <g key={`${t.x} ${t.y}`} data-thing transform={`translate(${t.x.toFixed(1)} ${t.y.toFixed(1)}) scale(${(t.size / 100).toFixed(4)})`}>{draw(t)}</g>);
    return (
      <div class="amount">
        <Layer>{behind}</Layer>
        {moves === 'still' ? <Layer>{show(things)}</Layer>
          : Array.from({ length: LAYERS }, (_, n) => <Layer key={n} n={n} moves={moves}>{show(things.filter((t) => t.layer === n))}</Layer>)}
      </div>
    );
  }, [what, things]);
  return picture;
}
