import { expect, it } from 'vitest';

it('policy entry point loads', async () => {
  await expect(import('./index.js')).resolves.toBeDefined();
});
