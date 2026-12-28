/** One evening by chance: what may happen, and what has to be true after every step of it. */
import { unwrap, type Bytes } from '../frames';
import { NUMBERS as HOST_NUMBERS } from '../hosting';
import type { Room } from '../room';
import type { Runner } from '../runner';
import type { Session } from '../session';
import { Counting, Device, STEP, TURN, World, chance } from './world';

/** What nobody outside is meant to use, but a test may look at */
interface Inside { runner: Runner | null; offline: boolean; brings: unknown; brought: unknown; state: unknown; places: Map<number, unknown>; peers: Map<number, { open: boolean; ended: boolean; server: boolean }> }
const into = (one: Session | Room): Inside => one as unknown as Inside;
const heardBy = (room: Room, id: number): number => (room as unknown as { hosting: { devices: Map<number, { heard: number }> } }).hosting.devices.get(id)?.heard ?? 0;
const NUMBERS = { keep: 30_000, longest: 8000, wait: 2000, proven: 5000 };
/** In every fourth evening nobody waits long for those who are gone, so that rooms are gone as well */
const SHORT = { ...NUMBERS, empty: 4000, away: 9000 };
/** Time that may be lost, and one step because the steps do not fit into each other */
const MOST_BACK = 500 + STEP, MOST_BACK_ALONE = 2500 + STEP;

export interface Told { changes: number; pages: number; sent: number; /** Rooms that a page has brought along, and states nobody could load */ brought: number; spoiled: number }

