import assert from 'node:assert/strict';

import { test } from 'vitest';

import { isRecord, recordEntries } from './record.util.ts';

test.each([[null], [undefined], ['x'], [1], [[]]])('%j is no record', (value) => {
  assert.equal(isRecord(value), false);
  assert.deepEqual(recordEntries(value), []);
});

test('an object is a record', () => {
  assert.equal(isRecord({}), true);
});

test('only the entries that hold an object are read', () => {
  const build = { executor: 'x' };
  const entries = recordEntries({ build, name: 'x', none: null, tags: [] });

  assert.deepEqual(entries, [['build', build]]);
});
