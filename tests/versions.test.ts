import { existsSync, readdirSync, readFileSync } from 'node:fs';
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
  it.each(releasable)('%s matches the manifest and is known to release-please', (path) => {
    const pkg = read(`${path}/package.json`) as { version: string; private?: boolean };
    expect(pkg.private).not.toBe(true);
    // release-please bumps both together, so compare them rather than a literal.
    expect(manifest[path]).toBeDefined();
    expect(pkg.version).toBe(manifest[path]);
    const linked = config.plugins.find((plugin) => plugin.type === 'linked-versions');
    expect(linked?.components).toContain(config.packages[path]?.component);
  });

  it('lists every publishable package', () => {
    const publishable = readdirSync('packages')
      .map((name) => `packages/${name}`)
      .filter((path) => existsSync(`${path}/package.json`))
      .filter((path) => !(read(`${path}/package.json`) as { private?: boolean }).private);
    expect(publishable.sort()).toEqual([...releasable].sort());
  });
});
