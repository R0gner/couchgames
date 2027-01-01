/** The test lobby as a small server on the own computer. Every device is a page of it with the game in a frame, and the desk shows them all. */
import { existsSync, readFileSync } from 'node:fs';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname, join } from 'node:path';
import { checkDescription, type Description, type Input, type LobbyMessage, type Mode } from '../contract';
import { LOBBIES } from '../connect';
import { ALLOW, SANDBOX } from '../frame';
import { Evening, SCREEN, type Settings } from './evening';
import { fetched, MOST_DESCRIPTION, MOST_ICON, type Answer } from './fetched';
import { accept, type Line } from './socket';
import type { Action, DeskView, DeviceView, FromPage, ToPage } from './wire';

export interface LobbyOptions extends Settings {
  /** The address of the page of the game, couchgame.json lies next to it */
  game: string;
  /** 0 for any that is free */
  port?: number;
  /** Seconds to wait for the game, if its server has only just been started */
  patience?: number;
  /** Real controllers are pretended as well, by a browser test */
  pretendPads?: boolean;
}
export interface RunningLobby { url: string; evening: Evening; /** Reads couchgame.json again */ look(): Promise<void>; close(): Promise<void> }

const PAGES = join(import.meta.dirname, 'pages'), CODE = join(import.meta.dirname, '..');
const TYPES: Readonly<Record<string, string>> = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' };
const sleep = (ms: number): Promise<void> => new Promise((r) => { setTimeout(r, ms); });

/** Waits until the address answers. Whatever it answers. */
async function answering(url: string, patience: number): Promise<Answer> {
  for (let left = patience * 4; ; left--) {
    try { return await fetched(url, 0); } catch (e) {
      // Only fetch() itself has a cause: nobody is there. Anything else is an answer that is not allowed.
      const { cause, message } = e as Error & { cause?: Error };
      if (left <= 0 || (!cause && (e as Error).name !== 'TimeoutError')) throw new Error(cause ? `nothing answers at ${url}: ${cause.message}` : message);
      await sleep(250);
    }
  }
}

/** Whether the real lobby may show this page in a frame */
export function framing(headers: Pick<Headers, 'get'>): string[] {
  const csp = headers.get('content-security-policy') ?? '', allowed = /(?:^|[;,])\s*frame-ancestors\s+([^;,]*)/i.exec(csp)?.[1]?.trim().split(/\s+/), lobby = LOBBIES[0]!;
  // Browsers do not look at X-Frame-Options if there are frame-ancestors
  if (!allowed) return headers.get('x-frame-options') ? [`X-Frame-Options forbids the lobby to show the game, leave it out and use Content-Security-Policy: frame-ancestors 'self' ${lobby}`] : [];
  return allowed.some((a) => ['*', 'https:', lobby, `${lobby}/`, lobby.replace('https://', '')].includes(a)) ? [] : [`Content-Security-Policy: frame-ancestors does not name ${lobby}, so the lobby cannot show the game`];
}

export interface Seen { description: Description | null; problems: string[]; icon: string | null; /** The icon itself, if it may be used */ picture: Buffer | null }
/** couchgame.json, and everything about the page that can be seen without opening it */
export async function look(game: string, patience = 0): Promise<Seen> {
  const page = await answering(game, patience), problems = page.ok ? framing(page.headers) : [`the page of the game answers with ${page.status}`];
  const at = new URL('couchgame.json', page.url);
  let json: unknown;
  try {
    const answer = await fetched(at.href, MOST_DESCRIPTION);
    if (!answer.ok) throw new Error(`the answer is ${answer.status}`);
    json = JSON.parse(answer.body.toString('utf8'));
  } catch (e) { return { description: null, icon: null, picture: null, problems: [...problems, `no couchgame.json at ${at.href}: ${(e as Error).message}`] }; }
  const { description, problems: wrong } = checkDescription(json);
  problems.push(...wrong.map((w) => `couchgame.json: ${w}`));
  if (!description) return { description, problems, icon: null, picture: null };
  const icon = new URL(description.icon, at).href;
  let picture: Buffer | null = null;
  try {
    const there = await fetched(icon, MOST_ICON), type = there.headers.get('content-type') ?? '', kind = description.icon.endsWith('.png') ? 'image/png' : 'image/svg';
    // Servers for development answer every address with the page
    if (there.ok && type.startsWith(kind)) picture = there.body;
    else problems.push(`couchgame.json: the icon ${description.icon} is not there as an SVG or PNG`);
  } catch (e) { problems.push(`couchgame.json: the icon ${description.icon} cannot be used: ${(e as Error).message}`); }
  return { description, problems, icon, picture };
}

