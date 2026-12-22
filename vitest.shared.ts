import { defineConfig, type ViteUserConfig } from 'vitest/config';

/** Minimum coverage per rigor level (SDLC §3.2 and §7.1). */
const THRESHOLD = { L1: 95, L2: 85, L3: 75 } as const;

/** Vitest configuration shared by every package. */
export function packageConfig(level: keyof typeof THRESHOLD): ViteUserConfig {
  const minimum = THRESHOLD[level];
  return defineConfig({
    test: {
      include: ['src/**/*.test.ts'],
      coverage: {
        provider: 'v8',
        include: ['src/**/*.ts'],
        exclude: ['src/**/*.test.ts', 'src/**/*.bench.ts'],
        reporter: ['text', 'json', 'lcov'],
        thresholds: {
          lines: minimum,
          statements: minimum,
          functions: minimum,
          branches: minimum,
        },
      },
    },
  });
}
