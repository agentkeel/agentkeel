import { defineConfig } from 'vitest/config';

/** Used by `pnpm test:watch`; `pnpm test` runs each package through Turborepo. */
export default defineConfig({
  test: { projects: ['packages/*/vitest.config.ts', 'vitest.repo.config.ts'] },
});
