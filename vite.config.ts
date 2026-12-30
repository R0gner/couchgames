import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { fingerprints } from './tools/rules';

const commit = () => { try { return execSync('git rev-parse HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { return ''; } };
/** Browser and server must come from the same build: a page that is older than the server loads itself again. */
const build = process.env.COUCH_BUILD || commit().slice(0, 7) || 'dev';

/** Shows which version is online */
const versionFile = (): Plugin => ({
  name: 'version-file',
  apply: (_, env) => env.command === 'build' && !env.isSsrBuild,
  generateBundle() { this.emitFile({ type: 'asset', fileName: 'version.json', source: `${JSON.stringify({ build, commit: commit(), version: build })}\n` }); },
});

/** Every game has a page of its own, and next to it what it says about itself (docs/platform.md) */
const GAMES = ['guess', 'bluff', 'painter', 'recall'];
const descriptions = (): Plugin => ({
  name: 'descriptions',
  apply: (_, env) => env.command === 'build' && !env.isSsrBuild,
  generateBundle() {
    for (const id of GAMES) for (const name of ['couchgame.json', 'icon.svg']) {
      const fileName = `games/${id}/${name}`;
      this.emitFile({ type: 'asset', fileName, source: readFileSync(join(import.meta.dirname, fileName)) });
    }
  },
});

/** The browser tests have their own games from other addresses, in a folder like lobby/others, or none. Nothing of it gets into a real build. */
const more = process.env.COUCH_OTHERS;
const others = (): Plugin => ({
  name: 'others', enforce: 'pre',
  transform(code, id) { return more && /\/lobby\/(list|client\/state)\.ts$/.test(id) ? code.replace(/'\.\.?\/others\//g, `'./${relative(dirname(id), more)}/`) : null; },
});

const proxy = { '/account': { target: `http://127.0.0.1:${process.env.COUCH_ACCOUNTS_PORT ?? 8092}` }, '/ws': { target: `ws://127.0.0.1:${process.env.COUCH_SERVER_PORT ?? 8090}`, ws: true } };

export default defineConfig(({ isSsrBuild }) => ({
  define: { __BUILD__: JSON.stringify(build), ...(isSsrBuild ? { __RULES__: JSON.stringify(fingerprints(import.meta.dirname)) } : {}) },
  plugins: [versionFile(), descriptions(), others()],
  server: { proxy },
  preview: { proxy },
  // The server becomes one single file without node_modules. Of the two processes in it (server/index.ts) only the one that is wanted begins.
  ssr: { noExternal: true },
  build: isSsrBuild
    ? { target: 'node22', copyPublicDir: false, rollupOptions: { output: { entryFileNames: 'server.mjs', codeSplitting: false } } }
    // Old phones and televisions. The names of pictures would give answers away, so files are only called by their hash.
    // The f: a hash may begin with a dash, which the home server refuses.
    : { target: ['safari14', 'chrome87'], assetsInlineLimit: 0, rollupOptions: { input: ['index.html', 'signin.html', 'privacy.html', 'trial.html', 'library.html', ...GAMES.map((id) => `games/${id}/index.html`)], output: { assetFileNames: 'assets/f[hash][extname]' } } },
}));
