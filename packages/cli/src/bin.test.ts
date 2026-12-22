import { afterEach, expect, it, vi } from 'vitest';

const argv = process.argv;

afterEach(() => {
  process.argv = argv;
  process.exitCode = undefined;
  vi.restoreAllMocks();
});

it('sets the exit code from the command line', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {});
  process.argv = ['node', 'agentkeel', 'kill'];
  await import('./bin.js');
  expect(process.exitCode).toBe(2);
  expect(log).toHaveBeenCalledWith(expect.stringContaining('not implemented yet'));
});
