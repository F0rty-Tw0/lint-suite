import assert from 'node:assert/strict';

import { describe, it } from 'vitest';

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

describe('FEATURE: the target defaults of an nx.json', (): void => {
  describe('GIVEN a project with targets', (): void => {
    it.each([
      ['the name', 'build'],
      ['a glob', 'build-*'],
      ['the executor', '@angular/build:application'],
      ['the builder', '@storybook/angular:build-storybook']
    ])('WHEN a default names %s of a target THEN it counts', (_name, key): void => {
      const defaults = defaultsFor({ [key]: settings });

      assert.deepEqual(defaults, [{ name: key, settings }]);
    });

    it.each([['serve'], ['e2e-*'], ['@nx/js:tsc'], ['uild']])('WHEN a default is for %s THEN it does not count', (key): void => {
      const defaults = defaultsFor({ [key]: settings });

      assert.deepEqual(defaults, []);
    });

    it('WHEN a default is a list THEN every entry counts, whatever its filter says', (): void => {
      const filtered = { projects: ['other'], cache: false };
      const build = [filtered, settings, 'x'];
      const defaults = defaultsFor({ build });
      const expected = [
        { name: 'build', settings: filtered },
        { name: 'build', settings }
      ];

      assert.deepEqual(defaults, expected);
    });

    it.each([[undefined], [[]], [{ build: 'x' }]])('WHEN targetDefaults are %j THEN nothing counts', (declared): void => {
      assert.deepEqual(defaultsFor(declared), []);
    });

    it.each([[undefined], [[]], [{}]])('WHEN the nx.json holds %j THEN there are no defaults', (nxJson): void => {
      assert.deepEqual(targetDefaults(nxJson, targets), []);
    });
  });
});
