/** Everything that is worth remembering once a group has seen it. What chance makes up never comes the same way twice. */
import { drawingsIn } from './draw/shapes';
import { content } from './questions/index';

export const ids: readonly string[] = content.ids.concat(drawingsIn('de').map((q) => q.id));
