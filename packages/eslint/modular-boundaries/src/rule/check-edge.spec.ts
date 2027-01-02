import assert from 'node:assert/strict';

import { test } from 'vitest';

import { checkEdge } from './check-edge.ts';
import type {
  Constraint,
  ConstraintSet,
  EdgeReport,
  MistypedTag,
  Project,
  RuleOptions,
  Target
} from './common/modular-boundaries.type.ts';
import { constraintSetStub, constraintStub, projectStub, sourceConstraintSetStub } from './test/utils/check-edge.spec.util.ts';

type EdgeOverrides = {
  source?: Project;
  target: Target;
  readonly specifier?: string;
  constraints?: ConstraintSet;
  options?: RuleOptions;
  reachesSource?: () => boolean;
  cyclePath?: () => string[];
};

const app = projectStub('app', { tags: ['type:app'] });
const lib = projectStub('lib', { tags: ['type:ui'] });
const bare = projectStub('bare');
const noConstraints = constraintSetStub({ constraints: [] });
const untaggedApp = constraintSetStub({ constraints: [constraintStub()] });

const check = (overrides: EdgeOverrides): EdgeReport | undefined => {
  const { target } = overrides;
  const specifier = target.kind === 'npm' ? target.specifier : 'x';
  const input = {
    source: app,
    specifier,
    constraints: noConstraints,
    options: {},
    ...overrides
  };

  return checkEdge(input);
};

const viaPackage = (project: Project): Target => {
  const target: Target = { kind: 'project', project, via: 'package' };

  return target;
};

const npm = (name: string, specifier = name): Target => {
  const target: Target = { kind: 'npm', name, specifier };

  return target;
};

test('cross-project relative import reports and stops', (): void => {
  const target: Target = { kind: 'project', project: lib, via: 'relative' };
  const report = check({ target, constraints: untaggedApp });
  const data = { source: 'app', target: 'lib' };
  const expected: EdgeReport = {
    messageId: 'noRelativeOrAbsoluteImportsAcrossLibraries',
    data
  };

  assert.deepEqual(report, expected);
});

test('package-name import of own project reports noSelfCircularDependencies', (): void => {
  const alias: Target = { kind: 'project', project: app, via: 'alias' };
  const report = check({ target: viaPackage(app), specifier: '@ws/app/x' });
  const data = { source: 'app', specifier: '@ws/app/x' };
  const expected: EdgeReport = {
    messageId: 'noSelfCircularDependencies',
    data
  };

  assert.deepEqual(report, expected);
  assert.equal(check({ target: alias })?.messageId, expected.messageId);
});

test('relative import inside own project reports nothing', (): void => {
  const target: Target = { kind: 'project', project: app, via: 'relative' };
  const reachesSource = (): boolean => true;
  const report = check({ target, constraints: untaggedApp, reachesSource });

  const skip: Target = { kind: 'skip' };

  assert.equal(report, undefined);
  assert.equal(check({ target: skip }), undefined);
});

test('banned external matches the full specifier', (): void => {
  const source = projectStub('app', { declaredDependencies: ['lodash'] });
  const constraints = sourceConstraintSetStub({ bannedExternal: ['@nestjs/*'] }, source);
  const target = npm('@nestjs/common', '@nestjs/common/testing');
  const data = {
    specifier: '@nestjs/common/testing',
    source: 'app',
    origin: 'eslint'
  };
  const expected: EdgeReport = {
    messageId: 'bannedExternalImportsViolation',
    data
  };

  assert.deepEqual(check({ source, target, constraints }), expected);
  assert.equal(check({ source, target: npm('lodash'), constraints }), undefined);
});

