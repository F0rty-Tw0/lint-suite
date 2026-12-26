import type { RuleTester } from 'eslint';
import { afterAll, describe } from 'vitest';

import type { DependencyChecksOptions } from './common/dependency-checks.type.ts';
import { jsonRuleTester, packageCase, rule, writeInstalled } from './test/utils/dependency-checks-under-test.spec.util.ts';
import { copyFixtureWorkspace } from './test/utils/fixture-workspace.spec.util.ts';

type Entries = Record<string, string>;

type Sections = Record<string, Entries>;

type Missing = {
  readonly name: string;
  readonly file: string;
  readonly onRoot?: boolean;
};

const pnpm = copyFixtureWorkspace('deps-pnpm');
const npm = copyFixtureWorkspace('deps-npm');

writeInstalled(pnpm, 'lodash', '4.17.21');
writeInstalled(pnpm, 'dayjs', '1.11.13');
writeInstalled(pnpm, 'vite', '6.0.0');
writeInstalled(pnpm, 'chai', '5.1.2');
writeInstalled(pnpm, 'sinon', '19.0.2');
writeInstalled(pnpm, 'rxjs', '7.8.1');
writeInstalled(pnpm, 'pino', '10.3.1');
writeInstalled(pnpm, 'resolved-plugin', 'garbage');

afterAll((): void => {
  pnpm.dispose();
  npm.dispose();
});

const APP = 'packages/app/package.json';
const WEB = 'packages/web/package.json';
const INDEX = 'packages/app/src/index.ts';
const ALIASED = 'packages/app/src/aliased.ts';
const SUB = 'packages/app/src/sub.ts';
const MAIN = 'packages/web/src/main.ts';
const WEB_USED = [
  '@babel/core',
  '@deps/lib',
  'chai',
  'chalk',
  'dayjs',
  'esbuild',
  'pino',
  'resolved-plugin',
  'rxjs',
  'sinon',
  'vite',
  'vitest',
  'zod'
];
const DEV = { eslint: '^9.0.0' };
const ZOD = { zod: 'catalog:' };

/** A manifest with the given sections; `undefined` leaves a section out. */
const sectionsOf = (dependencies: Entries | undefined, devDependencies?: Entries): Sections => {
  const sections: Sections = {};

  if (dependencies !== undefined) sections['dependencies'] = dependencies;

  if (devDependencies !== undefined) {
    sections['devDependencies'] = devDependencies;
  }

  return sections;
};

const manifest = (sections: Sections): string => {
  return JSON.stringify(sections, null, 2);
};

/** `sections` plus every web import other than `omitted` as a peer dependency. */
const webManifest = (sections: Sections, omitted: string): string => {
  const declared = Object.values(sections).flatMap(Object.keys);
  const isPeer = (name: string): boolean => {
    return name !== omitted && !declared.includes(name);
  };
  const toPeer = (name: string): [string, string] => [name, '*'];
  const peers = WEB_USED.filter(isPeer).map(toPeer);
  const peerDependencies = Object.fromEntries(peers);
  const withPeers: Sections = { ...sections, peerDependencies };

  return manifest(withPeers);
};

const missingError = (missing: Missing): RuleTester.TestCaseError => {
  const data = { name: missing.name, file: missing.file };
  const isOnRoot = missing.onRoot === true;
  const line = isOnRoot ? 1 : 2;
  const column = isOnRoot ? 1 : 3;
  const error: RuleTester.TestCaseError = {
    messageId: 'missingDependency',
    data,
    line,
    column
  };

  return error;
};

const invalidCase = (valid: RuleTester.ValidTestCase, output: string | null, missing: Missing): RuleTester.InvalidTestCase => {
  const errors = [missingError(missing)];
  const testCase: RuleTester.InvalidTestCase = { ...valid, output, errors };

  return testCase;
};

/** A web case missing `missing.name`, fixed into the `fixed` sections or not at all. */
const webCase = (
  title: string,
  missing: Missing,
  sections: [Sections, Sections | null],
  options: DependencyChecksOptions = {}
): RuleTester.InvalidTestCase => {
  const [before, fixed] = sections;
  const code = webManifest(before, missing.name);
  const fixedManifest = fixed && webManifest(fixed, missing.name);
  const valid = packageCase(title, pnpm.file(WEB), code, options);

  return invalidCase(valid, fixedManifest, missing);
};

const appWithLodash = (lodash: string): string => {
  const dependencies = {
    '@deps/lib': 'workspace:*',
    'left-pad': 'catalog:',
    '@scope/pkg': 'npm:@scope/pkg@^1.0.0',
    lodash
  };

  return manifest(sectionsOf(dependencies));
};

const appDependencies = { 'left-pad': 'catalog:', '@scope/pkg': '^1.0.0' };
const appWithLib = { ...appDependencies, '@deps/lib': 'workspace:*' };
const lodashTypes = { '@types/lodash': '^4.0.0' };
const appTypes = manifest(sectionsOf(appWithLib, lodashTypes));
const leftPadOnly = { 'left-pad': 'catalog:' };
const appCheckOff = manifest(sectionsOf(leftPadOnly));
const webIgnored = webManifest(sectionsOf(ZOD), 'chalk');
const checkOff = { checkMissingDependencies: false };
const ignoreChalk = { ignoredDependencies: ['ch*'] };
const kindOptions = { checkCatalogs: false };
const kindCase = (kind: string, spec: string): RuleTester.ValidTestCase => {
  const title = `GIVEN lodash declared as a ${kind} spec THEN valid`;

  return packageCase(title, pnpm.file(APP), appWithLodash(spec), kindOptions);
};
const valid: RuleTester.ValidTestCase[] = [
  kindCase('raw', '^4.17.21'),
  kindCase('catalog', 'catalog:'),
  kindCase('workspace', 'workspace:*'),
  kindCase('other', 'github:lodash/lodash'),
  packageCase('GIVEN only @types/lodash declared THEN lodash is not missing', pnpm.file(APP), appTypes),
  packageCase('GIVEN checkMissingDependencies off THEN valid', pnpm.file(APP), appCheckOff, checkOff),
  packageCase('GIVEN chalk ignored by ch* THEN valid', pnpm.file(WEB), webIgnored, ignoreChalk)
];

