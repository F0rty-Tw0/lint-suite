import type { RuleExamples } from '../common/rule-docs.type.ts';
import { ANGULAR_OWN_EXAMPLES } from './angular/own.ts';
import { ANGULAR_RECOMMENDED_EXAMPLES } from './angular/recommended.ts';
import { ANGULAR_TEMPLATE_ACCESSIBILITY_EXAMPLES } from './angular-template/accessibility.ts';
import { ANGULAR_TEMPLATE_OWN_EXAMPLES } from './angular-template/own.ts';
import { ANGULAR_TEMPLATE_RECOMMENDED_EXAMPLES } from './angular-template/recommended.ts';
import { BASE_IMPORT_X_EXAMPLES } from './base/import-x.ts';
import { BASE_OWN_EXAMPLES } from './base/own.ts';
import { BASE_STYLISTIC_EXAMPLES } from './base/stylistic.ts';
import { BOUNDARIES_OWN_EXAMPLES } from './boundaries/own.ts';
import { BOUNDARIES_RECOMMENDED_EXAMPLES } from './boundaries/recommended.ts';
import { FASTIFY_OWN_EXAMPLES } from './fastify/own.ts';
import { JAVASCRIPT_OWN_EXAMPLES } from './javascript/own.ts';
import { JAVASCRIPT_RECOMMENDED_EXAMPLES } from './javascript/recommended.ts';
import { JSON_RECOMMENDED_EXAMPLES } from './json/recommended.ts';
import { PLAYWRIGHT_OWN_EXAMPLES } from './playwright/own.ts';
import { PLAYWRIGHT_RECOMMENDED_EXAMPLES } from './playwright/recommended.ts';
import { RXJS_OWN_EXAMPLES } from './rxjs/own.ts';
import { RXJS_RECOMMENDED_EXAMPLES } from './rxjs/recommended.ts';
import { STORYBOOK_OWN_EXAMPLES } from './storybook/own.ts';
import { STORYBOOK_RECOMMENDED_EXAMPLES } from './storybook/recommended.ts';
import { STYLELINT_OWN_EXAMPLES } from './stylelint/own.ts';
import { STYLELINT_RECESS_ORDER_EXAMPLES } from './stylelint/recess-order.ts';
import { STYLELINT_STANDARD_SCSS_EXAMPLES } from './stylelint/standard-scss.ts';
import { STYLELINT_STANDARD_EXAMPLES } from './stylelint/standard.ts';
import { TYPESCRIPT_IMPORT_X_EXAMPLES } from './typescript/import-x.ts';
import { TYPESCRIPT_LOCAL_EXAMPLES } from './typescript/local.ts';
import { TYPESCRIPT_OWN_EXAMPLES } from './typescript/own.ts';
import { TYPESCRIPT_RECOMMENDED_EXAMPLES } from './typescript/recommended.ts';
import { VITEST_OWN_EXAMPLES } from './vitest/own.ts';
import { VITEST_RECOMMENDED_EXAMPLES } from './vitest/recommended.ts';

export const RULE_EXAMPLES: RuleExamples = {
  eslint: [
    ...BASE_OWN_EXAMPLES,
    ...BASE_IMPORT_X_EXAMPLES,
    ...BASE_STYLISTIC_EXAMPLES,
    ...JAVASCRIPT_OWN_EXAMPLES,
    ...JAVASCRIPT_RECOMMENDED_EXAMPLES,
    ...TYPESCRIPT_OWN_EXAMPLES,
    ...TYPESCRIPT_LOCAL_EXAMPLES,
    ...TYPESCRIPT_IMPORT_X_EXAMPLES,
    ...TYPESCRIPT_RECOMMENDED_EXAMPLES,
    ...ANGULAR_OWN_EXAMPLES,
    ...ANGULAR_RECOMMENDED_EXAMPLES,
    ...ANGULAR_TEMPLATE_OWN_EXAMPLES,
    ...ANGULAR_TEMPLATE_ACCESSIBILITY_EXAMPLES,
    ...ANGULAR_TEMPLATE_RECOMMENDED_EXAMPLES,
    ...RXJS_OWN_EXAMPLES,
    ...RXJS_RECOMMENDED_EXAMPLES,
    ...VITEST_OWN_EXAMPLES,
    ...VITEST_RECOMMENDED_EXAMPLES,
    ...PLAYWRIGHT_OWN_EXAMPLES,
    ...PLAYWRIGHT_RECOMMENDED_EXAMPLES,
    ...FASTIFY_OWN_EXAMPLES,
    ...JSON_RECOMMENDED_EXAMPLES,
    ...STORYBOOK_OWN_EXAMPLES,
    ...STORYBOOK_RECOMMENDED_EXAMPLES,
    ...BOUNDARIES_OWN_EXAMPLES,
    ...BOUNDARIES_RECOMMENDED_EXAMPLES
  ],
  stylelint: [
    ...STYLELINT_OWN_EXAMPLES,
    ...STYLELINT_STANDARD_EXAMPLES,
    ...STYLELINT_STANDARD_SCSS_EXAMPLES,
    ...STYLELINT_RECESS_ORDER_EXAMPLES
  ]
};
