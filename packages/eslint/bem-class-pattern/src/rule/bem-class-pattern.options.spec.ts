import { Linter } from 'eslint';
import type { ESLint, RuleTester } from 'eslint';
import { describe, expect, it } from 'vitest';

import {
  rule,
  ruleName,
  ruleTester,
  unexpectedClassError
} from './test/utils/rule-under-test.spec.util.ts';

const PREFIXED =
  '<div class="js-a__b__c qa-a__b__c mat-a__b__c cdk-a__b__c mdc-a__b__c"></div>';
const replacedPatterns = [{ ignoreClassPatterns: ['^swiper_'] }];
const noPatterns = [{ ignoreClassPatterns: [] }];
const unknownKey = { globalStyles: [] };
const prefixedErrors = [
  unexpectedClassError('js-a__b__c'),
  unexpectedClassError('qa-a__b__c'),
  unexpectedClassError('mat-a__b__c'),
  unexpectedClassError('cdk-a__b__c'),
  unexpectedClassError('mdc-a__b__c')
];
const nestedErrors = [unexpectedClassError('a__b__c')];

const valid: RuleTester.ValidTestCase[] = [
  {
    name: 'ignores framework prefixes by default',
    code: PREFIXED
  },
  {
    name: 'ignores a class that matches a configured pattern',
    code: '<button class="swiper_button"></button>',
    options: replacedPatterns
  }
];

const invalid: RuleTester.InvalidTestCase[] = [
  {
    name: 'replaces the default patterns with the configured ones',
    code: PREFIXED,
    options: replacedPatterns,
    errors: prefixedErrors
  },
  {
    name: 'ignores nothing when the configured list is empty',
    code: PREFIXED,
    options: noPatterns,
    errors: prefixedErrors
  },
  {
    name: 'reports a class that matches no ignore pattern',
    code: '<div class="js-a__b__c a__b__c"></div>',
    errors: nestedErrors
  }
];

ruleTester.run(ruleName, rule, { valid, invalid });

const pluginRules = { 'bem-class-pattern': rule };
const plugin: ESLint.Plugin = { rules: pluginRules };
const plugins = { 'lint-suite-angular-template': plugin };

const lintScript = (entry: Linter.RuleEntry): Linter.LintMessage[] => {
  const rules: Linter.RulesRecord = { [ruleName]: entry };
  const config: Linter.Config = { plugins, rules };

  return new Linter().verify('const a = 1;', config);
};

describe('FEATURE: bem-class-pattern configuration', () => {
  describe('GIVEN a file that the Angular template parser did not parse', () => {
    it('WHEN the rule runs THEN it names the required parser', () => {
      const lint = (): Linter.LintMessage[] => lintScript('error');

      expect(lint).toThrow(
        "bem-class-pattern requires '@angular-eslint/template-parser'."
      );
    });
  });

  describe('GIVEN an option the rule does not know', () => {
    it('WHEN the rule is configured THEN the schema rejects it', () => {
      const lint = (): Linter.LintMessage[] => {
        return lintScript(['error', unknownKey]);
      };

      expect(lint).toThrow('Unexpected property "globalStyles"');
    });
  });
});
