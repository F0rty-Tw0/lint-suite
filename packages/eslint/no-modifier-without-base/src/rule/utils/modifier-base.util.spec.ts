import assert from 'node:assert/strict';

import { test } from 'vitest';

import { modifierBase } from './modifier-base.util.ts';

test('modifierBase returns the part before the first modifier', (): void => {
  const base = modifierBase('my-table__row--big--wide');

  assert.equal(base, 'my-table__row');
});

test.for(['hover:table--big', '!table--big', 'group/table--big'])(
  'modifierBase returns null for %s, which does not start with a block',
  (name): void => {
    const base = modifierBase(name);

    assert.equal(base, null);
  }
);

test('modifierBase returns null when text follows the modifier', (): void => {
  const base = modifierBase('table--big__cell');

  assert.equal(base, null);
});
