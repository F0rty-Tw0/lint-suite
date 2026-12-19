import { Linter } from 'eslint';
import type { ESLint, RuleTester } from 'eslint';
import { describe, expect, it } from 'vitest';

import {
  missingBaseError,
  rule,
  ruleName,
  ruleTester
} from './test/utils/rule-under-test.spec.util.ts';

const PREFIXED =
  '<div class="js-a--b qa-a--b mat-a--b cdk-a--b mdc-a--b"></div>';
const replacedPatterns = [{ ignoreClassPatterns: ['^btn--'] }];
const noPatterns = [{ ignoreClassPatterns: [] }];
const unknownKey = { globalStyles: [] };
const prefixedErrors = [
  missingBaseError('js-a--b', 'js-a'),
  missingBaseError('qa-a--b', 'qa-a'),
  missingBaseError('mat-a--b', 'mat-a'),
  missingBaseError('cdk-a--b', 'cdk-a'),
  missingBaseError('mdc-a--b', 'mdc-a')
];
const tableErrors = [missingBaseError('table--big', 'table')];

const valid: RuleTester.ValidTestCase[] = [
  {
    name: 'ignores framework prefixes by default',
    code: PREFIXED
  },
  {
    name: 'ignores a modifier that matches a configured pattern',
    code: '<button class="btn--primary"></button>',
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
    name: 'reports a modifier that matches no ignore pattern',
    code: '<div class="js-a--b table--big"></div>',
    errors: tableErrors
  }
];

ruleTester.run(ruleName, rule, { valid, invalid });

const pluginRules = { 'no-modifier-without-base': rule };
const plugin: ESLint.Plugin = { rules: pluginRules };
const plugins = { 'lint-suite-angular-template': plugin };

const lintScript = (entry: Linter.RuleEntry): Linter.LintMessage[] => {
  const rules: Linter.RulesRecord = { [ruleName]: entry };
  const config: Linter.Config = { plugins, rules };

  return new Linter().verify('const a = 1;', config);
};

describe('FEATURE: no-modifier-without-base configuration', () => {
  describe('GIVEN a file that the Angular template parser did not parse', () => {
    it('WHEN the rule runs THEN it names the required parser', () => {
      const lint = (): Linter.LintMessage[] => lintScript('error');

      expect(lint).toThrow(
        "no-modifier-without-base requires '@angular-eslint/template-parser'."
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
