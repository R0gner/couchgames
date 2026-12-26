/** Who everybody is: twelve figures in the style of the cushion, told apart by their outline. The body has the colour of the player. */
import type { JSX } from 'preact';
import { COLORS, type Mood } from './parts';
import './figures.css';

export const FIGURES = ['cat', 'grandpa', 'dog', 'lady', 'bear', 'pirate', 'owl', 'girl', 'hedgehog', 'penguin', 'frog', 'snowman'] as const;
export type FigureId = (typeof FIGURES)[number];
export const isFigure = (look: unknown): look is FigureId => FIGURES.includes(look as FigureId);

/** The pages are yellow: whatever is YELLOW needs an edge in INK */
const INK = '#37123f', CREAM = '#fff6e6', YELLOW = '#ffc63f', WHITE = '#fff', ORANGE = '#ff8a2b', BLOND = '#fff0b0';

/** Two eyes at x and 100 - x */
function Eyes({ mood, x = 37, y = 47 }: { mood: Mood; x?: number; y?: number }) {
  const at = [x, 100 - x];
  const arc = (h: number) => <path d={at.map((c) => `M${c - 7} ${y + (h < 0 ? 2 : 0)}q7 ${h} 14 0`).join('')} />;
  const shapes = {
    wait: () => <g>{at.map((c) => <ellipse key={c} cx={c} cy={y} rx="5" ry="6.5" fill="currentColor" />)}</g>,
    happy: () => arc(-9),
    sleep: () => arc(7),
  };
  return <g class="eyes" style={{ transformOrigin: `50px ${y}px` }}>{shapes[mood]()}</g>;
}
function Mouth({ mood, y = 64, wide = 1 }: { mood: Mood; y?: number; wide?: number }) {
  const w = { wait: 7, happy: 12, sleep: 5 }[mood] * wide;
  return <path d={mood === 'happy' ? `M${50 - w} ${y - 3}q${w} 13 ${2 * w} 0` : `M${50 - w} ${y}h${2 * w}`} />;
}
const Face = ({ color = WHITE, children }: { color?: string; children: JSX.Element | (JSX.Element | false)[] }) => <g class="face" style={{ color }}>{children}</g>;

const HEAD = 'M12 18Q50 5 88 18Q97 54 90 91Q50 101 10 91Q3 54 12 18Z';
/** The same on the right side */
const Both = ({ children }: { children: JSX.Element }) => <g>{children}<g transform="matrix(-1 0 0 1 100 0)">{children}</g></g>;

/** Spikes all around, except at the bottom */
const SPIKES = `M${Array.from({ length: 27 }, (_, i) => {
  const a = Math.PI * (0.8 + (1.4 * i) / 26), r = i % 2 ? 1 : 0.8;
  return `${(50 + 49 * r * Math.cos(a)).toFixed(1)} ${(48 + 58 * r * Math.sin(a)).toFixed(1)}`;
}).join('L')}Q50 104 10.3 82Z`;

interface Look {
  draw(mood: Mood): JSX.Element;
  /** Where the crown sits: lower edge, and how large it is */
  crown: [y: number, scale: number];
}