export function evening(seed: number): Told {
  // In every fifth one the state is large, and not everybody has a good line
  const heavy = seed % 5 === 0 ? chance(seed + 1e6) : null, size = heavy ? (heavy() < 0.7 ? 150_000 : 400_000) : 0;
  const gone = seed % 4 === 1 ? chance(seed + 3e6) : null, world = new World(seed, gone ? SHORT : NUMBERS, size), { random, devices } = world, pick = <T>(all: readonly T[]): T | undefined => all[Math.floor(random() * all.length)];
  const between = (a: number, b: number): number => a + random() * (b - a), told: Told = { changes: 0, pages: 0, sent: 0, brought: 0, spoiled: 0 };
  // In half of all evenings everybody is in the same network
  const family = random() < 0.5 ? 1 : 0.6;
  const newDevice = (): Device => {
    const inside = random() < family;
    return linked(new Device(`d${devices.length + 1}`, inside, random() < 0.7 ? Math.ceil(random() * 100) : 0, between(20, 60)));
  };
  /** 1, 5, 10 or 40 Mbit/s */
  const linked = (d: Device): Device => { if (heavy) d.upload = [125, 625, 1250, 5000][Math.floor(heavy() * 4)]!; if (seed % 3 === 0) d.jitter = 25; return d; };
  const present = (): Device[] => devices.filter((d) => d.session && !d.gone);
  const fail = (what: string): never => { throw new Error(`seed ${seed}, at ${world.now} ms: ${what}`); };

  // What is true after every step

  /** For how long it can be heard by the server without a gap, or for how long it cannot */
  const well = new Map<Device, number>(), near = new Map<Device, number>(), ill = new Map<Device, number>(), outFor = new Map<Device, number>(), dozed = new Map<Device, number>();
  const watch = (): void => {
    for (const d of devices) {
      // A hidden page is heard as well
      const heard = !!d.session && d.session.reachable && d.frozenUntil <= world.now && d.cutUntil <= world.now, good = heard && !d.hidden;
      near.set(d, heard ? (near.get(d) ?? 0) + TURN : 0);
      well.set(d, good ? (well.get(d) ?? 0) + TURN : 0);
      if (d.hidden) dozed.set(d, world.now);
      if (!d.ended) outFor.set(d, d.session?.reachable ? 0 : (outFor.get(d) ?? 0) + TURN);
      ill.set(d, good || d.hidden ? 0 : (ill.get(d) ?? 0) + TURN);
    }
  };
  /** In the game although their place is gone, and since when */
  const strays = new Map<number, number>();
  /** Since when somebody has said such a state, if it may still be the last one */
  let spoiltAt = -Infinity, nowhere = false;
  const computed = new Set<Device>();
  let host: Device | null = null, change = 0, hostTime = 0, offline = false, free = false, wasAlone = false, state: unknown = null, handover = 0, phaseWas = '', fullAt = 0, heardAt = 0;
  const check = (): void => {
    watch();
    const { room } = world;
    for (const d of devices) {
      if (d.spoils) spoiltAt = world.now;
      if (!d.session || d.ended) continue;
      if (into(d.session).runner || into(d.session).brought) computed.add(d); else computed.delete(d);
    }
    // The state that somebody brings is still on its way
    if (room && into(room).brings) return;
    if (!room) {
      if (world.code && !gone && present().length) fail('the room is gone');
      nowhere = !!world.code;
      // Whoever computes brings the game along, if anybody can do something with it
      for (const d of present()) {
        if ((d.ended === 'lost' && (!computed.has(d) || world.now - spoiltAt < 1000)) || (d.ended === 'notFound' && !d.token)) { d.gone = true; d.session = null; }
        if (d.ended) { if (d.session) fail(`${d.name} has computed and is out: ${d.ended}`); }
      }
      return;
    }
    if (nowhere) {
      nowhere = false;
      told.brought++;
      host = null;
      ({ change } = room);
      hostTime = 0;
      strays.clear();
      offline = free = false;
    }
    const server = into(room).runner, computing = devices.filter((d) => d.session && into(d.session).runner && d.session.change === room.change);
    // Exactly one: the server or the page that the server has decided on
    if (room.host === 0 && (!server || computing.length)) fail(`the server computes, and ${computing.map((d) => d.name).join() || 'nobody'} does`);
    if (room.host && (server || computing.length > 1 || (computing[0] && computing[0].session!.place !== room.host))) fail('more than one computes');
    const { phase } = (room as unknown as { hosting: { phase: { t: string; longer?: boolean } } }).hosting;
    // From the server to a page and back at once are two of them
    handover = room.handover ? (phase.t === phaseWas ? handover : 0) + TURN : 0;
    phaseWas = phase.t;
    if (into(room).places.size >= 8) fullAt = world.now;
    if (handover === TURN) meanwhile();
    if (handover > (phase.longer ? 2100 : 600)) fail('nobody decides who computes');
    if (room.change !== change) {
      told.changes++;
      // From a state that could be loaded, which may be older
      const spoiled = world.now - spoiltAt < 20_000;
      if (spoiled && server) { told.spoiled++; server.game instanceof Counting && (server.game.lossy = true); }
      if (host && !room.host && !spoiled) {
        const back = (hostTime - server!.time) * STEP;
        // Nobody could reach the server, and then the page that went on did not come back either: the only case in which more is lost
        const alive = !!host.session && into(host.session).offline, // Of a hidden page nobody knows for sure how well it is heard
          waited = Math.max(...present().map((d) => (d === host ? 0 : world.now - (dozed.get(d) ?? -Infinity) < 2500 ? Infinity : near.get(d)!)));
        // Alone the server waits longer for the last word, during which the page may go on without hearing the question. And a large state
        // needs its time, with a pause before the next one.
        const most = wasAlone ? MOST_BACK_ALONE + 2000 + (heavy ? 6 * (size / host.upload) : 0) : MOST_BACK;
        // Unless something new has happened to it right after it was back
        const known = well.get(host)! > 500 || (ill.get(host)! > 1000 && world.now - heardAt > 1000);
        // If somebody is back within the second in which it does not count as silent yet, the server cannot know that it went on.
        // While nobody else could reach the server a page goes on, however slow its line is
        const upload = heavy ? 6 * (size / host.upload) : 0;
        if (offline && alive && known && present().some((d) => d !== host && well.get(d)! > 0) && back > most + upload + 1000 && waited < 4000) fail(`the server did not wait for the page that went on, ${back} ms are lost`);
        // Nor does a page wait for a large state to arrive after all others have told it that they do not hear the server
        if (!offline && back > most + (free ? upload : 0)) fail(`the time goes back ${back} ms`);
      }
      host = room.host ? devices.find((d) => d.session?.place === room.host) ?? null : null;
      if (host) told.pages++;
      change = room.change;
      hostTime = 0;
      offline = free = false;
    }
    if (into(room).state !== state) { 
      ({ state } = into(room));
      // One that was on its way for long does not count
      if (unwrap(state as Bytes)!.time >= hostTime - 500 / STEP) offline = false;
    }
    const runner = host?.session && into(host.session).runner;
    if (runner) {
      hostTime = Math.max(hostTime, runner.time);
      offline ||= into(host!.session!).offline;
      const lines = Array.from(into(host!.session!).peers.values()).filter((p) => p.open && !p.ended);
      free ||= lines.length > 0 && !lines.some((p) => p.server);
      wasAlone = runner.done.size === 1;
    }
    if (room.host) heardAt = heardBy(room, room.host);
    const devMap = (room as unknown as { hosting: { devices: Map<number, { way: number | null; line: number | null; slow: boolean; here: boolean }> } }).hosting.devices;
    // If a page computes with somebody outside the network, there must be at least one direct peer and the relayed peer must be within the fairness caps
    if (host && !room.handover && well.get(host)! > 1000) {
      const hostInfo = devMap.get(host.session!.place);
      for (const d of present()) {
        if (d === host || !d.session!.place || !d.session!.reachable || d.inside || d.session!.change !== room.change || well.get(d)! <= 1000) continue;
        const dInfo = devMap.get(d.session!.place);
        const directCount = Array.from(devMap.entries()).filter(([id, info]) => id !== host!.session!.place && info.line !== null).length;
        const withinCap = hostInfo?.way != null && dInfo?.way != null && hostInfo.way <= HOST_NUMBERS.fairExtra * 1.15 + 1 && dInfo.way + hostInfo.way <= HOST_NUMBERS.fairCap * 1.15 + 1;
        if (directCount < 2 || !withinCap) fail(`${d.name} is outside the fairness cap, and a page computes`);
      }
    }
    // Whoever is not heard any more does not compute any more, if others were there all the time
    if (host && ill.get(host)! > 3000 && world.now - heardAt > 3000 && present().some((d) => well.get(d)! > ill.get(host!)! + 1000)) fail(`${host.name} is silent and still computes`);
    const game = (server ?? runner)?.game as Counting | undefined;
    if (game?.faults.length) fail(game.faults[0]!);
    // Whoever has left is not in the game any more, as soon as whoever computes can have heard of it
    for (const p of Array.from(strays.keys())) if (!game?.places.includes(p)) strays.delete(p);
    for (const p of game?.places ?? []) {
      if (into(room).places.has(p)) continue;
      if (!strays.has(p)) strays.set(p, world.now);
      if (server || (world.now - strays.get(p)! > 1500 && well.get(host!)! > 1500)) fail(`place ${p} has left and is still in the game`);
    }
    for (const d of present()) {
      // The places of those who are gone are kept for a while
      if (d.ended === 'full' && world.now - fullAt < 1000) { d.gone = true; d.session = null; continue; }
      if (d.ended === 'lost' && outFor.get(d)! >= NUMBERS.keep) { d.gone = true; d.session = null; continue; }
      if (d.ended === 'refused' && d.unwelcome && d.words === 'not you') { d.gone = true; d.session = null; continue; }
      // The room was gone, and it had no line to whoever has brought it back
      if (d.ended === 'notFound' && gone && !d.token) { d.gone = true; d.session = null; continue; }
      if (d.ended === 'lost' && gone && (outFor.get(d)! >= SHORT.empty || world.now - outFor.get(d)! <= world.begunAt + 500)) { d.gone = true; d.session = null; continue; }
      if (d.ended) fail(`${d.name} is out: ${d.ended}`);
      if (game && d.session!.status === 'on' && d.session!.change === room.change && !game.places.includes(d.session!.place)) fail(`${d.name} has no place`);
    }
  };

  // What may happen

  /** A room that everybody has left is gone, so somebody else has to have a place already */
  const mayLeave = (d: Device): boolean => !!d.token && present().some((o) => o !== d && o.token);
  const again = (d: Device): void => { world.at(world.now + between(200, 8000), () => { if (!d.session && !d.gone) world.open(d); }); };
  const happenings: [number, (d: Device) => void][] = [
    [3, () => { if (present().length < 8 && world.code) world.add(newDevice()); }],
    [2, (d) => { if (mayLeave(d)) { d.gone = true; d.session!.leave(); d.session = null; d.page = ''; } }],
    [1, (d) => { world.shut(d, true); again(d); }],
    [1, (d) => { world.shut(d, false); again(d); }],
    [1, (d) => { if (mayLeave(d)) { world.shut(d, random() < 0.5); d.gone = true; } }],
    [2, (d) => { d.hidden = true; d.session!.setHidden(true); world.at(world.now + between(300, 10_000), () => { if (d.hidden && d.session) { d.hidden = false; d.session.setHidden(false); } }); }],
    [2, (d) => { d.cutUntil = world.now + between(200, random() < 0.5 ? 1500 : 12_000); }],
    [1, (d) => world.dropLine(d)],
    // The server cannot be reached by anybody
    [1, () => { const until = world.now + between(300, 12_000), closing = random() < 0.5; for (const d of devices) { d.cutUntil = until; if (closing) world.dropLine(d); } }],
    [2, (d) => { const p = pick(world.pairsOf(d)); if (p?.[1].state === 'open') { if (random() < 0.5) world.closePair(p[1]); else p[1].state = 'silent'; } }],
    [1, (d) => { const p = pick(world.pairsOf(d)); if (p) p[1].way = 100; }],
    // Its page is busy: it neither computes nor answers
    [2, (d) => { d.frozenUntil = world.now + between(100, 3000); }],
    [1, (d) => { d.session!.allowDirect(false); world.at(world.now + between(500, 8000), () => d.session?.allowDirect(true)); }],
    [1, (d) => { d.unable = !d.unable; }],
  ];
  // The game does not want everybody
  happenings.push([1, () => { if (present().length < 7 && world.code && world.room) { const d = newDevice(); d.unwelcome = true; world.add(d); } }]);
  // Its page says states that nobody can load
  happenings.push([1, (d) => { d.spoils = true; for (const o of devices) { const game = o.session && into(o.session).runner?.game; if (game) (game as Counting).lossy = true; } world.at(world.now + between(200, 9000), () => { d.spoils = false; }); }]);
  // Nobody reaches the server for longer than it waits, or it begins anew
  if (gone) happenings.push([3, () => { const until = world.now + between(5000, 25_000); for (const d of devices) { d.cutUntil = until; world.dropLine(d); } }], [2, () => { if (world.code) world.restart(); }]);
  const all = happenings.flatMap(([weight, what]) => Array.from({ length: weight }, () => what));

  // Often something happens in the very moment in which somebody else takes over, or right after it. With numbers of its own.
  const moment = chance(seed + 2e6);
  let over = false;
  const inTheMoment = [() => happenings[0]![1], () => happenings[1]![1], () => happenings[1]![1], () => happenings[5]![1], () => happenings[7]![1], () => happenings[12]![1], () => all[Math.floor(moment() * all.length)]!];
  const meanwhile = (): void => {
    if (over || moment() > 0.4) return;
    for (let i = moment() < 0.3 ? 2 : 1; i > 0; i--) world.at(world.now + moment() * 160, () => {
      const there = present(), d = there[Math.floor(moment() * there.length)];
      if (d && !over) inTheMoment[Math.floor(moment() * inTheMoment.length)]!()(d);
    });
  };

  world.add(linked(new Device('d1', true, 50, 30)));
  for (let i = Math.floor(random() * 5); i > 0; i--) world.at(between(200, 3000), () => { if (world.code) world.add(newDevice()); });
  for (let i = 0, most = 5 + Math.floor(random() * 20); i < most; i++) {
    // Often one thing on top of the other, sometimes after a long time
    world.run(random() < 0.4 ? between(10, 400) : between(500, 7000), () => { check(); if (random() < 0.03) { const d = pick(present()); if (d) world.send(d); } });
    const d = pick(present());
    if (d) pick(all)!(d);
  }

  // Nothing happens any more, and everything works
  over = true;
  for (const d of devices) d.spoils = false;
  world.run(12_100, check);
  for (const d of devices) { d.cutUntil = d.frozenUntil = 0; d.unable = false; d.session?.allowDirect(true); }
  for (const [, p] of Array.from(world.pairs)) { p.way = TURN; if (p.state === 'silent') world.closePair(p); }
  // What was lost with a spoiled state shows in the next message
  world.run(12_000, check);
  if (told.spoiled) for (const d of present()) if (d.session!.status !== 'ended') world.send(d);
  const settled = (): string => {
    const there = present();
    if (!there.length) return ''; // everybody has gone, and the places wait for them
    const { room } = world;
    if (!room || into(room).brings) return 'the game has no room';
    const hosting = (room as unknown as { hosting: { devices: Map<number, { slow: boolean; way: number | null }> } }).hosting.devices;
    if (hosting.size !== there.length) return `${there.length} are there, ${hosting.size} have a place`;
    const checkHost = (h: Device, strict: boolean): boolean => {
      if (!h.score || hosting.get(h.session!.place)?.slow) return false;
      const others = there.filter((d) => d !== h);
      if (!others.length) return true;
      const hw = hosting.get(h.session!.place)?.way ?? null;
      const direct = h.inside ? others.filter((d) => d.inside) : [];
      const relayed = h.inside ? others.filter((d) => !d.inside) : others;
      if (!relayed.length) {
        if (!strict) return true;
        return direct.every((d) => { const w = hosting.get(d.session!.place)?.way; return w != null && 2 * TURN <= w * HOST_NUMBERS.clearly; });
      }
      if (direct.length < 2 || hw === null) return false;
      const margin = strict ? 1 : 1.15;
      if (hw > HOST_NUMBERS.fairExtra * margin) return false;
      if (others.some((d) => hosting.get(d.session!.place)?.way == null)) return false;
      if (relayed.some((d) => hosting.get(d.session!.place)!.way! + hw > HOST_NUMBERS.fairCap * margin)) return false;
      const serverTotal = hw + others.reduce((sum, d) => sum + hosting.get(d.session!.place)!.way!, 0);
      const hostTotal = direct.length * (2 * TURN) + relayed.reduce((sum, d) => sum + hosting.get(d.session!.place)!.way! + hw, 0);
      const ratio = strict ? Math.min(0.78, HOST_NUMBERS.clearly + 0.18) : Math.min(0.9, HOST_NUMBERS.clearly + 0.3);
      return hostTotal <= serverTotal * ratio;
    };
    const must = there.some((d) => checkHost(d, true)), may = there.some((d) => checkHost(d, false));
    if (room.handover || (must && !room.host) || (!may && !!room.host)) return must ? 'a page should compute' : 'the server should compute';
    const game = (into(room).runner ?? into(there.find((d) => d.session!.place === room.host)!.session!).runner)?.game as Counting | undefined;
    for (const d of there) {
      if (d.session!.status !== 'on') return `${d.name} is ${d.session!.status}`;
      if ((game?.counts[d.page] ?? 0) !== d.sent) return `${d.name} has sent ${d.sent}, ${game?.counts[d.page] ?? 0} have arrived`;
    }
    told.sent = Object.values(game?.counts ?? {}).reduce((a, b) => a + b, 0);
    return '';
  };
  // After a few faults it takes up to a minute until a page is tried again
  for (let waited = 0; settled(); waited += 500) { if (waited > 200_000) fail(`it does not settle: ${settled()}`); world.run(500, check); }
  // With a large state a page may only notice while it computes that its line is too slow, each of them once
  for (let left = heavy ? 6 * devices.length + 6 : 0, before = -1; left > 0 && (before !== told.changes || settled()); left--) { before = told.changes; world.run(5000, check); }
  // Then it has been quiet for a while. A line that is only just good enough may still turn out not to be.
  if (heavy && !settled()) return told;
  const { changes } = told;
  world.run(5000, check);
  if (told.changes !== changes || settled()) fail(`it does not stay: ${settled()}`);
  return told;
}
