import { expect, it } from 'vitest';

it('hub entry point loads', async () => {
  await expect(import('./index.js')).resolves.toBeDefined();
});