const LOOKS: Record<FigureId, Look> = {
  cat: {
    crown: [15, 0.8],
    draw: (mood) => (
      <g>
        <Both><g><path d="M7 48L10 -9Q12 -14 17 -10L46 16Z" /><path d="M16 18L17 2L30 14Z" fill={WHITE} opacity=".45" /></g></Both>
        <path d={HEAD} />
        <Both><path d="M2 58L20 62M3 74L20 71" stroke={WHITE} stroke-width="3.5" stroke-linecap="round" /></Both>
        <path d="M44 57H56L50 64Z" fill={WHITE} stroke={WHITE} stroke-width="3" stroke-linejoin="round" />
        <Face><Eyes mood={mood} y={42} /><path d={mood === 'happy' ? 'M34 68Q42 82 50 68Q58 82 66 68' : 'M39 70Q45 76 50 70Q55 76 61 70'} /></Face>
      </g>
    ),
  },
  dog: {
    crown: [13, 0.95],
    draw: (mood) => (
      <g>
        <path d="M20 16Q50 4 80 16Q90 54 85 91Q50 101 15 91Q10 54 20 16Z" />
        <Both><g><path d="M25 13Q4 8 1 40Q-1 70 11 72Q23 72 23 48Q23 28 31 17Z" /><path d="M25 13Q4 8 1 40Q-1 70 11 72Q23 72 23 48Q23 28 31 17Z" fill={INK} opacity=".6" /></g></Both>
        <ellipse cx="50" cy="69" rx="24" ry="18" fill={CREAM} />
        {mood === 'happy' && <path d="M43 74H57V84Q50 92 43 84Z" fill="#ff7d8c" />}
        <ellipse cx="50" cy="58" rx="9" ry="6.5" fill={INK} />
        <Face><Eyes mood={mood} y={39} /></Face>
        <Face color={INK}><path d={mood === 'happy' ? 'M36 71Q43 79 50 73Q57 79 64 71' : 'M41 74Q46 77 50 73Q54 77 59 74'} /></Face>
      </g>
    ),
  },
  bear: {
    crown: [14, 0.85],
    draw: (mood) => (
      <g>
        <Both><g><circle cx="18" cy="13" r="17" /><circle cx="18" cy="13" r="8.5" fill={WHITE} opacity=".45" /></g></Both>
        <path d="M50 8Q88 8 93 48Q99 98 50 98Q1 98 7 48Q12 8 50 8Z" />
        <ellipse cx="50" cy="68" rx="25" ry="19" fill={WHITE} opacity=".35" />
        <path d="M40 57Q50 51 60 57Q58 67 50 67Q42 67 40 57Z" fill={INK} />
        <Face><Eyes mood={mood} x={34} y={42} /><Mouth mood={mood} y={77} /></Face>
      </g>
    ),
  },
  owl: {
    crown: [12, 0.8],
    draw: (mood) => (
      <g>
        <path d="M6 -10Q24 7 50 7Q76 7 94 -10Q90 14 95 46Q100 98 50 98Q0 98 5 46Q10 14 6 -10Z" />
        <Both><path d="M4 52Q20 66 14 92Q-1 82 4 52Z" fill={INK} opacity=".45" /></Both>
        <path d="M30 78q6.5 7 13 0q6.5 7 13 0q6.5 7 13 0M37 88q6.5 7 13 0q6.5 7 13 0" fill="none" stroke={WHITE} stroke-opacity=".6" stroke-width="4" stroke-linecap="round" />
        <Both><circle cx="30" cy="42" r="20" fill={CREAM} /></Both>
        <path d="M42 54Q50 48 58 54L50 70Z" fill={YELLOW} stroke={INK} stroke-width="2.5" stroke-linejoin="round" />
        <Face color={INK}><Eyes mood={mood} x={31} y={42} /></Face>
      </g>
    ),
  },
  hedgehog: {
    crown: [4, 0.65],
    draw: (mood) => (
      <g>
        <path d={SPIKES} stroke-linejoin="round" />
        <path d="M24 27L30 18M43 20L46 10M62 20L64 10M80 32L86 25M14 47L6 43M87 50L95 47" stroke={WHITE} stroke-opacity=".5" stroke-width="4" stroke-linecap="round" />
        <path d="M50 38Q62 24 76 36Q88 54 80 80Q70 98 50 98Q30 98 20 80Q12 54 24 36Q38 24 50 38Z" fill={CREAM} />
        <ellipse cx="50" cy="65" rx="9" ry="7.5" fill={INK} />
        <Face color={INK}><Eyes mood={mood} x={35} y={51} /><Mouth mood={mood} y={81} /></Face>
      </g>
    ),
  },
  penguin: {
    crown: [6, 0.7],
    draw: (mood) => (
      <g>
        <Both><g><path d="M24 40Q4 52 1 78Q8 80 25 68Z" /><path d="M24 92Q16 90 14 99H44Q42 90 34 90Z" fill={ORANGE} stroke={INK} stroke-width="2" /></g></Both>
        <path d="M50 1Q80 1 82 44Q90 95 50 95Q10 95 18 44Q20 1 50 1Z" />
        <path d="M50 31Q58 18 69 27Q77 38 71 52Q80 88 50 88Q20 88 29 52Q23 38 31 27Q42 18 50 31Z" fill={CREAM} />
        <path d="M38 53Q50 46 62 53Q50 68 38 53Z" fill={YELLOW} stroke={INK} stroke-width="2.5" stroke-linejoin="round" />
        <Face color={INK}><Eyes mood={mood} x={39} y={40} />{mood === 'happy' && <path d="M39 70q11 9 22 0" />}</Face>
      </g>
    ),
  },
  frog: {
    crown: [22, 0.75],
    draw: (mood) => (
      <g>
        <Both><circle cx="22" cy="19" r="20" /></Both>
        <path d="M50 20Q96 20 99 62Q100 97 50 97Q0 97 1 62Q4 20 50 20Z" />
        {mood === 'wait' && <Both><circle cx="22" cy="18" r="13" fill={WHITE} /></Both>}
        <Both><circle cx="17" cy="70" r="7" fill={WHITE} opacity=".35" /></Both>
        <path d="M45 46h.1M55 46h.1" stroke={WHITE} stroke-opacity=".7" stroke-width="5" stroke-linecap="round" />
        <Face color={mood === 'wait' ? INK : WHITE}><Eyes mood={mood} x={22} y={18} /></Face>
        <Face><path d={{ wait: 'M27 64Q50 72 73 64', happy: 'M24 58Q50 90 76 58', sleep: 'M34 67H66' }[mood]} /></Face>
      </g>
    ),
  },
  grandpa: {
    crown: [4, 0.65],
    draw: (mood) => (
      <g>
        <Both><g><circle cx="10" cy="51" r="10" /><path d="M13 27Q3 32 9 45Q16 45 20 34Z" fill={CREAM} stroke={INK} stroke-width="2" /></g></Both>
        <path d="M14 22H86Q93 56 85 91Q50 101 15 91Q7 56 14 22Z" />
        <path d="M12 26Q9 6 40 3Q82 -1 89 26Q50 17 12 26Z" fill={INK} />
        <path d="M2 33Q8 19 50 19Q90 19 92 29Q50 24 2 33Z" fill={INK} stroke={WHITE} stroke-opacity=".6" stroke-width="2" stroke-linejoin="round" />
        {mood === 'wait' && <path d="M28 37Q35 31 43 36M57 36Q65 31 72 37" fill="none" stroke={CREAM} stroke-width="5" stroke-linecap="round" />}
        <Face><Eyes mood={mood} y={49} /><Mouth mood={mood} y={81} /></Face>
        <path d="M50 63Q38 54 29 65Q24 71 16 67Q20 82 35 78Q45 76 50 69Q55 76 65 78Q80 82 84 67Q76 71 71 65Q62 54 50 63Z" fill={CREAM} stroke={INK} stroke-width="2" stroke-linejoin="round" />
      </g>
    ),
  },
  lady: {
    crown: [10, 0.75],
    draw: (mood) => (
      <g>
        <circle cx="50" cy="3" r="16" fill={INK} /><path d="M40 1Q50 -10 60 1" fill="none" stroke={WHITE} stroke-opacity=".45" stroke-width="3" stroke-linecap="round" />
        <path d="M50 10Q95 10 95 52Q95 68 88 70H12Q5 68 5 52Q5 10 50 10Z" fill={INK} />
        <path d="M15 42Q50 38 62 22Q70 38 85 42Q93 66 86 91Q50 101 14 91Q7 66 15 42Z" />
        <Both><circle cx="9" cy="73" r="5.5" fill={YELLOW} stroke={INK} stroke-width="1.5" /></Both>
        <Both><circle cx="33" cy="54" r="14" fill={WHITE} fill-opacity=".2" stroke={WHITE} stroke-width="4" /></Both>
        <path d="M46 51Q50 48 54 51" fill="none" stroke={WHITE} stroke-width="4" />
        <Face><Eyes mood={mood} x={33} y={54} /><Mouth mood={mood} y={80} /></Face>
      </g>
    ),
  },
  pirate: {
    crown: [1, 0.6],
    draw: (mood) => (
      <g>
        <path d="M14 26H86Q94 56 87 91Q50 101 13 91Q6 56 14 26Z" />
        <path d="M0 33Q17 27 21 8Q50 -12 79 8Q83 27 100 33Q92 41 78 36Q50 27 22 36Q8 41 0 33Z" fill={INK} />
        <path d="M5 34Q20 30 25 29Q50 21 75 29Q80 30 95 34" fill="none" stroke={YELLOW} stroke-width="3.5" stroke-linecap="round" />
        <path d="M41 6L59 16M59 6L41 16" stroke={CREAM} stroke-width="5" stroke-linecap="round" />
        <path d="M13 42L88 58" stroke={INK} stroke-width="4" /><path d="M51 45Q63 42 76 49Q76 64 64 64Q52 62 51 45Z" fill={INK} />
        <Face>
          <g class="eyes" style={{ transformOrigin: '50px 52px' }}>{{ wait: <ellipse cx="34" cy="53" rx="5" ry="6.5" fill="currentColor" />, happy: <path d="M27 55q7-9 14 0" />, sleep: <path d="M27 52q7 7 14 0" /> }[mood]}</g>
          <Mouth mood={mood} y={77} />
        </Face>
        <circle cx="9" cy="72" r="6" fill="none" stroke={INK} stroke-width="6.5" /><circle cx="9" cy="72" r="6" fill="none" stroke={YELLOW} stroke-width="3" />
      </g>
    ),
  },
  girl: {
    crown: [12, 0.95],
    draw: (mood) => (
      <g>
        <Both><g><path d="M20 38Q2 34 3 50Q-3 60 4 68Q-1 80 10 88Q21 80 16 68Q23 60 20 50Z" fill={BLOND} stroke={INK} stroke-width="2.5" stroke-linejoin="round" /><path d="M4 77L17 77" stroke={INK} stroke-width="6" stroke-linecap="round" /></g></Both>
        <path d="M22 20H78Q86 56 80 92Q50 100 20 92Q14 56 22 20Z" />
        <path d="M50 6Q84 6 86 46Q72 42 66 26Q48 42 14 46Q16 6 50 6Z" fill={BLOND} stroke={INK} stroke-width="2.5" stroke-linejoin="round" />
        <Both><circle cx="29" cy="68" r="6" fill={WHITE} opacity=".35" /></Both>
        <Face><Eyes mood={mood} y={56} /><Mouth mood={mood} y={74} /></Face>
      </g>
    ),
  },
  snowman: {
    crown: [2, 0.62],
    draw: (mood) => (
      <g>
        <Both><path d="M18 74L3 61M8 65L2 70M9 66L8 57" stroke={INK} stroke-width="4" stroke-linecap="round" /></Both>
        <path d="M50 56Q92 56 92 82Q92 98 76 98H24Q8 98 8 82Q8 56 50 56Z" />
        <path d="M50 80h.1M50 91h.1" stroke={WHITE} stroke-width="7" stroke-linecap="round" />
        <circle cx="50" cy="43" r="27" fill={WHITE} stroke={INK} stroke-width="3" />
        <path d="M27 62Q50 76 73 62L76 71Q50 86 24 71Z" stroke={INK} stroke-width="2" stroke-linejoin="round" /><path d="M64 72L78 74L74 92L62 88Z" stroke={INK} stroke-width="2" stroke-linejoin="round" />
        <path d="M31 -1Q50 -5 69 -1L67 22H33Z" /><path d="M32 13H68L67 22H33Z" fill={INK} opacity=".6" /><path d="M20 23Q50 15 80 23" fill="none" stroke="var(--figure)" stroke-width="7" stroke-linecap="round" />
        <path d="M48 45L74 51L48 54Q44 49 48 45Z" fill={ORANGE} stroke={INK} stroke-width="2" stroke-linejoin="round" />
        <Face color={INK}><Eyes mood={mood} x={40} y={38} /><path d={mood === 'happy' ? 'M38 57q9 8 19 1' : 'M43 60h11'} /></Face>
      </g>
    ),
  },
};

export function Figure({ look, color, mood = 'wait', crown, size }: { look: FigureId; color: number; mood?: Mood; crown?: boolean; size?: string }) {
  const { draw, crown: [y, scale] } = LOOKS[look], body = COLORS[color % COLORS.length]!;
  return (
    <svg class={`cushion figure figure-${look} mood-${mood}`} viewBox="0 -14 100 114" fill={body} style={{ '--figure': body, ...(size ? { width: size } : {}) }} aria-hidden="true">
      {draw(mood)}
      {crown && (
        <g transform={`translate(50 ${y}) scale(${scale}) translate(-50 -11)`}>
          <path class="crown" d="M27 11L23-10L38-1L50-13L62-1L77-10L73 11Q50 5 27 11Z" fill={WHITE} stroke={INK} stroke-width="4" stroke-linejoin="round" />
        </g>
      )}
    </svg>
  );
}
