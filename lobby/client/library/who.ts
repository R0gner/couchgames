/** Whose hand it was. Only the host chooses, everybody else can wish. */
import { placeOf, type Company, type Member } from './data';

export type Source = { from: 'pad'; pad: number } | { from: 'keyboard' } | { from: 'mouse' };

const host = (company: Company): Member | undefined => company.people.find((p) => p.id === company.host);

/**
 * Who has pressed something at this device. null: nobody who is known, they would like to join. A keyboard and a mouse that
 * belong to nobody are for the host, if the host is in the same room.
 */
export function whoPressed(company: Company, device: string, source: Source): Member | null {
  if (source.from === 'pad') return company.people.find((p) => p.inputs.some((h) => h.with === 'controller' && h.device === device && h.pad === source.pad)) ?? null;
  const owner = company.people.find((p) => p.inputs.some((h) => h.with === 'keyboard' && h.device === device));
  if (owner) return owner;
  const h = host(company), place = company.devices.find((d) => d.id === device)?.place;
  return h && place !== undefined && placeOf(company, h) === place ? h : null;
}
