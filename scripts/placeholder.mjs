// Stands in for the benchmark and conformance runners until P03 builds them.
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const name = process.argv[2] ?? '';

// A benchmark that nothing runs must not pass CI silently.
function benchmarks() {
  if (!existsSync('packages')) return [];
  return readdirSync('packages')
    .map((pkg) => join('packages', pkg, 'src'))
    .filter((src) => existsSync(src))
    .flatMap((src) =>
      readdirSync(src, { recursive: true })
        .filter((file) => file.endsWith('.bench.ts'))
        .map((file) => join(src, file)),
    );
}

const found = name.startsWith('bench') ? benchmarks() : [];
if (found.length > 0) {
  console.error(
    `${name}: found benchmark files but no runner: ${found.join(', ')}. ` +
      'Replace scripts/placeholder.mjs with the real runner (task P03).',
  );
  process.exitCode = 1;
} else {
  console.log(`${name}: no ${name.startsWith('bench') ? 'benchmarks' : 'conformance vectors'} yet`);
}
