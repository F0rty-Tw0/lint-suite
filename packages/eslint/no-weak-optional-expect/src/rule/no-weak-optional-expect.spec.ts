import assert from 'node:assert/strict';

import { RuleTester } from 'eslint';
import type { Linter } from 'eslint';
import tseslint from 'typescript-eslint';
import { describe, test } from 'vitest';

import plugin from '../index.ts';

const rule = plugin.rules?.['no-weak-optional-expect'];

assert.ok(rule);

RuleTester.describe = describe;
RuleTester.it = test;
RuleTester.itOnly = test.only;

const languageOptions: Linter.LanguageOptions = {
  ecmaVersion: 'latest',
  parser: tseslint.parser,
  sourceType: 'module'
};

const ruleTester = new RuleTester({ languageOptions });

const PLAIN_REPORTED = [
  'toBeUndefined()',
  'toBeFalsy()',
  'toBeNullable()',
  'toBe(undefined)',
  'toEqual(undefined)',
  'toStrictEqual(undefined)',
  'toBe(undefined as never)',
  'toBe(<never>undefined)',
  'toBe(void 0)',
  'toBe()'
];

const NEGATED_REPORTED = [
  'toBe(old)',
  'toBe(-1)',
  'toBe(old as string)',
  "toEqual('a')",
  'toStrictEqual({ a: 1 })',
  'toBeNull()',
  'toBeDefined()',
  'toBeTruthy()',
  'toMatchObject({ a: 1 })',
  'toBeInstanceOf(Error)',
  'toBeCloseTo(1)',
  'toBeNaN()',
  "toBeTypeOf('string')",
  'toBeTypeOf(kind)',
  "toBeOneOf(['a', null])",
  'toBeOneOf(names)'
];

const ALWAYS_IGNORED = [
  "toBeTypeOf('undefined')",
  "toBeTypeOf('undefined' as const)",
  "toBeOneOf(['a', undefined])",
  "toBeOneOf(['a', undefined] as const)",
  "toContain('a')",
  'toMatch(/a/)',
  'toHaveLength(1)',
  "toHaveProperty('a')",
  'toBeGreaterThan(1)',
  'toHaveBeenCalled()',
  'toSatisfy(isSmall)',
  'toMatchSnapshot()'
];

const negatedIgnored = [...PLAIN_REPORTED, ...ALWAYS_IGNORED];
const plainIgnored = [...NEGATED_REPORTED, ...ALWAYS_IGNORED];
const negatedValid = negatedIgnored.map((matcher) => `expect(a?.b).not.${matcher};`);
const plainValid = plainIgnored.map((matcher) => `expect(a?.b).${matcher};`);

const otherValid = [
  'expect(a.b).toBeUndefined();',
  'expect(!a?.b).toBeFalsy();',
  'expect((a?.b).c).toBeUndefined();',
  'expect(f(a?.b)).toBeUndefined();',
  'expect(a?.b ?? null).toBeFalsy();',
  'expect(a?.b).resolves.toBeUndefined();',
  'expect(a?.b).rejects.not.toBe(1);',
  'expect.poll(a?.b).toBeUndefined();',
  'check(a?.b).toBeUndefined();',
  "expect(a?.b)['toBeUndefined']();",
  'expect().toBeUndefined();',
  'button?.click();'
];

const valid = [...plainValid, ...negatedValid, ...otherValid];

const reported = (code: string, receiver: string, messageId = 'weakOptionalExpect'): RuleTester.InvalidTestCase => {
  const data = { receiver };
  const error: RuleTester.TestCaseError = { messageId, data };
  const testCase: RuleTester.InvalidTestCase = { code, errors: [error] };

  return testCase;
};

const plainInvalid = PLAIN_REPORTED.map((matcher) => reported(`expect(a?.b).${matcher};`, 'a'));
const negatedInvalid = NEGATED_REPORTED.map((matcher) => reported(`expect(a?.b).not.${matcher};`, 'a'));

const subjectInvalid = [
  reported('expect.soft(a?.b).toBeUndefined();', 'a'),
  reported("expect(a?.b, 'no error').toBeUndefined();", 'a'),
  reported('async () => { expect(await a?.b).toBeUndefined(); };', 'a'),
  reported('expect(a?.b as string).toBeUndefined();', 'a'),
  reported('expect(<string>a?.b).toBeUndefined();', 'a'),
  reported('expect((a?.b as any) as string).toBeUndefined();', 'a'),
  reported('expect(a?.b satisfies string).toBeUndefined();', 'a'),
  reported('expect(a?.b!).toBeUndefined();', 'a'),
  reported('async () => { expect((await a?.b) as string).toBeUndefined(); };', 'a'),
  reported('assert(a); expect(a?.b).toBeUndefined();', 'a')
];

const receiverInvalid = [
  reported('expect(a?.b?.c).toBeUndefined();', 'a?.b'),
  reported('expect(a?.b.c.d).toBeUndefined();', 'a'),
  reported('expect(a.b?.c).toBeUndefined();', 'a.b'),
  reported('expect(this.a?.b).toBeUndefined();', 'this.a'),
  reported('expect(a[0]?.b).toBeUndefined();', 'a[0]'),
  reported('expect(a?.b!.c).toBeUndefined();', 'a'),
  reported('expect(a.b?.()).toBeUndefined();', 'a.b'),
  reported('expect(a?.b()).toBeUndefined();', 'a')
];

const callInvalid = [
  reported('expect(find()?.id).toBeUndefined();', 'find()', 'weakOptionalExpectCall'),
  reported('expect(a.find(b).c?.id).not.toBe(1);', 'a.find(b).c', 'weakOptionalExpectCall'),
  reported('expect(a[next()]?.id).toBeUndefined();', 'a[next()]', 'weakOptionalExpectCall'),
  reported('async () => { expect((await a)?.id).toBeUndefined(); };', 'await a', 'weakOptionalExpectCall')
];

const invalid = [...plainInvalid, ...negatedInvalid, ...subjectInvalid, ...receiverInvalid, ...callInvalid];

ruleTester.run('no-weak-optional-expect/no-weak-optional-expect', rule, { valid, invalid });
