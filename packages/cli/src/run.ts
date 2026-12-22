import { createRequire } from 'node:module';

// Resolves from both src/ and dist/, which sit one level below package.json.
const { version } = createRequire(import.meta.url)('../package.json') as { version: string };

const HELP = `agentkeel ${version}
Commands are not implemented yet. Options: --version, --help`;

/**
 * Runs the placeholder command line and returns the exit code. Anything other
 * than version or help exits 2, so no caller can read it as success.
 */
export function run(argv: readonly string[], write: (line: string) => void): number {
  const [first, ...rest] = argv;
  if (rest.length === 0) {
    if (first === '--version' || first === '-v') {
      write(version);
      return 0;
    }
    if (first === undefined || first === '--help' || first === '-h') {
      write(HELP);
      return 0;
    }
  }
  write(`agentkeel: "${argv.join(' ')}" is not implemented yet. Run agentkeel --help.`);
  return 2;
}
