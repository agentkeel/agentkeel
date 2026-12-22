import { expect, it } from 'vitest';

it('cli entry point loads', async () => {
  await expect(import('./index.js')).resolves.toBeDefined();
});
