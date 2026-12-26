import type { RuleTester } from 'eslint';

import { UTIL_FILE } from './test/common/util-purity.const.ts';
import { rule, ruleName, ruleTester } from './test/utils/rule-under-test.spec.util.ts';

const moduleStateError: RuleTester.TestCaseError = { messageId: 'moduleState' };

const validCase = (name: string, code: string): RuleTester.ValidTestCase => {
  const testCase: RuleTester.ValidTestCase = { name, filename: UTIL_FILE, code };

  return testCase;
};

const invalidCase = (name: string, code: string): RuleTester.InvalidTestCase => {
  const errors = [moduleStateError];
  const testCase: RuleTester.InvalidTestCase = { name, filename: UTIL_FILE, code, errors };

  return testCase;
};

const valid: RuleTester.ValidTestCase[] = [
  validCase(
    'allows a Set the file only looks names up in',
    `const PAID = new Set(['paid', 'sent']);\nexport const isPaid = (status) => PAID.has(status);`
  ),
  validCase(
    'allows a Map the file only reads',
    `const RATES = new Map([['book', 6]]);\nexport const rateOf = (kind) => RATES.get(kind) ?? RATES.size;`
  ),
  validCase(
    'allows a Set the file spreads, iterates and copies',
    `const NAMES = new Set(['a']);\nexport const all = () => { for (const name of NAMES) use(name); return [...NAMES, ...Array.from(NAMES), new Set(NAMES)]; };`
  ),
  validCase(
    'allows a Set used as the operand of a Set operation',
    `const KNOWN = new Set(['a']);\nexport const unknownOf = (names) => names.difference(KNOWN);`
  ),
  validCase('allows a Set in a type query', `const KNOWN = new Set(['a']);\nexport type Known = typeof KNOWN;`),
  validCase('allows an exported Set typed ReadonlySet', `export const KNOWN: ReadonlySet<string> = new Set(['a']);`),
  validCase(
    'allows a Map typed ReadonlyMap that is handed on',
    `const RATES: ReadonlyMap<string, number> = new Map();\nexport const rate = (kind) => lookUp(RATES, kind);`
  )
];

const invalid: RuleTester.InvalidTestCase[] = [
  invalidCase('reports a Set the file adds to', `const seen = new Set();\nexport const mark = (id) => seen.add(id);`),
  invalidCase('reports a Map the file deletes from', `const open = new Map();\nexport const close = (id) => open.delete(id);`),
  invalidCase('reports a Set the file clears', `const seen = new Set(['a']);\nexport const reset = () => seen.clear();`),
  invalidCase(
    'reports a Set changed by a computed member',
    `const seen = new Set();\nexport const run = (name, id) => seen[name](id);`
  ),
  invalidCase('reports an exported Set that importers can change', `export const KNOWN = new Set(['a']);`),
  invalidCase('reports a Set exported by a specifier', `const KNOWN = new Set(['a']);\nexport { KNOWN };`),
  invalidCase('reports a Set handed to a function', `const KNOWN = new Set(['a']);\nexport const run = () => fill(KNOWN);`),
  invalidCase('reports a Set returned to the caller', `const KNOWN = new Set(['a']);\nexport const known = () => KNOWN;`),
  invalidCase('reports a Set under a second name', `const KNOWN = new Set(['a']);\nconst other = KNOWN;`),
  invalidCase(
    'reports a WeakMap even when the file only reads it',
    `const cache = new WeakMap();\nexport const get = (key) => cache.get(key);`
  )
];

ruleTester.run(ruleName, rule, { valid, invalid });
