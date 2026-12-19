import { ESLint } from 'eslint';
import { configs } from 'typescript-eslint';
import { describe, expect, it } from 'vitest';

import { reportedRuleIds } from './test/utils/reported-rule-ids.spec.util.ts';
import { typescriptConsistency } from './typescript-consistency.ts';

const NAMING_CONVENTION = '@typescript-eslint/naming-convention';

const eslint = new ESLint({
  overrideConfigFile: true,
  overrideConfig: [configs.base, ...typescriptConsistency]
});

describe('typescriptConsistency', () => {
  it.each([
    ['__typename in a type', 'type A = { __typename: string };'],
    ['UPPER_CASE in a type', 'type A = { MAX_SIZE: number };'],
    ['a quoted name in a type', "type A = { 'a-b': number };"],
    ['__typename in an object', "const a = { __typename: 'A' };"],
    ['UPPER_CASE in an object', 'const a = { MAX_SIZE: 1 };'],
    ['a quoted name in an object', "const a = { 'a-b': 1 };"]
  ])('allows %s', async (_name, code) => {
    const ruleIds = await reportedRuleIds(eslint, code, 'x.ts');

    expect(ruleIds).not.toContain(NAMING_CONVENTION);
  });

  it.each([
    ['a single leading underscore in a type', 'type A = { _name: string };'],
    ['a single leading underscore in an object', 'const a = { _name: 1 };'],
    ['a double leading underscore in a class', 'class A { __a = 1; }'],
    ['UPPER_CASE in a class', 'class A { MAX_SIZE = 1; }'],
    ['a double leading underscore in a variable', 'const __a = 1;']
  ])('reports %s', async (_name, code) => {
    const ruleIds = await reportedRuleIds(eslint, code, 'x.ts');

    expect(ruleIds).toContain(NAMING_CONVENTION);
  });
});
