import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

import { ruleSeverity } from './test/utils/rule-severity.spec.util.ts';
import { vitest } from './vitest.ts';

const eslint = new ESLint({
  overrideConfigFile: true,
  overrideConfig: vitest
});

describe('vitest', () => {
  it.each([
    'vitest/no-conditional-in-test',
    'vitest/no-duplicate-hooks',
    'vitest/require-to-throw-message',
    'vitest/prefer-vi-mocked',
    'local/no-weak-optional-expect'
  ])('errors on %s in test files', async (rule) => {
    const spec = (await eslint.calculateConfigForFile('x.spec.ts')) as ESLint.CalculatedConfig;
    const test = (await eslint.calculateConfigForFile('x.test.js')) as ESLint.CalculatedConfig;

    expect(ruleSeverity(spec, rule)).toBe(2);
    expect(ruleSeverity(test, rule)).toBe(2);
  });
});
