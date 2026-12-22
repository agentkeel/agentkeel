import { expect, it } from 'vitest';

it('spec entry point loads', async () => {
  await expect(import('./index.js')).resolves.toBeDefined();
});
