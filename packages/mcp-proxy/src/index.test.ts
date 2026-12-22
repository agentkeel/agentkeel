import { expect, it } from 'vitest';

it('mcp-proxy entry point loads', async () => {
  await expect(import('./index.js')).resolves.toBeDefined();
});
