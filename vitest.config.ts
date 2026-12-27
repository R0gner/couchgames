import { defineConfig } from 'vitest/config';

export default defineConfig({
  define: { __BUILD__: '"test"' },
  test: { include: ['{frame,games,sdk,server,tests}/**/*.test.{ts,tsx}'], testTimeout: 30_000, maxWorkers: 4 },
});
