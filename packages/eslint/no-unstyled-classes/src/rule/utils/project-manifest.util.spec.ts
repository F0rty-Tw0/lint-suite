import assert from 'node:assert/strict';

import { describe, it } from 'vitest';

import { projectManifest } from './project-manifest.util.ts';

const build = { executor: 'x' };
const serve = { builder: 'y' };

describe('FEATURE: the manifest of a project', (): void => {
  describe('GIVEN content that describes a project', (): void => {
    it('WHEN its targets are read THEN they come from the named fields, without what is no target', (): void => {
      const architect = { serve };
      const targets = { build, test: 'x' };
      const manifest = projectManifest({ architect, targets }, ['architect', 'targets']);
      const expected = [
        { name: 'serve', settings: serve },
        { name: 'build', settings: build }
      ];

      assert.deepEqual(manifest.targets, expected);
    });

    it('WHEN a field is not named THEN it is not read', (): void => {
      const architect = { serve };
      const manifest = projectManifest({ architect }, ['targets']);

      assert.deepEqual(manifest.targets, []);
    });

    it.each([
      ['library', true],
      ['application', false],
      [undefined, false]
    ])('WHEN its type is %s THEN it is a library: %s', (projectType, expected): void => {
      const { isLibrary } = projectManifest({ projectType }, ['targets']);

      assert.equal(isLibrary, expected);
    });
  });

  describe('GIVEN content that is no object', (): void => {
    it('WHEN it is read THEN it describes nothing', (): void => {
      const manifest = projectManifest([], ['targets']);
      const expected = { isLibrary: false, targets: [] };

      assert.deepEqual(manifest, expected);
    });
  });
});
