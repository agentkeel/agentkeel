import { expect, it } from 'vitest';

it('core entry point loads', async () => {
  await expect(import('./index.js')).resolves.toBeDefined();
});
