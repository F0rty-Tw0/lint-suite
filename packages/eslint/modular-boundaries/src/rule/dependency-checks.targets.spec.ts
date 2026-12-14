import assert from 'node:assert/strict';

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
const loose = writeTempWorkspace({
  'tool/package.json': '{ "dependencies": { "left-pad": "^1.3.0" } }'
});

afterAll((): void => {
  pnpm.dispose();
  npm.dispose();
  loose.dispose();
});

const unusedRootDependency =
  '{ "name": "root", "dependencies": { "unused-thing": "^1.0.0" } }';
const arrayDependencies = '{ "name": "@deps/app", "dependencies": [] }';
const numberSpec = '{ "name": "@deps/app", "dependencies": { "x": 1 } }';
const appPath = 'packages/app/package.json';
const valid: RuleTester.ValidTestCase[] = [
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
    'GIVEN a project with an array dependencies section THEN nothing crashes',
    pnpm.file(appPath),
    arrayDependencies
  ),
  packageCase(
    'GIVEN a pnpm project with a non-string spec THEN nothing crashes',
    pnpm.file(appPath),
    numberSpec
  ),
  packageCase(
    'GIVEN an npm project with a non-string spec THEN nothing crashes',
    npm.file(appPath),
    numberSpec
  )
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

  describe('GIVEN a package.json the rule must skip or survive', (): void => {
    jsonRuleTester().run('dependency-checks', rule, { valid, invalid: [] });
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
