import assert from 'node:assert/strict';

import { test } from 'vitest';

import type { BuildTarget } from '../common/no-unstyled-classes.type.ts';
import { targetDefaults } from './target-defaults.util.ts';

const nxSettings = { executor: '@angular/build:application' };
const angularSettings = { builder: '@storybook/angular:build-storybook' };
const targets: BuildTarget[] = [
  { name: 'build', settings: nxSettings },
  { name: 'build-storybook', settings: angularSettings }
];
const settings = { cache: true };

const defaultsFor = (declared: unknown): BuildTarget[] => {
  const nxJson = { targetDefaults: declared };

  return targetDefaults(nxJson, targets);
};

test.each([
  ['the name', 'build'],
  ['a glob', 'build-*'],
  ['the executor', '@angular/build:application'],
  ['the builder', '@storybook/angular:build-storybook']
])('a default for %s of a target counts', (_name, key) => {
  const defaults = defaultsFor({ [key]: settings });

  assert.deepEqual(defaults, [{ name: key, settings }]);
});

test.each([['serve'], ['e2e-*'], ['@nx/js:tsc'], ['uild']])('a default for %s does not count', (key) => {
  const defaults = defaultsFor({ [key]: settings });

  assert.deepEqual(defaults, []);
});

test('every entry of a list counts, whatever its filter says', () => {
  const filtered = { projects: ['other'], cache: false };
  const build = [filtered, settings, 'x'];
  const defaults = defaultsFor({ build });
  const expected = [
    { name: 'build', settings: filtered },
    { name: 'build', settings }
  ];

  assert.deepEqual(defaults, expected);
});

test.each([[undefined], [[]], [{ build: 'x' }]])('targetDefaults of %j count for nothing', (declared) => {
  assert.deepEqual(defaultsFor(declared), []);
});

test.each([[undefined], [[]], [{}]])('an nx.json with %j has no defaults', (nxJson) => {
  assert.deepEqual(targetDefaults(nxJson, targets), []);
});
