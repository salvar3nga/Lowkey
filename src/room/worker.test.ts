import { SELF } from 'cloudflare:test';
import { expect, test } from 'vitest';

test('health endpoint answers ok', async () => {
  const response = await SELF.fetch('https://lowkey.test/api/health');

  expect(await response.text()).toBe('ok');
});
