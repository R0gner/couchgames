/**
 * Measures a palette of player colours: pairwise perceptual distance (OKLab and CIEDE2000),
 * the same under Machado (2009) protanopia, deuteranopia and tritanopia, WCAG contrast with
 * white and dark ink, and separation from the two Morituri arena sands.
 *
 * Run directly: `node tools/colors.ts [#hex ...]`
 */
import { pathToFileURL } from 'node:url';

export type Rgb = readonly [r: number, g: number, b: number];
export type Deficiency = 'protanopia' | 'deuteranopia' | 'tritanopia';

export const SANDS = {
  light: '#e2bd83',
  red: '#b9744f',
} as const;

export const WHITE = '#ffffff';
export const INK = '#37123f';

/** Machado, Oliveira & Fernandes (2009) dichromacy matrices (severity 1.0) in linear sRGB. */
const MACHADO: Readonly<Record<Deficiency, readonly [Rgb, Rgb, Rgb]>> = {
  protanopia: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deuteranopia: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.011820, 0.042940, 0.968881],
  ],
  tritanopia: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.303900],
  ],
};

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const toLinear = (c: number): number => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const fromLinear = (c: number): number => {
  const v = clamp01(c);
  return v <= 0.0031308 ? 12.92 * v : 1.055 * (v ** (1 / 2.4)) - 0.055;
};

export function parseHex(hex: string): Rgb {
  const clean = hex.replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) throw new Error(`Invalid hex colour: ${hex}`);
  return [
    parseInt(clean.slice(0, 2), 16) / 255,
    parseInt(clean.slice(2, 4), 16) / 255,
    parseInt(clean.slice(4, 6), 16) / 255,
  ];
}

export function formatHex([r, g, b]: Rgb): string {
  const byte = (v: number) => Math.round(clamp01(v) * 255).toString(16).padStart(2, '0');
  return `#${byte(r)}${byte(g)}${byte(b)}`;
}

export function hexToLinear(hex: string): Rgb {
  const [r, g, b] = parseHex(hex);
  return [toLinear(r), toLinear(g), toLinear(b)];
}

export function simulateCvd(hex: string, kind: Deficiency): string {
  const [r, g, b] = hexToLinear(hex);
  const [m0, m1, m2] = MACHADO[kind];
  const lr = clamp01(m0[0] * r + m0[1] * g + m0[2] * b);
  const lg = clamp01(m1[0] * r + m1[1] * g + m1[2] * b);
  const lb = clamp01(m2[0] * r + m2[1] * g + m2[2] * b);
  return formatHex([fromLinear(lr), fromLinear(lg), fromLinear(lb)]);
}

