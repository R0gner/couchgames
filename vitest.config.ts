import { defineConfig } from 'vitest/config';

export default defineConfig({
  define: { __BUILD__: '"test"' },
  test: { include: ['{accounts,frame,games,lobby,sdk,server,tests}/**/*.test.{ts,tsx}'], testTimeout: 30_000, maxWorkers: 4 },
});
