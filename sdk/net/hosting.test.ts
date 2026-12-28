import { describe, expect, test } from 'vitest';
import { Hosting, NUMBERS, type About, type Action, type Happening } from './hosting';

const PC: About = { score: 50, hidden: false, direct: true }, PHONE: About = { ...PC, score: 0 };
/** Server and devices in time. Everybody who is not `mute` is heard all the time, and lines are as they are said to be. */
class Table {
  now = 0;
  readonly hosting = new Hosting();
  readonly done: Action[] = [];
  readonly here = new Set<number>();
  readonly mute = new Set<number>();
  /** Whoever is in the same network, by the time a line takes */
  readonly near = new Map<number, number>();
  quiet = true;
  /** Pages answer at once */
  answers = true;
  on(what: Happening): void {
    for (const a of this.hosting.on(what, this.now)) {
      this.done.push(a);
      if (a.do === 'try' && a.host !== null) this.lines(a.host);
      if (a.do === 'give' && this.answers) this.on({ t: 'confirm', id: a.to, change: a.change });
      if (a.do === 'ask' && this.answers) this.on({ t: 'state', id: a.from, change: this.hosting.change, last: true });
    }
  }
  private lines(to: number): void { for (const id of this.here) if (id !== to && this.near.has(id) && this.near.has(to)) this.on({ t: 'line', id, to, ms: this.near.get(id)! }); }
  join(id: number, about = PC, near = true): this {
    if (near) this.near.set(id, 3);
    this.here.add(id);
    this.on({ t: 'join', id, about });
    this.on({ t: 'way', id, ms: 40 });
    return this;
  }
  leave(id: number): this { this.here.delete(id); this.on({ t: 'leave', id }); return this; }
  pass(ms: number): this {
    for (const end = this.now + ms; this.now < end;) {
      this.now += 100;
      for (const id of this.here) if (!this.mute.has(id)) this.on({ t: 'heard', id });
      this.on({ t: 'quiet', on: this.quiet });
    }
    return this;
  }
  get host(): number | null { return this.hosting.computes; }
  get last(): Action | undefined { return this.done[this.done.length - 1]; }
  why(): unknown { return this.done.flatMap((a) => (a.do === 'change' ? [a.why] : [])).pop(); }
}
const alone = () => new Table().join(1).pass(4000);
/** Two in one network, the page of the first one computes */
const lan = () => { const t = new Table().join(1).join(2, PHONE).pass(5000); expect(t.host).toBe(1); return t; };

describe('who computes', () => {
  test('a room begins on the server', () => expect(new Table().join(1).host).toBe(null));
  test('alone: the page', () => expect(alone().host).toBe(1));
  test('in one network: the page of one of them, the best one', () => expect(new Table().join(1).join(2, { ...PC, score: 90 }).pass(5000).host).toBe(2));
  test('with somebody from outside: the server, for all', () => expect(new Table().join(1).join(2).join(3, PC, false).pass(120_000).host).toBe(null));
  test('phones and tablets never do', () => expect(new Table().join(1, PHONE).pass(60_000).host).toBe(null));
  test('a line that is not clearly shorter is no reason', () => { const t = new Table().join(1); t.near.set(2, 30); t.here.add(2); t.on({ t: 'join', id: 2, about: PHONE }); t.on({ t: 'way', id: 2, ms: 40 }); expect(t.pass(60_000).host).toBe(null); });
  test('between two of them it is whoever did before, until the new one has confirmed', () => {
    const t = new Table().join(1);
    t.answers = false;
    while (t.last?.do !== 'give') t.pass(100);
    expect([t.host, t.hosting.handover, t.hosting.change]).toEqual([null, true, 1]);
  });
});

