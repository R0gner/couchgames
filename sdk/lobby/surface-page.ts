/**
 * Runs in the page, as text: Playwright hands it over, so everything it needs is inside of the function. Nothing of it stays there:
 * whatever it changes to look (pointer-events, the place of a movement) it takes back before the browser draws again.
 */
export interface Asked {
  as: 'phone' | 'screen';
  /** Smallest side of whatever can be tapped, in pixels. On a screen as if it were 1280 x 720. */
  target: number;
  /** Smallest letters: pixels on a phone, per cent of the height on a screen */
  text: number;
  contrast: number;
  /** For large letters: 24 pixels on a phone, 4.5 % of the height on a screen, a little less if they are bold */
  contrastLarge: number;
  exceptions: { rule: string; at?: string; text?: string; pattern?: [source: string, flags: string]; limit: number }[];
}
export interface Raw {
  rule: string; name: string; css: string; value: number;
  /** The other one, for two things on top of each other */
  other?: string;
  /** cut-off: how it is cut off */
  how?: 'shortened' | 'cut' | 'gone' | 'field';
  /** For a target: both sides */
  size?: string;
  allowed: number;
  item: number;
  /** Alike, for one line instead of ten */
  like: string;
}
export interface Seen {
  found: Raw[]; texts: number; targets: number;
  /** Which exceptions were needed */
  used: number[];
  /** Contrast that cannot be known */
  unknown: { name: string; why: 'picture' | 'effect' }[];
  /** For whoever asks what lies over this frame: places of each item */
  places: { item: number; name: string; css: string; text: string; points: [number, number][]; /** The exception for whatever lies over it */ except: number }[];
}
export type Above = { item: number; share: number; other: string; behind: boolean }[];
/** Points of a frame in this page: what lies over them? */
export interface Probe { frame: Element | null; places: Seen['places'] }

