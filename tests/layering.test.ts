import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

const config = resolve('.dependency-cruiser.cjs');
const depcruise = resolve('node_modules/dependency-cruiser/bin/dependency-cruiser.mjs');
const roots: string[] = [];

/** Writes a throwaway repository and runs the real layering rules on it. */
function cruise(files: Record<string, string>, links: Record<string, string> = {}) {
  const root = mkdtempSync(join(tmpdir(), 'ak-layering-'));
  roots.push(root);
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), content);
  }
  for (const [link, target] of Object.entries(links)) {
    mkdirSync(dirname(join(root, link)), { recursive: true });
    symlinkSync(join(root, target), join(root, link), 'junction');
  }
  const result = spawnSync(process.execPath, [depcruise, '--config', config, 'packages'], {
    cwd: root,
    encoding: 'utf8',
  });
  return { status: result.status, output: `${result.stdout}${result.stderr}` };
}

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

describe('layering rules', () => {
  it('rejects node:fs in policy', () => {
    const { status, output } = cruise({
      'packages/policy/src/bad.ts': "import { readFileSync } from 'node:fs';\nreadFileSync('x');\n",
    });
    expect(output).toContain('pure-no-node-builtins');
    expect(status).not.toBe(0);
  });

  it('rejects a node built-in in core', () => {
    const { status, output } = cruise({
      'packages/core/src/bad.ts': "import 'node:net';\n",
    });
    expect(output).toContain('pure-no-node-builtins');
    expect(status).not.toBe(0);
  });

  it('rejects an external package in policy', () => {
    const { status, output } = cruise({
      'packages/policy/src/bad.ts': "import 'left-pad';\n",
    });
    expect(output).toContain('pure-no-external');
    expect(status).not.toBe(0);
  });

  it('rejects core importing sdk by specifier without a build', () => {
    const { status, output } = cruise({
      'packages/core/src/bad.ts': "import '@agentkeel/sdk';\n",
    });
    expect(output).toContain('layering-core');
    expect(status).not.toBe(0);
  });

  it('rejects core importing sdk types when dist exists', () => {
    const { status, output } = cruise(
      {
        'packages/core/src/bad.ts':
          "import type { X } from '@agentkeel/sdk';\nexport type Y = X;\n",
        'packages/sdk/package.json': JSON.stringify({
          name: '@agentkeel/sdk',
          exports: { '.': { types: './dist/index.d.ts', import: './dist/index.js' } },
        }),
        'packages/sdk/dist/index.d.ts': 'export type X = string;\n',
        'packages/sdk/dist/index.js': 'export {};\n',
      },
      { 'packages/core/node_modules/@agentkeel/sdk': 'packages/sdk' },
    );
    expect(output).toContain('packages/sdk/dist');
    expect(output).toContain('layering-core');
    expect(status).not.toBe(0);
  });

  it('rejects dashboard importing spec values', () => {
    const { status, output } = cruise({
      'packages/dashboard/src/bad.ts': "import '@agentkeel/spec';\n",
    });
    expect(output).toContain('dashboard-spec-types-only');
    expect(status).not.toBe(0);
  });

  it('has a rule for every package, so a new one cannot go unchecked', () => {
    const { forbidden } = createRequire(import.meta.url)(config) as {
      forbidden: { name: string }[];
    };
    const rules = forbidden.map((rule) => rule.name);
    for (const name of readdirSync('packages')) {
      expect(rules).toContain(`layering-${name}`);
    }
  });

  it('rejects a relative import into an unbuilt sibling', () => {
    const { status, output } = cruise({
      'packages/core/src/bad.ts': "import '../../sdk/dist/index.js';\n",
    });
    expect(output).toContain('no-unresolvable-relative');
    expect(status).not.toBe(0);
  });

  it('accepts allowed imports', () => {
    const { status, output } = cruise({
      'packages/core/src/good.ts': "import '@agentkeel/policy';\nimport '@agentkeel/spec';\n",
      'packages/policy/src/good.test.ts': "import 'vitest';\n",
      'packages/dashboard/src/good.ts':
        "import type { X } from '@agentkeel/spec';\nexport type Y = X;\n",
    });
    expect(output).toContain('no dependency violations');
    expect(status).toBe(0);
  });
});
