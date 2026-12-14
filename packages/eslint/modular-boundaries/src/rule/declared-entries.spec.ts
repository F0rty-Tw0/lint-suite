import assert from 'node:assert/strict';

import json from '@eslint/json';
import { describe, it } from 'vitest';

import type {
  DeclaredEntry,
  ObjectNode
} from './common/dependency-checks.type.ts';
import { declaredEntries } from './declared-entries.ts';

const MANIFEST = `{
  "name": "@deps/app",
  "optionalDependencies": { "fsevents": "^2.0.0" },
  "peerDependencies": { "react": ">=18" },
  "devDependencies": { "vitest": "catalog:dev", "broken": 1 },
  "dependencies": { "lodash": "^4.0.0" }
}`;

const rootOf = (text: string): ObjectNode => {
  const file = {
    path: 'package.json',
    physicalPath: 'package.json',
    body: text,
    bom: false
  };
  const result = json.languages.json.parse(file, { languageOptions: {} });

  assert.ok(result.ok);

  const { body } = result.ast;

  if (body.type !== 'Object') throw new TypeError('root is not an object');

  return body;
};

const summary = (entry: DeclaredEntry): [string, unknown, string] => {
  return [entry.section, entry.spec, entry.name];
};

describe('FEATURE: declared dependency entries', (): void => {
  describe('GIVEN all four sections out of order', (): void => {
    const root = rootOf(MANIFEST);
    const entries = declaredEntries(root);

    it('WHEN read THEN sections come in dependency order', (): void => {
      const expected = [
        ['dependencies', '^4.0.0', 'lodash'],
        ['devDependencies', 'catalog:dev', 'vitest'],
        ['devDependencies', undefined, 'broken'],
        ['peerDependencies', '>=18', 'react'],
        ['optionalDependencies', '^2.0.0', 'fsevents']
      ];

      assert.deepEqual(entries.map(summary), expected);
    });

    it('WHEN read THEN each entry keeps its member node', (): void => {
      const [first] = entries;

      assert.equal(first?.member.type, 'Member');
      assert.equal(first.member.value.type, 'String');
    });
  });

  describe('GIVEN a section that is not an object', (): void => {
    it('WHEN read THEN the section is skipped', (): void => {
      const text = '{ "dependencies": [], "devDependencies": { "a": "1" } }';
      const entries = declaredEntries(rootOf(text));

      assert.deepEqual(entries.map(summary), [['devDependencies', '1', 'a']]);
    });
  });
});
