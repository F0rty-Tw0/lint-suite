import type { RuleTester } from 'eslint';

export const validCase = (name: string, code: string): RuleTester.ValidTestCase => {
  const testCase: RuleTester.ValidTestCase = { name, code };

  return testCase;
};

/** The report at the first place where `property` stands after `call` in the code. */
const errorAt = (code: string, call: string, property: string, message: string): RuleTester.TestCaseError => {
  const end = code.indexOf(call) + call.length;
  const before = code.slice(0, code.indexOf(property, end));
  const lines = before.split('\n');
  const lastLine = lines.at(-1) ?? '';
  const error: RuleTester.TestCaseError = { message, line: lines.length, column: lastLine.length + 1 };

  return error;
};

export const resultError = (code: string, call: string, property: string): RuleTester.TestCaseError => {
  return errorAt(code, call, property, `Give the result of '${call}' a name, then read '${property}' from it.`);
};

export const injectedError = (code: string, call: string, property: string): RuleTester.TestCaseError => {
  const message = `Keep '${call}' in a field or constant of its own, then use '${property}' from it.`;

  return errorAt(code, call, property, message);
};

/** One report, for the `property` that the code reads from the result of `call`. */
export const resultCase = (name: string, code: string, call: string, property: string): RuleTester.InvalidTestCase => {
  const testCase: RuleTester.InvalidTestCase = { name, code, errors: [resultError(code, call, property)] };

  return testCase;
};

/** One report, for the `property` that the code uses from the `inject()` call. */
export const injectedCase = (name: string, code: string, call: string, property: string): RuleTester.InvalidTestCase => {
  const testCase: RuleTester.InvalidTestCase = { name, code, errors: [injectedError(code, call, property)] };

  return testCase;
};
