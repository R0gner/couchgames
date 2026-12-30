// Makes the package: node sdk/build.mjs [--pack]. Afterwards it is in sdk/dist, or as a file in sdk/.
import { execFileSync } from 'node:child_process';
import { chmodSync, copyFileSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const sdk = import.meta.dirname, dist = join(sdk, 'dist'), run = (command, ...args) => execFileSync(command, args, { cwd: sdk, stdio: 'inherit', shell: process.platform === 'win32' });
rmSync(dist, { recursive: true, force: true });
run('npx', 'tsc', '-p', 'tsconfig.json');
// Vite finds './contract', Node only './contract.js'
for (const file of readdirSync(dist, { recursive: true, encoding: 'utf8' })) {
  if (!/\.(js|d\.ts)$/.test(file)) continue;
  const path = join(dist, file);
  writeFileSync(path, readFileSync(path, 'utf8').replace(/((?:from|import)\s*\(?\s*['"])(\.{1,2}\/[^'"]+?)(?:\.js)?(['"])/g, '$1$2.js$3'));
}
for (const name of ['desk.html', 'device.html', 'style.css']) copyFileSync(join(sdk, 'lobby/pages', name), join(dist, 'lobby/pages', name));
for (const cli of ['check/cli.js', 'lobby/cli.js']) chmodSync(join(dist, cli), 0o755);
copyFileSync(join(sdk, '../LICENSE'), join(sdk, 'LICENSE'));
if (process.argv.includes('--pack')) run('npm', 'pack');
