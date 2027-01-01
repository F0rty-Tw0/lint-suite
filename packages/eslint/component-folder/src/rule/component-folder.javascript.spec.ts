import { Linter } from 'eslint';
import { describe, expect, it } from 'vitest';

import plugin from '../index.ts';

const plugins = { own: plugin };
const rules: Linter.RulesRecord = { 'own/component-folder': 'error' };
const config: Linter.Config = { files: ['**/*.js'], plugins, rules };

describe('FEATURE: component-folder in JavaScript', () => {
  describe('GIVEN a class and the default parser of ESLint, which knows no decorators', () => {
    it('WHEN it is linted THEN the rule does not crash', () => {
      const messages = new Linter().verify('export class Room {}', config, 'src/room.js');

      expect(messages).toStrictEqual([]);
    });
  });
});
