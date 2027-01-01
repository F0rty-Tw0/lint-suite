import assert from 'node:assert/strict';

import { describe, it } from 'vitest';

import { declaredStyles, mergedStyles } from './declared-styles.util.ts';
import { isRecord } from './record.util.ts';

const stylesOf = (settings: Record<string, unknown>): string[] => {
  const { styles } = declaredStyles({ name: 'build', settings });

  return styles;
};

describe('FEATURE: the styles that a target declares', (): void => {
  describe('GIVEN a target with settings', (): void => {
    it('WHEN its styles are strings and objects with an input THEN both are read', (): void => {
      const bundle = { input: 'b.scss', bundleName: 'b', inject: false };
      const options = { styles: ['a.scss', bundle] };

      assert.deepEqual(stylesOf({ options }), ['a.scss', 'b.scss']);
    });

    it('WHEN it has configurations THEN the options are read before them', (): void => {
      const options = { styles: ['a.scss'] };
      const production = { styles: ['b.scss'] };
      const development = { styles: ['c.scss'] };
      const configurations = { production, development };

      assert.deepEqual(stylesOf({ configurations, options }), ['a.scss', 'b.scss', 'c.scss']);
    });

    it('WHEN it has include paths THEN they are read', (): void => {
      const stylePreprocessorOptions = { includePaths: ['scss', 1] };
      const options = { stylePreprocessorOptions };
      const settings = { options };
      const { includePaths } = declaredStyles({ name: 'build', settings });

      assert.deepEqual(includePaths, ['scss']);
    });
  });

  describe('GIVEN settings of another shape', (): void => {
    it.each([
      ['{}'],
      ['{ "options": null, "configurations": null }'],
      ['{ "options": { "styles": "a.scss" } }'],
      ['{ "options": { "styles": [null, 1, {}, { "input": 1 }] } }'],
      ['{ "options": { "stylePreprocessorOptions": { "includePaths": "scss" } } }'],
      ['{ "options": { "stylePreprocessorOptions": "scss" } }'],
      ['{ "configurations": { "production": "x" } }']
    ])('WHEN they are %s THEN nothing is named', (text): void => {
      const settings: unknown = JSON.parse(text);

      assert.ok(isRecord(settings));

      const declared = declaredStyles({ name: 'build', settings });
      const expected = { styles: [], includePaths: [] };

      assert.deepEqual(declared, expected);
    });
  });

  describe('GIVEN the styles of several targets', (): void => {
    it('WHEN they are merged THEN the first of each path is kept', (): void => {
      const first = { styles: ['a', 'b'], includePaths: ['x'] };
      const second = { styles: ['b', 'c'], includePaths: ['y', 'x'] };
      const merged = mergedStyles([first, second]);
      const expected = { styles: ['a', 'b', 'c'], includePaths: ['x', 'y'] };

      assert.deepEqual(merged, expected);
    });
  });
});
