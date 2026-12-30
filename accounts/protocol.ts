/** What the page and the server of the accounts say to each other. Everything is JSON, and whatever changes something is a POST. */
import type { Days } from './list';

/** GET /account/me */
export interface Me {
  /** Somebody could sign in here now. false: nothing about it is shown. */
  offer: boolean;
  /** This browser is signed in */
  in: boolean;
  /** So many questions are remembered */
  count: number;
  /** Who is responsible for the site and how to reach them, for the page about the data. In lines. */
  contact: string;
}
/** POST /account/start: where to go to sign in */
export interface Start { to: string }
/** POST /account/in: what came back behind the # */
export interface In { token: string; state: string }
/** POST /account/list. mark: of the whole list that this browser has, with what it sends now. days: only what the server does not know yet. */
export interface Bring { mark: string; days?: Days }
/** days: the whole list of the account. Left out if this browser has the same. */
export interface Both { in: boolean; count: number; days?: Days }
/** POST /account/out and /account/delete send {} and get this */
export interface Done { in: false }

export const SAYS_SMALL = 10_000;
/** For a whole list: 20,000 entries are about 440 KB */
export const SAYS_LIST = 600_000;
