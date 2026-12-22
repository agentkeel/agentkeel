import { expect, it } from 'vitest';

it('dashboard entry point loads', async () => {
  await expect(import('./index.js')).resolves.toBeDefined();
});
