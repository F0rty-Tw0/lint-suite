import { join } from 'node:path';

import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

import { calculatedConfig } from './test/utils/calculated-config.spec.util.ts';
import { reportedRuleIds } from './test/utils/reported-rule-ids.spec.util.ts';
import { ruleSeverity } from './test/utils/rule-severity.spec.util.ts';
import { typescript } from './typescript.ts';

const NAMED_CALLBACK = 'local/named-callback';
const CALL_RESULT_NAME = 'local/call-result-name';
const NO_INNER_FUNCTION = 'local/no-inner-function';
const CLASS_INSTANCE = '@typescript-eslint/no-unsafe-class-instance-assignment';
const RESTRICTED_SYNTAX = 'no-restricted-syntax';
const TYPE_ASSERTIONS = '@typescript-eslint/consistent-type-assertions';
const UNBOUND_METHOD = '@typescript-eslint/unbound-method';

const eslint = new ESLint({
  overrideConfigFile: true,
  overrideConfig: typescript
});

// The text replaces this file's content; a real path lets `projectService` find a project.
const lintedPath = join(import.meta.dirname, 'typescript-safety.ts');

const calculate = async (file: string): Promise<ESLint.CalculatedConfig> => {
  return calculatedConfig(eslint, file);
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

  it('allows a plain object typed as a config class, as in MatSnackBarConfig', async () => {
    const code = `class SnackBarConfig {
  public duration?: number;
}

export const config: SnackBarConfig = { duration: 3000 };
`;

    const ruleIds = await reportedRuleIds(eslint, code, lintedPath);

    expect(ruleIds).not.toContain(CLASS_INSTANCE);
    expect(ruleIds).not.toContain(null);
  });

  it('errors on unbound methods and leaves static ones alone', async () => {
    const config = await calculate('x.ts');

    expect(config.rules?.[UNBOUND_METHOD]).toStrictEqual([2, { ignoreStatic: true }]);
  });

  it.each(['x.spec.ts', 'x.state.ts'])('allows unbound methods in %s', async (file) => {
    const config = await calculate(file);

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

  it.each(['firstValueFrom(orders)', 'lastValueFrom(orders.pipe(map(String)))'])('reports void %s', async (call) => {
    const ruleIds = await reportedRuleIds(eslint, `void ${call};\n`, lintedPath);

    expect(ruleIds).toContain(RESTRICTED_SYNTAX);
  });

  it.each(['firstValueFrom(orders).catch(report)', 'firstValueFrom(orders.pipe(catchError(report)))', 'router.navigate([])'])(
    'does not report void %s',
    async (call) => {
      const ruleIds = await reportedRuleIds(eslint, `void ${call};\n`, lintedPath);

      expect(ruleIds).not.toContain(RESTRICTED_SYNTAX);
    }
  );

  it('allows as const and reports every other assertion in a test file', async () => {
    const code = "export const statuses = ['open'] as const;\n\nexport const count = JSON.parse('1') as number;\n";
    const specPath = join(import.meta.dirname, 'typescript-safety.spec.ts');
    const [result] = await eslint.lintText(code, { filePath: specPath });
    const messages = result?.messages ?? [];
    const assertions = messages.filter((message) => message.ruleId === TYPE_ASSERTIONS);

    expect(assertions.map((message) => message.line)).toStrictEqual([3]);
  });

  it.each([
    ['// save(order);', true],
    ['// Saves the order.', false]
  ])('checks whether the comment %s holds code', async (comment, isReported) => {
    const ruleIds = await reportedRuleIds(eslint, `${comment}\nexport const total = 1;\n`, lintedPath);

    expect(ruleIds.includes('local/no-commented-out-code')).toBe(isReported);
  });

  it.each(['src/order.ts', 'tools/build.ts'])('errors on a long callback in %s', async (file) => {
    const config = await calculate(file);

    expect(ruleSeverity(config, NAMED_CALLBACK)).toBe(2);
  });

  it.each(['src/order.spec.ts', 'src/test/utils/order.ts', 'apps/shop-e2e/login.ts'])('allows a long callback in %s', async (file) => {
    const config = await calculate(file);

    expect(ruleSeverity(config, NAMED_CALLBACK)).toBe(0);
  });

  it.each(['src/order.ts', 'tools/build.ts'])('errors on a movable inner function in %s', async (file) => {
    const config = await calculate(file);

    expect(ruleSeverity(config, NO_INNER_FUNCTION)).toBe(2);
  });

  it.each([
    'src/order.spec.ts',
    'src/order.stories.ts',
    'src/order.stub.ts',
    'src/order.mock.ts',
    'src/order.bench.ts',
    'e2e/login.ts'
  ])('allows an inner function in %s', async (file) => {
    const config = await calculate(file);

    expect(ruleSeverity(config, NO_INNER_FUNCTION)).toBe(0);
  });

  it.each(['src/order.ts', 'tools/build.ts'])('errors on a call result without a name in %s', async (file) => {
    const config = await calculate(file);

    expect(ruleSeverity(config, CALL_RESULT_NAME)).toBe(2);
  });

  it.each([
    'src/order.spec.ts',
    'src/order.stories.ts',
    'src/order.stub.ts',
    'src/order.mock.ts',
    'src/order.bench.ts',
    'e2e/login.ts'
  ])('allows a call result without a name in %s', async (file) => {
    const config = await calculate(file);

    expect(ruleSeverity(config, CALL_RESULT_NAME)).toBe(0);
  });

  it('does not lint a story in MDX', async () => {
    const config: unknown = await eslint.calculateConfigForFile('src/a.stories.mdx');

    expect(config).toBeUndefined();
  });

  it('offers no-action-in-it and leaves it off', async () => {
    const config = await calculate('x.spec.ts');

    expect(config.plugins).toHaveProperty(['local', 'rules', 'no-action-in-it']);
    expect(config.rules).not.toHaveProperty(['local/no-action-in-it']);
  });
});
