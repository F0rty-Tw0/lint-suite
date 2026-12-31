import assert from 'node:assert/strict';

import { test } from 'vitest';

import { projectManifest } from './project-manifest.util.ts';

const build = { executor: 'x' };
const serve = { builder: 'y' };

test('reads the targets of the named fields and leaves out what is no target', () => {
  const architect = { serve };
  const targets = { build, test: 'x' };
  const manifest = projectManifest({ architect, targets }, ['architect', 'targets']);
  const expected = [
    { name: 'serve', settings: serve },
    { name: 'build', settings: build }
  ];

  assert.deepEqual(manifest.targets, expected);
});

test('does not read a field that is not named', () => {
  const architect = { serve };
  const manifest = projectManifest({ architect }, ['targets']);

  assert.deepEqual(manifest.targets, []);
});

test.each([
  ['library', true],
  ['application', false],
  [undefined, false]
])('a project of type %s is a library: %s', (projectType, expected) => {
  const { isLibrary } = projectManifest({ projectType }, ['targets']);

  assert.equal(isLibrary, expected);
});

test('content that is no object describes nothing', () => {
  const manifest = projectManifest([], ['targets']);
  const expected = { isLibrary: false, targets: [] };

  assert.deepEqual(manifest, expected);
});
