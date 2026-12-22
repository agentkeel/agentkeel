import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string): unknown => JSON.parse(readFileSync(path, 'utf8'));
const manifest = read('.release-please-manifest.json') as Record<string, string>;
const config = read('release-please-config.json') as {
  packages: Record<string, { component: string }>;
  plugins: { type: string; components?: string[] }[];
};
const releasable = ['spec', 'policy', 'core', 'sdk', 'hub', 'store-sqlite', 'mcp-proxy', 'cli'].map(
  (name) => `packages/${name}`,
);

describe('release configuration', () => {
  it.each(releasable)('%s is at 0.0.1 and known to release-please', (path) => {
    const pkg = read(`${path}/package.json`) as { version: string; private?: boolean };
    expect(pkg.private).not.toBe(true);
    expect(pkg.version).toBe('0.0.1');
    expect(manifest[path]).toBe('0.0.1');
    const linked = config.plugins.find((plugin) => plugin.type === 'linked-versions');
    expect(linked?.components).toContain(config.packages[path]?.component);
  });
});
