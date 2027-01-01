import { writeTempWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import type { RuleTester } from 'eslint';
import { afterAll, describe } from 'vitest';

import { jsonRuleTester, packageCase, rule } from './test/utils/dependency-checks-under-test.spec.util.ts';

type Entries = Record<string, string>;

const workspace = writeTempWorkspace({
  'pnpm-workspace.yaml': "packages:\n  - 'packages/*'\n",
  'package.json': '{ "name": "root", "private": true }',
  'packages/internals/package.json': '{ "name": "@ws/internals", "private": true }',
  'packages/internals/src/index.ts': "import 'left-pad';\nimport '@ws/deep';\n",
  'packages/internals/src/index.spec.ts': "import 'only-in-spec';\n",
  'packages/internals/src/app.config.ts': "import 'only-in-app-config';\n",
  'packages/internals/vite.config.ts': "import 'only-in-tool-config';\n",
  'packages/deep/package.json': '{ "name": "@ws/deep", "private": true }',
  'packages/deep/src/index.ts': "import 'is-odd';\nimport '@ws/internals';\n",
  'packages/public/package.json': '{ "name": "@ws/public" }',
  'packages/public/src/index.ts': "import 'left-pad';\n",
  'packages/published/package.json': '{ "name": "@ws/published" }',
  'packages/published/src/index.ts': "import '@ws/internals';\n",
  'packages/spec-only/package.json': '{ "name": "@ws/spec-only" }',
  'packages/spec-only/src/index.spec.ts': "import '@ws/internals';\n",
  'packages/on-public/package.json': '{ "name": "@ws/on-public" }',
  'packages/on-public/src/index.ts': "import '@ws/public';\n",
  'packages/private-app/package.json': '{ "name": "@ws/private-app", "private": true }',
  'packages/private-app/src/index.ts': "import '@ws/internals';\n"
});

afterAll((): void => {
  workspace.dispose();
});

const INTERNALS = { '@ws/internals': 'workspace:*' };
const PUBLIC = { '@ws/public': 'workspace:*' };
const LEFT_PAD = { 'left-pad': '^1.3.0' };

const manifest = (dependencies: Entries, devDependencies: Entries): string => {
  return JSON.stringify({ dependencies, devDependencies }, null, 2);
};

const validCase = (
  name: string,
  project: string,
  dependencies: Entries,
  devDependencies: Entries = INTERNALS
): RuleTester.ValidTestCase => {
  const filename = workspace.file(`packages/${project}/package.json`);
  const code = manifest(dependencies, devDependencies);

  return packageCase(name, filename, code);
};

/** A case whose only `dependencies` entry is unused; the suggestion removes it. */
const unusedCase = (
  name: string,
  project: string,
  dependencies: Entries,
  devDependencies: Entries = INTERNALS
): RuleTester.InvalidTestCase => {
  const [unused = ''] = Object.keys(dependencies);
  const data = { name: unused, section: 'dependencies' };
  const suggestion: RuleTester.SuggestionOutput = {
    messageId: 'removeDependency',
    data,
    output: manifest({}, devDependencies)
  };
  const error: RuleTester.TestCaseError = {
    messageId: 'unusedDependency',
    data,
    suggestions: [suggestion]
  };
  const linted = validCase(name, project, dependencies, devDependencies);
  const testCase: RuleTester.InvalidTestCase = {
    ...linted,
    output: null,
    errors: [error]
  };

  return testCase;
};

const valid: RuleTester.ValidTestCase[] = [
  validCase('GIVEN a published package and a dependency its private package imports THEN valid', 'published', LEFT_PAD),
  validCase('GIVEN a dependency reached through two private packages that import each other THEN valid', 'published', {
    'is-odd': '^3.0.0'
  }),
  validCase('GIVEN the @types package of a dependency its private package imports THEN valid', 'published', {
    '@types/left-pad': '^1.3.0'
  }),
  validCase('GIVEN a dependency only a config under src of its private package imports THEN valid', 'published', {
    'only-in-app-config': '^1.0.0'
  }),
  validCase('GIVEN a dependency of its private package left undeclared THEN it is not reported missing', 'published', {})
];

const invalid: RuleTester.InvalidTestCase[] = [
  unusedCase('GIVEN a private package on a private package THEN the dependency is unused', 'private-app', LEFT_PAD),
  unusedCase('GIVEN a published package on a published package THEN the dependency is unused', 'on-public', LEFT_PAD, PUBLIC),
  unusedCase('GIVEN a private package imported only by a spec THEN the dependency is unused', 'spec-only', LEFT_PAD),
  unusedCase('GIVEN a dependency only the spec of a private package imports THEN it is unused', 'published', {
    'only-in-spec': '^1.0.0'
  }),
  unusedCase('GIVEN a dependency only a config outside src of a private package imports THEN it is unused', 'published', {
    'only-in-tool-config': '^1.0.0'
  })
];

describe('FEATURE: dependency-checks dependencies of bundled private packages', (): void => {
  jsonRuleTester().run('dependency-checks', rule, { valid, invalid });
});