test('banned external matches the specifier, not the package name', (): void => {
  const source = projectStub('app', { declaredDependencies: ['lodash'] });
  const constraints = sourceConstraintSetStub({ bannedExternal: ['lodash/fp'] }, source);
  const subpath = check({
    source,
    target: npm('lodash', 'lodash/fp'),
    constraints
  });
  const root = check({ source, target: npm('lodash'), constraints });

  assert.equal(subpath?.messageId, 'bannedExternalImportsViolation');
  assert.equal(root, undefined);
});

test('allowedExternal [] bans every npm import', (): void => {
  const constraints = sourceConstraintSetStub({ allowedExternal: [] }, app);
  const report = check({ target: npm('lodash'), constraints });

  assert.equal(report?.messageId, 'bannedExternalImportsViolation');
});

test('undeclared npm dependency reports; @types/x satisfies x', (): void => {
  const typed = projectStub('app', { declaredDependencies: ['@types/lodash'] });
  const options = { checkUndeclaredDependencies: false };
  const data = { name: 'lodash', source: 'app' };
  const expected: EdgeReport = {
    messageId: 'undeclaredDependency',
    data
  };

  assert.deepEqual(check({ target: npm('lodash', 'lodash/fp') }), expected);
  assert.equal(check({ source: typed, target: npm('lodash') }), undefined);
  assert.equal(check({ target: npm('lodash'), options }), undefined);
});

test('npm target that passes steps 3 and 4 stops checking', (): void => {
  const source = projectStub('app', { declaredDependencies: ['lodash'] });
  const report = check({
    source,
    target: npm('lodash'),
    constraints: untaggedApp
  });

  assert.equal(report, undefined);
});

test('project via package name is undeclared only when the source has its own package.json', (): void => {
  const owned = projectStub('app', { hasOwnPackageJson: true });
  const declared = projectStub('app', {
    hasOwnPackageJson: true,
    declaredDependencies: ['@ws/lib']
  });
  const data = { name: '@ws/lib', source: 'app' };
  const expected: EdgeReport = {
    messageId: 'undeclaredDependency',
    data
  };

  assert.equal(check({ target: viaPackage(lib) }), undefined);
  assert.deepEqual(check({ source: owned, target: viaPackage(lib) }), expected);
  assert.equal(check({ source: declared, target: viaPackage(lib) }), undefined);
});

test('a path alias into an undeclared package reports undeclaredAliasDependency', (): void => {
  const owned = projectStub('app', { hasOwnPackageJson: true });
  const declaring = (name: string): Project => projectStub('app', { hasOwnPackageJson: true, declaredDependencies: [name] });
  const specifier = '@alias/lib/total';
  const target: Target = { kind: 'project', project: lib, via: 'alias' };
  const namelessProject: Project = { id: 'lib', root: '/ws/lib', tags: [], declaredDependencies: [], hasOwnPackageJson: false };
  const nameless: Target = { kind: 'project', project: namelessProject, via: 'alias' };
  const options = { checkUndeclaredDependencies: false };
  const data = { specifier, name: '@ws/lib', source: 'app' };
  const expected: EdgeReport = { messageId: 'undeclaredAliasDependency', data };

  assert.deepEqual(check({ source: owned, target, specifier }), expected);
  assert.equal(check({ source: declaring('@ws/lib'), target, specifier }), undefined);
  assert.equal(check({ source: declaring('@alias/lib'), target, specifier }), undefined);
  assert.equal(check({ source: owned, target: nameless, specifier }), undefined);
  assert.equal(check({ source: owned, target, specifier, options }), undefined);
  assert.equal(check({ target, specifier }), undefined);
});

test('circular reports the joined cycle path when reachesSource returns true', (): void => {
  const target = viaPackage(lib);
  const cyclePath = (): string[] => ['app', 'lib', 'bare', 'app'];
  const report = check({ target, reachesSource: () => true, cyclePath });
  const data = {
    source: 'app',
    target: 'lib',
    path: 'app -> lib -> bare -> app'
  };
  const expected: EdgeReport = {
    messageId: 'noCircularDependencies',
    data
  };

  assert.deepEqual(report, expected);
  assert.equal(check({ target, reachesSource: () => false }), undefined);
});

