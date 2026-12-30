/**
 * What is wrong with menus, texts and buttons: cut off, covered, too small, too pale. It knows no names of classes and looks at whatever
 * is there, so a new page is checked without anybody thinking of it. docs/surfaces.md
 */
import type { Frame, Page } from '@playwright/test';
import { lookInPage, type Above, type Asked, type Raw, type Seen } from './surface-page';

export type SurfaceRule = 'scrolls' | 'cut-off' | 'outside' | 'sticks-out' | 'broken-word' | 'two-targets' | 'covered' | 'small-target' | 'small-text' | 'contrast' | 'unused-exception';

/** Something is fine although it looks wrong, or is known and not repaired yet: for one element and one rule */
export interface SurfaceException {
  rule: Exclude<SurfaceRule, 'unused-exception'>;
  /** The element, as a selector. It has to be the one a finding names, not one around it. */
  at?: string;
  /** Its text, all of it or a pattern. At least one of the two. */
  text?: string | RegExp;
  /** As bad as it may be, in what the finding measures. Anything worse is still found. */
  limit: number;
  reason: string;
  /** Not every run shows the element, so it is no finding if nothing has needed this. Leave it out in at least one test that always shows it. */
  sometimes?: boolean;
}
export interface SurfaceOptions {
  /** In somebody's hand, or seen from 4 metres */
  as: 'phone' | 'screen';
  /** Smallest side of whatever can be tapped, in pixels. On a screen as if it were 1280 x 720. Default 44. */
  target?: number;
  /**
   * Smallest letters: pixels on a phone (default 16), per cent of the height on a screen (default 2.5, which is 27 of 1080 lines).
   * false: this game has decided for itself how large its letters are, and nothing says a word about them.
   */
  text?: number | false;
  /** Between a text and what is behind it. Default 4.5, and 3 for large letters: 24 pixels, or 4.5 % of the height on a screen. */
  contrast?: number;
  /** What this page is called in the findings */
  name?: string;
}
export interface SurfaceFinding {
  rule: SurfaceRule;
  /** In words: button "Start" */
  what: string;
  /** Its tag and classes, to look for it in the code */
  css: string;
  /** Of the page, as it was given to look() */
  where: string;
  measured: number;
  allowed: number;
  /** The whole finding in one line, and what to do next */
  text: string;
  next: string;
  /** So many more are alike. The worst one is named. */
  more: number;
}
export interface Surface {
  findings: SurfaceFinding[];
  /** What was looked at */
  texts: number;
  targets: number;
  /** Texts whose contrast cannot be known: over a picture, or with an effect */
  unknown: { what: string; why: 'picture' | 'effect' }[];
}
/** A page with everything in its frames, or one frame. Whatever can only evaluate() is looked at without the frames in it. */
export type Looked = Page | Frame | Pick<Page, 'evaluate'>;

const NEXT: Readonly<Record<SurfaceRule, string>> = {
  scrolls: 'Make it fit: less at once, another page, or smaller pictures. Nobody finds what has to be scrolled to.',
  'cut-off': 'Give it more room or let it go on in the next line. If it may be shortened, like a long name, declare it.',
  outside: 'Keep it in the picture on the smallest size as well.',
  'sticks-out': 'Let the box grow with its text, or the text go on in the next line.',
  'broken-word': 'Give it more room, make the letters smaller, or say where it may be split with a soft hyphen (U+00AD).',
  'two-targets': 'Keep them apart, otherwise a finger hits the wrong one.',
  covered: 'Move one of the two, or give it a place of its own.',
  'small-target': 'Make it larger, or give it a larger field around it that can be tapped.',
  'small-text': 'Make the letters larger. If nobody has to read it, like who took a photo, declare it.',
  contrast: 'Make the letters darker or what is behind them lighter, or the other way round.',
  'unused-exception': 'What it was for is repaired or gone: take the exception out.',
};
/** By how much it is wrong, in words */
const SAYS: Readonly<Record<SurfaceRule, (f: Raw, unit: string) => string>> = {
  scrolls: (f, px) => `has to be scrolled, ${f.value} ${px} do not fit`,
  'cut-off': (f, px) => ({ shortened: `is shortened, ${f.value} ${px} are missing`, field: `does not fit into its field, ${f.value} ${px} are missing`, gone: `cannot be seen at all, it is below the end of a box that hides it`, cut: `is cut off by ${f.value} ${px}` })[f.how ?? 'cut'],
  outside: (f, px) => `is outside of the picture by ${f.value} ${px}`,
  'sticks-out': (f, px) => `sticks out of ${f.other} by ${f.value} ${px}`,
  'broken-word': (f) => `is split in the middle of the word "${f.other}"`,
  'two-targets': (f, px) => `and ${f.other} lie on each other by ${f.value} ${px}, ${f.allowed} are fine`,
  covered: (f) => `is covered by ${f.other}, ${f.value}% of it`,
  'small-target': (f, px) => `is ${f.size} ${px}, at least ${f.allowed} in both directions are needed`,
  'small-text': (f, px) => (px === 'px' ? `is written with ${f.value} px, at least ${f.allowed} are needed` : `is written with ${f.value}% of the height, at least ${f.allowed}% are needed`),
  contrast: (f) => `has a contrast of ${f.value}, at least ${f.allowed} is needed`,
  'unused-exception': () => '',
};
const LESS = new Set<string>(['small-target', 'small-text', 'contrast']);

