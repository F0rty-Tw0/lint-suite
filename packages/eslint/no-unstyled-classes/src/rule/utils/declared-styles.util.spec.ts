import assert from 'node:assert/strict';

import { test } from 'vitest';

import { declaredStyles, mergedStyles } from './declared-styles.util.ts';
import { isRecord } from './record.util.ts';

const stylesOf = (settings: Record<string, unknown>): string[] => {
  const { styles } = declaredStyles({ name: 'build', settings });

  return styles;
};

test('reads styles that are strings and objects with an input', () => {
  const bundle = { input: 'b.scss', bundleName: 'b', inject: false };
  const options = { styles: ['a.scss', bundle] };

  assert.deepEqual(stylesOf({ options }), ['a.scss', 'b.scss']);
});

test('reads the options before every configuration', () => {
  const options = { styles: ['a.scss'] };
  const production = { styles: ['b.scss'] };
  const development = { styles: ['c.scss'] };
  const configurations = { production, development };

  assert.deepEqual(stylesOf({ configurations, options }), ['a.scss', 'b.scss', 'c.scss']);
});

test('reads the include paths', () => {
  const stylePreprocessorOptions = { includePaths: ['scss', 1] };
  const options = { stylePreprocessorOptions };
  const settings = { options };
  const { includePaths } = declaredStyles({ name: 'build', settings });

  assert.deepEqual(includePaths, ['scss']);
});

test.each([
  ['{}'],
  ['{ "options": null, "configurations": null }'],
  ['{ "options": { "styles": "a.scss" } }'],
  ['{ "options": { "styles": [null, 1, {}, { "input": 1 }] } }'],
  ['{ "options": { "stylePreprocessorOptions": { "includePaths": "scss" } } }'],
  ['{ "options": { "stylePreprocessorOptions": "scss" } }'],
  ['{ "configurations": { "production": "x" } }']
])('%s names nothing', (text) => {
  const settings: unknown = JSON.parse(text);

  assert.ok(isRecord(settings));

  const declared = declaredStyles({ name: 'build', settings });
  const expected = { styles: [], includePaths: [] };

  assert.deepEqual(declared, expected);
});

test('merged lists keep the first of each path', () => {
  const first = { styles: ['a', 'b'], includePaths: ['x'] };
  const second = { styles: ['b', 'c'], includePaths: ['y', 'x'] };
  const merged = mergedStyles([first, second]);
  const expected = { styles: ['a', 'b', 'c'], includePaths: ['x', 'y'] };

  assert.deepEqual(merged, expected);
});
