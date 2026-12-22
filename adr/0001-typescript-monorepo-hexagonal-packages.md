# ADR-0001: TypeScript monorepo with hexagonal packages

- **Status:** accepted
- **Date:** 2026-12-22
- **Deciders:** Ashutosh Kumar Rao
- **Related:** TDD §4 and §5, SDLC §4, TECH-STACK §4 and §16

## Context

The SDK, Hub, CLI, proxy and dashboard share types and an event format, and one person has to
build and review all of them. The policy engine and decision pipeline must stay free of I/O so
they can be tested completely and embedded in both the SDK and the Hub.

## Options considered

1. One package: simple to publish, but nothing stops the core from using I/O, and SDK users
   would install the Hub.
2. One repository per package: independent releases, but a change to the event format needs
   several pull requests.
3. A pnpm and Turborepo monorepo with layered packages: one pull request per change and
   enforced boundaries, at the cost of more configuration.

## Decision

Option 3. Each package may import only the packages listed for it in `.dependency-cruiser.cjs`.
`policy` and `core` import no Node built-ins and no unlisted external package, and Biome bans
ambient time, timers, `process` and `fetch` in their sources.

### Clarification of TDD §5: `store-sqlite`

The TDD table lists only `core` under "may depend on". The store adapters may also import
`spec` and `policy`, because both are lower layers than `core`.

### Departures from TECH-STACK

- **TypeScript 6.0.3, not the latest (7.x).** tsup 9 builds type declarations with the
  compiler API, which TypeScript 7.1 does not provide, so the build fails.
- **Vite 7.3.8, not 8.x.** Vite 8 depends on `lightningcss` (MPL-2.0), which is not in the
  licence allowlist in `ci.yml`. Vite is here only because Vitest needs it.

## Consequences

- Positive: a layering mistake fails `pnpm lint`, with or without a build.
- Negative: every package repeats a small set of configuration files.
- Negative: Vite stays one major version behind.
- Follow-up work: revisit both pins when tsup supports TypeScript 7, and when the dashboard
  (P13) adds Tailwind CSS, which also depends on `lightningcss`.
