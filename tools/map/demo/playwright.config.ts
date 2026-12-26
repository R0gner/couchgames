import { defineConfig } from '@playwright/test';

/** npx playwright test --config tools/map/demo/playwright.config.ts */
export default defineConfig({
  testDir: '.', timeout: 12_000, expect: { timeout: 2500 }, workers: 1, outputDir: '../../../test-results/map',
  use: { baseURL: 'http://localhost:5220', hasTouch: true },
  projects: [{ name: 'webkit', use: { browserName: 'webkit', launchOptions: { executablePath: process.env.WEBKIT_PATH } } }, { name: 'chrome', use: { browserName: 'chromium', channel: 'chrome' } }],
  webServer: { command: 'npx vite --config tools/map/demo/vite.config.ts', cwd: '../../..', url: 'http://localhost:5220', reuseExistingServer: true },
});
