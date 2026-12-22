import { expect, it } from 'vitest';

it('store-sqlite entry point loads', async () => {
  await expect(import('./index.js')).resolves.toBeDefined();
});
