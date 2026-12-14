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

/** An unused error whose only suggestion removes the entry, giving `output`. */
const unusedError = (
  name: string,
  output: string,
  section = 'dependencies'
): RuleTester.TestCaseError => {
  const data = { name, section };
  const suggestion: RuleTester.SuggestionOutput = {
    messageId: 'removeDependency',
    data,
    output
  };
  const error: RuleTester.TestCaseError = {
    messageId: 'unusedDependency',
    data,
    suggestions: [suggestion]
  };

  return error;
};

/** An invalid case that `--fix` leaves unchanged. */
const invalidCase = (
  valid: RuleTester.ValidTestCase,
  errors: RuleTester.TestCaseError[]
): RuleTester.InvalidTestCase => {
  const testCase: RuleTester.InvalidTestCase = {
    ...valid,
    output: null,
    errors
  };

  return testCase;
};

/** An app case with is-odd at `index` of dependencies, removed by the suggestion. */
const appCase = (
  title: string,
  index: number,
  eol = '\n'
): RuleTester.InvalidTestCase => {
  const code = manifest({ dependencies: appDependencies(index) }, eol);
  const output = manifest({ dependencies: appDependencies(undefined) }, eol);
  const valid = packageCase(title, APP, code);

  return invalidCase(valid, [unusedError('is-odd', output)]);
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
/** The unused error for `name`, its suggestion removing only that entry. */
const everyKindError = (name: string): RuleTester.TestCaseError => {
  const entries = Object.entries(everyKind);
  const left = entries.filter(([key]) => key !== name);
  const dependencies = Object.fromEntries(left);
  const output = manifest({ dependencies });

  return unusedError(name, output);
};
const everyKindErrors = Object.keys(everyKind).map(everyKindError);
const invalid: RuleTester.InvalidTestCase[] = [
  invalidCase(
    libCase(
      'GIVEN unused left-pad as the only entry THEN the suggestion leaves the section empty',
      { dependencies: LEFT_PAD }
    ),
    [unusedError('left-pad', manifest({ dependencies: {} }))]
  ),
  appCase('GIVEN an unused first entry THEN the suggestion removes it', 0),
  appCase('GIVEN an unused middle entry THEN the suggestion removes it', 2),
  appCase('GIVEN an unused last entry THEN the suggestion removes it', 4),
  appCase('GIVEN a CRLF file THEN the suggestion keeps CRLF', 2, '\r\n'),
  invalidCase(
    packageCase(
      'GIVEN an unused optionalDependency THEN the suggestion removes it',
      APP,
      optionalCode
    ),
    [unusedError('is-odd', optionalOutput, 'optionalDependencies')]
  ),
  invalidCase(
    libCase('GIVEN every spec kind unused THEN each is reported', {
      dependencies: everyKind
    }),
    everyKindErrors
  ),
  invalidCase(
    packageCase(
      'GIVEN a workspace package imported only by alias THEN it is unused',
      WEB,
      webManifest({ '@deps/lib': 'workspace:*' })
    ),
    [unusedError('@deps/lib', webManifest({}))]
  )
];

describe('FEATURE: dependency-checks unused dependencies', (): void => {
  jsonRuleTester().run('dependency-checks', rule, { valid, invalid });
});
