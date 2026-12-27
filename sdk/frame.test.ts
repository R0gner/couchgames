import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { ALLOW, PATIENCE, SANDBOX } from './frame';

const read = (file: string): string => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');

test('the test lobby shows a game exactly like the real one, and is as patient', () => {
  const real = read('frame/client/visit.tsx'), patience = read('frame/client/gameframe.ts');
  // Either it says the same, or it uses these
  expect(real).toMatch(new RegExp(`allow=("${ALLOW}"|\\{ALLOW\\})`));
  expect(real).toMatch(new RegExp(`sandbox=("${SANDBOX}"|\\{SANDBOX\\})`));
  expect(patience).toMatch(new RegExp(`HELLO_S = ${PATIENCE.hello}, READY_S = ${PATIENCE.ready}, PONG_S = ${PATIENCE.pong}\\b|PATIENCE`));
  expect(read('docs/platform.md')).toContain(`allow="${ALLOW}"\` and \`sandbox="${SANDBOX}"`);
});

test('what is told to install is this version', () => {
  const { version } = JSON.parse(read('sdk/package.json')) as { version: string }, address = `releases/download/sdk-v${version}/couchgames-sdk-${version}.tgz`;
  for (const file of ['docs/first-game.md', 'template/package.json']) expect(read(file), file).toContain(address);
});
