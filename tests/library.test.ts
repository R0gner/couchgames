/**
 * The unit tests of lobby/client/library, and its types. Only as long as lobby/ is not in the lists of vitest.config.ts and
 * tsconfig.json: then this file goes.
 */
import '../lobby/client/library/fits.test';
import '../lobby/client/library/pads.test';
import '../lobby/client/library/shelves.test';
import '../lobby/client/library/steer.test';
import '../lobby/client/library/texts.test';
import { expect, test } from 'vitest';

export type Page = typeof import('../lobby/client/library/trial/main');

test('the unit tests of the library run from here', () => expect(true).toBe(true));
