import { describe, expect, it } from 'vitest';
import { run } from './run.js';

function invoke(...argv: string[]): { code: number; output: string } {
  const lines: string[] = [];
  const code = run(argv, (line) => lines.push(line));
  return { code, output: lines.join('\n') };
}

describe('cli placeholder', () => {
  it.each(['--version', '-v', '--help', '-h'])('returns 0 for %s', (flag) => {
    expect(invoke(flag).code).toBe(0);
  });

  it('prints help and returns 0 with no arguments', () => {
    expect(invoke().code).toBe(0);
  });

  // A hook that calls an unimplemented command must never read success as "allow".
  it.each([['kill'], ['hook', 'pre-tool-use'], ['--unknown'], ['kill', '--help']])(
    'returns 2 for %s',
    (...argv) => {
      const { code, output } = invoke(...argv);
      expect(code).toBe(2);
      expect(output).toContain('not implemented yet');
    },
  );
});
