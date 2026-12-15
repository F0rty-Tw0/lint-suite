import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';

import type { RuleTester } from 'eslint';
import { afterAll, describe, it } from 'vitest';

import plugin from '../index.ts';
import { DEFAULT_IGNORED_FILES } from './common/dependency-checks.const.ts';
import {
  jsonRuleTester,
  lintWithDependencyChecks,
  packageCase,
  rule
} from './test/utils/dependency-checks-under-test.spec.util.ts';
import {
  copyFixtureWorkspace,
  writeTempWorkspace
} from './test/utils/fixture-workspace.spec.util.ts';

const pnpm = copyFixtureWorkspace('deps-pnpm');
const npm = copyFixtureWorkspace('deps-npm');
const rootProject = copyFixtureWorkspace('deps-pnpm');
const loose = writeTempWorkspace({
  'tool/package.json': '{ "dependencies": { "left-pad": "^1.3.0" } }'
});

writeFileSync(rootProject.file('project.json'), '{ "name": "root" }');

afterAll((): void => {
  pnpm.dispose();
  npm.dispose();
  rootProject.dispose();
  loose.dispose();
});

const unusedRootDependency =
  '{ "name": "root", "dependencies": { "unused-thing": "^1.0.0" } }';
const arrayDependencies = '{ "name": "@deps/app", "dependencies": [] }';
const pnpmNumberSpec =
  '{ "dependencies": { "@deps/lib": "workspace:*", "left-pad": "catalog:", "@scope/pkg": "^1.0.0", "lodash": "^4.0.0" }, "devDependencies": { "x": 1 } }';
const npmNumberSpec =
  '{ "dependencies": { "@deps/lib": "*", "left-pad": "^1.3.0" }, "devDependencies": { "x": 1 } }';
const unusedLeftPad = '{ "dependencies": { "left-pad": "^1.3.0" } }';
const appPath = 'packages/app/package.json';
const libPath = 'packages/lib/package.json';
const elsewhere = { workspaceRoot: npm.directory };
const valid: RuleTester.ValidTestCase[] = [
  packageCase(
    'GIVEN unused left-pad in the workspace root package.json THEN it is skipped',
    pnpm.file('package.json'),
    unusedLeftPad
  ),
  packageCase(
    'GIVEN unused left-pad outside any workspace THEN it is skipped',
    loose.file('tool/package.json'),
    unusedLeftPad
  ),
  packageCase(
    'GIVEN unused left-pad with workspaceRoot pointing elsewhere THEN it is skipped',
    pnpm.file(libPath),
    unusedLeftPad,
    elsewhere
  ),
  packageCase(
    'GIVEN unused left-pad in a project with only project.json THEN it is skipped',
    pnpm.file('packages/tool/package.json'),
    unusedLeftPad
  ),
  packageCase(
    'GIVEN the pnpm workspace root package.json THEN it is skipped',
    pnpm.file('package.json'),
    unusedRootDependency
  ),
  packageCase(
    'GIVEN the npm workspace root package.json THEN it is skipped',
    npm.file('package.json'),
    unusedRootDependency
  ),
  packageCase(
    'GIVEN a workspace root that is itself a project THEN its package.json is skipped',
    rootProject.file('package.json'),
    unusedRootDependency
  ),
  packageCase(
    'GIVEN a package.json outside any workspace THEN it is skipped',
    loose.file('tool/package.json'),
    unusedRootDependency
  ),
  packageCase(
    'GIVEN a project JSON file not named package.json THEN it is skipped',
    pnpm.file('packages/app/tsconfig.json'),
    unusedRootDependency
  ),
  packageCase(
    'GIVEN a pnpm project with a non-string spec THEN nothing crashes',
    pnpm.file(appPath),
    pnpmNumberSpec
  ),
  packageCase(
    'GIVEN an npm project with a non-string spec THEN nothing crashes',
    npm.file(appPath),
    npmNumberSpec
  )
];
const INDEX = 'packages/app/src/index.ts';
const SUB = 'packages/app/src/sub.ts';
const missingError = ([name, file]: [
  string,
  string
]): RuleTester.TestCaseError => {
  const data = { name, file };
  const error: RuleTester.TestCaseError = {
    messageId: 'missingDependency',
    data
  };

  return error;
};
const arrayMissing: [string, string][] = [
  ['@deps/lib', INDEX],
  ['@scope/pkg', SUB],
  ['left-pad', INDEX],
  ['lodash', SUB]
];
const arrayErrors = arrayMissing.map(missingError);
const unusedData = { name: 'left-pad', section: 'dependencies' };
const removeSuggestion: RuleTester.SuggestionOutput = {
  messageId: 'removeDependency',
  data: unusedData,
  output: '{ "dependencies": {} }'
};
const unusedError: RuleTester.TestCaseError = {
  messageId: 'unusedDependency',
  data: unusedData,
  suggestions: [removeSuggestion]
};
const arrayCase = packageCase(
  'GIVEN a project with an array dependencies section THEN each missing name is reported without a fix',
  pnpm.file(appPath),
  arrayDependencies
);
const unusedCase = packageCase(
  'GIVEN unused left-pad in a project package.json THEN it is reported',
  pnpm.file(libPath),
  unusedLeftPad,
  { checkCatalogs: false }
);
const invalid: RuleTester.InvalidTestCase[] = [
  { ...arrayCase, output: null, errors: arrayErrors },
  { ...unusedCase, output: null, errors: [unusedError] }
];
const expectedDefaults = {
  checkMissingDependencies: true,
  checkObsoleteDependencies: true,
  checkVersionMismatches: true,
  checkCatalogs: true,
  ignoredDependencies: [],
  ignoredFiles: DEFAULT_IGNORED_FILES
};

describe('FEATURE: dependency-checks target selection', (): void => {
  describe('GIVEN the plugin', (): void => {
    it('WHEN its rules are read THEN dependency-checks is registered', (): void => {
      const registered = plugin.rules?.['dependency-checks'];

      assert.ok(registered);
    });

    it('WHEN its defaults are read THEN every check is on and fixtures and dist are ignored', (): void => {
      const defaults = rule.meta?.defaultOptions;

      assert.deepEqual(defaults, [expectedDefaults]);
    });
  });

  describe('GIVEN a package.json the rule must skip, survive or report', (): void => {
    jsonRuleTester().run('dependency-checks', rule, { valid, invalid });
  });

  describe('GIVEN a TypeScript source file', (): void => {
    it('WHEN linted with the rule on THEN it reports nothing', (): void => {
      const file = pnpm.file('packages/app/src/index.ts');
      const code = "import { lib } from '@deps/lib';\n";
      const messages = lintWithDependencyChecks(pnpm.directory, file, code);

      assert.deepEqual(messages, []);
    });
  });

  describe('GIVEN an unknown option', (): void => {
    it('WHEN the rule is configured THEN configuration throws', (): void => {
      const file = pnpm.file(appPath);
      const lint = (): unknown =>
        lintWithDependencyChecks(pnpm.directory, file, '{}', { foo: 1 });

      assert.throws(lint, /should NOT have additional properties/u);
    });
  });
});
