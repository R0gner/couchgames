/** What cannot be taken back is asked twice: a wrong tap never costs anything */
import { useState } from 'preact/hooks';
import { Button } from '../../../frame/client/parts';
import { text } from '../texts/index';

interface SureProps { ask: string; question: string; yes: string; no: string; onYes(): void }
function Sure({ ask, question, yes, no, onYes }: SureProps) {
  const [sure, setSure] = useState(false);
  if (!sure) return <Button kind="second" class="ask-sure" onClick={() => setSure(true)}>{ask}</Button>;
  return (
    <div class="sure">
      <p>{question}</p>
      <div><Button kind="second" onClick={() => setSure(false)}>{no}</Button><Button onClick={onYes}>{yes}</Button></div>
    </div>
  );
}

/** Goes on without the others, nobody shall lose their turn */
export const Skip = ({ who, onYes }: { who: string; onYes(): void }) => <Sure ask={text.skip(who)} question={text.skipSure(who)} yes={text.yes} no={text.no} onYes={onYes} />;

/** Shows more of the picture, for fewer points */
export const More = ({ most, onYes }: { most: number; onYes(): void }) => <Sure ask={text.more.ask} question={text.more.sure(most)} yes={text.more.yes} no={text.more.no} onYes={onYes} />;
