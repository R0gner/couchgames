import { run } from '../../sdk/rounds/client/app';
import { entries } from '../views';

void run(entries.find((e) => e.id === 'painter')!);
