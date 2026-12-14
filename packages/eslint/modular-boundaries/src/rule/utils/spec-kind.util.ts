import semver from 'semver';

import type { SpecKind } from '../common/dependency-checks.type.ts';

const OTHER_PREFIXES = [
  'npm:',
  'file:',
  'link:',
  'portal:',
  'patch:',
  'git+',
  'git:',
  'github:',
  'http://',
  'https://'
];

const GITHUB_SHORTHAND = /^[^\s/@:]+\/[^\s/]+$/u;

/** How a package.json dependency spec pins its version. */
export const specKindOf = (spec: string): SpecKind => {
  const isCatalog = spec.startsWith('catalog:');
  const isWorkspace = spec.startsWith('workspace:');

  if (isCatalog) return 'catalog';

  if (isWorkspace) return 'workspace';

  const isPrefixed = OTHER_PREFIXES.some((prefix) => spec.startsWith(prefix));
  const isShorthand = GITHUB_SHORTHAND.test(spec);

  if (isPrefixed || isShorthand) return 'other';

  const range = semver.validRange(spec);

  if (range === null) return 'other';

  return 'raw';
};