const shorten = (s: string): string => (s.length > 90 ? `${s.slice(0, 88)}…` : s);
/** Ten buttons of the same kind with the same fault are one line */
function gather(raws: readonly Raw[], as: 'phone' | 'screen', where: string): SurfaceFinding[] {
  const groups = new Map<string, Raw[]>();
  for (const r of raws) { const g = groups.get(r.like); if (g) g.push(r); else groups.set(r.like, [r]); }
  return Array.from(groups.values(), (g) => {
    const f = g.reduce((a, b) => ((LESS.has(b.rule) ? b.value < a.value : b.value > a.value) ? b : a)), rule = f.rule as SurfaceRule, more = g.length - 1;
    const text = `${rule}: ${f.name} (${shorten(f.css)}) ${SAYS[rule](f, as === 'phone' ? 'px' : 'px of 1280 x 720')}${more ? `, and ${more} more like it` : ''}`;
    return { rule, what: f.name, css: f.css, where, measured: f.value, allowed: f.allowed, text, next: NEXT[rule], more };
  });
}

type InPage = (what: { asked: Asked; probe?: { frame: Element | null; places: Seen['places'] } }) => Promise<Seen | Above>;
interface Inside { raws: Raw[]; texts: number; targets: number; unknown: Surface['unknown']; places: Seen['places'] }
const isPage = (at: Looked): at is Page => 'mainFrame' in at, isFrame = (at: Looked): at is Frame => 'childFrames' in at;

/** Looks at pages with the same exceptions, and says at the end which of them nothing has needed. One for each test. */
export class Surfaces {
  readonly findings: SurfaceFinding[] = [];
  readonly unknown: (Surface['unknown'][number] & { where: string })[] = [];
  private readonly used = new Set<number>();
  private looks = 0;

  constructor(private readonly exceptions: readonly SurfaceException[] = [], private readonly usual: Partial<SurfaceOptions> = {}) {
    for (const x of exceptions) {
      if (!x.reason.trim()) throw new Error(`an exception for ${x.rule} has no reason`);
      if (!x.at && x.text === undefined) throw new Error(`an exception for ${x.rule} is for no element: say at or text`);
      if (!Number.isFinite(x.limit)) throw new Error(`an exception for ${x.rule} needs a limit`);
    }
  }

  /** What is wrong right now. Throws if there is nothing to be seen: then the check is broken, not the page fine. */
  async look(at: Looked, options: Partial<SurfaceOptions> = {}): Promise<Surface> {
    const { as, target = 44, text = as === 'screen' ? 2.5 : 16, contrast = 4.5, name = '' } = { ...this.usual, ...options };
    if (!as) throw new Error("say whether it is a phone or a screen that is seen from 4 metres: as: 'phone' or 'screen'");
    const asked: Asked = {
      as, target, text: text || 0, contrast, contrastLarge: Math.min(contrast, 3),
      exceptions: this.exceptions.map((x) => ({ rule: x.rule, limit: x.limit, ...(x.at ? { at: x.at } : {}), ...(typeof x.text === 'string' ? { text: x.text } : x.text ? { pattern: [x.text.source, x.text.flags.replace(/[gy]/g, '')] as [string, string] } : {}) })),
    };
    const { raws, texts, targets, unknown } = await this.inside(isPage(at) ? at.mainFrame() : at, asked);
    if (!texts && !targets) throw new Error(`the check is broken: ${name ? `"${name}"` : 'the page'} has no text and nothing to tap that can be seen. A picture on a canvas cannot be read.`);
    const findings = gather(raws, as, name);
    this.looks++;
    this.findings.push(...findings);
    this.unknown.push(...unknown.map((u) => ({ ...u, where: name })));
    return { findings, texts, targets, unknown };
  }