test('checkCircularDependencies false skips the circular check', (): void => {
  const options = { checkCircularDependencies: false };
  const target = viaPackage(lib);

  assert.equal(check({ target, options, reachesSource: () => true }), undefined);
});

test('untagged: only ESLint-origin constraints count', (): void => {
  const turbo = constraintStub({ origin: 'turbo.json' });
  const turboOnly = constraintSetStub({ constraints: [turbo] });
  const matched = sourceConstraintSetStub({}, app);
  const target = viaPackage(lib);
  const data = { source: 'app', target: 'lib' };
  const expected: EdgeReport = {
    messageId: 'projectWithoutTagsCannotHaveDependencies',
    data
  };

  assert.deepEqual(check({ target, constraints: untaggedApp }), expected);
  assert.equal(check({ target, constraints: turboOnly }), undefined);
  assert.equal(check({ target, constraints: matched }), undefined);
});

test('onlyTags failure reports onlyTagsConstraintViolation', (): void => {
  const onlyTags = ['type:util', 'type:feature'];
  const constraints = sourceConstraintSetStub({ onlyTags }, app);
  const data = {
    source: 'app',
    target: 'bare',
    side: 'target',
    project: 'bare',
    tags: "'type:util', 'type:feature'",
    origin: 'eslint'
  };
  const expected: EdgeReport = {
    messageId: 'onlyTagsConstraintViolation',
    data
  };

  assert.deepEqual(check({ target: viaPackage(bare), constraints }), expected);
});

test('a mistyped tag of the source or the target reports mistypedTag', (): void => {
  const mistyped = { tag: 'type:uis', known: 'type:ui' };
  const match = { anyOf: ['*'] };
  const constraint = constraintStub({ match });
  const constraintsWith = (project: Project): ConstraintSet => {
    return constraintSetStub({ constraints: [constraint], eslintSourceMatched: [app], mistypedTags: [[project, mistyped]] });
  };
  const names = { source: 'app', target: 'lib' };
  const target = viaPackage(lib);
  const expectedFor = (project: string): EdgeReport => {
    const data = { ...names, ...mistyped, project };
    const expected: EdgeReport = { messageId: 'mistypedTag', data };

    return expected;
  };

  assert.deepEqual(check({ target, constraints: constraintsWith(app) }), expectedFor('app'));
  assert.deepEqual(check({ target, constraints: constraintsWith(lib) }), expectedFor('lib'));
  assert.equal(check({ target, constraints: constraintsWith(bare) }), undefined);
});

test('a mistyped tag comes before the constraint that fails because of it', (): void => {
  const mistyped = { tag: 'type:uis', known: 'type:ui' };
  const constraint = constraintStub({ onlyTags: ['type:ui'] });
  const mistypedTags: [Project, MistypedTag][] = [[bare, mistyped]];
  const sourceMatches: [Project, Constraint[]][] = [[app, [constraint]]];
  const failing = constraintSetStub({ constraints: [constraint], sourceMatches, eslintSourceMatched: [app], mistypedTags });
  const untagged = constraintSetStub({ constraints: [constraint], mistypedTags });
  const target = viaPackage(bare);

  assert.equal(check({ target, constraints: failing })?.messageId, 'mistypedTag');
  assert.equal(check({ target, constraints: untagged })?.messageId, 'mistypedTag');
});

test('an edge failing two checks gets the earlier one', (): void => {
  const bans = sourceConstraintSetStub({ bannedExternal: ['lodash'] }, app);
  const banned = check({ target: npm('lodash'), constraints: bans });
  const circular = check({
    target: viaPackage(lib),
    constraints: untaggedApp,
    reachesSource: () => true
  });

  assert.equal(banned?.messageId, 'bannedExternalImportsViolation');
  assert.equal(circular?.messageId, 'noCircularDependencies');
});
