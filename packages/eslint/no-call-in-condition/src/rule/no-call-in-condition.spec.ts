import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { lineBreakOf } from '@lint-suite/rule-internals/utils/line-break.util.ts';
import { projectRuleTester } from '@lint-suite/rule-test-support/utils/project-rule-tester.spec.util.ts';
import { ruleTesterOf } from '@lint-suite/rule-test-support/utils/rule-tester.spec.util.ts';
import type { RuleTester } from 'eslint';

import plugin from '../index.ts';

const rule = plugin.rules?.['no-call-in-condition'];

assert.ok(rule);

const ruleTester = ruleTesterOf();

const fixtures = join(import.meta.dirname, 'test', 'fixtures', 'predicates');
const typedTester = projectRuleTester(fixtures);

const fixtureCode = (file: string): string => {
  return readFileSync(join(fixtures, file), 'utf8');
};

const hoistSuggestion = (name: string, output: string): RuleTester.SuggestionOutput => {
  const data = { name };
  const hoistCall: RuleTester.SuggestionOutput = {
    messageId: 'hoistCall',
    data,
    output
  };

  return hoistCall;
};

const hoisted = (call: string, name: string, output: string): RuleTester.TestCaseError[] => {
  const suggestions = [hoistSuggestion(name, output)];
  const callee = call.slice(0, call.indexOf('('));
  const data = { callee, code: call };
  const error: RuleTester.TestCaseError = {
    messageId: 'callInCondition',
    data,
    suggestions
  };

  return [error];
};

const namelessError: RuleTester.TestCaseError[] = [{ messageId: 'callInCondition', suggestions: [] }];

const signalClassLines = ['class Panel {', '  render() {', '    if (this.check(1)) return;', '  }', '}'];
const signalClass = signalClassLines.join('\n');
const signalClassOutputLines = [
  'class Panel {',
  '  render() {',
  '    const checkResult = this.check(1);',
  '    if (checkResult) return;',
  '  }',
  '}'
];
const signalClassOutput = signalClassOutputLines.join('\n');

const boolConstLines = ['const isNamed = validate(order) && order.name;', '', 'if (isNamed) {}'];
const boolConst = boolConstLines.join('\n');
const boolConstOutputLines = [
  'const validateResult = validate(order);',
  'const isNamed = validateResult && order.name;',
  '',
  'if (isNamed) {}'
];
const boolConstOutput = boolConstOutputLines.join('\n');
const laterConstLines = ['function run() {', '  if (isNamed) {}', '}', '', 'const isNamed = validate(order) && order.name;'];
const laterConst = laterConstLines.join('\n');
const laterConstOutputLines = [
  'function run() {',
  '  if (isNamed) {}',
  '}',
  '',
  'const validateResult = validate(order);',
  'const isNamed = validateResult && order.name;'
];
const laterConstOutput = laterConstOutputLines.join('\n');
const destructuredConst = 'const { data } = load(key) || {};\nif (data) {}';
const destructuredConstOutputLines = ['const loadResult = load(key);', 'const { data } = loadResult || {};', 'if (data) {}'];
const destructuredConstOutput = destructuredConstOutputLines.join('\n');

const predicateInlineLines = ['const looksLikeFoo = (value: unknown): value is Foo => true;', 'if (looksLikeFoo(input)) {}'];
const predicateInlineCode = predicateInlineLines.join('\n');
const looksPredicateOptions = [{ allowPredicates: ['^looks'] }];
const namedConstLines = ['const isNamed = validate(order);', '', 'if (isNamed) {}'];
const namedConstCode = namedConstLines.join('\n');
const fallbackConstLines = ["const severity = printed.get(name) ?? 'absent';", '', 'if (severity !== expected) {}'];
const fallbackConstCode = fallbackConstLines.join('\n');

const valid: RuleTester.ValidTestCase[] = [
  {
    name: 'accepts a condition built from names and comparisons',
    code: `if (isReady && count > 2) {}`
  },
  {
    name: 'accepts a zero-argument signal read on this',
    code: `class Panel { render() { if (this.loading()) return; } }`
  },
  {
    name: 'accepts a same-file type predicate used inline',
    code: predicateInlineCode
  },
  {
    name: 'accepts a callee matching allowPredicates without a program',
    code: `if (isFoo(input)) {}`
  },
  {
    name: 'accepts a callee matching a custom allowPredicates pattern',
    code: `if (looksFoo(input)) {}`,
    options: looksPredicateOptions
  },
  {
    name: 'ignores a while loop condition',
    code: `while (validate(order)) {}`
  },
  {
    name: 'ignores a call in a const that no if reads',
    code: `const isNamed = validate(order) && order.name;`
  },
  {
    name: 'accepts a const that already holds a bare call',
    code: namedConstCode
  },
  {
    name: 'accepts a nullish-fallback const compared in an if',
    code: fallbackConstCode
  }
];

const messageWith = (code: string): string => {
  return `Call 'validate' decides inside a condition. Write \`const <name> = ${code};\` above the statement and test \`<name>\`. If the call may only run after an earlier check, put that check in its own guard first.`;
};