  /** Exceptions that nothing has needed, as findings */
  unused(): SurfaceFinding[] {
    if (!this.looks) throw new Error('the check is broken: nothing was looked at');
    return this.exceptions.flatMap((x, n): SurfaceFinding[] => {
      if (this.used.has(n) || x.sometimes) return [];
      const what = `the exception for ${x.at ?? ''}${x.at && x.text !== undefined ? ' with ' : ''}${x.text === undefined ? '' : `"${String(x.text)}"`}`;
      return [{ rule: 'unused-exception', what, css: x.at ?? '', where: '', measured: 0, allowed: 0, text: `unused-exception: ${what} and ${x.rule} was never needed. Its reason was: ${x.reason}`, next: NEXT['unused-exception'], more: 0 }];
    });
  }

  /** Throws with everything that was found, exceptions that nothing needs among it. For the end of a test. */
  check(): void {
    const all = [...this.findings, ...this.unused()];
    if (all.length) throw new Error(`something is wrong with what can be seen:\n${surfaceText(all)}`);
  }

  private async inside(at: Frame | Pick<Page, 'evaluate'>, asked: Asked): Promise<Inside> {
    const evaluate = at.evaluate.bind(at) as unknown as (does: InPage, what: unknown) => Promise<Seen | Above>;
    const { found, texts, targets, used, unknown, places } = await evaluate(lookInPage, { asked }) as Seen;
    used.forEach((n) => this.used.add(n));
    const out: Inside = { raws: found, texts, targets, unknown: unknown.map((u) => ({ what: u.name, why: u.why })), places };
    if (!isFrame(at as Looked)) return out;
    for (const child of (at as Frame).childFrames()) {
      const element = await child.frameElement().catch(() => null), box = await element?.boundingBox();
      if (!element || !box || box.width < 40 || box.height < 40 || !(await element.isVisible())) continue;
      const seen = await this.inside(child, asked);
      // What of this page lies over the frame
      const above = await evaluate(lookInPage, { asked, probe: { frame: element, places: seen.places } }) as Above;
      const by = new Map(above.map((a) => [a.item, a])), hidden = above.length > 0 && above.every((a) => a.behind);
      if (hidden) continue;
      out.texts += seen.texts; out.targets += seen.targets; out.unknown.push(...seen.unknown);
      out.raws.push(...seen.raws.filter((r) => !by.get(r.item)?.behind));
      for (const p of seen.places) {
        const a = by.get(p.item);
        if (!a || a.behind || !a.share) continue;
        const value = Math.max(1, Math.round(a.share * 100));
        if (p.except >= 0) { this.used.add(p.except); if (value <= this.exceptions[p.except]!.limit) continue; }
        out.raws.push({ rule: 'covered', name: p.name, css: p.css, value, allowed: 0, item: p.item, other: a.other, like: `covered ${p.css} ${a.other}` });
      }
    }
    return out;
  }
}

/** One page once. Exceptions that it does not need are findings as well. */
export async function lookAt(at: Looked, options: SurfaceOptions & { exceptions?: readonly SurfaceException[] }): Promise<Surface> {
  const all = new Surfaces(options.exceptions, options), seen = await all.look(at);
  return { ...seen, findings: [...seen.findings, ...all.unused()] };
}

/** For people and for agents: what, where, how much, and what to do next. Empty if nothing was found. */
export const surfaceText = (findings: readonly SurfaceFinding[]): string => findings.map((f) => `${f.where ? `${f.where}: ` : ''}${f.text}\n  Next: ${f.next}`).join('\n');
