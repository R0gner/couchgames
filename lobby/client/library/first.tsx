/** @jsxImportSource preact */
/** The first moment: nobody is there yet */
import { QrCode } from '../../../frame/client/qr';
import type { ComponentChildren } from 'preact';
import type { State } from './data';
import { Picture } from './parts';
import { Sign } from './signs';
import { text } from './texts/index';

export const First = ({ state, children }: { state: State; children?: ComponentChildren }) => (
  <div class="screen lb">
    <div class="backdrop" aria-hidden="true"><i /><i /><i /></div>
    <div class="lb-stage lb-first">
      <QrCode address={state.link} />
      <div class="lb-ways">
        <h1>{text.first.title}</h1>
        <div><Sign id="phone" /><p><b>{text.first.phone}</b>{text.first.phoneHow}</p></div>
        {state.takesPads && <div><Sign id="controller" /><p><b>{text.first.pad}</b>{text.first.padHow}</p></div>}
        <div><Sign id="own" /><p><b>{text.first.away}</b>{state.address}<br /><span class="lb-code">{state.code}</span></p></div>
      </div>
      <div class="lb-few" aria-hidden="true">{state.games.slice(0, 3).map((g) => <div key={g.description.id}><Picture game={g} /><div class="lb-plank" /></div>)}</div>
      <div class="lb-sofa"><p>{text.first.free}</p></div>
      {children}
    </div>
  </div>
);
