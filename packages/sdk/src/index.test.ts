import { expect, it } from 'vitest';

it('sdk entry point loads', async () => {
  await expect(import('./index.js')).resolves.toBeDefined();
});