const shortSuggestion = hoistSuggestion('validateResult', `const validateResult = validate(order);\nif (validateResult) {}`);
const shortErrors: RuleTester.TestCaseError[] = [{ message: messageWith('validate(order)'), suggestions: [shortSuggestion] }];
const longSuggestion = hoistSuggestion('validateResult', `const validateResult = validate(\n  order\n);\nif (validateResult) {}`);
const longErrors: RuleTester.TestCaseError[] = [{ message: messageWith('…'), suggestions: [longSuggestion] }];

const firstErrors = hoisted(
  'validate(a)',
  'validateResult',
  `const validateResult = validate(a);\nif (validateResult || validate(b)) {}`
);
const onceErrors = [...firstErrors, ...namelessError];

const invalid: RuleTester.InvalidTestCase[] = [
  {
    name: 'reports a bare call in the condition with the constant to write',
    code: `if (validate(order)) {}`,
    errors: shortErrors
  },
  {
    name: 'prints an ellipsis for a call on two lines',
    code: `if (validate(\n  order\n)) {}`,
    errors: longErrors
  },
  {
    name: 'reports a negated call',
    code: `if (!validate(order)) {}`,
    errors: hoisted('validate(order)', 'validateResult', `const validateResult = validate(order);\nif (!validateResult) {}`)
  },
  {
    name: 'reports a call joined by a logical operator',
    code: `if (isReady && validate(order)) {}`,
    errors: hoisted('validate(order)', 'validateResult', `const validateResult = validate(order);\nif (isReady && validateResult) {}`)
  },
  {
    name: 'reports a call compared to a value',
    code: `if (countLines(order) > 2) {}`,
    errors: hoisted(
      'countLines(order)',
      'countLinesResult',
      `const countLinesResult = countLines(order);\nif (countLinesResult > 2) {}`
    )
  },
  {
    name: 'reports a call inside a boolean const feeding an if',
    code: boolConst,
    errors: hoisted('validate(order)', 'validateResult', boolConstOutput)
  },
  {
    name: 'reports a call inside a const declared after the if reading it',
    code: laterConst,
    errors: hoisted('validate(order)', 'validateResult', laterConstOutput)
  },
  {
    name: 'reports a call inside a destructured const read by an if',
    code: destructuredConst,
    errors: hoisted('load(key)', 'loadResult', destructuredConstOutput)
  },
  {
    name: 'reports a this call that takes arguments',
    code: signalClass,
    errors: hoisted('this.check(1)', 'checkResult', signalClassOutput)
  },
  {
    name: 'reports a method call on another object',
    code: `if (order.validate()) {}`,
    errors: hoisted('order.validate()', 'validateResult', `const validateResult = order.validate();\nif (validateResult) {}`)
  },
  {
    name: 'hoists with the CRLF line break of a CRLF file',
    code: `a();\r\nif (validate(order)) {}`,
    errors: hoisted('validate(order)', 'validateResult', `a();\r\nconst validateResult = validate(order);\r\nif (validateResult) {}`)
  },
  {
    name: 'reports without a suggestion when the callee has no name',
    code: `if (guards["check"](order)) {}`,
    errors: namelessError
  },
  {
    name: 'reports a computed member whose key is named like a predicate',
    code: `if (checks[isReady]()) {}`,
    errors: namelessError
  },
  {
    name: 'suggests no constant named after the key of a computed member',
    code: `if (handlers[kind]()) {}`,
    errors: namelessError
  },
  {
    name: 'reports without a suggestion when the if is an else-if branch',
    code: `if (a) {} else if (validate(order)) {}`,
    errors: namelessError
  },
  {
    name: 'reports without a suggestion when the const is not the first of its declaration',
    code: `const order = 1, isNamed = validate(order) && name;\nif (isNamed) {}`,
    errors: namelessError
  },
  {
    name: 'reports without a suggestion when a const has the name',
    code: `const validateResult = 1;\nif (validate(validateResult)) {}`,
    errors: namelessError
  },
  {
    name: 'suggests a name only once per block',
    code: `if (validate(a) || validate(b)) {}`,
    errors: onceErrors
  },
  {
    name: 'hoists above the export of a const',
    code: `export const isNamed = validate(order) && name;\nif (isNamed) {}`,
    errors: hoisted(
      'validate(order)',
      'validateResult',
      `const validateResult = validate(order);\nexport const isNamed = validateResult && name;\nif (isNamed) {}`
    )
  }
];

ruleTester.run('no-call-in-condition/no-call-in-condition', rule, {
  valid,
  invalid
});

const memberCallCode = fixtureCode('member-call.ts');
const memberCallBreak = lineBreakOf(memberCallCode);
const memberCallOutput = memberCallCode.replace(
  '  if (helpers.compute(value)) return',
  `  const computeResult = helpers.compute(value);${memberCallBreak}  if (computeResult) return`
);

const typedValid: RuleTester.ValidTestCase[] = [
  {
    name: 'accepts a checker-resolved member predicate',
    code: fixtureCode('member-predicate.ts'),
    filename: join(fixtures, 'member-predicate.ts')
  }
];

const typedInvalid: RuleTester.InvalidTestCase[] = [
  {
    name: 'reports a member call the checker cannot exempt',
    code: memberCallCode,
    filename: join(fixtures, 'member-call.ts'),
    errors: hoisted('helpers.compute(value)', 'computeResult', memberCallOutput)
  }
];

typedTester.run('no-call-in-condition/no-call-in-condition', rule, {
  valid: typedValid,
  invalid: typedInvalid
});