/** What stands in the list of the lobby, as a file */
export const entryOf = (address: string, description: Description): string => `${JSON.stringify({ address, description }, null, 2)}\n`;

export async function startLobby(options: LobbyOptions): Promise<RunningLobby> {
  const { game, port = 0, patience = 0, pretendPads = false } = options;
  const first = await look(game, patience);
  if (!first.description) throw new Error(first.problems.join('\n'));
  const origin = new URL(game).origin, devices = new Map<string, Line>(), desks = new Set<Line>();
  const send = (line: Line | undefined, message: ToPage): void => line?.send(message);
  // Many changes at once are one for the pages
  let planned = false;
  const soon = (): void => {
    if (planned) return;
    planned = true;
    queueMicrotask(() => {
      planned = false;
      for (const [id, line] of devices) send(line, { t: 'device', view: deviceView(id) });
      if (desks.size) { const view = deskView(); for (const line of desks) send(line, { t: 'desk', view }); }
    });
  };
  const evening = new Evening(first.description, options, (device: string, message: LobbyMessage) => send(devices.get(device), { t: 'say', message }), soon);
  const describe = ({ problems }: { problems: string[] }): void => {
    evening.problems = evening.problems.filter((p) => p.device !== '');
    problems.forEach((p) => evening.problem('', p));
  };

  const deviceView = (id: string): DeviceView => {
    const d = evening.devices.find((x) => x.id === id), at = evening.members.filter((m) => m.device === id && m.inside), name = evening.members.find((m) => m.person.id === id)?.person.name ?? (id === SCREEN ? 'Screen' : id);
    const pads = pretendPads ? Object.fromEntries(at.filter((m) => m.pad !== null).map((m) => [m.pad, m.person.here ? { ...m.held, ...(m.padId ? { id: m.padId } : {}) } : null])) : null;
    return { game: d ? { src: game, origin, visit: evening.visit!, turn: d.turn } : null, name, role: d?.role ?? 'own', ready: d?.at === 'ready', stuck: d?.stuck ?? false, asking: d?.asking ?? null, pads };
  };
  const deskView = (): DeskView => {
    const { description: d, mode, language, shared, host, visit, members, problems, notes, results } = evening;
    return {
      game, name: d.name.en, mode, modes: (['couch', 'own'] as Mode[]).filter((m) => d.modes[m]), inputs: d.modes[mode]?.inputs ?? [], language, shared, host, playing: visit !== null, players: d.players,
      members: members.map(({ person, input, pad, padId, device, inside, why, choosing }) => ({ person, input, pad, padId, device, inside, why, choosing })),
      devices: evening.devices.map((x) => ({ ...x, away: evening.members.every((m) => m.device !== x.id || !m.person.here) && x.id !== SCREEN })), problems, notes, results,
    };
  };
  const act = async (a: Action): Promise<void> => {
    switch (a.do) {
      // What was changed in couchgame.json counts from the next visit on
      case 'begin': await running.look(); evening.begin(); break;
      case 'end': evening.end(); break;
      case 'join': evening.join({ name: a.name, input: a.input as Input | undefined }); break;
      case 'enter': evening.enter(a.person); break;
      case 'leave': evening.leave(a.person); break;
      case 'remove': evening.remove(a.person); break;
      case 'host': evening.makeHost(a.person); break;
      case 'here': evening.here(a.person, a.here); break;
      case 'choosing': evening.choosing(a.person, a.on); break;
      case 'change': evening.change(a.person, { input: a.input as Input, pad: a.pad, padId: a.padId, with: a.with }); break;
      case 'press': evening.press(a.person, a.held); break;
      case 'mode': evening.setMode(a.mode); break;
      case 'languages': evening.setLanguages(a.language, a.shared); break;
      case 'reload': evening.reload(a.device); break;
      case 'pause': evening.pause(a.device, a.on); break;
      case 'forget': evening.problems = []; evening.notes = []; soon(); break;
    }
  };
  const heard = async (id: string | null, m: FromPage, line: Line): Promise<void> => {
    try {
      if (m.t === 'act') { await act(m.action); return; }
      if (id === null || devices.get(id) !== line) return;
      switch (m.t) {
        case 'said': evening.heard(id, m.data); break;
        case 'opens': evening.opens(id); break;
        case 'loaded': evening.loaded(id); break;
        case 'problem': evening.problem(id, m.text); break;
        case 'choose': evening.choose(id, m.what); break;
        case 'again': evening.reload(id); break;
        case 'enter': if (evening.visit) evening.enter(id === SCREEN ? evening.host : id); else await act({ do: 'begin' }); break;
      }
    } catch (e) { send(line, { t: 'refused', text: (e as Error).message }); }
  };

  const page = (name: string): string => readFileSync(join(PAGES, name), 'utf8').replace('ALLOW', ALLOW).replace('SANDBOX', SANDBOX);
  const answer = (req: IncomingMessage, res: ServerResponse): void => {
    const path = new URL(req.url ?? '/', 'http://localhost').pathname;
    const give = (type: string, body: string): void => { res.writeHead(200, { 'content-type': `${type}; charset=utf-8`, 'cache-control': 'no-store' }); res.end(body); };
    if (path === '/') { give('text/html', page('desk.html')); return; }
    if (/^\/device\/[\w-]+$/.test(path)) { give('text/html', page('device.html')); return; }
    const file = /^\/code\/((?:[a-z]+\/)*[a-z]+\.(?:js|css))$/.exec(path)?.[1], at = file && join(CODE, file);
    if (at && existsSync(at)) { give(TYPES[extname(at)]!, readFileSync(at, 'utf8')); return; }
    res.writeHead(404).end();
  };

  const server = createServer(answer);
  server.on('upgrade', (req, socket) => {
    // Any page in the browser could ask, only our own may
    if (!req.headers.origin || new URL(req.headers.origin).host !== req.headers.host || !req.headers['sec-websocket-key']) { socket.destroy(); return; }
    const id = new URL(req.url ?? '/', 'http://localhost').searchParams.get('device');
    const line: Line = accept(req, socket, (m) => void heard(id, m as FromPage, line), () => { desks.delete(line); if (id !== null && devices.get(id) === line) devices.delete(id); });
    if (id === null) { desks.add(line); send(line, { t: 'desk', view: deskView() }); return; }
    // One page for each device: the newest
    send(devices.get(id), { t: 'elsewhere' });
    devices.set(id, line);
    send(line, { t: 'device', view: deviceView(id) });
    evening.back(id);
  });
  await new Promise<void>((resolve, reject) => { server.once('error', reject); server.listen(port, 'localhost', resolve); });

  let ticked = Date.now();
  const timer = setInterval(() => { const now = Date.now(); evening.tick(now - ticked > 3000); ticked = now; }, 1000);
  const running: RunningLobby = {
    url: `http://localhost:${(server.address() as AddressInfo).port}/`, evening,
    async look() { const now = await look(game); if (now.description) evening.description = now.description; describe(now); },
    close: () => new Promise((resolve) => { clearInterval(timer); for (const l of [...devices.values(), ...desks]) l.close(); server.close(() => resolve()); server.closeAllConnections(); }),
  };
  describe(first);
  if (!/^(localhost|127\.0\.0\.1)$/.test(new URL(game).hostname)) evening.problem('', "the SDK only listens to a lobby on this computer if the game is on localhost as well: use connect({ lobbies: ['http://localhost:<port>'] }) to try a published game");
  return running;
}
