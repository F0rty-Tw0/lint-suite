import assert from 'node:assert/strict';
import { join } from 'node:path';

import { test } from 'vitest';

import { buildWorkspace } from '../test/utils/build-workspace.spec.util.ts';
import { readJson } from './json-file.ts';

test('reads the content of a JSON file', () => {
  const root = buildWorkspace({ 'nx.json': '{ "a": 1 }' });
  const content = readJson(join(root, 'nx.json'));
  const expected = { a: 1 };

  assert.deepEqual(content, expected);
});

test.each([
  ['broken.json', 'is not valid JSON'],
  ['absent.json', 'is missing'],
  ['folder', 'is a folder']
])('%s gives nothing because it %s', (name) => {
  const root = buildWorkspace({ 'broken.json': '{', 'folder/a.json': '{}' });

  assert.equal(readJson(join(root, name)), undefined);
});
