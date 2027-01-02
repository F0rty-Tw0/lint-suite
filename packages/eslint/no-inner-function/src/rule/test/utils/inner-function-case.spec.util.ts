import type { RuleTester } from 'eslint';

export const validCase = (name: string, code: string): RuleTester.ValidTestCase => {
  const testCase: RuleTester.ValidTestCase = { name, code };

  return testCase;
};

/** One report, at the first place where `declared` stands in the code. The name is the last word of `declared`. */
const invalidCase = (name: string, code: string, declared: string, message: string): RuleTester.InvalidTestCase => {
  const before = code.slice(0, code.indexOf(declared) + declared.lastIndexOf(' ') + 1);
  const lines = before.split('\n');
  const lastLine = lines.at(-1) ?? '';
  const error: RuleTester.TestCaseError = { message, line: lines.length, column: lastLine.length + 1 };
  const testCase: RuleTester.InvalidTestCase = { name, code, errors: [error] };

  return testCase;
};

export const movable = (name: string, code: string, declared: string): RuleTester.InvalidTestCase => {
  const inner = declared.slice(declared.lastIndexOf(' ') + 1);

  return invalidCase(name, code, declared, `'${inner}' uses nothing from the function around it; move it out.`);
};

export const withArguments = (name: string, code: string, declared: string, values: string): RuleTester.InvalidTestCase => {
  const inner = declared.slice(declared.lastIndexOf(' ') + 1);
  const message = `'${inner}' can stand outside this function; move it out and pass ${values} as arguments.`;

  return invalidCase(name, code, declared, message);
};

export const withTypes = (name: string, code: string, declared: string): RuleTester.InvalidTestCase => {
  const inner = declared.slice(declared.lastIndexOf(' ') + 1);
  const fix = 'move it out with its own type parameter, or move the local type out too.';

  return invalidCase(name, code, declared, `'${inner}' uses only types from around it; ${fix}`);
};
