import { shorten } from '../match';

export const goesOn: string = 'How does it go on?';
export const typeHere: string = 'Type here';
export const send: string = 'Done';
export const see: string = 'See the picture';
export const quoted = (s: string, question?: string): string => `“${shorten(s, question)}”`;
export { beginning } from './de';