describe('what happens', () => {
  test('a second device joins: the server at once, the page as soon as the line stands', () => {
    const t = alone().join(2, PHONE);
    expect([t.host, t.why()]).toEqual([null, 'joined']);
    expect(t.pass(5000).host).toBe(1);
  });
  test('another one joins from the same network: carried by the server until it is directly connected', () => {
    const t = lan().join(3, PHONE);
    expect(t.host).toBe(null);
    expect(t.pass(5000).host).toBe(1);
  });
  test('somebody joins from outside: the server', () => {
    const t = lan().join(3, PHONE, false);
    expect(t.host).toBe(null);
    expect(t.pass(60_000).host).toBe(null);
  });
  test('the last one from outside leaves: a page, but only at a quiet moment', () => {
    const t = lan().join(3, PHONE, false).pass(10_000).leave(3);
    t.quiet = false;
    expect(t.pass(60_000).host).toBe(null);
    t.quiet = true;
    expect(t.pass(100).host).toBe(1);
  });
  test('a direct line breaks, or gets worse than the way over the server: the server at once', () => {
    for (const [ms, why] of [[null, 'line'], [41, 'worse']] as const) {
      const t = lan();
      t.on({ t: 'line', id: 2, to: 1, ms });
      expect([t.host, t.why()]).toEqual([null, why]);
    }
  });
  test('the page that computes is hidden, too slow, or leaves: the server at once', () => {
    const all: [Happening, string][] = [[{ t: 'hidden', id: 1, on: true }, 'hidden'], [{ t: 'slow', id: 1 }, 'slow'], [{ t: 'leave', id: 1 }, 'left']];
    for (const [what, why] of all) for (const make of what.t === 'leave' ? [lan] : [lan, alone]) { const t = make(); t.on(what); expect([t.host, t.why()]).toEqual([null, why]); }
  });
  test('a page says goodbye with its last state: the server, without asking', () => {
    const t = lan(), { length } = t.done;
    t.on({ t: 'state', id: 1, change: t.hosting.change, last: true });
    expect(t.done.slice(length, length + 2).map((a) => a.do)).toEqual(['keep', 'change']);
    expect(t.host).toBe(null);
  });
  test('the page says nothing for about a second while others are heard: the server', () => {
    const t = lan();
    t.mute.add(1);
    expect(t.pass(900).host).toBe(1);
    expect([t.pass(400).host, t.why()]).toEqual([null, 'silent']);
  });
  test('the server is not reachable for a while: the page goes on, and has time to come back', () => {
    const t = lan();
    t.mute.add(1).add(2);
    expect(t.pass(30_000).host).toBe(1);
    expect(t.hosting.cutOff(t.now)).toBe(true);
    t.mute.delete(2);
    expect(t.pass(4000).host).toBe(1);
    t.mute.delete(1);
    expect(t.pass(10_000).host).toBe(1);
  });
  test('if it does not come back the server goes on', () => {
    const t = lan();
    t.mute.add(1).add(2);
    t.pass(30_000).mute.delete(2);
    expect(t.pass(5500).host).toBe(null);
  });
  test('the switch in the menu says no, whoever turns it: the server, as long as it does', () => {
    const t = lan();
    t.on({ t: 'switch', id: 2, on: false });
    expect(t.host).toBe(null);
    expect(t.pass(60_000).host).toBe(null);
    t.on({ t: 'switch', id: 2, on: true });
    expect(t.pass(5000).host).toBe(1);
  });
});

describe('rules for a change', () => {
  test('whatever comes from before the last one is ignored', () => {
    const t = lan(), old = t.hosting.change;
    t.on({ t: 'switch', id: 2, on: false });
    const { length } = t.done, { change } = t.hosting;
    expect(change).toBeGreaterThan(old);
    t.on({ t: 'state', id: 1, change: old, last: true });
    t.on({ t: 'confirm', id: 1, change: old });
    expect([t.done.length, t.hosting.change]).toEqual([length, change]);
  });
  test('without a confirmation the server goes on after half a second, and a late one does not count', () => {
    const t = new Table().join(1);
    t.answers = false;
    while (t.last?.do !== 'give') t.pass(100);
    const { change } = t.last;
    t.pass(400);
    expect(t.last.do).toBe('give');
    t.pass(100);
    expect(t.last.do).toBe('goOn');
    t.on({ t: 'confirm', id: 1, change });
    expect([t.host, t.hosting.change]).toEqual([null, 1]);
  });
  test('a page that cannot do anything with the state is not asked again', () => {
    const t = new Table().join(1);
    t.answers = false;
    while (t.last?.do !== 'give') t.pass(100);
    t.on({ t: 'refuse', id: 1, change: t.last.change });
    const { length } = t.done;
    t.pass(200_000);
    expect(t.done.slice(length).filter((a) => a.do === 'give')).toEqual([]);
  });
  test('a page that does not send its last state is waited for only briefly', () => {
    const t = lan();
    t.answers = false;
    t.on({ t: 'switch', id: 2, on: false });
    expect([t.last?.do, t.host]).toEqual(['ask', 1]);
    expect(t.pass(NUMBERS.ask).host).toBe(null);
  });
  test('back after an outage its line ends once more, before a new state is here: the old one does not count', () => {
    const t = lan();
    t.answers = false;
    t.mute.add(1).add(2);
    t.pass(5000);
    t.on({ t: 'heard', id: 2 }); // it is back first
    t.on({ t: 'join', id: 3, about: PC });
    t.on({ t: 'heard', id: 1 });
    expect(t.last).toEqual({ do: 'ask', from: 1 });
    t.on({ t: 'state', id: 1, change: t.hosting.change, last: false });
    t.on({ t: 'lost', id: 1 });
    expect(t.host).toBe(1);
    t.mute.delete(2);
    t.pass(1000);
    expect([t.host, t.last]).toEqual([1, { do: 'keep' }]);
    // It is asked again, and has the last word
    t.on({ t: 'back', id: 1, about: PC, change: t.hosting.change });
    expect(t.last).toEqual({ do: 'ask', from: 1 });
    t.on({ t: 'state', id: 1, change: t.hosting.change, last: true });
    expect([t.host, t.why()]).toEqual([null, 'joined']);
  });
  test('back without knowing who computes now, with a direct line that still stands: the server computes, so that it hears it', () => {
    const t = lan();
    t.on({ t: 'lost', id: 2 });
    t.on({ t: 'back', id: 2, about: PHONE, change: t.hosting.change - 1 });
    t.on({ t: 'line', id: 2, to: 1, ms: 3 });
    expect([t.host, t.why()]).toEqual([null, 'line']);
    // The line counts again
    t.on({ t: 'line', id: 2, to: 1, ms: 3 });
    expect(t.pass(60_000).host).toBe(1);
  });
  test('it does not swing: after every fault it takes longer', () => {
    const t = lan(), waits: number[] = [];
    for (let i = 0; i < 6; i++) {
      t.on({ t: 'line', id: 2, to: 1, ms: null });
      t.on({ t: 'line', id: 2, to: 1, ms: 3 });
      const from = t.now;
      while (t.host === null) t.pass(100);
      waits.push(t.now - from);
    }
    expect(waits).toEqual([5000, 10_000, 20_000, 40_000, 60_000, 60_000]);
  });
  test('if lines to one page do not work, it is the turn of the next one', () => {
    const t = new Table().join(1, PC, false).join(2, { ...PC, score: 90 }).join(3, PHONE);
    expect(t.pass(30_000).done.flatMap((a) => (a.do === 'try' ? [a.host] : []))).toEqual(expect.arrayContaining([2, 1]));
  });
});

