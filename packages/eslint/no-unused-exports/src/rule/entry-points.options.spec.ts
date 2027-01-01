import { projectRuleTester } from '@lint-suite/rule-test-support/utils/project-rule-tester.spec.util.ts';
import { writeTempWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import type { RuleTester } from 'eslint';
import { afterAll } from 'vitest';

import { invalidCase, moduleError, rule, ruleName, validCase } from './test/utils/rule-under-test.spec.util.ts';

// Nx reads every package.json in the repository as a project, so these files are written to a temp folder.
const FILES = {
  'nx.json': '{}',
  'package.json': '{}',
  'tsconfig.json':
    '{ "compilerOptions": { "module": "ESNext", "moduleResolution": "Bundler", "noEmit": true, "types": [] }, "include": ["libs", "src"] }',
  'src/public-api.ts': 'export const root = 1;\n',
  'libs/orders/project.json': '{}',
  'libs/orders/src/public-api.ts': "export { total } from './total';\n",
  'libs/orders/src/total.ts': 'export const total = 1;\n',
  'libs/orders/src/api/public-api.ts': 'export const nested = 1;\n'
};

const { directory, dispose } = writeTempWorkspace(FILES);

afterAll(dispose);

const PUBLIC_API = 'libs/orders/src/public-api.ts';

const entryPointsOption = (...entryPoints: string[]): unknown[] => [{ entryPoints }];

const belowProject = entryPointsOption('src/public-api.ts');
const belowWorkspace = entryPointsOption('libs/*/src/public-api.ts');
const absolute = entryPointsOption(`${directory}/${PUBLIC_API}`);
const anywhere = entryPointsOption('**/public-api.ts');

const acceptedCase = (name: string, file: string, options: unknown[]): RuleTester.ValidTestCase => {
  const base = validCase(name, directory, file);
  const testCase: RuleTester.ValidTestCase = { ...base, options };

  return testCase;
};

const reportedCase = (name: string, file: string, options: unknown[]): RuleTester.InvalidTestCase => {
  const base = invalidCase(name, directory, file, [moduleError]);
  const testCase: RuleTester.InvalidTestCase = { ...base, options };

  return testCase;
};

const valid: RuleTester.ValidTestCase[] = [
  acceptedCase('accepts a file that a pattern names below its project', PUBLIC_API, belowProject),
  acceptedCase('accepts the origin of a name such a file re-exports', 'libs/orders/src/total.ts', belowProject),
  acceptedCase('accepts a file of a project in the root of the workspace', 'src/public-api.ts', belowProject),
  acceptedCase('accepts a file that a pattern names below the workspace', PUBLIC_API, belowWorkspace),
  acceptedCase('accepts a file that an absolute pattern names', PUBLIC_API, absolute),
  acceptedCase('accepts a file that a pattern for all folders names', 'libs/orders/src/api/public-api.ts', anywhere)
];

const invalid: RuleTester.InvalidTestCase[] = [
  reportedCase('reports a file deeper than the pattern says', 'libs/orders/src/api/public-api.ts', belowProject),
  reportedCase('reports a file outside the folders that the pattern names', 'src/public-api.ts', belowWorkspace)
];

projectRuleTester(directory).run(ruleName, rule, { valid, invalid });
