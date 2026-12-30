/** The code over a game, for those who come late: as quiet as a watermark, and gone if nobody at this screen wants it. The choice stays on the device, for all games. */
import { useEffect, useRef, useState } from 'preact/hooks';
import { isCodeKey } from '../../sdk/frame';
import { text } from '../texts/index';
import { Button } from './parts';
import { QrCode } from './qr';
import { load, save } from './store';

const HIDDEN = 'codeHidden';

/** on: there is a code to hide here, so the key does something. A game in a frame passes the key on (sdk/connect.ts). */
export function useCode(on: boolean): { hidden: boolean; toggle(): void } {
  const [hidden, setHidden] = useState(() => load<boolean>(HIDDEN) === true), latest = useRef(() => undefined as void);
  const toggle = (): void => { if (on) { save(HIDDEN, !hidden); setHidden(!hidden); } };
  latest.current = toggle;
  useEffect(() => {
    const key = (e: KeyboardEvent): void => { if (isCodeKey(e)) latest.current(); };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);
  return { hidden, toggle: () => latest.current() };
}

/**
 * Only as large as its letters, so that it takes nothing away from the game. A click neither takes the focus out of the frame of the
 * game (mousedown) nor reaches useMouse(), which would drop it. Keys and controllers have the menu of the lobby.
 */
export const QuietCode = ({ code, onHide }: { code: string; onHide(): void }) => (
  <button type="button" class="late quiet" tabIndex={-1} aria-label={`${text.code} ${code}, ${text.hideCode}`} onMouseDown={(e) => e.preventDefault()} onClick={(e) => { e.stopPropagation(); onHide(); }}>{code}</button>
);

/** In the menu of the lobby over a game: everything somebody needs who wants to join in. onToggle: left out where no code lies over the game. */
export const CodeCard = ({ code, address, link, hidden, byKey, onToggle }: { code: string; address: string; link: string; hidden: boolean; /** The game passes the key on */ byKey: boolean; onToggle?(): void }) => (
  <div class="code-card">
    <QrCode address={link} />
    <p>{address}</p>
    <b>{code}</b>
    {onToggle && <Button kind="second" onClick={onToggle}>{hidden ? text.showCode : text.hideCode}</Button>}
    {onToggle && byKey && <small>{text.codeKey}</small>}
  </div>
);
