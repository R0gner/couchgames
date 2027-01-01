import { defineConfig } from '@playwright/test';

/** On a machine with several checkouts: COUCH_PORT for the page, the server takes the next one */
const web = Number(process.env.COUCH_PORT) || 5210;
/** What hangs on GitHub should cost a minute. Whoever plays a whole game says test.slow(). A machine with much else to do gets its time. */
const limits = process.env.CI ? { test: 60_000, step: 30_000 } : { test: 300_000, step: 120_000 };
export default defineConfig({
  timeout: limits.test,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  // The map has a page of its own to try it out
  projects: [
    { name: 'games', testDir: 'tests/e2e' },
    { name: 'map', testDir: 'tools/map/demo', use: { baseURL: 'http://localhost:5220', hasTouch: true } },
  ],
  use: {
    // COUCH_URL tests a published version
    baseURL: process.env.COUCH_URL ?? `http://127.0.0.1:${web}`,
    actionTimeout: limits.step, navigationTimeout: limits.step,
    channel: 'chrome', locale: 'de-DE', viewport: { width: 1280, height: 720 },
  },
  webServer: process.env.COUCH_URL ? undefined : [{
    command: 'exec node tests/e2e/serve.mjs', env: { COUCH_PORT: String(web) },
    wait: { stdout: /READY/ }, timeout: 180_000, gracefulShutdown: { signal: 'SIGTERM', timeout: 3000 },
  }, { command: 'npx vite --config tools/map/demo/vite.config.ts', url: 'http://localhost:5220', reuseExistingServer: !process.env.CI }],
});
