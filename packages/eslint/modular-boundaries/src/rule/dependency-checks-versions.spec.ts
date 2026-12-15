import { writeFileSync } from 'node:fs';

import type { RuleTester } from 'eslint';
import { afterAll, describe } from 'vitest';

import type { DependencyChecksOptions } from './common/dependency-checks.type.ts';
import {
  jsonRuleTester,
  packageCase,
  rule,
  writeInstalled
} from './test/utils/dependency-checks-under-test.spec.util.ts';
import { copyFixtureWorkspace } from './test/utils/fixture-workspace.spec.util.ts';

type Entries = Record<string, string>;

const LIB_DIR = 'packages/lib';
const LIB_JSON = `${LIB_DIR}/package.json`;
const DEFAULT_UNDER_CATALOGS = 'catalogs:\n  default:\n    is-odd: ^2.0.0\n';

const pnpm = copyFixtureWorkspace('deps-pnpm');
const nested = copyFixtureWorkspace('deps-pnpm');
const npm = copyFixtureWorkspace('deps-npm');

writeFileSync(nested.file('pnpm-workspace.yaml'), DEFAULT_UNDER_CATALOGS);
writeInstalled(pnpm, 'is-odd', '2.1.0', LIB_DIR);
writeInstalled(pnpm, 'is-even', '1.4.0', LIB_DIR);
writeInstalled(pnpm, 'zod', '4.0.0', LIB_DIR);
writeInstalled(pnpm, 'beta-pkg', '3.0.0-beta.1', LIB_DIR);
writeInstalled(pnpm, 'odd-version', 'garbage', LIB_DIR);

afterAll((): void => {
  pnpm.dispose();
  nested.dispose();
  npm.dispose();
});

const LIB = pnpm.file(LIB_JSON);

const manifest = (section: string, entries: Entries): string => {
  return JSON.stringify({ [section]: entries }, null, 2);
};

const devCode = (spec: string, name = 'is-odd'): string => {
  return manifest('devDependencies', { [name]: spec });
};

const libCase = (
  title: string,
  code: string,
  options: DependencyChecksOptions = {}
): RuleTester.ValidTestCase => {
  return packageCase(title, LIB, code, options);
};

const invalidCase = (
  valid: RuleTester.ValidTestCase,
  output: string | null,
  errors: RuleTester.TestCaseError[]
): RuleTester.InvalidTestCase => {
  const testCase: RuleTester.InvalidTestCase = { ...valid, output, errors };

  return testCase;
};

const mismatchError = (
  code: string,
  spec: string,
  installed: string,
  name = 'is-odd'
): RuleTester.TestCaseError => {
  const suggested = `^${installed}`;
  const output = code.replace(`"${spec}"`, `"${suggested}"`);
  const suggestionData = { suggested };
  const suggestion: RuleTester.SuggestionOutput = {
    messageId: 'useInstalledVersion',
    data: suggestionData,
    output
  };
  const data = { name, spec, installed };
  const error: RuleTester.TestCaseError = {
    messageId: 'versionMismatch',
    data,
    suggestions: [suggestion]
  };

  return error;
};

const catalogError = (
  spec: string,
  catalog: string
): RuleTester.TestCaseError => {
  const data = { name: 'is-odd', spec, catalog };
  const error: RuleTester.TestCaseError = {
    messageId: 'missingCatalogEntry',
    data
  };

  return error;
};

const preferError = (
  name: string,
  catalogSpec: string,
  spec = '^1.0.0'
): RuleTester.TestCaseError => {
  const data = { name, spec, catalogSpec };
  const error: RuleTester.TestCaseError = { messageId: 'preferCatalog', data };

  return error;
};