const lodashFixed = { ...appWithLib, lodash: '^4.17.21' };
const libMissing = { ...appDependencies, lodash: '^4.0.0' };
const libFixed = { '@deps/lib': 'workspace:*', ...libMissing };
const npmLeftPad = { 'left-pad': '^1.3.0' };
const unsorted = { zod: 'catalog:', chalk: '*', rxjs: '*' };
const dayjsFixed = { dayjs: '^1.11.13', ...unsorted };
const withDev = (entry: Entries): Sections => {
  const devDependencies = { ...DEV, ...entry };

  return sectionsOf(ZOD, devDependencies);
};
const withDependency = (entry: Entries): Sections => {
  const dependencies = { '@babel/core': '*', ...entry };

  return sectionsOf(dependencies);
};
const chaiFirst = { chai: '^5.1.2', ...DEV };
const DEV_ONLY = withDev({});
const BASE = withDependency({});
const dayjs = { name: 'dayjs', file: 'packages/web/src/a/util.ts' };
const dayjsOnRoot = { ...dayjs, onRoot: true };
const zod = { name: 'zod', file: MAIN };
const catalogsOff = { checkCatalogs: false };
const invalid: RuleTester.InvalidTestCase[] = [
  invalidCase(
    packageCase('GIVEN lodash used in src THEN it is appended with a comma', pnpm.file(APP), manifest(sectionsOf(appWithLib))),
    manifest(sectionsOf(lodashFixed)),
    { name: 'lodash', file: SUB }
  ),
  invalidCase(
    packageCase(
      'GIVEN a workspace package missing in pnpm THEN workspace:* is inserted',
      pnpm.file(APP),
      manifest(sectionsOf(libMissing))
    ),
    manifest(sectionsOf(libFixed)),
    { name: '@deps/lib', file: ALIASED }
  ),
  invalidCase(
    packageCase('GIVEN a workspace package missing in npm THEN no fix', npm.file(APP), manifest(sectionsOf(npmLeftPad))),
    null,
    { name: '@deps/lib', file: INDEX }
  ),
  webCase(
    'GIVEN an unsorted section THEN dayjs goes before the first greater name',
    dayjs,
    [sectionsOf(unsorted), sectionsOf(dayjsFixed)],
    catalogsOff
  ),
  webCase('GIVEN vitest used only in a spec THEN it goes to devDependencies', { name: 'vitest', file: 'packages/web/src/x.spec.ts' }, [
    DEV_ONLY,
    withDev({ vitest: 'catalog:dev' })
  ]),
  webCase('GIVEN vite used only in a config THEN it goes to devDependencies', { name: 'vite', file: 'packages/web/vite.config.ts' }, [
    DEV_ONLY,
    withDev({ vite: '^6.0.0' })
  ]),
  webCase(
    'GIVEN pino used only in a config under src THEN it goes to dependencies',
    { name: 'pino', file: 'packages/web/src/app.config.ts' },
    [BASE, withDependency({ pino: '^10.3.1' })]
  ),
  webCase('GIVEN chai used only under test/ THEN it goes to devDependencies', { name: 'chai', file: 'packages/web/test/a.ts' }, [
    DEV_ONLY,
    sectionsOf(ZOD, chaiFirst)
  ]),
  webCase(
    'GIVEN sinon used only under __tests__/ THEN it goes to devDependencies',
    { name: 'sinon', file: 'packages/web/src/__tests__/b.ts' },
    [DEV_ONLY, withDev({ sinon: '^19.0.2' })]
  ),
  webCase('GIVEN a workspace package imported only by alias THEN workspace:* is inserted', { name: '@deps/lib', file: MAIN }, [
    BASE,
    withDependency({ '@deps/lib': 'workspace:*' })
  ]),
  webCase('GIVEN zod in the default catalog THEN catalog: is inserted', zod, [BASE, withDependency(ZOD)]),
  webCase('GIVEN checkCatalogs off THEN catalog: is still inserted', zod, [BASE, withDependency(ZOD)], catalogsOff),
  webCase('GIVEN esbuild in one named catalog THEN catalog:build is inserted', { name: 'esbuild', file: MAIN }, [
    BASE,
    withDependency({ esbuild: 'catalog:build' })
  ]),
  webCase('GIVEN rxjs in two named catalogs THEN the installed range is inserted', { name: 'rxjs', file: MAIN }, [
    BASE,
    withDependency({ rxjs: '^7.8.1' })
  ]),
  webCase('GIVEN chalk neither installed nor catalogued THEN no fix', { name: 'chalk', file: MAIN }, [BASE, null]),
  webCase(
    'GIVEN resolved-plugin installed with a non-semver version THEN no fix',
    { name: 'resolved-plugin', file: 'packages/web/src/plugins.ts' },
    [BASE, null]
  ),
  webCase('GIVEN no dependencies section THEN the root is reported without a fix', dayjsOnRoot, [sectionsOf(undefined, DEV), null]),
  webCase('GIVEN an empty dependencies section THEN no fix', dayjs, [sectionsOf({}), null])
];

describe('FEATURE: dependency-checks missing dependencies', (): void => {
  jsonRuleTester().run('dependency-checks', rule, { valid, invalid });
});
