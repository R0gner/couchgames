/** Both ends of the way from a phone to the screen, with a clock and ways of their own */
import { describe, expect, test } from 'vitest';
import { read, REST, write, type PadState } from '../remote';
import type { Direct } from './direct';
import { PadSender, type Clock } from './padsend';
import { Held } from './padtake';

const pressed = (buttons: number, x = 0): PadState => ({ buttons, axes: [x, 0, 0, 0] });

function clock() {
  let now = 1000, id = 0;
  const timers = new Map<number, { at: number; what: () => void }>();
  const c: Clock = { now: () => now, later: (what, ms) => { timers.set(++id, { at: now + ms, what }); return id; }, stop: (t) => { timers.delete(t as number); } };
  const pass = (ms: number): void => {
    const end = now + ms;
    for (;;) {
      const next = Array.from(timers).filter(([, t]) => t.at <= end).sort((a, b) => a[1].at - b[1].at)[0];
      if (!next) break;
      timers.delete(next[0]);
      now = next[1].at;
      next[1].what();
    }
    now = end;
  };
  return { c, pass };
}

function phone(answers = true) {
  const { c, pass } = clock(), server: string[] = [], direct: string[] = [], lines: { line: Direct & { open: boolean }; heard(): void; closed: boolean }[] = [];
  const how = { answers, open: true };
  const sender = new PadSender({ pad: (p) => server.push(p), wire: () => undefined }, c, (_, onText) => {
    const it = { closed: false, heard: () => onText(''), line: { open: how.open, send: (p: string) => { direct.push(p); if (how.answers) onText(''); }, answer: () => undefined, close: () => { it.closed = true; it.line.open = false; } } };
    lines.push(it);
    return it.line;
  });
  const states = (list: string[]) => list.map((p) => read(p)!.buttons);
  return { sender, pass, server, direct, lines, how, states, clear: () => { server.length = 0; direct.length = 0; } };
}

describe('the phone', () => {
  test('directly as soon as it is answered there, and what was said last again', () => {
    const { sender, pass, server, direct, states, clear } = phone();
    pass(500);
    expect(sender.isDirect).toBe(true);
    clear();
    sender.set(pressed(1));
    expect(states(direct)).toEqual([1]);
    pass(100);
    expect(states(direct)).toEqual([1, 1, 1]);
    pass(1000);
    expect(states(direct).length).toBeLessThan(10);
    expect(server).toEqual([]);
    const numbers = direct.map((p) => read(p)!.n);
    expect(numbers).toEqual(numbers.slice().sort((a, b) => a - b));
    expect(new Set(numbers).size).toBe(numbers.length);
  });
  test('through the server until then, and again when the direct way says nothing any more', () => {
    const { sender, pass, server, direct, how, states, clear } = phone(false);
    pass(300);
    sender.set(pressed(1));
    expect(states(server).pop()).toBe(1);
    how.answers = true;
    pass(400);
    clear();
    sender.set(pressed(2));
    expect([states(server), states(direct)]).toEqual([[], [2]]);
    how.answers = false;
    pass(700);
    clear();
    sender.set(pressed(4));
    expect([states(server), states(direct)]).toEqual([[4], [4]]);
  });
  test('a way that never opens is tried again, less and less often', () => {
    const { pass, lines, how } = phone();
    how.open = false;
    pass(60_000);
    const first = lines.length;
    expect(first).toBeGreaterThan(2);
    pass(600_000);
    expect(lines.length - first).toBeLessThan(12);
    expect(lines.filter((l) => !l.closed).length).toBeLessThanOrEqual(1);
  });
  test('a stick that moves all the time is not said more often than anybody can see, a button at once', () => {
    const { sender, pass, direct, states, clear } = phone();
    pass(500);
    clear();
    for (let i = 1; i <= 100; i++) { sender.set(pressed(0, i / 100)); pass(1); }
    expect(direct.length).toBeLessThan(20);
    expect(read(direct[direct.length - 1])!.axes[0]).toBeGreaterThan(0.9);
    sender.set(pressed(0, -1));
    sender.set(pressed(1, -1));
    expect(states(direct).pop()).toBe(1);
  });
  test('whoever does not look at their phone lets go on both ways, and then it is silent until they do', () => {
    const { sender, pass, server, direct, states, lines, clear } = phone();
    pass(500);
    sender.set(pressed(1, 1));
    clear();
    sender.sleep(true);
    expect([states(server), states(direct)]).toEqual([[0], [0]]);
    expect(read(server[0])!.axes).toEqual([0, 0, 0, 0]);
    pass(120_000);
    expect(server.length + direct.length).toBe(2);
    clear();
    sender.sleep(false);
    // The way there was is still good
    expect(states(direct)).toEqual([0]);
    sender.set(pressed(2));
    pass(1000);
    expect(states(direct).pop()).toBe(2);
    expect(sender.isDirect).toBe(true);
    expect(lines).toHaveLength(1);
  });
  test('at the end everything is let go, on both ways', () => {
    const { sender, pass, server, direct, states } = phone();
    pass(500);
    sender.set(pressed(1));
    sender.close();
    expect([states(server).pop(), states(direct).pop()]).toEqual([0, 0]);
    const n = server.length + direct.length;
    sender.set(pressed(1));
    pass(5000);
    expect(server.length + direct.length).toBe(n);
  });
});

describe('the screen', () => {
  test('whatever is late does not count', () => {
    const h = new Held();
    expect([h.take(write(10, pressed(1)), 0), h.take(write(9, REST), 1), h.take(write(10, REST), 1), h.take('nonsense', 1)]).toEqual([true, false, false, false]);
    expect(h.shown.buttons).toBe(1);
  });
  test('a tap that was over before the game has looked is seen as well', () => {
    const h = new Held();
    h.take(write(1, pressed(1)), 100);
    h.take(write(2, REST), 100);
    expect(h.shown.buttons).toBe(1);
    expect(h.look(120)).toBe(20);
    expect(h.look(140)).toBeNull();
    expect(h.shown.buttons).toBe(0);
    // One that was held for longer ends at once
    h.take(write(3, pressed(2)), 200);
    h.take(write(4, pressed(4)), 260);
    expect(h.shown.buttons).toBe(4);
  });
  test('nothing stays pressed when nothing comes any more', () => {
    const h = new Held();
    h.take(write(1, pressed(1, 0.5)), 0);
    expect(h.look(400)).toBe(600);
    h.look(1000);
    expect(h.shown).toEqual(REST);
    h.take(write(2, pressed(1)), 1500);
    expect(h.shown.buttons).toBe(1);
  });
  test('a phone whose clock was set back is heard again', () => {
    const h = new Held();
    h.take(write(1_000_000, pressed(1)), 0);
    expect(h.take(write(500_000, REST), 100)).toBe(true);
  });
});
