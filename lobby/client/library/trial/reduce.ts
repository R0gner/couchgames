/** What the session will do one day with what somebody wants, here only pretended */
import type { State, Want } from '../data';
import type { FigureId } from '../../../../frame/look';

const FREE: readonly FigureId[] = ['frog', 'penguin', 'snowman', 'bear'];

export function reduce(state: State, want: Want, device: string, guest: (n: number) => string): State {
  const { company } = state;
  switch (want.t) {
    case 'focus': return { ...state, focus: want.game };
    case 'mode': return { ...state, modes: { ...state.modes, [want.game]: want.mode } };
    case 'host': return { ...state, company: { ...company, host: want.person } };
    case 'wish': {
      const wishes = { ...state.wishes };
      delete wishes[want.person];
      return { ...state, wishes: want.game ? { ...wishes, [want.person]: want.game } : wishes };
    }
    case 'join': {
      if (company.people.length >= 8) return state;
      const n = company.people.length, id = `new-${n}`, color = Array.from({ length: 8 }, (_, i) => i).find((i) => !company.people.some((p) => p.color === i)) ?? 0;
      const figure = FREE.find((f) => !company.people.some((p) => p.figure === f)) ?? 'bear';
      return { ...state, company: { ...company, host: company.host ?? id, people: [...company.people, { id, name: guest(n + 1), color, figure, here: true, inputs: [want.with === 'keyboard' ? { with: 'keyboard', device } : { with: 'controller', device, pad: want.pad }] }] } };
    }
    case 'start': case 'myself': return state;
  }
}
/** Everybody is back from this game */
export const comeBack = (state: State, game: string): State => ({ ...state, last: game, focus: game, back: true });
