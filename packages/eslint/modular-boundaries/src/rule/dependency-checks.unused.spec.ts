import type { RuleTester } from 'eslint';
import { afterAll, describe } from 'vitest';

import type { DependencyChecksOptions } from './common/dependency-checks.type.ts';
import {
  jsonRuleTester,
  packageCase,
  rule
} from './test/utils/dependency-checks-under-test.spec.util.ts';
import { copyFixtureWorkspace } from './test/utils/fixture-workspace.spec.util.ts';

type Entries = Record<string, string>;

type Sections = Record<string, Entries>;

const pnpm = copyFixtureWorkspace('deps-pnpm');

afterAll((): void => {
  pnpm.dispose();
});

const APP = pnpm.file('packages/app/package.json');
const LIB = pnpm.file('packages/lib/package.json');
const WEB = pnpm.file('packages/web/package.json');
const APP_USED: [string, string][] = [
  ['@deps/lib', 'workspace:*'],
  ['left-pad', 'catalog:'],
  ['@scope/pkg', '^1.0.0'],
  ['lodash', '^4.0.0']
];
const WEB_USED = [
  '@babel/core',
  'chai',
  'chalk',
  'dayjs',
  'esbuild',
  'resolved-plugin',
  'rxjs',
  'sinon',
  'vite',
  'vitest',
  'zod'
];
const UNUSED: [string, string] = ['is-odd', '^1.0.0'];

const manifest = (sections: Sections, eol = '\n'): string => {
  const text = JSON.stringify(sections, null, 2);

  return text.replaceAll('\n', eol);
};

/** App dependencies with the unused entry at `index`; `undefined` leaves it out. */
const appDependencies = (index: number | undefined): Entries => {
  const entries = [...APP_USED];

  if (index !== undefined) entries.splice(index, 0, UNUSED);

  return Object.fromEntries(entries);
};

/** Web `dependencies` plus every other web import as a peer dependency. */
const webManifest = (dependencies: Entries): string => {
  const isPeer = (name: string): boolean => !Object.hasOwn(dependencies, name);
  const toPeer = (name: string): [string, string] => [name, '*'];
  const peers = WEB_USED.filter(isPeer).map(toPeer);
  const peerDependencies = Object.fromEntries(peers);

  return manifest({ dependencies, peerDependencies });
};

const unusedError = (
  name: string,
  section = 'dependencies'
): RuleTester.TestCaseError => {
  const data = { name, section };
  const error: RuleTester.TestCaseError = {
    messageId: 'unusedDependency',
    data
  };

  return error;
};

const invalidCase = (
  valid: RuleTester.ValidTestCase,
  output: string,
  errors: RuleTester.TestCaseError[]
): RuleTester.InvalidTestCase => {
  const testCase: RuleTester.InvalidTestCase = { ...valid, output, errors };

  return testCase;
};

/** An app case with is-odd at `index` of dependencies, fixed by removing it. */
const appCase = (
  title: string,
  index: number,
  eol = '\n'
): RuleTester.InvalidTestCase => {
  const code = manifest({ dependencies: appDependencies(index) }, eol);
  const output = manifest({ dependencies: appDependencies(undefined) }, eol);
  const valid = packageCase(title, APP, code);

  return invalidCase(valid, output, [unusedError('is-odd')]);
};

const libCase = (
  title: string,
  sections: Sections,
  options: DependencyChecksOptions = {}
): RuleTester.ValidTestCase => {
  const withoutCatalogs = { checkCatalogs: false, ...options };

  return packageCase(title, LIB, manifest(sections), withoutCatalogs);
};

const LEFT_PAD = { 'left-pad': '^1.3.0' };
const TYPES = { '@types/node': '^20.0.0', '@types/babel__core': '^7.0.0' };
const valid: RuleTester.ValidTestCase[] = [
  libCase('GIVEN an unused devDependency THEN valid', {
    devDependencies: LEFT_PAD
  }),
  libCase('GIVEN an unused peerDependency THEN valid', {
    peerDependencies: LEFT_PAD
  }),
  libCase(
    'GIVEN unused @types ignored by @types/* THEN valid',
    { dependencies: TYPES },
    {
      ignoredDependencies: ['@types/*']
    }
  ),
  libCase(
    'GIVEN checkObsoleteDependencies off THEN valid',
    { dependencies: LEFT_PAD },
    {
      checkObsoleteDependencies: false
    }
  ),
  packageCase(
    'GIVEN @types/babel__core while @babel/core is used THEN valid',
    WEB,
    webManifest({ '@types/babel__core': '^7.0.0' })
  ),
  packageCase(
    'GIVEN a dependency used only through import.meta.resolve THEN valid',
    WEB,
    webManifest({ 'resolved-plugin': '^1.0.0' })
  )
];

const optionalCode = manifest({
  dependencies: appDependencies(undefined),
  optionalDependencies: Object.fromEntries([UNUSED])
});
const optionalOutput = optionalCode.replace(
  /"optionalDependencies": \{[^}]*\}/u,
  '"optionalDependencies": {}'
);
const everyKind = {
  'is-odd': '^1.0.0',
  'is-even': 'catalog:',
  '@deps/web': 'workspace:*',
  'is-number': 'npm:is-number@7'
};
const everyKindErrors = Object.keys(everyKind).map((name) => unusedError(name));
const everyKindLeft = { 'is-even': 'catalog:', 'is-number': 'npm:is-number@7' };
const everyKindOutput = manifest({ dependencies: everyKindLeft });
const invalid: RuleTester.InvalidTestCase[] = [
  invalidCase(
    libCase(
      'GIVEN unused left-pad as the only entry THEN the section is left empty',
      { dependencies: LEFT_PAD }
    ),
    manifest({ dependencies: {} }),
    [unusedError('left-pad')]
  ),
  appCase('GIVEN an unused first entry THEN it is removed', 0),
  appCase('GIVEN an unused middle entry THEN it is removed', 2),
  appCase('GIVEN an unused last entry THEN it is removed', 4),
  appCase('GIVEN a CRLF file THEN the removal keeps CRLF', 2, '\r\n'),
  invalidCase(
    packageCase(
      'GIVEN an unused optionalDependency THEN it is removed',
      APP,
      optionalCode
    ),
    optionalOutput,
    [unusedError('is-odd', 'optionalDependencies')]
  ),
  invalidCase(
    libCase('GIVEN every spec kind unused THEN each is reported', {
      dependencies: everyKind
    }),
    everyKindOutput,
    everyKindErrors
  ),
  invalidCase(
    packageCase(
      'GIVEN a workspace package imported only by alias THEN it is unused',
      WEB,
      webManifest({ '@deps/lib': 'workspace:*' })
    ),
    webManifest({}),
    [unusedError('@deps/lib')]
  )
];

describe('FEATURE: dependency-checks unused dependencies', (): void => {
  jsonRuleTester().run('dependency-checks', rule, { valid, invalid });
});
