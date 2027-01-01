import { Linter } from 'eslint';
import { describe, expect, it } from 'vitest';

import plugin from '../index.ts';

const plugins = { own: plugin };
const rules: Linter.RulesRecord = { 'own/no-public-writable-signal': 'error' };
const config: Linter.Config = { files: ['**/*.js'], plugins, rules };

describe('FEATURE: no-public-writable-signal in JavaScript', () => {
  describe('GIVEN a class and the default parser of ESLint, which knows no decorators', () => {
    it('WHEN it is linted THEN the rule does not crash', () => {
      const messages = new Linter().verify('export class Room {}', config, 'src/room.js');

      expect(messages).toStrictEqual([]);
    });
  });
});
