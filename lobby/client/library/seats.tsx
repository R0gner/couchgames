/** @jsxImportSource preact */
/** The group at the bottom of the big screen: one sofa for everybody, or a room for every place */
import { COLORS } from '../../../frame/colors';
import { placesOf, type Company, type Held, type Member, type State } from './data';
import { Person, hostOf } from './parts';
import { Sign, type SignId } from './signs';
import { text } from './texts/index';

const withWhat = (p: Member): Held['with'][] => Array.from(new Set(p.inputs.map((h) => h.with)));

interface SeatProps { of: Member; host: boolean; focus: boolean; nudge: number; onPick(): void }
function Seat({ of, host, focus, nudge, onPick }: SeatProps) {
  const inputs = withWhat(of).map((w) => <Sign key={w} id={w} />);
  return (
    <button type="button" tabIndex={-1} class={`lb-seat ${focus ? 'on' : ''}`} data-person={of.id} onClick={onPick}>
      {host && <span key={nudge} class={`lb-says ${nudge ? 'nudge' : ''}`}>{text.chooses}</span>}
      <Person of={of} />
      <span class="lb-name" style={{ background: COLORS[of.color % COLORS.length] }}><span>{of.name}</span><i>{inputs}</i></span>
      <span class="lb-has">{inputs}</span>
    </button>
  );
}

/** What the people of a place look at */
const screenOf = (company: Company, place: string): SignId => (company.devices.some((d) => d.place === place && d.screen) ? 'laptop' : 'phone');

export interface SeatsProps { state: State; here: string; focus: string | null; nudge: number; onPick(id: string): void }
export function Seats({ state, here, focus, nudge, onPick }: SeatsProps) {
  const { company } = state, places = placesOf(company, here), host = hostOf(state), all = company.people.length;
  const seat = (p: Member) => <Seat key={p.id} of={p} host={p === host && places.length < 2} focus={p.id === focus} nudge={nudge} onPick={() => onPick(p.id)} />;
  if (places.length < 2) return <div class={`lb-sofa ${all > 4 ? 'many' : places[0]?.people[0] === host ? '' : 'above'}`}><div class="lb-seats">{places[0]?.people.map(seat)}</div></div>;
  // A room for one needs more than a share of its own
  const wide = places.map((r) => (r.people.length + (all > 5 ? 0.3 : 0.6)).toFixed(1));
  return (
    <div class={`lb-rooms ${all > 4 ? 'many' : ''}`} style={{ gridTemplateColumns: wide.map((w) => `minmax(0, ${w}fr)`).join(' ') }}>
      {places.map((r, i) => (
        <div key={r.place} class={`lb-room ${r.place === here ? 'here' : `away away-${i % 3}`}`} data-place={r.place}>
          <p class="lb-where"><Sign id={screenOf(company, r.place)} />
            {(!host || !r.people.includes(host) || (r.place === here && places.length < 4)) && <span>{r.place === here ? text.here : text.away}</span>}
            {host && r.people.includes(host) && <b key={nudge} class={nudge ? 'nudge' : ''}>{r.people.length > 1 && `${host.name} `}{text.chooses}</b>}
          </p>
          <div class="lb-seats">{r.people.map(seat)}</div>
        </div>
      ))}
    </div>
  );
}

/** In the order in which they are drawn, for moving through them */
export const seatOrder = (state: State, here: string): string[] => placesOf(state.company, here).flatMap((r) => r.people.map((p) => p.id));
