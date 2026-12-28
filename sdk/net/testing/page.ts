/** The page of the browser test: one session with the game that only counts. Nothing of it gets into the package. outside=1: as if it was in another network. */
import { open, type Net } from '../index';
import { rulesOf } from './world';

const asked = new URLSearchParams(location.search), code = asked.get('code');
if (asked.get('outside')) Object.assign(window, { RTCPeerConnection: undefined });
const token = sessionStorage.getItem('token'), size = Number(asked.get('size') ?? 5000);
let heard = '', here = '', ended = '', sent = 0;
const net: Net = open({
  url: asked.get('url')!, build: 'test', rules: rulesOf(undefined, size), into: token ? { token } : code ? { code } : { create: true }, score: Number(asked.get('score') ?? 100), direct: asked.get('direct') !== '0',
}, { message: (data) => { heard = String(data); if (heard.startsWith('here')) here = heard; }, changed: () => { if (net.token) sessionStorage.setItem('token', net.token); }, ended: (why) => { ended = why; } });
const page = Math.random().toString(36).slice(2);
Object.assign(window, { net, look: () => ({ computes: net.computes, relayed: net.relayed, status: net.status, way: net.way, code: net.code, ended, heard, here, sent, page }), press: () => net.send(`${page}:${++sent}`) });
