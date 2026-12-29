import { ESLint } from 'eslint';
import type { Linter } from 'eslint';
import { describe, expect, it } from 'vitest';

import { calculatedConfig } from './test/utils/calculated-config.spec.util.ts';
import { ruleSeverity } from './test/utils/rule-severity.spec.util.ts';
import { vitest } from './vitest.ts';

const SPEC_BESIDE_MODULE = 'local/spec-beside-module';

// ESLint calculates no config for a file that no block matches.
const EVERY_FILE: Linter.Config = { files: ['**/*.ts'] };

const eslint = new ESLint({
  overrideConfigFile: true,
  overrideConfig: vitest
});
const everyFile = new ESLint({
  overrideConfigFile: true,
  overrideConfig: [EVERY_FILE, ...vitest]
});

describe('vitest', () => {
  it.each([
    'vitest/no-conditional-in-test',
    'vitest/no-duplicate-hooks',
    'vitest/require-to-throw-message',
    'vitest/prefer-vi-mocked',
    'local/no-weak-optional-expect'
  ])('errors on %s in test files', async (rule) => {
    const spec = await calculatedConfig(eslint, 'x.spec.ts');
    const test = await calculatedConfig(eslint, 'x.test.js');

    expect(ruleSeverity(spec, rule)).toBe(2);
    expect(ruleSeverity(test, rule)).toBe(2);
  });

  it('asks only for a spec beside a module below src/', async () => {
    const config = await calculatedConfig(everyFile, 'src/order.ts');
    const rules = config.rules ?? {};

    expect(ruleSeverity(config, SPEC_BESIDE_MODULE)).toBe(2);
    expect(Object.keys(rules)).toStrictEqual([SPEC_BESIDE_MODULE]);
  });

  it('asks for no spec outside src/', async () => {
    const config = await calculatedConfig(everyFile, 'order.ts');

    expect(config.rules ?? {}).not.toHaveProperty([SPEC_BESIDE_MODULE]);
  });
});