export async function lookInPage({ asked, probe }: { asked: Asked; probe?: Probe }): Promise<Seen | Above> {
  type Box = { l: number; t: number; r: number; b: number };
  type Color = [r: number, g: number, b: number, a: number];
  interface Side { at: number; by: Element | null; scrolls: boolean }
  interface Clip { l: Side; t: Side; r: Side; b: Side }
  interface Item { id: number; e: Element; text: string; lines: Box[]; target: boolean; box: Box; size: number; field: boolean; behind: boolean }

  const frame = (): Promise<unknown> => new Promise((done) => { const late = setTimeout(done, 250); requestAnimationFrame(() => { clearTimeout(late); done(0); }); });
  const atMost = (ms: number, what: Promise<unknown>): Promise<unknown> => Promise.race([what, new Promise((done) => { setTimeout(done, ms); })]);
  const all = (root: Document | ShadowRoot | Element = document, out: Element[] = []): Element[] => {
    for (const e of Array.from(root.children)) {
      if (/^(HEAD|SCRIPT|STYLE|TEMPLATE|NOSCRIPT|TITLE|DATALIST|OPTION|OPTGROUP|DEFS|SYMBOL|CLIPPATH|MASK)$/i.test(e.tagName)) continue;
      out.push(e);
      if (e.shadowRoot) all(e.shadowRoot, out);
      all(e, out);
    }
    return out;
  };
  const up = (e: Element): Element | null => e.assignedSlot ?? e.parentElement ?? (e.getRootNode() instanceof ShadowRoot ? (e.getRootNode() as ShadowRoot).host : null);
  const holds = (outer: Element, inner: Element | null): boolean => { for (let e = inner; e; e = up(e)) if (e === outer) return true; return false; };
  const animations = (): Animation[] => document.getAnimations().filter((a) => a.effect && (a.timeline === document.timeline || !a.timeline) && a.playState !== 'finished');
  const endless = (a: Animation): boolean => !Number.isFinite(Number(a.effect!.getComputedTiming().endTime));

  // ---- until nothing changes any more: fonts, pictures, and whatever a script moves
  await atMost(5000, document.fonts.ready);
  await atMost(5000, Promise.all(Array.from(document.images).filter((i) => !i.complete && i.loading !== 'lazy').map((i) => new Promise((done) => { i.addEventListener('load', done); i.addEventListener('error', done); }))));
  const where = (): string => {
    const moving = new Set(animations().map((a) => (a.effect as KeyframeEffect).target)), out: string[] = [String(innerWidth), String(innerHeight)];
    const go = (e: Element): void => {
      if (moving.has(e)) return;
      const r = e.getBoundingClientRect();
      out.push(`${r.x | 0},${r.y | 0},${r.width | 0},${r.height | 0}`);
      for (const c of Array.from((e.shadowRoot ?? e).children)) go(c);
    };
    if (document.body) go(document.body);
    return out.join();
  };
  await frame();
  for (let last = where(), n = 0; n < 120; n++) { await frame(); const now = where(); if (now === last) break; last = now; }

  // ---- movements that end are looked at as they end, endless ones as they begin
  const held: [Animation, CSSNumberish | null][] = [];
  const W = innerWidth, H = innerHeight, tv = asked.as === 'screen', full = Math.min(H, (W * 9) / 16);
  /** One pixel: of the phone, or of a screen as if it were 1280 x 720. Whatever is reported is counted in it, so it is the same on every size. */
  const u = tv ? full / 720 : 1, target = asked.target * u, smallest = tv ? (full * asked.text) / 100 : asked.text, page = document.scrollingElement ?? document.documentElement, sheets: [Document | ShadowRoot, CSSStyleSheet[]][] = [];
  try {
    for (const a of animations()) {
      const was = a.currentTime;
      try { a.currentTime = endless(a) ? 0 : Number(a.effect!.getComputedTiming().endTime); held.push([a, was]); } catch { /* bound to scrolling */ }
    }
    const styles = new Map<Element, CSSStyleDeclaration>(), css = (e: Element): CSSStyleDeclaration => { let s = styles.get(e); if (!s) styles.set(e, s = getComputedStyle(e)); return s; };
    const boxes = new Map<Element, Box>(), boxOf = (e: Element): Box => { let b = boxes.get(e); if (!b) { const r = e.getBoundingClientRect(); boxes.set(e, b = { l: r.left, t: r.top, r: r.right, b: r.bottom }); } return b; };
    const wide = (b: Box): number => b.r - b.l, high = (b: Box): number => b.b - b.t;
    const cross = (a: Box, b: Box): Box => ({ l: Math.max(a.l, b.l), t: Math.max(a.t, b.t), r: Math.min(a.r, b.r), b: Math.min(a.b, b.b) });
    const empty = (b: Box): boolean => b.r - b.l < 1 || b.b - b.t < 1;
    const within = (b: Box, x: number, y: number): boolean => x >= b.l && x <= b.r && y >= b.t && y <= b.b;
    const memo = <T>(of: (e: Element) => T): ((e: Element) => T) => { const known = new Map<Element, T>(); return (e) => { if (!known.has(e)) known.set(e, of(e)); return known.get(e)!; }; };

    const paper = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!, colors = new Map<string, Color>();
    paper.canvas.width = paper.canvas.height = 1;
    const color = (s: string): Color => {
      let c = colors.get(s);
      if (c) return c;
      const m = /^rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)$/.exec(s);
      if (m) c = [Number(m[1]), Number(m[2]), Number(m[3]), m[4] === undefined ? 1 : Number(m[4])];
      else { paper.clearRect(0, 0, 1, 1); paper.fillStyle = 'rgba(0,0,0,0)'; paper.fillStyle = s; paper.fillRect(0, 0, 1, 1); const d = paper.getImageData(0, 0, 1, 1).data; c = [d[0]!, d[1]!, d[2]!, d[3]! / 255]; }
      colors.set(s, c);
      return c;
    };

    const opacity: (e: Element) => number = memo((e) => { const p = up(e); return Number(css(e).opacity) * (p ? opacity(p) : 1); });
    const transformed = (e: Element): boolean => { const s = css(e); return s.transform !== 'none' || (s.translate ?? 'none') !== 'none'; };
    /** Its overflow is not that of the page: the root has one of its own */
    const bodyApart = !!document.body && css(document.documentElement).overflowY !== 'visible';
    const holdsFixed = (e: Element): boolean => { const s = css(e); return transformed(e) || s.filter !== 'none' || s.perspective !== 'none' || /paint|strict|content/.test(s.contain); };
    /** In which box it stands, for what cuts it off */
    const around = (e: Element): Element | null => {
      const position = css(e).position;
      let p = up(e);
      if (position === 'fixed') while (p && !holdsFixed(p)) p = up(p);
      if (position === 'absolute') while (p && css(p).position === 'static' && !holdsFixed(p)) p = up(p);
      return p;
    };
    const NONE: Clip = { l: { at: -1e9, by: null, scrolls: false }, t: { at: -1e9, by: null, scrolls: false }, r: { at: 1e9, by: null, scrolls: false }, b: { at: 1e9, by: null, scrolls: false } };
    /** What cuts off the content of e */
    const clip: (e: Element) => Clip = memo((e) => {
      const p = around(e), outer = p ? clip(p) : NONE, s = css(e);
      if (e === document.documentElement || (e === document.body && !bodyApart) || e instanceof SVGElement && !(e instanceof SVGSVGElement) || s.display === 'inline' || s.display === 'contents') return outer;
      if (s.overflowX === 'visible' && s.overflowY === 'visible') return outer;
      const r = boxOf(e), h = e as HTMLElement, scale = h.offsetWidth ? wide(r) / h.offsetWidth : 1, px = (v: string): number => parseFloat(v) * scale || 0;
      const side = (at: number, was: Side, how: string, more: boolean, sign: 1 | -1): Side => (how === 'visible' || (at - was.at) * sign <= 0 ? was : { at, by: e, scrolls: /auto|scroll/.test(how) && more });
      const x = e.scrollWidth > e.clientWidth + 1, y = e.scrollHeight > e.clientHeight + 1;
      return {
        l: side(r.l + px(s.borderLeftWidth), outer.l, s.overflowX, x, 1), t: side(r.t + px(s.borderTopWidth), outer.t, s.overflowY, y, 1),
        r: side(r.r - px(s.borderRightWidth), outer.r, s.overflowX, x, -1), b: side(r.b - px(s.borderBottomWidth), outer.b, s.overflowY, y, -1),
      };
    });
    const overflow = (axis: 'overflowX' | 'overflowY'): boolean => { const root = css(document.documentElement)[axis], body = document.body ? css(document.body)[axis] : 'visible'; return !/hidden|clip/.test(root) && !(root === 'visible' && /hidden|clip/.test(body)); };
    const inBody = (axis: 'overflowX' | 'overflowY'): number => (bodyApart && /auto|scroll/.test(css(document.body)[axis]) ? (axis === 'overflowX' ? document.body.scrollWidth - document.body.clientWidth : document.body.scrollHeight - document.body.clientHeight) : 0);
    const moreX = Math.max(overflow('overflowX') ? page.scrollWidth - W : 0, inBody('overflowX')), moreY = Math.max(overflow('overflowY') ? page.scrollHeight - H : 0, inBody('overflowY')), pageX = moreX > 1, pageY = moreY > 1;

    // ---- what can be tapped
    const ROLES = /^(button|link|checkbox|radio|switch|tab|menuitem|menuitemradio|menuitemcheckbox|option|slider)$/;
    const labelled = (e: Element): Element | null => (e instanceof HTMLLabelElement ? e.control : null);
    const targetOf: (e: Element) => Element | null = memo((e) => {
      const p = up(e), s = css(e);
      const own = e.matches('button, a[href], select, textarea, summary, input:not([type=hidden]), [onclick], [contenteditable=""], [contenteditable=true]') || ROLES.test(e.getAttribute('role') ?? '') || !!labelled(e);
      if (own) {
        const control = labelled(e), l = e instanceof HTMLInputElement ? e.closest('label') : null;
        // The words beside a field belong to it. If it cannot be seen itself, they are what is tapped.
        if (control && !holds(e, control)) { const b = boxOf(control); return css(control).visibility === 'visible' && opacity(control) > 0.05 && wide(b) > 8 && high(b) > 8 ? control : e; }
        return l ?? e;
      }
      // A hand instead of an arrow is there for a reason. It is handed down, so whoever has it first is meant.
      const outer = p ? targetOf(p) : null;
      if (outer) return outer;
      return s.cursor === 'pointer' && p && css(p).cursor !== 'pointer' ? e : null;
    });

    // ---- names a person understands
    const words = (s: string | null | undefined): string => { const t = (s ?? '').replace(/\s+/g, ' ').trim(); return t.length > 50 ? `${t.slice(0, 48)}…` : t; };
    const said = (e: Element): string => words(e.getAttribute('aria-label')) || words((e as HTMLElement).innerText ?? e.textContent) || words((e as HTMLInputElement).placeholder) || words(e.getAttribute('title')) || words(e.querySelector('[aria-label]')?.getAttribute('aria-label') ?? e.querySelector('img[alt]')?.getAttribute('alt') ?? e.querySelector('title')?.textContent);
    const pathOf = (e: Element): string => `${e.tagName.toLowerCase()}${Array.from(e.classList).map((c) => `.${c}`).join('')}`;
    const kind = (e: Element): string => (e.matches('a') ? 'link' : e.matches('input, textarea, select') ? 'field' : 'button');
    const nameOf = (e: Element): string => {
      const target = targetOf(e) === e, text = said(e);
      if (target) return text ? `${kind(e)} "${text}"` : `${kind(e)} without a name`;
      return text ? `"${text}"` : `a ${e.tagName.toLowerCase()} without text`;
    };
    /** For a thing without a name of its own, such as the line in a picture: whoever has one around it */
    const named = (e: Element, under: Element): string => {
      if (said(e)) return `${nameOf(e)} (${pathOf(e)})`;
      const svg = e instanceof SVGElement ? e.closest('svg') ?? e : e, what = /^(svg|IMG|CANVAS|VIDEO)$/.test(svg.tagName) ? 'a picture' : 'something without text';
      for (let p = up(svg); p && p !== document.body && !holds(p, under); p = up(p)) if (said(p)) return `${what} (${pathOf(svg)}) of ${nameOf(p)} (${pathOf(p)})`;
      return `${what} (${pathOf(svg)})`;
    };

    // ---- texts, line by line, as large as their letters are
    const fontOf = (s: CSSStyleDeclaration): string => s.font || `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
    const cased = (s: CSSStyleDeclaration, t: string): string => (s.textTransform === 'uppercase' ? t.toUpperCase() : s.textTransform === 'lowercase' ? t.toLowerCase() : t);
    const ink = (s: CSSStyleDeclaration, text: string): TextMetrics => { paper.font = fontOf(s); return paper.measureText(cased(s, text)); };
    const turned: (e: Element) => boolean = memo((e) => { const t = css(e).transform, p = up(e), m = t === 'none' ? null : new DOMMatrix(t); return (!!m && (Math.abs(m.b) > 0.001 || Math.abs(m.c) > 0.001)) || (css(e).rotate ?? 'none') !== 'none' || (!!p && turned(p)); });
    const scaleOf: (e: Element) => number = memo((e) => {
      const t = css(e).transform, own = css(e).scale ?? 'none', p = up(e), m = t === 'none' ? null : new DOMMatrix(t);
      return (m ? Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) : 1) * (own === 'none' ? 1 : parseFloat(own)) * (p ? scaleOf(p) : 1);
    });
    const linesOf = (e: Element, nodes: Text[]): { lines: Box[]; size: number } => {
      const s = css(e), px = parseFloat(s.fontSize), lines: Box[] = [];
      let size = px * scaleOf(e);
      for (const node of nodes) {
        const range = document.createRange();
        range.selectNodeContents(node);
        const m = ink(s, node.data.trim()), full = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent, spacing = parseFloat(s.letterSpacing) || 0;
        for (const r of Array.from(range.getClientRects())) {
          if (r.width < 0.5 || r.height < 0.5) continue;
          const scale = full ? r.height / full : 1, base = r.top + m.fontBoundingBoxAscent * scale;
          if (e instanceof SVGElement) size = px * scale;
          lines.push(turned(e) || !full ? { l: r.left, t: r.top, r: r.right, b: r.bottom } : { l: r.left, t: base - m.actualBoundingBoxAscent * scale, r: r.right - Math.max(0, spacing) * scale, b: base + m.actualBoundingBoxDescent * scale });
        }
      }
      return { lines, size };
    };

    const everything = all(), items: Item[] = [], textAt = new Map<Element, Box[]>();
    const seen = (e: Element): boolean => css(e).visibility === 'visible' && opacity(e) > 0.05;
    for (const e of everything) {
      if (!seen(e)) continue;
      const nodes = Array.from(e.childNodes).filter((n): n is Text => n.nodeType === 3 && !!(n as Text).data.trim());
      const target = targetOf(e) === e, field = e instanceof HTMLInputElement || e instanceof HTMLTextAreaElement || e instanceof HTMLSelectElement;
      if (nodes.length && !field) {
        const { lines, size } = linesOf(e, nodes);
        if (lines.length && color(css(e).webkitTextFillColor || css(e).color)[3] > 0.05) { textAt.set(e, lines); items.push({ id: items.length, e, text: words(nodes.map((n) => n.data).join(' ')), lines, target: false, box: boxOf(e), size, field: false, behind: false }); }
      }
      if (field && !/^(checkbox|radio|range|color|file|image|hidden)$/.test((e as HTMLInputElement).type)) {
        const f = e as HTMLInputElement, text = f instanceof HTMLSelectElement ? f.selectedOptions[0]?.text ?? '' : f.value || f.placeholder;
        if (text.trim() && !empty(boxOf(e))) items.push({ id: items.length, e, text: words(text), lines: [boxOf(e)], target: false, box: boxOf(e), size: parseFloat(css(e).fontSize) * scaleOf(e), field: true, behind: false });
      }
      if (target && !empty(boxOf(e))) {
        // Label and field are one thing to tap
        const control = labelled(e), c = control && holds(e, control) ? boxOf(control) : null, b = boxOf(e);
        items.push({ id: items.length, e, text: said(e), lines: [], target: true, box: c && opacity(control!) > 0.05 ? { l: Math.min(b.l, c.l), t: Math.min(b.t, c.t), r: Math.max(b.r, c.r), b: Math.max(b.b, c.b) } : b, size: 0, field: false, behind: false });
      }
    }

    // ---- what lies where
    const stackIn = (root: Document | ShadowRoot, x: number, y: number): Element[] => root.elementsFromPoint(x, y).filter((e) => e.getRootNode() === root).flatMap((e) => (e.shadowRoot ? [...stackIn(e.shadowRoot, x, y), e] : [e]));
    const stack = (x: number, y: number): Element[] => stackIn(document, x, y);
    const taps = memo((e: Element) => css(e).pointerEvents !== 'none');
    everything.forEach(taps);
    const share = (e: Element): number => { const b = cross(boxOf(e), { l: 0, t: 0, r: W, b: H }); return empty(b) ? 0 : (wide(b) * high(b)) / (W * H); };
    const POPUP = 'dialog, [popover], [role=dialog], [role=alertdialog], [role=menu], [role=listbox], [role=tooltip], [role=status], [role=alert], [aria-modal=true]';
    const popup = (e: Element, under: Element): boolean => { for (let p: Element | null = e; p && !holds(p, under); p = up(p)) if (p.matches(POPUP)) return true; return false; };
    const solid = (e: Element): number => color(css(e).backgroundColor)[3] * opacity(e);
    /** Does it hide what is below it at this place? */
    const paints = (e: Element, x: number, y: number): boolean => {
      if (!seen(e) || (!taps(e) && share(e) > 0.6 && solid(e) < 0.9)) return false;
      if (solid(e) >= 0.5) return true;
      if (/^(IMG|VIDEO|CANVAS|IFRAME|OBJECT|EMBED)$/.test(e.tagName)) return opacity(e) >= 0.5;
      if (e instanceof SVGElement && !(e instanceof SVGSVGElement) && !(e instanceof SVGTextContentElement) && e.tagName !== 'g' && e.tagName !== 'use') { const s = css(e); return Math.max(s.fill === 'none' || s.fill.startsWith('url') ? 0 : color(s.fill)[3] * Number(s.fillOpacity), s.stroke === 'none' || s.stroke.startsWith('url') ? 0 : color(s.stroke)[3] * Number(s.strokeOpacity)) * opacity(e) >= 0.5; }
      if (/url\(/.test(css(e).backgroundImage)) return opacity(e) >= 0.5;
      return !!textAt.get(e)?.some((l) => within(l, x, y));
    };
    /** A page or a dialog over the page: what is below it is not of interest at the moment */
    const veil = (e: Element): boolean => share(e) > 0.6 && ((taps(e) && (solid(e) > 0.05 || css(e).backgroundImage !== 'none')) || solid(e) > 0.9);

    // Everything answers now, also what lets fingers through
    const sheet = new CSSStyleSheet();
    sheet.replaceSync('*{pointer-events:auto!important}');
    const answerAll = (): void => { for (const root of [document, ...everything.flatMap((e) => (e.shadowRoot ? [e.shadowRoot] : []))]) { sheets.push([root, Array.from(root.adoptedStyleSheets)]); root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet]; } };
    const answerAsBefore = (): void => { for (const [root, was] of sheets.splice(0)) root.adoptedStyleSheets = was; };

    if (probe) {
      const over = probe.frame!, f = boxOf(over);
      answerAll();
      return probe.places.map(({ item, points }) => {
        let hidden = 0, behind = 0, other: Element | null = null;
        for (const [x, y] of points) {
          const px = f.l + x * wide(f), py = f.t + y * high(f), list = stack(px, py), above = list.slice(0, Math.max(0, list.indexOf(over)));
          const by = above.find((e) => paints(e, px, py));
          if (above.some(veil)) behind++; else if (by && !popup(by, over)) { hidden++; other ??= by; }
        }
        return { item, share: points.length ? hidden / points.length : 0, other: other ? named(other, over) : '', behind: points.length > 0 && behind === points.length };
      });
    }

    const found: Raw[] = [], used = new Set<number>(), unknown: Seen['unknown'] = [], PLAIN = new Set(['contrast', 'covered', 'small-text', 'broken-word']);
    const LESS = new Set(['small-target', 'small-text', 'contrast']);
    const exceptionFor = (rule: string, i: Item): number => asked.exceptions.findIndex((x) => x.rule === rule && (!x.at || i.e.matches(x.at)) && (x.text === undefined || x.text === i.text) && (!x.pattern || new RegExp(...x.pattern).test(i.text)));
    /** found: pixels of this page, except for what is no length */
    const report = (rule: string, i: Item, measured: number, allowed: number, more: Partial<Raw> = {}): void => {
      const value = PLAIN.has(rule) ? measured : Math.round((measured / u) * 10) / 10;
      const name = i.target ? nameOf(i.e) : i.field ? `the text "${i.text}" in a field` : `"${i.text}"`, path = pathOf(i.e);
      const n = exceptionFor(rule, i), limit = asked.exceptions[n]?.limit ?? 0;
      if (n >= 0) { used.add(n); if (LESS.has(rule) ? value >= limit - 0.05 : value <= limit + 0.05) return; }
      found.push({ rule, name, css: path, value, allowed, item: i.id, like: `${rule} ${path} ${more.how ?? ''} ${more.other ?? ''}`, ...more });
    };
    const bodyItem: Item = { id: -1, e: document.body, text: 'the page', lines: [], target: false, box: { l: 0, t: 0, r: W, b: H }, size: 0, field: false, behind: false };
    if (pageX || pageY) report('scrolls', bodyItem, Math.max(moreX, moreY), 0, { name: 'the page' });

    // ---- is it there completely?
    const modal = ((): Element | null => { try { return Array.from(document.querySelectorAll(':modal')).pop() ?? null; } catch { return null; } })();
    const moved = (e: Element, to: Element | null): boolean => { for (let p: Element | null = e; p && p !== to; p = up(p)) if (transformed(p)) return true; return false; };
    const scrolled = new Set<Element>();
    const clipOf = (i: Item): Clip => { if (!i.target && !i.field) return clip(i.e); const p = around(i.e); return p ? clip(p) : NONE; };
    /** Its part that can be seen. null: it is parked somewhere on purpose, and not to be seen now */
    const shown = (i: Item): Box[] | null => {
      const parts = i.target ? [i.box] : i.lines, c = clipOf(i), out: Box[] = [];
      const slack = i.target ? u : Math.max(u, i.size * 0.06);
      let cut = 0, gone = 0, goneBy: Side | null = null, off = 0, away = 0, awayBy: 'x' | 'y' | null = null;
      const screen: Box = { l: 0, t: 0, r: W, b: H };
      for (const p of parts) {
        const sides = [[c.l, c.l.at - p.l, c.l.at - p.r], [c.t, c.t.at - p.t, c.t.at - p.b], [c.r, p.r - c.r.at, p.l - c.r.at], [c.b, p.b - c.b.at, p.t - c.b.at]] as const;
        const rest = cross(p, { l: c.l.at, t: c.t.at, r: c.r.at, b: c.b.at });
        for (const [side, much] of sides) if (much > slack && side.scrolls && side.by && side.by !== document.body) scrolled.add(side.by);
        const whole = sides.find(([, , past]) => past >= -slack / 2);
        if (whole) { if (!whole[0].scrolls) { gone++; goneBy ??= whole[0]; } continue; }
        // The ellipsis says itself that something is missing, see below
        for (const [side, much] of sides) if (!side.scrolls && much > slack && !(side.by && /ellipsis/.test(css(side.by).textOverflow) && (side === c.l || side === c.r))) cut = Math.max(cut, much);
        const outside = Math.max(pageX ? 0 : -rest.l, pageX ? 0 : rest.r - W, pageY ? 0 : -rest.t, pageY ? 0 : rest.b - H);
        if (empty(cross(rest, screen))) { if (outside > slack) { away++; awayBy = rest.r <= 1 || rest.l >= W - 1 ? 'x' : 'y'; off = Math.max(off, outside); } continue; }
        if (outside > slack) off = Math.max(off, outside);
        out.push(cross(rest, screen));
      }
      if (gone && !out.length && !away) {
        // Closed, on another page of a row, or moved away: on purpose. Below the end of a box that hides it: a fault.
        const by = goneBy!.by!, b = boxOf(by);
        if (goneBy !== c.b || high(b) < 8 * u || wide(b) < 8 * u || moved(i.e, by) || empty(cross(b, screen))) return null;
        report('cut-off', i, Math.max(...parts.map((p) => p.b - c.b.at)), 0, { how: 'gone' });
        return null;
      }
      if (away && !out.length) {
        if (moved(i.e, null) || parts.every((p) => p.r < -W || p.b < -H || p.l > 2 * W)) return null;
        // Beside the picture as a whole, for a panel that slides in
        if (awayBy === 'x' && ((): boolean => { for (let p: Element | null = i.e; p; p = up(p)) if (/fixed|absolute/.test(css(p).position) && (boxOf(p).l >= W - 1 || boxOf(p).r <= 1)) return true; return false; })()) return null;
        report('outside', i, off, 0);
        return null;
      }
      if (cut || gone) report('cut-off', i, Math.max(cut, gone ? i.size : 0), 0, { how: 'cut' });
      if (off) report('outside', i, off, 0);
      return out;
    };
    const visible = new Map<Item, Box[]>();

    // First who is behind something large: nothing about them is of interest
    const sample = (b: Box, columns: number, rows: number, inset: number): [number, number][] => {
      const out: [number, number][] = [], x0 = b.l + inset, y0 = b.t + inset, w = Math.max(0, wide(b) - 2 * inset), h = Math.max(0, high(b) - 2 * inset);
      for (let r = 0; r < rows; r++) for (let n = 0; n < columns; n++) out.push([x0 + (columns === 1 ? w / 2 : (w * n) / (columns - 1)), y0 + (rows === 1 ? h / 2 : (h * r) / (rows - 1))]);
      return out.filter(([x, y]) => x >= 0 && y >= 0 && x < W && y < H);
    };
    const own = (i: Item, e: Element): boolean => holds(i.e, e) || (i.target && targetOf(e) === i.e);
    interface At { x: number; y: number; list: Element[]; from: number }
    const hits = (i: Item, points: [number, number][]): At[] => points.map(([x, y]) => { const list = stack(x, y); return { x, y, list, from: list.findIndex((e) => own(i, e)) }; }).filter((h) => h.from >= 0);

    // A few places first. Only where something else reaches into it, and does not lie below it there, are there many.
    const inPicture = (i: Item): Box => { const c = clipOf(i); return cross({ l: c.l.at, t: c.t.at, r: c.r.at, b: c.b.at }, { l: 0, t: 0, r: W, b: H }); };
    const few = (b: Box, columns: number, rows: number): [number, number][] => { const x = wide(b) / columns / 2, y = high(b) / rows / 2; return sample({ l: b.l + x, t: b.t + y, r: b.r - x, b: b.b - y }, columns, rows, 0); };
    const reaching = (i: Item, area: Box, at: At[], things: readonly { e: Element; boxes: Box[] }[]): boolean => {
      const below = new Set(at.flatMap((h) => h.list.slice(h.from)));
      return things.some(({ e, boxes: all }) => !below.has(e) && all.some((x) => !empty(cross(x, area))) && !own(i, e) && !holds(e, i.e));
    };
    // As a finger would hit it
    const tapped = new Map<Item, At[]>(), touching = everything.filter((e) => taps(e) && css(e).visibility === 'visible' && !empty(boxOf(e))).map((e) => ({ e, boxes: [boxOf(e)] }));
    for (const i of items) if (i.target) {
      const b = cross(i.box, inPicture(i));
      if (empty(b)) continue;
      const at = hits(i, few(b, 3, 2));
      tapped.set(i, at.length && !reaching(i, b, at, touching) ? at : hits(i, sample(b, 7, 5, Math.min(3 * u, wide(b) / 4, high(b) / 4))));
    }
    const probeTarget = (i: Item, x: number, y: number): boolean => x >= 0 && y >= 0 && x < W && y < H && ((e) => !!e && own(i, e))(stack(x, y)[0]);
    const effective = (i: Item): { w: number; h: number } => {
      const b = i.box, x = (b.l + b.r) / 2, y = (b.t + b.b) / 2;
      const reach = (dx: number, dy: number, from: number): number => { let d = from; while (d < target && probeTarget(i, x + dx * (d + 1), y + dy * (d + 1))) d++; return d; };
      return { w: wide(b) >= target - 0.5 ? wide(b) : reach(1, 0, wide(b) / 2) + reach(-1, 0, wide(b) / 2), h: high(b) >= target - 0.5 ? high(b) : reach(0, 1, high(b) / 2) + reach(0, -1, high(b) / 2) };
    };
    const sizes = new Map<Item, { w: number; h: number }>();
    for (const i of tapped.keys()) sizes.set(i, effective(i));
    answerAll();
    const covered = new Map<Item, At[]>(), hiding = everything.filter((e) => !empty(boxOf(e)) && seen(e) && (textAt.has(e) || solid(e) >= 0.5 || css(e).backgroundImage !== 'none' || /^(IMG|VIDEO|CANVAS|IFRAME|OBJECT|EMBED)$/.test(e.tagName) || (e instanceof SVGElement && !(e instanceof SVGSVGElement))))
      .map((e) => ({ e, boxes: textAt.has(e) && solid(e) < 0.5 ? textAt.get(e)! : [boxOf(e)] }));
    for (const i of items) {
      const area = inPicture(i), lines = i.lines.map((l) => cross(l, area)).filter((b) => !empty(b));
      let at: At[];
      if (i.target) at = tapped.get(i)?.length ? tapped.get(i)! : hits(i, few(cross(i.box, area), 3, 2));
      else {
        at = lines.flatMap((b) => { const here = hits(i, few(b, Math.max(2, Math.min(6, Math.round(wide(b) / Math.max(8, i.size * 2)))), 1)); return reaching(i, b, here, hiding) ? hits(i, sample(b, Math.max(2, Math.min(12, Math.ceil(wide(b) / Math.max(8, i.size * 0.6)))), 3, Math.min(high(b) * 0.15, wide(b) / 4))) : here; });
      }
      covered.set(i, at);
      i.behind = !!(modal && !holds(modal, i.e)) || !!i.e.closest('[inert]') || (at.length > 0 && at.every((h) => h.list.slice(0, h.from).some((e) => veil(e) && !holds(e, i.e)))) || (i.target && !!tapped.get(i)?.length && tapped.get(i)!.every((h) => h.list.slice(0, h.from).some((e) => share(e) > 0.6 && !holds(e, i.e))));
    }
    for (const i of items) if (!i.behind) { const s = shown(i); if (s) visible.set(i, s); }
    // What has to be scrolled, once for the box and not for everything in it
    for (const e of scrolled) if (!items.some((i) => i.behind && holds(e, i.e))) {
      const s = css(e), more = Math.max(/auto|scroll/.test(s.overflowY) ? e.scrollHeight - e.clientHeight : 0, /auto|scroll/.test(s.overflowX) ? e.scrollWidth - e.clientWidth : 0);
      report('scrolls', { ...bodyItem, e, text: said(e) }, more, 0, { name: `the part with "${said(e)}"` });
    }

    // ---- one by one
    const lum = ([r, g, b]: Color | number[]): number => { const f = (v: number): number => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r!) + 0.7152 * f(g!) + 0.0722 * f(b!); };
    const ratio = (a: Color, b: Color): number => { const [x, y] = [lum(a), lum(b)]; return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
    const over = (top: Color, below: Color): Color => { const a = top[3] + below[3] * (1 - top[3]); return a ? [0, 1, 2].map((n) => (top[n]! * top[3] + below[n]! * below[3] * (1 - top[3])) / a).concat(a) as Color : [0, 0, 0, 0]; };
    const groups: (e: Element) => Element[] = memo((e) => { const p = up(e), before = p ? groups(p) : []; return css(e).opacity === '1' ? before : [...before, e]; });
    interface Layer { colors: Color[]; groups: Element[] }
    /** From the back to the front. Whatever has an opacity is mixed by itself first, and then laid over the rest. */
    const mix = (layers: { color: Color; groups: Element[] }[], depth = 0): Color => {
      let out: Color = [0, 0, 0, 0];
      for (let n = 0; n < layers.length;) {
        const g = layers[n]!.groups[depth];
        if (!g) { out = over(layers[n++]!.color, out); continue; }
        let end = n;
        while (end < layers.length && layers[end]!.groups[depth] === g) end++;
        const c = mix(layers.slice(n, end), depth + 1);
        out = over([c[0], c[1], c[2], c[3] * Number(css(g).opacity)], out);
        n = end;
      }
      return out;
    };
    const pseudo = memo((e: Element) => ['::before', '::after'].some((p) => { const s = getComputedStyle(e, p); return s.content !== 'none' && s.content !== 'normal' && s.display !== 'none' && (color(s.backgroundColor)[3] > 0.05 || s.backgroundImage !== 'none') && s.position !== 'static'; }));
    const stops = (image: string): Color[] | null => { if (/url\(|image|paint|element\(/.test(image.replace(/^[\w-]*gradient/, ''))) return null; const all = image.match(/(?:rgba?|hsla?|color|oklch|oklab|lab|lch)\([^()]*\)/g); return all && /gradient/.test(image) ? all.map(color) : null; };
    /** The colours behind a text at one place, from the front to the back, or why they cannot be known */
    const behindAt = (i: Item, h: At): Layer[] | 'picture' | 'effect' => {
      const out: Layer[] = [];
      for (const e of h.list.slice(h.from)) {
        if (holds(i.e, e) && e !== i.e) continue;
        const s = css(e), g = groups(e);
        if (s.visibility !== 'visible') continue;
        if (/^(IMG|VIDEO|CANVAS|IFRAME|OBJECT|EMBED)$/.test(e.tagName)) return 'picture';
        if (e instanceof SVGElement && !(e instanceof SVGSVGElement)) {
          if (e === i.e || e instanceof SVGTextContentElement || /^(g|use)$/.test(e.tagName)) continue;
          if (/url/.test(s.fill + s.stroke)) return 'picture';
          const fill = s.fill === 'none' ? null : color(s.fill), stroke = s.stroke === 'none' || !parseFloat(s.strokeWidth) ? null : color(s.stroke), a = Number(s.fillOpacity);
          const either = [fill && ([fill[0], fill[1], fill[2], fill[3] * a] as Color), stroke].filter((c): c is Color => !!c && c[3] > 0);
          if (either.length) out.push({ colors: either, groups: g });
          if (either.length && either.every((c) => c[3] > 0.99) && !g.length) return out;
          continue;
        }
        if (s.mixBlendMode !== 'normal') return 'effect';
        if (pseudo(e)) return 'effect';
        if (s.backgroundImage !== 'none' && !/text/.test(s.backgroundClip)) { const c = stops(s.backgroundImage); if (!c) return 'picture'; out.push({ colors: c, groups: g }); if (c.every((x) => x[3] > 0.99) && !g.length) return out; }
        const c = color(s.backgroundColor);
        if (c[3] > 0) out.push({ colors: [c], groups: g });
        if (c[3] > 0.99 && !g.length) return out;
      }
      // Nothing solid down to the page itself: white, but in a frame it is whatever lies below the frame
      if (window !== window.parent) return 'picture';
      out.push({ colors: [[255, 255, 255, 1]], groups: [] });
      return out;
    };
    const letters = /[\p{L}\p{N}]/u;
    const contrast = (i: Item, at: At[]): void => {
      if (i.e.closest('button:disabled, input:disabled, select:disabled, textarea:disabled, fieldset:disabled, [aria-disabled=true]') || !letters.test(i.text)) return;
      const s = css(i.e), bold = Number(s.fontWeight) >= 700, large = i.size >= (tv ? full * 0.045 : 24) || (bold && i.size >= (tv ? full * 0.035 : 18.66)), least = large ? asked.contrastLarge : asked.contrast;
      if (/text/.test(s.backgroundClip) || i.e.matches(':autofill')) { unknown.push({ name: `"${i.text}"`, why: 'effect' }); return; }
      for (let p: Element | null = i.e; p; p = up(p)) if (css(p).mixBlendMode !== 'normal' || (css(p).filter !== 'none' && !/^(drop-shadow\((?:[^()]|\([^()]*\))*\)\s*)+$/.test(css(p).filter))) { unknown.push({ name: `"${i.text}"`, why: 'effect' }); return; }
      const holder = i.field && !(i.e as HTMLInputElement).value ? getComputedStyle(i.e, '::placeholder') : null;
      const fill = i.e instanceof SVGElement ? s.fill : holder ? holder.color : s.webkitTextFillColor || s.color;
      if (/^(url|none)/.test(fill)) { unknown.push({ name: `"${i.text}"`, why: 'effect' }); return; }
      const c = color(fill), text: Color = holder ? [c[0], c[1], c[2], c[3] * Number(holder.opacity)] : c;
      const each: number[] = [];
      let why: 'picture' | 'effect' | '' = '';
      for (const h of at) {
        const layers = behindAt(i, h);
        if (typeof layers === 'string') { why = layers; continue; }
        const back = layers.slice().reverse(), ways = Math.max(1, ...layers.map((l) => l.colors.length)), got: number[] = [];
        for (let n = 0; n < ways; n++) {
          const list = back.map((l) => ({ color: l.colors[n % l.colors.length]!, groups: l.groups })), without = mix(list), withText = mix([...list, { color: text, groups: groups(i.e) }]);
          got.push(ratio(withText, without));
        }
        const low = Math.min(...got), top = Math.max(...got);
        if (low < least - 0.05 && top >= least) { why = 'effect'; continue; }
        each.push(low);
      }
      // One place in a round corner says nothing about the letters
      const worst = each.sort((a, b) => a - b)[Math.floor(each.length * 0.15)] ?? 99;
      if (worst < least - 0.05) {
        // Letters with an edge of another colour can be read on anything
        const edge = s.textShadow !== 'none' ? /(?:rgba?|color)\([^()]*\)/.exec(s.textShadow)?.[0] : parseFloat(s.webkitTextStrokeWidth) > 0 ? s.webkitTextStrokeColor : i.e instanceof SVGElement && s.stroke !== 'none' ? s.stroke : undefined;
        if (edge && !/url/.test(edge) && ratio(color(edge), text) >= least && color(edge)[3] > 0.4) why = 'effect';
        else { report('contrast', i, Math.floor(worst * 10) / 10, least); return; }
      }
      if (why) unknown.push({ name: `"${i.text}"`, why });
    };
    const block = (e: Element): Element => { let b = e; while (css(b).display === 'inline' && up(b)) b = up(b)!; return b; };
    const drawn = (e: Element): boolean => { const s = css(e); return color(s.backgroundColor)[3] > 0.1 || s.backgroundImage !== 'none' || (parseFloat(s.borderTopWidth) > 0 && s.borderTopStyle !== 'none' && color(s.borderTopColor)[3] > 0.1); };

    for (const [i, parts] of visible) {
      if (i.target) {
        const at = tapped.get(i) ?? [], b = i.box, d = sizes.get(i), low = d ? Math.min(d.w, d.h) : 99999;
        if (d && low < target - 0.5) report('small-target', i, low, asked.target, { size: `${Math.round(d.w / u)} x ${Math.round(d.h / u)}` });
        const others = new Map<Element, number>(), things = new Map<Element, number>();
        for (const h of at) {
          const top = h.list.slice(0, h.from).find((e) => !holds(e, i.e) && !popup(e, i.e));
          if (!top || h.list.slice(0, h.from).some((e) => popup(e, i.e))) continue;
          const t = targetOf(top);
          if (t && holds(t, i.e)) continue;
          (t ? others : things).set(t ?? top, ((t ? others : things).get(t ?? top) ?? 0) + 1);
        }
        for (const [e] of others) {
          const o = items.find((x) => x.target && x.e === e), x = cross(b, o?.box ?? boxOf(e)), deep = Math.min(wide(x), high(x));
          if (deep > 4 * u) report('two-targets', i, deep, 4, { other: `${nameOf(e)} (${pathOf(e)})` });
        }
        const much = Math.max(0, ...things.values()) / Math.max(1, at.length);
        if (much > 0.08) report('covered', i, Math.round(much * 100), 0, { other: named(Array.from(things).sort((x, y) => y[1] - x[1])[0]![0], i.e) });
        continue;
      }
      if (i.size < smallest * 0.99 && letters.test(i.text)) report('small-text', i, Math.round((tv ? (i.size / full) * 100 : i.size) * 10) / 10, asked.text);
      if (i.field) {
        const f = i.e as HTMLInputElement, s = css(f), room = f.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
        const text = f instanceof HTMLSelectElement ? f.selectedOptions[0]?.text ?? '' : f.value ? '' : f.placeholder, width = ink(s, text).width + (parseFloat(s.letterSpacing) || 0) * text.length;
        if (width > room + 1 && !(f instanceof HTMLTextAreaElement)) report('cut-off', i, width - room, 0, { how: 'field' });
      } else {
        const b = block(i.e), s = css(b);
        const across = s.overflowX !== 'visible' && s.textOverflow === 'ellipsis' ? b.scrollWidth - b.clientWidth : 0, clamp = s.webkitLineClamp !== 'none' && s.overflowY !== 'visible' ? b.scrollHeight - b.clientHeight : 0;
        if (Math.max(across, clamp) > 1) report('cut-off', i, Math.max(across, clamp), 0, { how: 'shortened' });
        // Out of the button or the box it belongs to
        let holder: Element | null = i.e;
        // What hides the rest lets nothing stick out
        const hides = (e: Element): boolean => css(e).display !== 'inline' && (css(e).overflowX !== 'visible' || css(e).overflowY !== 'visible');
        // And out of the box around that one, as long as nothing on the way was put somewhere by hand
        for (let ends = false; holder && !ends; holder = up(holder)) {
          while (holder && holder !== document.body && (hides(holder) || (!drawn(holder) && targetOf(holder) !== holder))) holder = /absolute|fixed/.test(css(holder).position) || hides(holder) ? null : up(holder);
          if (!holder || holder === document.body || holder === document.documentElement || holder instanceof SVGElement || share(holder) >= 0.9 || turned(i.e)) break;
          const h = boxOf(holder), out = Math.max(...i.lines.map((l) => Math.max(h.l - l.l, h.t - l.t, l.r - h.r, l.b - h.b)));
          if (css(holder).display !== 'inline' && out > Math.max(2 * u, i.size * 0.1)) { report('sticks-out', i, out, 0, { other: holder === i.e ? 'its own box' : nameOf(holder) }); break; }
          ends = /absolute|fixed/.test(css(holder).position);
        }
        // A word that goes on in the next line without a hyphen
        if (i.lines.length > 1 && s.hyphens !== 'auto') for (const n of Array.from(i.e.childNodes)) if (n.nodeType === 3) for (const w of (n as Text).data.matchAll(/[\p{Script=Latin}\p{N}]{2,}/gu)) {
          const topOf = (from: number): number => { const r = document.createRange(); r.setStart(n, from); r.setEnd(n, from + 1); return Array.from(r.getClientRects()).pop()?.top ?? 0; };
          if (topOf(w.index + w[0].length - 1) - topOf(w.index) > i.size * 0.5) { report('broken-word', i, 1, 0, { other: w[0] }); break; }
        }
      }
      // Something over it
      const at = covered.get(i)!, over = new Map<Element, number>();
      for (const h of at) { const e = h.list.slice(0, h.from).find((x) => !holds(x, i.e) && paints(x, h.x, h.y)); if (e && !popup(e, i.e)) over.set(e, (over.get(e) ?? 0) + 1); }
      const hidden = Array.from(over.values()).reduce((a, b) => a + b, 0);
      if (hidden) report('covered', i, Math.max(1, Math.round((hidden / at.length) * 100)), 0, { other: named(Array.from(over).sort((x, y) => y[1] - x[1])[0]![0], i.e) });
      if (parts.length) contrast(i, at.filter((h) => !h.list.slice(0, h.from).some((e) => !holds(e, i.e) && paints(e, h.x, h.y))));
    }
    const places = items.filter((i) => visible.has(i)).map((i) => ({ item: i.id, name: i.target ? nameOf(i.e) : `"${i.text}"`, css: pathOf(i.e), text: i.text, points: (covered.get(i) ?? []).map((h): [number, number] => [h.x / W, h.y / H]), except: exceptionFor('covered', i) }));
    answerAsBefore();
    return { found, texts: Array.from(visible.keys()).filter((i) => !i.target).length, targets: Array.from(visible.keys()).filter((i) => i.target).length, used: Array.from(used), unknown, places };
  } finally {
    for (const [root, was] of sheets.splice(0)) root.adoptedStyleSheets = was;
    for (const [a, was] of held.reverse()) try { a.currentTime = was; } catch { /* is gone */ }
  }
}
