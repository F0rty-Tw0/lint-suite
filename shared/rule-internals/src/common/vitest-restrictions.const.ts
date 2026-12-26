import type { SyntaxRestriction } from './preset-options.type.ts';
import { TYPESCRIPT_RESTRICTIONS } from './restricted-syntax.const.ts';

// `it()`, `it.skip()` and `it.each()()`, and the same for `test`.
const TEST_CALL =
  'CallExpression:matches([callee.name=/^(it|test)$/], [callee.object.name=/^(it|test)$/], [callee.callee.object.name=/^(it|test)$/])';
const LAST_IN_TEST = `:matches(${TEST_CALL} > :function > BlockStatement > ExpressionStatement:last-child, ${TEST_CALL} > ArrowFunctionExpression)`;
const COUNTED_CODE = `${TEST_CALL} > :function:has(CallExpression[callee.object.name="expect"][callee.property.name=/^(assertions|hasAssertions)$/]) *`;
const PROMISE_CODE = 'NewExpression[callee.name="Promise"] *';

/** An existence check before a sharper check is a guard, so only the last statement of a test counts. */
export const EXISTENCE_RESTRICTION: SyntaxRestriction = {
  selector: `${LAST_IN_TEST} > CallExpression[callee.property.name=/^(toBeTruthy|toBeDefined)$/][callee.object.callee.name="expect"][callee.object.arguments.0.type="Identifier"][callee.object.arguments.0.name!=/^(is|has|should|can)[A-Z]/]`,
  message: 'The test ends on a check that the value exists; assert what the value is.'
};

/** `.then()` and `.catch()` belong to `vitest/valid-expect-in-promise` and `vitest/no-conditional-expect`. */
export const CALLBACK_EXPECT_RESTRICTION: SyntaxRestriction = {
  selector: `CallExpression[callee.property.name=/^(subscribe|addEventListener)$/] > :matches(:function, ObjectExpression).arguments CallExpression[callee.name="expect"]:not(${PROMISE_CODE}):not(${COUNTED_CODE})`,
  message: 'The test passes when this callback never runs; record the value in the callback and assert on it afterwards.'
};

/** NestJS chains `overrideProvider(token).useValue(value)`: one argument, not reported. */
export const CHAINED_OVERRIDE_RESTRICTION: SyntaxRestriction = {
  selector:
    'CallExpression[callee.property.name=/^override(Component|Directive|Module|Pipe|Provider|Template|TemplateUsingTestingModule)$/][callee.object.type="CallExpression"][arguments.length=2]',
  message: 'Give each TestBed override its own statement: TestBed.overrideProvider(...);'
};

export const VITEST_RESTRICTIONS: SyntaxRestriction[] = [
  ...TYPESCRIPT_RESTRICTIONS,
  EXISTENCE_RESTRICTION,
  CALLBACK_EXPECT_RESTRICTION,
  CHAINED_OVERRIDE_RESTRICTION
];
