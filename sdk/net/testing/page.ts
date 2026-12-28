/** The page of the browser test: one session with the game that only counts. Nothing of it gets into the package. */
import { open, type Net } from '../index';
import { rulesOf } from './world';

const asked = new URLSearchParams(location.search), code = asked.get('code');
const net: Net = open({
  url: asked.get('url')!, build: 'test', rules: rulesOf(), into: code ? { code } : { create: true }, score: Number(asked.get('score') ?? 100), direct: asked.get('direct') !== '0',
}, { message: (data) => { heard = String(data); }, ended: (why) => { ended = why; } });
let heard = '', ended = '', sent = 0;
const page = Math.random().toString(36).slice(2);
Object.assign(window, { net, look: () => ({ computes: net.computes, status: net.status, way: net.way, code: net.code, ended, heard, sent, page }), press: () => net.send(`${page}:${++sent}`) });