const OTHER_KINDS = {
  zod: 'catalog:',
  '@deps/app': 'workspace:*',
  'is-odd': 'npm:is-odd@1'
};
const valid: RuleTester.ValidTestCase[] = [
  packageCase(
    'GIVEN catalog:default with catalogs.default listing the name THEN valid',
    nested.file(LIB_JSON),
    devCode('catalog:default')
  ),
  libCase(
    'GIVEN an installed version in range THEN valid',
    devCode('^1.0.0', 'is-even')
  ),
  libCase(
    'GIVEN * with a prerelease installed THEN valid',
    devCode('*', 'beta-pkg')
  ),
  libCase(
    'GIVEN a >= range a prerelease installed satisfies THEN valid',
    devCode('>=2', 'beta-pkg')
  ),
  libCase(
    'GIVEN an installed version that is not semver THEN valid',
    devCode('^1.0.0', 'odd-version')
  ),
  libCase(
    'GIVEN no installed version THEN valid',
    devCode('^1.0.0', 'is-number')
  ),
  libCase(
    'GIVEN a mismatched peerDependency THEN valid',
    manifest('peerDependencies', { 'is-odd': '^1.0.0' })
  ),
  libCase(
    'GIVEN catalog, workspace and other specs THEN valid',
    manifest('devDependencies', OTHER_KINDS)
  ),
  libCase(
    'GIVEN catalog: with the default listing the name THEN valid',
    devCode('catalog:', 'zod')
  ),
  libCase(
    'GIVEN a cataloged raw range in peerDependencies THEN valid',
    manifest('peerDependencies', { 'left-pad': '^1.0.0' })
  ),
  libCase('GIVEN checkVersionMismatches off THEN valid', devCode('^1.0.0'), {
    checkVersionMismatches: false
  }),
  libCase('GIVEN checkCatalogs off THEN valid', devCode('catalog:dev'), {
    checkCatalogs: false
  }),
  libCase('GIVEN an ignored name THEN valid', devCode('catalog:nope'), {
    ignoredDependencies: ['is-*']
  })
];

const mismatchCode = devCode('^1.0.0');
const bothCode = devCode('^3.0.0', 'zod');
const npmCatalogCode = manifest('dependencies', { 'is-odd': 'catalog:dev' });
const unusedData = { name: 'is-odd', section: 'dependencies' };
const removeSuggestion: RuleTester.SuggestionOutput = {
  messageId: 'removeDependency',
  data: unusedData,
  output: manifest('dependencies', {})
};
const unusedOnly: RuleTester.TestCaseError = {
  messageId: 'unusedDependency',
  data: unusedData,
  suggestions: [removeSuggestion]
};
const invalid: RuleTester.InvalidTestCase[] = [
  invalidCase(
    packageCase(
      'GIVEN no pnpm-workspace.yaml THEN only the unused entry is reported, no catalog check',
      npm.file(LIB_JSON),
      npmCatalogCode
    ),
    null,
    [unusedOnly]
  ),
  invalidCase(
    libCase(
      'GIVEN an installed version out of range THEN versionMismatch',
      mismatchCode
    ),
    null,
    [mismatchError(mismatchCode, '^1.0.0', '2.1.0')]
  ),
  invalidCase(
    libCase(
      'GIVEN catalog:dev without the name THEN missingCatalogEntry',
      devCode('catalog:dev')
    ),
    null,
    [catalogError('catalog:dev', 'dev')]
  ),
  invalidCase(
    libCase(
      'GIVEN an unknown catalog THEN missingCatalogEntry',
      devCode('catalog:nope')
    ),
    null,
    [catalogError('catalog:nope', 'nope')]
  ),
  invalidCase(
    libCase(
      'GIVEN catalog: in peerDependencies without the name THEN missingCatalogEntry',
      manifest('peerDependencies', { 'is-odd': 'catalog:' })
    ),
    null,
    [catalogError('catalog:', 'default')]
  ),
  invalidCase(
    libCase(
      'GIVEN a raw range the default catalog lists THEN preferCatalog',
      devCode('^1.0.0', 'left-pad')
    ),
    devCode('catalog:', 'left-pad'),
    [preferError('left-pad', 'catalog:')]
  ),
  invalidCase(
    libCase(
      'GIVEN a raw range only dev lists THEN preferCatalog',
      devCode('^1.0.0', 'vitest')
    ),
    devCode('catalog:dev', 'vitest'),
    [preferError('vitest', 'catalog:dev')]
  ),
  invalidCase(
    libCase(
      'GIVEN a raw range dev and build list THEN preferCatalog without a fix',
      devCode('^1.0.0', 'rxjs')
    ),
    null,
    [preferError('rxjs', "catalog:dev' or 'catalog:build")]
  ),
  invalidCase(
    libCase(
      'GIVEN a mismatched cataloged raw range THEN both are reported',
      bothCode
    ),
    devCode('catalog:', 'zod'),
    [
      mismatchError(bothCode, '^3.0.0', '4.0.0', 'zod'),
      preferError('zod', 'catalog:', '^3.0.0')
    ]
  )
];

describe('FEATURE: dependency-checks versions and catalogs', (): void => {
  jsonRuleTester().run('dependency-checks', rule, { valid, invalid });
});