describe('hybrid relay and cross-subnet direct', () => {
  test('three local and one outside within fairness cap: couch desktop hosts and relays the outside peer', () => {
    const t = new Table().join(1).join(2, PHONE).join(3, PHONE).join(4, PHONE, false);
    expect(t.pass(12_000).host).toBe(1);
  });
  test('one local and one outside: stays on the server (no direct peer)', () => {
    const t = new Table().join(1).join(2, PHONE, false);
    expect(t.pass(60_000).host).toBe(null);
  });
  test('three local and one far outside exceeding fairCap: stays on the server', () => {
    const t = new Table().join(1).join(2, PHONE).join(3, PHONE).join(4, PHONE, false);
    t.on({ t: 'way', id: 4, ms: 90 });
    expect(t.pass(60_000).host).toBe(null);
  });
  test('three local with a slow host way exceeding fairExtra: stays on the server', () => {
    const t = new Table().join(1).join(2, PHONE).join(3, PHONE).join(4, PHONE, false);
    t.on({ t: 'way', id: 1, ms: 70 });
    expect(t.pass(60_000).host).toBe(null);
  });
  test('two local and one remote with a direct STUN line: couch desktop hosts', () => {
    const t = new Table().join(1).join(2, PHONE);
    t.near.set(3, 25);
    t.here.add(3);
    t.on({ t: 'join', id: 3, about: PHONE });
    t.on({ t: 'way', id: 3, ms: 40 });
    expect(t.pass(5000).host).toBe(1);
  });
  test('one direct line breaks in a four-device room within fairness cap: keeps computing via relay', () => {
    const t = new Table().join(1).join(2, PHONE).join(3, PHONE).join(4, PHONE).pass(5000);
    expect(t.host).toBe(1);
    t.on({ t: 'line', id: 4, to: 1, ms: null });
    expect(t.host).toBe(1);
    expect(t.pass(5000).host).toBe(1);
  });
  test('one direct line breaks and relayed peer exceeds fairCap: falls back to server', () => {
    const t = new Table().join(1).join(2, PHONE).join(3, PHONE).join(4, PHONE).pass(5000);
    expect(t.host).toBe(1);
    t.on({ t: 'way', id: 4, ms: 110 });
    t.on({ t: 'line', id: 4, to: 1, ms: null });
    expect([t.host, t.why()]).toEqual([null, 'line']);
  });
  test('fairCap 0 disables hybrid relay', () => {
    const t = new Table();
    (t as unknown as { hosting: Hosting }).hosting = new Hosting({ ...NUMBERS, fairCap: 0 });
    t.join(1).join(2, PHONE).join(3, PHONE).join(4, PHONE, false);
    expect(t.pass(60_000).host).toBe(null);
  });
});
