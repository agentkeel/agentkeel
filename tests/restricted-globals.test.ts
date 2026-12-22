import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

const biome = resolve('node_modules/@biomejs/biome/bin/biome');
const roots: string[] = [];

/** Lints one file in a throwaway directory with the repository's real rules. */
function lint(path: string, code: string) {
  const root = mkdtempSync(join(tmpdir(), 'ak-globals-'));
  roots.push(root);
  // The temp directory is not a git repository, so the VCS integration must be off.
  const { vcs: _vcs, $schema: _schema, ...config } = JSON.parse(readFileSync('biome.json', 'utf8'));
  writeFileSync(join(root, 'biome.json'), JSON.stringify(config));
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), code);
  const result = spawnSync(process.execPath, [biome, 'lint'], { cwd: root, encoding: 'utf8' });
  return { status: result.status, output: `${result.stdout}${result.stderr}` };
}

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

describe('pure packages', () => {
  it.each([
    'Date.now()',
    'performance.now()',
    'setTimeout(() => 1, 1)',
    'process.exit(1)',
    'globalThis.fetch("x")',
    'setImmediate(() => 1)',
    'queueMicrotask(() => 1)',
    'AbortSignal.timeout(1)',
  ])('rejects %s in policy and core', (expression) => {
    for (const pkg of ['policy', 'core']) {
      const { status, output } = lint(`packages/${pkg}/src/probe.ts`, `${expression};\n`);
      expect(output).toContain('noRestrictedGlobals');
      expect(status).not.toBe(0);
    }
  });

  // Core ports take an AbortSignal (TDD §5.1); naming the type is not I/O.
  it('allows AbortSignal as a type', () => {
    const code = 'export type Wait = (signal: AbortSignal) => void;\n';
    expect(lint('packages/core/src/probe.ts', code).status).toBe(0);
  });

  it('allows them outside policy and core', () => {
    const { status, output } = lint('packages/hub/src/probe.ts', 'Date.now();\n');
    expect(output).not.toContain('noRestrictedGlobals');
    expect(status).toBe(0);
  });
});
