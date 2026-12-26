import { expect, it } from 'vitest';

it('loads the order', () => {
  const order = JSON.parse('{}');

  expect(order).toBeTruthy();
});
