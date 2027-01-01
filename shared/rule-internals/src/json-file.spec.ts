import assert from 'node:assert/strict';
import { join } from 'node:path';

import { buildWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import { describe, it } from 'vitest';

import { parseJson, parseJsonc, readJson, readJsonc } from './json-file.ts';

describe('FEATURE: JSON files', (): void => {
  describe('GIVEN a JSON file', (): void => {
    it('WHEN it is read THEN its content is known', (): void => {
      const root = buildWorkspace({ 'nx.json': '{ "a": 1 }' });
      const content = readJson(join(root, 'nx.json'));
      const expected = { a: 1 };

      assert.deepEqual(content, expected);
    });
  });

  describe('GIVEN a text', (): void => {
    it.each(['{ "a": 1 }', '\uFEFF{ "a": 1 }'])('WHEN %j is parsed THEN its content is known', (text): void => {
      const expected = { a: 1 };

      assert.deepEqual(parseJson(text), expected);
    });

    it('WHEN it is not JSON THEN the error of JSON.parse is thrown', (): void => {
      assert.throws((): unknown => parseJson('{'), SyntaxError);
    });
  });

  describe('GIVEN a text with comments and trailing commas', (): void => {
    it.each(['{ "a": 1, // why\n }', '{ /* "a": 2, */ "a": 1 }', '\uFEFF// why\r\n{ "a": 1 }', '{ "a": 1, /* why */ }'])(
      'WHEN %j is parsed THEN its content is known',
      (text): void => {
        const expected = { a: 1 };

        assert.deepEqual(parseJsonc(text), expected);
      }
    );

    it('WHEN a string holds the same characters THEN it is kept', (): void => {
      const expected = { '**/*.ts': ['https://a.test', '/* a */', ',]', '\\"//'] };

      assert.deepEqual(parseJsonc(JSON.stringify(expected)), expected);
    });

    it('WHEN it is read as plain JSON THEN nothing is known', (): void => {
      const root = buildWorkspace({ 'nx.json': '{ "a": 1, }' });
      const path = join(root, 'nx.json');
      const expected = { a: 1 };

      assert.equal(readJson(path), undefined);
      assert.deepEqual(readJsonc(path), expected);
    });
  });

  describe('GIVEN a file that holds no JSON', (): void => {
    it.each([
      ['broken.json', 'is not valid JSON'],
      ['absent.json', 'is missing'],
      ['folder', 'is a folder']
    ])('WHEN %s is read THEN nothing is known, because it %s', (name): void => {
      const root = buildWorkspace({ 'broken.json': '{', 'folder/a.json': '{}' });

      assert.equal(readJson(join(root, name)), undefined);
      assert.equal(readJsonc(join(root, name)), undefined);
    });
  });
});
