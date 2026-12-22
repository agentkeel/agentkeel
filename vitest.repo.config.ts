import { defineConfig } from 'vitest/config';

/** Checks on the repository itself; they start real tools, so they get a longer timeout. */
export default defineConfig({
  test: { name: 'repo', include: ['tests/**/*.test.ts'], testTimeout: 60_000 },
});
