import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const script = resolve('scripts/placeholder.mjs');
let root: string;

const run = (name: string): number | null =>
  spawnSync(process.execPath, [script, name], { cwd: root }).status;

function touch(path: string): void {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), '');
}

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'ak-placeholder-'));
});
afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

describe('placeholder scripts', () => {
  it.each(['bench', 'bench:compare', 'conformance'])('%s exits 0 with no benchmarks', (name) => {
    touch('packages/policy/node_modules/dep/src/x.bench.ts');
    expect(run(name)).toBe(0);
  });

  it.each(['bench', 'bench:compare'])('%s exits 1 once a benchmark exists', (name) => {
    touch('packages/policy/src/deep/x.bench.ts');
    expect(run(name)).toBe(1);
  });

  it('conformance ignores benchmark files', () => {
    touch('packages/policy/src/x.bench.ts');
    expect(run('conformance')).toBe(0);
  });
});
