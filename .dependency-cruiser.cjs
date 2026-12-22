// Layering (TDD §5): a package may import only the siblings listed here.
const ALLOWED = {
  spec: [],
  policy: ['spec'],
  core: ['spec', 'policy'],
  'store-sqlite': ['spec', 'policy', 'core'],
  sdk: ['spec', 'policy', 'core'],
  'mcp-proxy': ['sdk'],
  hub: ['spec', 'policy', 'core', 'store-sqlite'],
  cli: ['spec', 'policy', 'core', 'store-sqlite', 'sdk', 'hub', 'mcp-proxy'],
  dashboard: ['spec'],
};

// An import shows up as a folder path once resolved, or as the bare specifier
// when the sibling is not built yet (CI lints without a build). Match both.
const specifier = (name) => (name === 'cli' ? 'agentkeel' : `@agentkeel/${name}`);
const SIBLING = '^(packages/|@agentkeel/|agentkeel(/|$))';
const PURE = '^packages/(policy|core)/src/';
const TEST_FILE = '\\.(test|bench)\\.ts$';
// External packages policy and core may use at runtime. Empty until an ADR adds one.
const PURE_EXTERNAL = [];
const TEST_LIBRARIES = ['vitest', 'fast-check'];

const external = (allowed) => ({
  pathNot: ['^\\.', SIBLING, ...allowed.map((name) => `(^|node_modules/)${name}(/|$)`)],
  dependencyTypesNot: ['core'],
});

const layering = Object.entries(ALLOWED).map(([name, allowed]) => {
  const own = [name, ...allowed];
  return {
    name: `layering-${name}`,
    severity: 'error',
    comment: `${name} may import only: ${allowed.join(', ') || 'no sibling package'} (TDD §5).`,
    from: { path: `^packages/${name}/` },
    to: {
      path: SIBLING,
      pathNot: `^(packages/(${own.join('|')})/|(${own.map(specifier).join('|')})(/|$))`,
    },
  };
});

module.exports = {
  forbidden: [
    ...layering,
    {
      name: 'no-unresolvable-relative',
      severity: 'error',
      comment: 'A relative path that resolves to nothing can hide an import into a sibling.',
      from: { path: '^packages/' },
      to: { path: '^\\.', couldNotResolve: true },
    },
    {
      name: 'pure-no-node-builtins',
      severity: 'error',
      comment: 'policy and core do no I/O: use a port instead (CLAUDE.md).',
      from: { path: PURE },
      to: { dependencyTypes: ['core'] },
    },
    {
      name: 'pure-no-external',
      severity: 'error',
      comment: 'policy and core may import only listed external packages.',
      from: { path: PURE, pathNot: TEST_FILE },
      to: external(PURE_EXTERNAL),
    },
    {
      name: 'pure-tests-external',
      severity: 'error',
      comment: 'Tests in policy and core may add test libraries only.',
      from: { path: `${PURE}.*${TEST_FILE}` },
      to: external([...PURE_EXTERNAL, ...TEST_LIBRARIES]),
    },
    {
      name: 'dashboard-spec-types-only',
      severity: 'error',
      comment: 'The dashboard talks to API v1; from spec it takes types only (TDD §5).',
      from: { path: '^packages/dashboard/' },
      to: { path: '^(packages/spec/|@agentkeel/spec)', preCompilationOnly: false },
    },
  ],
  options: {
    // dist is followed no further, but never excluded: an import into a built
    // sibling must still be reported.
    doNotFollow: { path: '(^|/)(node_modules|dist)/' },
    exclude: { path: '^packages/[^/]+/(build|coverage|\\.turbo)/' },
    tsPreCompilationDeps: 'specify',
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['types', 'import', 'require', 'default'],
    },
  },
};
