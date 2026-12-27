#!/usr/bin/env node
/** couchgames-lobby: the test lobby from the command line */
import { spawn, type ChildProcess } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { parseArgs } from 'node:util';
import { INPUTS, type Input, type Mode } from '../contract';
import type { Someone } from './evening';
import { look, startLobby } from './server';

const HELP = `The test lobby of Couchgames: shows your game like the real lobby, with pretended people.

  couchgames-lobby [address of the game] [options] [-- command that starts the game]

  couchgames-lobby http://localhost:5173
  couchgames-lobby http://localhost:5173 -- npm run dev
  couchgames-lobby http://localhost:5173 --mode own --people keyboard,controller,touch --language de

  couchgames-lobby --check https://mygame.example/ [--into <folder>]
      says whether a published game can be in the list of the lobby. --into writes what the list needs: <id>.json and the icon.

  --mode couch|own      everybody at one screen, or everybody on their own device
  --people <list>       a number, or what everybody plays with: ${INPUTS.join(', ')}
  --language <code>     of the devices, en if left out
  --shared <code>       for what everybody reads together, like --language if left out
  --port <number>       of the lobby, 5190 if left out
`;

const all = process.argv.slice(2), cut = all.indexOf('--'), command = cut < 0 ? [] : all.slice(cut + 1);
let child: ChildProcess | null = null;
const stop = (code: number): void => {
  // With everything that the command has started itself
  if (child?.pid && child.exitCode === null) try { if (process.platform === 'win32') child.kill(); else process.kill(-child.pid); } catch { /* it has ended by itself */ }
  process.exit(code);
};

function peopleOf(list: string): Someone[] {
  if (/^\d+$/.test(list)) return Array.from({ length: Number(list) }, () => ({ name: '' }));
  return list.split(',').map((input) => {
    if (!INPUTS.includes(input as Input)) throw new Error(`--people: ${input} is no input, there are ${INPUTS.join(', ')}`);
    return { name: '', input: input as Input };
  });
}

/** For the list of the lobby: a checked copy, so that its start page asks no other server */
async function check(address: string, into?: string): Promise<void> {
  const { description, problems, icon } = await look(address), { protocol, hostname } = new URL(address);
  if (protocol !== 'https:' && !/^(localhost|127\.0\.0\.1)$/.test(hostname)) problems.push('the address has to begin with https://, otherwise the lobby cannot show the game');
  if (problems.length || !description || !icon) throw new Error([`${address} cannot be in the list yet:`, ...problems].join('\n  '));
  console.log(`${description.name.en} (${description.id}) can be in the list`);
  if (!into) return;
  const file = join(into, description.id), picture = Buffer.from(await (await fetch(icon)).arrayBuffer());
  mkdirSync(into, { recursive: true });
  writeFileSync(`${file}.json`, `${JSON.stringify({ address, description }, null, 2)}\n`);
  writeFileSync(`${file}${extname(description.icon)}`, picture);
  console.log(`written: ${file}.json, ${file}${extname(description.icon)}`);
}

try {
  const { values, positionals } = parseArgs({
    args: cut < 0 ? all : all.slice(0, cut), allowPositionals: true,
    options: { mode: { type: 'string' }, people: { type: 'string' }, language: { type: 'string' }, shared: { type: 'string' }, port: { type: 'string' }, check: { type: 'boolean' }, into: { type: 'string' }, help: { type: 'boolean', short: 'h' } },
  });
  if (values.help) { console.log(HELP); process.exit(0); }
  if (values.mode && !['couch', 'own'].includes(values.mode)) throw new Error('--mode has to be couch or own');
  for (const l of [values.language, values.shared]) if (l !== undefined && !/^[a-z]{2}$/.test(l)) throw new Error('a language has two small letters, like en or de');
  const game = new URL(positionals[0] ?? 'http://localhost:5173').href;
  if (values.check) { await check(game, values.into); process.exit(0); }
  if (command.length) {
    child = spawn(command.join(' '), { stdio: ['ignore', 'inherit', 'inherit'], shell: true, detached: process.platform !== 'win32' });
    child.on('exit', (code) => { console.error(`"${command.join(' ')}" has ended`); process.exit(code || 1); });
  }
  for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP'] as const) process.on(signal, () => stop(0));
  const { url, evening } = await startLobby({
    game, port: Number(values.port ?? 5190), patience: command.length ? 60 : 0, mode: values.mode as Mode | undefined,
    people: values.people ? peopleOf(values.people) : undefined, language: values.language, shared: values.shared,
  });
  console.log(`\nTest lobby: ${url}\n`);
  const told = new Set<unknown>();
  // Whoever only looks here sees as well what is wrong
  setInterval(() => { for (const p of evening.problems) if (!told.has(p)) { told.add(p); console.log(`Problem${p.device ? ` (${p.device})` : ''}: ${p.text}`); } }, 500);
} catch (e) {
  const { message, code } = e as Error & { code?: string };
  console.error(code === 'EADDRINUSE' ? 'The port of the test lobby is taken, use another one with --port' : message);
  if (!command.length && /nothing answers/.test(message)) console.error('Start the game first, or let the lobby do it: couchgames-lobby <address> -- <command>');
  stop(1);
}
