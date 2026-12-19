import { join } from 'node:path';

import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

import { reportedRuleIds } from './test/utils/reported-rule-ids.spec.util.ts';
import { ruleSeverity } from './test/utils/rule-severity.spec.util.ts';
import { typescript } from './typescript.ts';

const CLASS_INSTANCE = '@typescript-eslint/no-unsafe-class-instance-assignment';
const UNBOUND_METHOD = '@typescript-eslint/unbound-method';

const eslint = new ESLint({
  overrideConfigFile: true,
  overrideConfig: typescript
});

// The text replaces this file's content; a real path lets `projectService` find a project.
const lintedPath = join(import.meta.dirname, 'typescript-safety.ts');

const calculate = async (file: string): Promise<ESLint.CalculatedConfig> => {
  return (await eslint.calculateConfigForFile(file)) as ESLint.CalculatedConfig;
};

describe('typescriptSafety', () => {
  it.each([
    'no-base-to-string',
    'no-duplicate-type-constituents',
    'no-for-in-array',
    'no-implied-eval',
    'no-misused-spread',
    'no-redundant-type-constituents',
    'no-unnecessary-type-assertion',
    'no-unsafe-enum-comparison',
    'no-unsafe-unary-minus',
    'prefer-promise-reject-errors',
    'related-getter-setter-pairs',
    'require-array-sort-compare',
    'use-unknown-in-catch-callback-variable'
  ])('errors on %s in source and test files', async (name) => {
    const rule = `@typescript-eslint/${name}`;
    const source = await calculate('x.ts');
    const test = await calculate('x.spec.ts');

    expect(ruleSeverity(source, rule)).toBe(2);
    expect(ruleSeverity(test, rule)).toBe(2);
  });

  it('errors on a plain object used as a class instance', async () => {
    const config = await calculate('x.ts');

    expect(ruleSeverity(config, CLASS_INSTANCE)).toBe(2);
  });

  it.each(['x.spec.ts', 'x.test.ts', 'x.e2e.ts', 'x.stub.ts', 'x.mock.ts', 'x.spec.util.ts'])(
    'allows a plain object as a class instance in %s',
    async (file) => {
      const config = await calculate(file);

      expect(ruleSeverity(config, CLASS_INSTANCE)).toBe(0);
    }
  );

  it('errors on unbound methods and leaves static ones alone', async () => {
    const config = await calculate('x.ts');

    expect(config.rules?.[UNBOUND_METHOD]).toStrictEqual([2, { ignoreStatic: true }]);
  });

  it('allows unbound methods in test files', async () => {
    const config = await calculate('x.spec.ts');

    expect(ruleSeverity(config, UNBOUND_METHOD)).toBe(0);
  });

  it('reports an instance method passed by reference', async () => {
    const code = `class Counter {
  private count = 0;

  public add(step: number): number {
    this.count += step;

    return this.count;
  }
}

const counter = new Counter();
const steps = [1, 2];

export const totals = steps.map(counter.add);
`;

    const ruleIds = await reportedRuleIds(eslint, code, lintedPath);

    expect(ruleIds).toContain(UNBOUND_METHOD);
  });

  it('does not report a static method passed by reference, as in Validators.required', async () => {
    const code = `class Rules {
  public static required(value: string): boolean {
    return value.length > 0;
  }
}

const values = ['a', ''];

export const results = values.map(Rules.required);
`;

    const ruleIds = await reportedRuleIds(eslint, code, lintedPath);

    expect(ruleIds).not.toContain(UNBOUND_METHOD);
    expect(ruleIds).not.toContain(null);
  });
});