/** WCAG 2.x relative luminance. */
export function luminance(hex: string): number {
  const [r, g, b] = hexToLinear(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2.x contrast ratio (1..21). */
export function contrast(a: string, b: string): number {
  const la = luminance(a), lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Björn Ottosson OKLab from hex. */
export function toOklab(hex: string): readonly [L: number, a: number, b: number] {
  const [r, g, b] = hexToLinear(hex);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s,
  ];
}

export function oklabDistance(a: string, b: string): number {
  const [l1, a1, b1] = toOklab(a), [l2, a2, b2] = toOklab(b);
  return Math.hypot(l1 - l2, a1 - a2, b1 - b2);
}

/** CIE Lab (D65) from hex. */
export function toLab(hex: string): readonly [L: number, a: number, b: number] {
  const [r, g, b] = hexToLinear(hex);
  const x = (0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047;
  const y = 0.2126729 * r + 0.7151522 * g + 0.0721750 * b;
  const z = (0.0193339 * r + 0.1191920 * g + 0.9503041 * b) / 1.08883;
  const f = (t: number) => (t > 216 / 24389 ? Math.cbrt(t) : (841 / 108) * t + 4 / 29);
  const fx = f(x), fy = f(y), fz = f(z);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

/** CIEDE2000 colour difference (Sharma et al. 2005, kL = kC = kH = 1). */
export function ciede2000(hex1: string, hex2: string): number {
  const [L1, a1, b1] = toLab(hex1), [L2, a2, b2] = toLab(hex2);
  const rad = Math.PI / 180, deg = 180 / Math.PI;
  const C1 = Math.hypot(a1, b1), C2 = Math.hypot(a2, b2);
  const Cbar = (C1 + C2) / 2;
  const Cbar7 = Cbar ** 7;
  const G = 0.5 * (1 - Math.sqrt(Cbar7 / (Cbar7 + 25 ** 7)));
  const a1p = (1 + G) * a1, a2p = (1 + G) * a2;
  const C1p = Math.hypot(a1p, b1), C2p = Math.hypot(a2p, b2);
  const hue = (ap: number, bp: number) => {
    if (ap === 0 && bp === 0) return 0;
    const h = Math.atan2(bp, ap) * deg;
    return h >= 0 ? h : h + 360;
  };
  const h1p = hue(a1p, b1), h2p = hue(a2p, b2);
  const dLp = L2 - L1, dCp = C2p - C1p;
  const dhp = (() => {
    if (C1p * C2p === 0) return 0;
    const d = h2p - h1p;
    if (Math.abs(d) <= 180) return d;
    return d > 180 ? d - 360 : d + 360;
  })();
  const dHp = 2 * Math.sqrt(C1p * C2p) * Math.sin((dhp / 2) * rad);
  const Lbarp = (L1 + L2) / 2, Cbarp = (C1p + C2p) / 2;
  const hbarp = (() => {
    if (C1p * C2p === 0) return h1p + h2p;
    if (Math.abs(h1p - h2p) <= 180) return (h1p + h2p) / 2;
    return h1p + h2p < 360 ? (h1p + h2p + 360) / 2 : (h1p + h2p - 360) / 2;
  })();
  const T = 1
    - 0.17 * Math.cos((hbarp - 30) * rad)
    + 0.24 * Math.cos((2 * hbarp) * rad)
    + 0.32 * Math.cos((3 * hbarp + 6) * rad)
    - 0.20 * Math.cos((4 * hbarp - 63) * rad);
  const dTheta = 30 * Math.exp(-(((hbarp - 275) / 25) ** 2));
  const Cbarp7 = Cbarp ** 7;
  const RC = 2 * Math.sqrt(Cbarp7 / (Cbarp7 + 25 ** 7));
  const Lbarp50 = (Lbarp - 50) ** 2;
  const SL = 1 + (0.015 * Lbarp50) / Math.sqrt(20 + Lbarp50);
  const SC = 1 + 0.045 * Cbarp;
  const SH = 1 + 0.015 * Cbarp * T;
  const RT = -Math.sin(2 * dTheta * rad) * RC;
  const tL = dLp / SL, tC = dCp / SC, tH = dHp / SH;
  return Math.sqrt(tL * tL + tC * tC + tH * tH + RT * tC * tH);
}

export interface PairMetric {
  min: number;
  pair: readonly [number, number];
}

export function minPair(colors: readonly string[], dist: (a: string, b: string) => number): PairMetric {
  let min = Infinity;
  let pair: [number, number] = [0, 1];
  for (let i = 0; i < colors.length; i++) {
    for (let j = i + 1; j < colors.length; j++) {
      const d = dist(colors[i]!, colors[j]!);
      if (d < min) { min = d; pair = [i, j]; }
    }
  }
  return { min, pair };
}

export interface ColorRow {
  index: number;
  hex: string;
  okL: number;
  whiteContrast: number;
  inkContrast: number;
  bestContrast: number;
  sandLightOk: number;
  sandLightDe: number;
  sandRedOk: number;
  sandRedDe: number;
}

export interface PaletteReport {
  colors: readonly string[];
  rows: readonly ColorRow[];
  oklab: PairMetric;
  de00: PairMetric;
  protanopia: { oklab: PairMetric; de00: PairMetric };
  deuteranopia: { oklab: PairMetric; de00: PairMetric };
  tritanopia: { oklab: PairMetric; de00: PairMetric };
  prefixes: Readonly<Record<2 | 3 | 4, { oklab: PairMetric; de00: PairMetric; protanDe: number; deutanDe: number; tritanDe: number }>>;
  minWhiteContrast: number;
  minBestContrast: number;
  minSandLightOk: number;
  minSandLightDe: number;
  minSandRedOk: number;
  minSandRedDe: number;
  lightnessSpread: number;
}

export function evaluate(colors: readonly string[]): PaletteReport {
  const rows: ColorRow[] = colors.map((hex, index) => {
    const [okL] = toOklab(hex);
    const whiteContrast = contrast(hex, WHITE);
    const inkContrast = contrast(hex, INK);
    return {
      index,
      hex,
      okL,
      whiteContrast,
      inkContrast,
      bestContrast: Math.max(whiteContrast, inkContrast),
      sandLightOk: oklabDistance(hex, SANDS.light),
      sandLightDe: ciede2000(hex, SANDS.light),
      sandRedOk: oklabDistance(hex, SANDS.red),
      sandRedDe: ciede2000(hex, SANDS.red),
    };
  });
  const cvd = (kind: Deficiency, list: readonly string[]) => {
    const sim = list.map((c) => simulateCvd(c, kind));
    return { oklab: minPair(sim, oklabDistance), de00: minPair(sim, ciede2000) };
  };
  const prefix = (n: number) => {
    const sub = colors.slice(0, n);
    return {
      oklab: minPair(sub, oklabDistance),
      de00: minPair(sub, ciede2000),
      protanDe: cvd('protanopia', sub).de00.min,
      deutanDe: cvd('deuteranopia', sub).de00.min,
      tritanDe: cvd('tritanopia', sub).de00.min,
    };
  };
  const ls = rows.map((r) => r.okL);
  return {
    colors,
    rows,
    oklab: minPair(colors, oklabDistance),
    de00: minPair(colors, ciede2000),
    protanopia: cvd('protanopia', colors),
    deuteranopia: cvd('deuteranopia', colors),
    tritanopia: cvd('tritanopia', colors),
    prefixes: { 2: prefix(2), 3: prefix(3), 4: prefix(4) },
    minWhiteContrast: Math.min(...rows.map((r) => r.whiteContrast)),
    minBestContrast: Math.min(...rows.map((r) => r.bestContrast)),
    minSandLightOk: Math.min(...rows.map((r) => r.sandLightOk)),
    minSandLightDe: Math.min(...rows.map((r) => r.sandLightDe)),
    minSandRedOk: Math.min(...rows.map((r) => r.sandRedOk)),
    minSandRedDe: Math.min(...rows.map((r) => r.sandRedDe)),
    lightnessSpread: Math.max(...ls) - Math.min(...ls),
  };
}

const f2 = (n: number) => n.toFixed(2);
const f3 = (n: number) => n.toFixed(3);
const pairStr = ([a, b]: readonly [number, number]) => `${a + 1}-${b + 1}`;

export function formatTable(label: string, report: PaletteReport): string {
  const lines = [
    `=== ${label} ===`,
    '#  Hex      OKL    vs #fff  vs #37123f  SandL(OK/dE)   SandR(OK/dE)',
    ...report.rows.map((r) =>
      `${r.index + 1}  ${r.hex}  ${f3(r.okL)}  ${f2(r.whiteContrast).padStart(7)}  ${f2(r.inkContrast).padStart(10)}  ${f3(r.sandLightOk)} / ${f2(r.sandLightDe).padStart(5)}  ${f3(r.sandRedOk)} / ${f2(r.sandRedDe).padStart(5)}`
    ),
    '',
    `Min pair (all ${report.colors.length}):   OKLab ${f3(report.oklab.min)} (${pairStr(report.oklab.pair)}) | dE00 ${f2(report.de00.min)} (${pairStr(report.de00.pair)})`,
    `Protanopia:        OKLab ${f3(report.protanopia.oklab.min)} (${pairStr(report.protanopia.oklab.pair)}) | dE00 ${f2(report.protanopia.de00.min)} (${pairStr(report.protanopia.de00.pair)})`,
    `Deuteranopia:      OKLab ${f3(report.deuteranopia.oklab.min)} (${pairStr(report.deuteranopia.oklab.pair)}) | dE00 ${f2(report.deuteranopia.de00.min)} (${pairStr(report.deuteranopia.de00.pair)})`,
    `Tritanopia:        OKLab ${f3(report.tritanopia.oklab.min)} (${pairStr(report.tritanopia.oklab.pair)}) | dE00 ${f2(report.tritanopia.de00.min)} (${pairStr(report.tritanopia.de00.pair)})`,
    `First 2/3/4 dE00:  ${f2(report.prefixes[2].de00.min)} / ${f2(report.prefixes[3].de00.min)} / ${f2(report.prefixes[4].de00.min)}  (OKLab ${f3(report.prefixes[2].oklab.min)} / ${f3(report.prefixes[3].oklab.min)} / ${f3(report.prefixes[4].oklab.min)})`,
    `First 4 CVD dE00:  P ${f2(report.prefixes[4].protanDe)} | D ${f2(report.prefixes[4].deutanDe)} | T ${f2(report.prefixes[4].tritanDe)}`,
    `Min contrast:      white ${f2(report.minWhiteContrast)} | best(white/ink) ${f2(report.minBestContrast)} | OKL spread ${f3(report.lightnessSpread)}`,
    `Min sand dist:     light ${f3(report.minSandLightOk)} / dE ${f2(report.minSandLightDe)} | red ${f3(report.minSandRedOk)} / dE ${f2(report.minSandRedDe)}`,
  ];
  return lines.join('\n');
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const args = process.argv.slice(2);
  if (args.length > 0) {
    console.log(formatTable('CLI palette', evaluate(args)));
  } else {
    const { COLORS } = await import('../frame/colors.ts');
    console.log(formatTable('frame/colors.ts COLORS', evaluate(COLORS)));
  }
}
