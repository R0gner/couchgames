/** What the session will do one day with what somebody wants, here only pretended */
import type { Member, State, Want } from '../data';
import type { FigureId } from '../../../../frame/look';

const FREE: readonly FigureId[] = ['frog', 'penguin', 'snowman', 'bear'];

const change = (state: State, id: string, to: (p: Member) => Member): State => ({ ...state, company: { ...state.company, people: state.company.people.map((p) => (p.id === id ? to(p) : p)) } });
function without(state: State, id: string): State {
  const people = state.company.people.filter((p) => p.id !== id);
  return { ...state, company: { ...state.company, people, host: state.company.host === id ? people[0]?.id ?? null : state.company.host } };
}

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
      const n = company.people.length, id = `new-${Math.max(0, ...company.people.map((p) => Number(/^new-(\d+)$/.exec(p.id)?.[1] ?? -1) + 1))}`, color = Array.from({ length: 8 }, (_, i) => i).find((i) => !company.people.some((p) => p.color === i)) ?? 0;
      const figure = FREE.find((f) => !company.people.some((p) => p.figure === f)) ?? 'bear';
      return { ...state, company: { ...company, host: company.host ?? id, people: [...company.people, { id, name: guest(n + 1), color, figure, here: true, inputs: [want.with === 'keyboard' ? { with: 'keyboard', device } : { with: 'controller', device, pad: want.pad }] }] } };
    }
    case 'look': return change(state, want.person, (p) => ({ ...p, figure: want.figure }));
    case 'name': return change(state, want.person, (p) => ({ ...p, name: want.name }));
    case 'leave': {
      const next = change(state, want.person, (p) => ({ ...p, inputs: p.inputs.filter((h) => h.device !== device) }));
      return next.company.people.some((p) => p.id === want.person && !p.inputs.length) ? without(next, want.person) : next;
    }
    case 'free': return without(state, want.person);
    case 'rest': case 'resting': {
      const next = change(state, want.person, (p) => ({ ...p, rests: want.on })), { people, host } = next.company;
      return want.on && host === want.person ? { ...next, company: { ...next.company, host: people.find((p) => !p.rests)?.id ?? host } } : next;
    }
    case 'start': case 'myself': return state;
  }
}
/** Everybody is back from this game */
export const comeBack = (state: State, game: string): State => ({ ...state, last: game, focus: game, back: true });
