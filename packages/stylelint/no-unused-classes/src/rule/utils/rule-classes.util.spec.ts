import assert from 'node:assert/strict';

import { parse } from 'postcss-scss';
import { describe, it } from 'vitest';

import { emittedClasses, ruleClasses } from './rule-classes.util.ts';

const emittedCases: [string, string[]][] = [
  ['.a { color: red; }', ['a']],
  ['.a { @include b; }', ['a']],
  ['.a { .b { color: red; } }', ['a', 'b']],
  ['.a { &__b { color: red; } }', ['a__b']],
  ['.a { /* empty */ }', []]
];

describe('FEATURE: the classes of rules', (): void => {
  describe('GIVEN a stylesheet with one rule', (): void => {
    it.for(emittedCases)('WHEN it reads "%s" THEN it emits %j', ([source, expected]): void => {
      assert.deepEqual(emittedClasses(parse(source)), new Set(expected));
    });
  });

  describe('GIVEN the selectors of a nested rule', (): void => {
    it('WHEN they repeat a class of the rule around it THEN only the added ones are its own', (): void => {
      assert.deepEqual(ruleClasses(['.a .b', '.a .c.b'], ['.a']), ['b', 'c']);
    });
  });
});
