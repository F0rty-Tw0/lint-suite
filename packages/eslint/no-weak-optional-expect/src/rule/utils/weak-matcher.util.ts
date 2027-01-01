import { withoutTypeWrapper } from '@lint-suite/rule-internals/utils/type-wrapper.util.ts';
import { TSESTree } from '@typescript-eslint/utils';

type MatcherArgument = TSESTree.CallExpressionArgument | undefined;

/** Pass on `undefined` as they are. */
const PASS_PLAIN = ['toBeUndefined', 'toBeFalsy', 'toBeNullable'];

/** Pass on `undefined` after `.not`. */
const PASS_NEGATED = [
  'toBeNull',
  'toBeDefined',
  'toBeTruthy',
  'toMatchObject',
  'toBeInstanceOf',
  'toBeCloseTo',
  'toBeNaN',
  'toBeTypeOf',
  'toBeOneOf'
];

/** Pass on `undefined` as they are or after `.not`, depending on the expected value. */
const EQUALITY = ['toBe', 'toEqual', 'toStrictEqual'];

/** `undefined` or `void 0`, also inside `as`, `satisfies` or `!`. */
const isUndefined = (node: TSESTree.Node | null): boolean => {
  if (node === null) return false;

  const value = withoutTypeWrapper(node);

  if (value.type === TSESTree.AST_NODE_TYPES.UnaryExpression) return value.operator === 'void';

  return value.type === TSESTree.AST_NODE_TYPES.Identifier && value.name === 'undefined';
};

const CAN_ACCEPT_MISSING = ['toBeTypeOf', 'toBeOneOf'];

/** `toBeTypeOf('undefined')` and `toBeOneOf([undefined])` ask for a missing value on purpose. */
const acceptsUndefined = (matcher: string, argument: MatcherArgument): boolean => {
  const canAccept = CAN_ACCEPT_MISSING.includes(matcher);

  if (!canAccept || argument === undefined) return false;

  const expected = withoutTypeWrapper(argument);

  if (expected.type === TSESTree.AST_NODE_TYPES.ArrayExpression) return expected.elements.some(isUndefined);

  return expected.type === TSESTree.AST_NODE_TYPES.Literal && expected.value === 'undefined';
};

/** Whether `expect(undefined)` passes with this matcher. */
export const passesOnUndefined = (matcher: string, argument: MatcherArgument, isNegated: boolean): boolean => {
  const isEquality = EQUALITY.includes(matcher);

  if (isEquality) {
    const expectsUndefined = argument === undefined || isUndefined(argument);

    return expectsUndefined !== isNegated;
  }

  if (!isNegated) return PASS_PLAIN.includes(matcher);

  return PASS_NEGATED.includes(matcher) && !acceptsUndefined(matcher, argument);
};
